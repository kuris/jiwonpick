import { getKstTodayString } from '@/lib/eligibility/status'

export interface SeoulCulturalEvent {
  id: string
  codename: string
  guname: string
  title: string
  dateText: string
  place: string
  orgName: string
  useTrgt: string
  useFee: string
  isFree: boolean
  strtDate: string
  endDate: string
  url: string
}

interface RawSeoulRow {
  CODENAME?: string
  GUNAME?: string
  TITLE?: string
  DATE?: string
  PLACE?: string
  ORG_NAME?: string
  USE_TRGT?: string
  USE_FEE?: string
  IS_FREE?: string
  STRTDATE?: string
  END_DATE?: string
  ORG_LINK?: string
  HMPG_ADDR?: string
}

let lastValidSeoulCache: SeoulCulturalEvent[] = []

function toYmd(raw?: string): string {
  if (!raw) return ''
  const m = raw.match(/(\d{4}-\d{2}-\d{2})/)
  return m ? m[1] : ''
}

/**
 * 한국 시간(KST) 기준 이번 주 월요일~일요일 날짜 범위(YYYY-MM-DD)를 반환합니다.
 */
export function getKstWeekRange(now = new Date()): { start: string; end: string } {
  const todayStr = getKstTodayString(now)
  const [y, m, d] = todayStr.split('-').map(Number)
  const utcDate = new Date(Date.UTC(y, m - 1, d))
  const dayOfWeek = utcDate.getUTCDay() // 0=Sun, 1=Mon, ..., 6=Sat
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek

  const monday = new Date(utcDate)
  monday.setUTCDate(utcDate.getUTCDate() + diffToMon)
  const sunday = new Date(monday)
  sunday.setUTCDate(monday.getUTCDate() + 6)

  return {
    start: monday.toISOString().slice(0, 10),
    end: sunday.toISOString().slice(0, 10),
  }
}

/**
 * 행사 기간이 이번 주(KST)와 겹치는지 판정합니다.
 */
export function doesEventOverlapWeek(
  strtDate: string,
  endDate: string,
  now = new Date()
): boolean {
  if (!strtDate && !endDate) return false
  const { start, end } = getKstWeekRange(now)
  const evStart = strtDate || endDate
  const evEnd = endDate || strtDate
  return evStart <= end && evEnd >= start
}

/**
 * 서울시 문화행사 정보(OA-15486, culturalEventInfo)를 조회합니다.
 * SEOUL_OPEN_API_KEY가 없으면 sample 키(최대 5건)로 동작합니다.
 */
export async function fetchSeoulCulturalEvents(params: {
  onlyFree?: boolean
  guname?: string
} = {}): Promise<{
  items: SeoulCulturalEvent[]
  usingSampleKey: boolean
  reason?: string
}> {
  const apiKey = process.env.SEOUL_OPEN_API_KEY || 'sample'
  const usingSampleKey = apiKey === 'sample'
  const limit = usingSampleKey ? 5 : 100

  try {
    const url = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(apiKey)}/json/culturalEventInfo/1/${limit}/`
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      return {
        items: lastValidSeoulCache,
        usingSampleKey,
        reason: `서울시 API 오류 (${res.status})`,
      }
    }

    const json = await res.json()
    const rows: RawSeoulRow[] = json?.culturalEventInfo?.row || []
    const seen = new Set<string>()
    const parsed: SeoulCulturalEvent[] = []

    rows.forEach((row, idx) => {
      const title = (row.TITLE || '').trim()
      if (!title) return
      const guname = (row.GUNAME || '').trim()
      const dateText = (row.DATE || '').trim()
      const place = (row.PLACE || '').trim()
      const key = `${title}_${dateText}_${place}`
      if (seen.has(key)) return
      seen.add(key)

      const isFree = (row.IS_FREE || '').trim() === '무료'
      const rawUrl = (row.ORG_LINK || row.HMPG_ADDR || '').trim()
      const idHash = Buffer.from(key || String(idx)).toString('base64url').slice(0, 24)

      parsed.push({
        id: `seoul_${idHash}`,
        codename: (row.CODENAME || '문화행사').trim(),
        guname,
        title,
        dateText,
        place,
        orgName: (row.ORG_NAME || '서울특별시').trim(),
        useTrgt: (row.USE_TRGT || '').trim(),
        useFee: (row.USE_FEE || '').trim(),
        isFree,
        strtDate: toYmd(row.STRTDATE),
        endDate: toYmd(row.END_DATE),
        url: rawUrl,
      })
    })

    if (parsed.length > 0) {
      lastValidSeoulCache = parsed
    }

    let filtered = lastValidSeoulCache
    if (params.onlyFree) {
      filtered = filtered.filter((e) => e.isFree)
    }
    if (params.guname) {
      filtered = filtered.filter((e) => e.guname === params.guname)
    }

    return { items: filtered, usingSampleKey }
  } catch (e) {
    return {
      items: lastValidSeoulCache,
      usingSampleKey,
      reason: e instanceof Error ? e.message : '조회 실패',
    }
  }
}
