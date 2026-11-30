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

let lastValidSswisCache: SswisResourceItem[] = []

function extractXmlTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'i'))
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : ''
}

function parseSswisXml(xml: string): SswisResourceItem[] {
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || []
  const seen = new Set<string>()
  const results: SswisResourceItem[] = []

  itemMatches.forEach((block, idx) => {
    const resrcId = extractXmlTag(block, 'resrcId') || extractXmlTag(block, 'insttId') || String(idx)
    const facilityName = extractXmlTag(block, 'facltNm') || extractXmlTag(block, 'insttNm')
    const serviceName =
      extractXmlTag(block, 'srvcNm') ||
      extractXmlTag(block, 'resrcNm') ||
      extractXmlTag(block, 'provdSrvcNm') ||
      facilityName
    const sido = extractXmlTag(block, 'ctprvnNm') || extractXmlTag(block, 'sidoNm')
    const sigungu = extractXmlTag(block, 'signguNm') || extractXmlTag(block, 'sggNm')
    const sigunguCode = extractXmlTag(block, 'signguCd') || extractXmlTag(block, 'sggCd') || undefined
    const address = extractXmlTag(block, 'rdnmadr') || extractXmlTag(block, 'lnmadr') || undefined
    const homepage = extractXmlTag(block, 'hmpg') || extractXmlTag(block, 'hmpgUrl') || undefined
    const phone = extractXmlTag(block, 'telno') || extractXmlTag(block, 'cttpc') || undefined

    if (!facilityName && !serviceName) return

    const id = `sswis_${resrcId}`
    if (seen.has(id)) return
    seen.add(id)

    results.push({
      id,
      facilityName: facilityName || '민간 복지시설',
      serviceName: serviceName || facilityName,
      sido: sido.replace(/특별시|광역시|특별자치시|특별자치도|도$/, '').trim() || '서울',
      sigungu,
      sigunguCode,
      address,
      homepage,
      phone,
    })
  })

  return results
}

/**
 * 한국사회보장정보원 자원정보서비스(15001839)를 조회합니다.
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

  try {
    const sp = new URLSearchParams({
      serviceKey: decodeURIComponent(serviceKey),
      pageNo: String(params.page || 1),
      numOfRows: String(params.numOfRows || 50),
    })
    if (params.sigungu) {
      sp.set('signguNm', params.sigungu)
    }

    const res = await fetch(`${SSWIS_BASE_URL}?${sp}`, {
      next: { revalidate: 86400 },
    })

    if (!res.ok) {
      return {
        items: lastValidSswisCache,
        available: lastValidSswisCache.length > 0,
        reason: `자원정보서비스 API 오류 (${res.status} - 공공데이터포털 15001839 활용신청 필요)`,
      }
    }

    const xml = await res.text()
    const parsed = parseSswisXml(xml)
    if (parsed.length > 0) {
      lastValidSswisCache = parsed
    }

    return { items: lastValidSswisCache, available: lastValidSswisCache.length > 0 }
  } catch (e) {
    return {
      items: lastValidSswisCache,
      available: lastValidSswisCache.length > 0,
      reason: e instanceof Error ? e.message : '조회 실패',
    }
  }
}
