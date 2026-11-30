// 기업마당 지원사업 API
// Endpoint: https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do

const BASE_URL = 'https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do'

export interface BizinfoProgram {
  pblancId: string
  pblancNm: string
  pblancUrl: string
  jrsdInsttNm: string
  excInsttNm: string
  trgetNm: string
  pldirSportRealmLclasCodeNm: string
  pldirSportRealmMlsfcCodeNm: string
  reqstBeginEndDe: string
  creatPnttm: string
  bsnsSumryCn: string
  hashtags: string
}

export async function fetchBizinfoPrograms(params: {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
  region?: string
} = {}): Promise<BizinfoProgram[]> {
  const apiKey = process.env.BIZINFO_API_KEY
  if (!apiKey) {
    throw new Error('BIZINFO_API_KEY is not set')
  }

  const searchParams = new URLSearchParams({
    crtfcKey: apiKey,
    dataType: 'json',
    searchCnt: String(params.pageSize || 100),
    pageIndex: String(params.page || 1),
  })

  const hashtags: string[] = []
  if (params.keyword) hashtags.push(params.keyword)
  if (params.category) hashtags.push(params.category)
  if (params.region) hashtags.push(params.region)
  if (hashtags.length) searchParams.set('hashtags', hashtags.join(','))

  const res = await fetch(`${BASE_URL}?${searchParams}`, {
    next: { revalidate: 3600 },
  })

  if (!res.ok) {
    throw new Error(`Bizinfo API error: ${res.status}`)
  }

  const json = await res.json()
  // 기업마당 응답 구조에 따라 조정 필요
  return json.jsonArray || json.item || json.data || []
}

export async function fetchBizinfoProgramById(pblancId: string): Promise<BizinfoProgram | null> {
  const programs = await fetchBizinfoPrograms({ page: 1, pageSize: 100 })
  return programs.find((item) => item.pblancId === pblancId) || null
}
