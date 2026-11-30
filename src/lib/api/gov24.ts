// 공공데이터포털 - 행정안전부 공공서비스(혜택) API
// Endpoint: https://api.odcloud.kr/api/gov24/v3/serviceList

const BASE_URL = 'https://api.odcloud.kr/api/gov24/v3'

export interface Gov24Service {
  서비스ID: string
  서비스명: string
  서비스목적요약?: string
  서비스목적?: string
  지원대상?: string
  지원내용?: string
  신청기한?: string
  신청방법?: string
  소관기관명?: string
  소관기관유형?: string
  신청기한유형?: string
  선정기준?: string
  온라인신청사이트URL?: string
  상세조회URL?: string
  문의처?: string
  조회수?: number
}

export async function fetchGov24Services(params: {
  page?: number
  perPage?: number
  keyword?: string
} = {}): Promise<{ data: Gov24Service[]; totalCount: number }> {
  const serviceKey = process.env.DATA_GO_KR_SERVICE_KEY
  if (!serviceKey) {
    throw new Error('DATA_GO_KR_SERVICE_KEY is not set')
  }

  const searchParams = new URLSearchParams({
    serviceKey: decodeURIComponent(serviceKey),
    page: String(params.page || 1),
    perPage: String(params.perPage || 100),
    returnType: 'JSON',
  })

  if (params.keyword) {
    searchParams.set('cond[서비스명::LIKE]', params.keyword)
  }

  const res = await fetch(`${BASE_URL}/serviceList?${searchParams}`, {
    next: { revalidate: 3600 },
  })

  if (!res.ok) {
    throw new Error(`Gov24 API error: ${res.status}`)
  }

  const json = await res.json()
  return {
    data: json.data || [],
    totalCount: json.totalCount || 0,
  }
}

export async function fetchGov24ServiceDetail(serviceId: string): Promise<Gov24Service | null> {
  const serviceKey = process.env.DATA_GO_KR_SERVICE_KEY
  if (!serviceKey) throw new Error('DATA_GO_KR_SERVICE_KEY is not set')

  const buildParams = () => {
    const p = new URLSearchParams({
      serviceKey: decodeURIComponent(serviceKey),
      page: '1',
      perPage: '1',
      returnType: 'JSON',
    })
    p.set('cond[서비스ID::EQ]', serviceId)
    return p
  }

  // 1) 상세 API 우선 조회
  const detailRes = await fetch(`${BASE_URL}/serviceDetail?${buildParams()}`, {
    next: { revalidate: 3600 },
  })
  if (detailRes.ok) {
    const json = await detailRes.json()
    if (json.data?.[0]) return json.data[0]
  }

  // 2) 상세 API가 비어있거나 실패하면 목록 API에서 단건 조회로 폴백
  const listRes = await fetch(`${BASE_URL}/serviceList?${buildParams()}`, {
    next: { revalidate: 3600 },
  })
  if (listRes.ok) {
    const json = await listRes.json()
    if (json.data?.[0]) return json.data[0]
  }

  return null
}
