export interface SswisResourceItem {
  id: string
  facilityName: string
  serviceName: string
  sido: string
  sigungu: string
  sigunguCode?: string
  address?: string
  homepage?: string
  phone?: string
  period?: string
}

const SSWIS_BASE_URL =
  'https://apis.data.go.kr/B554287/resrceInfoInqireService2/getPrvateResrcInfoInqire2'

/**
 * 10자리 소관 시·군·구 코드(jrsdSggCd) 매핑
 */
const SIGUNGU_CODE_MAP: Record<string, string> = {
  종로구: '1111000000',
  중구: '1114000000',
  용산구: '1117000000',
  성동구: '1120000000',
  광진구: '1121500000',
  동대문구: '1123000000',
  중랑구: '1126000000',
  성북구: '1129000000',
  강북구: '1130500000',
  도봉구: '1132000000',
  노원구: '1135000000',
  은평구: '1138000000',
  서대문구: '1141000000',
  마포구: '1144000000',
  양천구: '1147000000',
  강서구: '1150000000',
  구로구: '1153000000',
  금천구: '1154500000',
  영등포구: '1156000000',
  동작구: '1159000000',
  관악구: '1162000000',
  서초구: '1165000000',
  강남구: '1168000000',
  송파구: '1171000000',
  강동구: '1174000000',
}

let lastValidSswisCache: SswisResourceItem[] = []

function extractXmlTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'i'))
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : ''
}

function parseSswisXml(xml: string, usedCode: string): SswisResourceItem[] {
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || []
  const seen = new Set<string>()
  const results: SswisResourceItem[] = []

  itemMatches.forEach((block, idx) => {
    const svcCd =
      extractXmlTag(block, 'svcCd') ||
      extractXmlTag(block, 'resrcId') ||
      extractXmlTag(block, 'insttId') ||
      String(idx)
    const facilityName =
      extractXmlTag(block, 'fcltNm') ||
      extractXmlTag(block, 'facltNm') ||
      extractXmlTag(block, 'insttNm')
    const serviceName =
      extractXmlTag(block, 'svcNm') ||
      extractXmlTag(block, 'srvcNm') ||
      extractXmlTag(block, 'resrcNm') ||
      facilityName
    const sido = extractXmlTag(block, 'sidoNm') || extractXmlTag(block, 'ctprvnNm')
    const sigungu = extractXmlTag(block, 'sggNm') || extractXmlTag(block, 'signguNm')
    const address = extractXmlTag(block, 'rdnmadr') || extractXmlTag(block, 'lnmadr') || undefined
    const homepage = extractXmlTag(block, 'hmpg') || extractXmlTag(block, 'hmpgUrl') || undefined
    const phone = extractXmlTag(block, 'telno') || extractXmlTag(block, 'cttpc') || undefined

    if (!facilityName && !serviceName) return

    const id = `sswis_${svcCd}`
    if (seen.has(id)) return
    seen.add(id)

    results.push({
      id,
      facilityName: facilityName || '민간 복지시설',
      serviceName: serviceName || facilityName,
      sido: sido.replace(/특별시|광역시|특별자치시|특별자치도|도$/, '').trim() || '서울',
      sigungu,
      sigunguCode: usedCode,
      address,
      homepage,
      phone,
    })
  })

  return results
}

/**
 * 한국사회보장정보원 자원정보서비스(15001839)를 소관 시·군·구 코드(jrsdSggCd)로 조회합니다.
 * 실패 시 마지막 정상 데이터를 유지합니다.
 */
export async function fetchSswisResources(params: {
  sigungu?: string
  page?: number
  numOfRows?: number
} = {}): Promise<{
  items: SswisResourceItem[]
  available: boolean
  reason?: string
}> {
  const serviceKey = process.env.SSWIS_API_KEY || process.env.DATA_GO_KR_SERVICE_KEY
  if (!serviceKey) {
    return {
      items: lastValidSswisCache,
      available: lastValidSswisCache.length > 0,
      reason: 'DATA_GO_KR_SERVICE_KEY / SSWIS_API_KEY 미설정',
    }
  }

  const sggCode = params.sigungu ? SIGUNGU_CODE_MAP[params.sigungu] : '1135000000'
  if (!sggCode) {
    return {
      items: [],
      available: false,
      reason: `${params.sigungu}의 소관 시·군·구 코드(jrsdSggCd) 매핑이 없습니다.`,
    }
  }

  try {
    const sp = new URLSearchParams({
      serviceKey: decodeURIComponent(serviceKey),
      pageNo: String(params.page || 1),
      numOfRows: String(params.numOfRows || 50),
      jrsdSggCd: sggCode,
    })

    const res = await fetch(`${SSWIS_BASE_URL}?${sp}`, {
      next: { revalidate: 86400 },
    })

    if (!res.ok) {
      return {
        items: lastValidSswisCache,
        available: lastValidSswisCache.length > 0,
        reason: `자원정보서비스 API 오류 (${res.status})`,
      }
    }

    const xml = await res.text()
    const parsed = parseSswisXml(xml, sggCode)
    if (parsed.length > 0) {
      lastValidSswisCache = parsed
    }

    return { items: parsed.length > 0 ? parsed : lastValidSswisCache, available: parsed.length > 0 || lastValidSswisCache.length > 0 }
  } catch (e) {
    return {
      items: lastValidSswisCache,
      available: lastValidSswisCache.length > 0,
      reason: e instanceof Error ? e.message : '조회 실패',
    }
  }
}
