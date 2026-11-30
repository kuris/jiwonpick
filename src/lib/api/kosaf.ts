import fs from 'node:fs'
import path from 'node:path'

export interface KosafItem {
  id: string
  productName: string
  organization: string
  orgType: string
  supportType: string
  badgeLabel: '민간 장학금' | '지자체 장학금' | '대학 장학금' | '학자금 대출' | '학자금 지원'
  isLoan: boolean
  target: string
  amount: string
  period: string
  url: string
  dataReferenceDate?: string
}

const DEFAULT_KOSAF_UDDI = 'uddi:5f7d9941-264f-4e3b-be06-94e9e863a54e'
let lastValidKosafCache: KosafItem[] = []

function classifyKosafBadge(
  org: string,
  orgType: string,
  supportType: string,
  productName: string
): { badgeLabel: KosafItem['badgeLabel']; isLoan: boolean } {
  const combined = `${supportType} ${productName}`
  if (/대출/.test(combined)) {
    return { badgeLabel: '학자금 대출', isLoan: true }
  }
  if (/지자체|시청|도청|구청|군청|특별시|광역시/.test(`${org} ${orgType}`)) {
    return { badgeLabel: '지자체 장학금', isLoan: false }
  }
  if (/대학교|대학/.test(`${org} ${orgType}`) && !/한국장학재단/.test(org)) {
    return { badgeLabel: '대학 장학금', isLoan: false }
  }
  if (/민간|재단|장학회/.test(`${org} ${orgType}`) && !/한국장학재단/.test(org)) {
    return { badgeLabel: '민간 장학금', isLoan: false }
  }
  return { badgeLabel: '학자금 지원', isLoan: false }
}

function normalizeKosafRecord(raw: Record<string, string>, idx: number): KosafItem | null {
  const productName = (raw['상품명'] || raw['장학금명'] || raw['사업명'] || '').trim()
  const organization = (raw['운영기관명'] || raw['기관명'] || '').trim()
  if (!productName && !organization) return null

  const orgType = (raw['운영기관구분'] || raw['기관구분'] || '').trim()
  const supportType = (raw['학자금유형구분'] || raw['지원유형'] || '').trim()
  const target = (
    raw['지원대상'] ||
    raw['신청자격'] ||
    raw['성적기준'] ||
    raw['소득기준'] ||
    ''
  ).trim()
  const amount = (raw['지원금액'] || raw['지원내역'] || '').trim()
  const period = (raw['신청기간'] || raw['모집기간'] || '').trim()
  const url = (raw['홈페이지주소'] || raw['상세페이지URL'] || '').trim()
  const dataReferenceDate = (raw['데이터기준일자'] || '').trim() || undefined

  const { badgeLabel, isLoan } = classifyKosafBadge(
    organization,
    orgType,
    supportType,
    productName
  )

  const dedupeKey = `${organization}_${productName}`.replace(/\s+/g, '')
  return {
    id: `kosaf_${Buffer.from(dedupeKey || String(idx)).toString('base64url').slice(0, 24)}`,
    productName: productName || `${organization} 학자금 지원`,
    organization: organization || '한국장학재단',
    orgType,
    supportType,
    badgeLabel,
    isLoan,
    target,
    amount,
    period,
    url,
    dataReferenceDate,
  }
}

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current)
  return result
}

function loadLocalKosafCsv(): KosafItem[] {
  const csvPath = process.env.KOSAF_CSV_PATH || path.join(process.cwd(), 'data', 'kosaf.csv')
  if (!fs.existsSync(/*turbopackIgnore: true*/ csvPath)) return []

  const buf = fs.readFileSync(/*turbopackIgnore: true*/ csvPath)
  let text = buf.toString('utf-8')
  if (text.includes('\uFFFD')) {
    text = new TextDecoder('euc-kr').decode(buf)
  }

  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length < 2) return []

  const headers = parseCsvLine(lines[0]).map((h) => h.trim())
  const seen = new Set<string>()
  const items: KosafItem[] = []

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i])
    const record: Record<string, string> = {}
    headers.forEach((h, idx) => {
      record[h] = cols[idx] || ''
    })
    const normalized = normalizeKosafRecord(record, i)
    if (normalized && !seen.has(normalized.id)) {
      seen.add(normalized.id)
      items.push(normalized)
    }
  }
  return items
}

/**
 * 한국장학재단 학자금지원정보(15028252)를 odcloud API 또는 로컬 월간 CSV에서 조회합니다.
 * 수집 실패 시 마지막 정상 데이터를 유지합니다.
 */
export async function fetchKosafPrograms(): Promise<{
  items: KosafItem[]
  available: boolean
  reason?: string
}> {
  // 1) 로컬 월간 CSV가 준비되어 있으면 우선 사용
  const localItems = loadLocalKosafCsv()
  if (localItems.length > 0) {
    lastValidKosafCache = localItems
    return { items: localItems, available: true }
  }

  // 2) 공공데이터포털 odcloud API 조회
  const serviceKey = process.env.DATA_GO_KR_SERVICE_KEY
  if (!serviceKey) {
    return {
      items: lastValidKosafCache,
      available: lastValidKosafCache.length > 0,
      reason: 'DATA_GO_KR_SERVICE_KEY 미설정',
    }
  }

  const uddi = process.env.KOSAF_UDDI_PATH || DEFAULT_KOSAF_UDDI
  try {
    const params = new URLSearchParams({
      serviceKey: decodeURIComponent(serviceKey),
      page: '1',
      perPage: '100',
    })
    const res = await fetch(`https://api.odcloud.kr/api/15028252/v1/${uddi}?${params}`, {
      next: { revalidate: 86400 },
    })

    if (!res.ok) {
      return {
        items: lastValidKosafCache,
        available: lastValidKosafCache.length > 0,
        reason: `odcloud API 응답 오류 (${res.status} - 공공데이터포털 15028252 활용신청 필요)`,
      }
    }

    const json = await res.json()
    const rows = Array.isArray(json.data) ? json.data : []
    const seen = new Set<string>()
    const parsed: KosafItem[] = []

    rows.forEach((row: Record<string, string>, idx: number) => {
      const item = normalizeKosafRecord(row, idx)
      if (item && !seen.has(item.id)) {
        seen.add(item.id)
        parsed.push(item)
      }
    })

    if (parsed.length > 0) {
      lastValidKosafCache = parsed
    }

    return { items: lastValidKosafCache, available: lastValidKosafCache.length > 0 }
  } catch (e) {
    return {
      items: lastValidKosafCache,
      available: lastValidKosafCache.length > 0,
      reason: e instanceof Error ? e.message : '조회 실패',
    }
  }
}
