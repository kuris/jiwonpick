// 공공데이터포털 - 행정안전부 공공서비스(혜택) API
// Endpoint: https://api.odcloud.kr/api/gov24/v3/serviceList

const BASE_URL = 'https://api.odcloud.kr/api/gov24/v3'

export interface Gov24Service {
  서비스ID: string
  서비스명: string
  서비스목적요약: string
  지원대상: string
  지원내용: string
  신청기한: string
  신청방법: string
  소관기관명: string
  온라인신청사이트URL?: string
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

export async function fetchGov24ServiceDetail(serviceId: string) {
  const serviceKey = process.env.DATA_GO_KR_SERVICE_KEY
  if (!serviceKey) throw new Error('DATA_GO_KR_SERVICE_KEY is not set')

  const searchParams = new URLSearchParams({
    serviceKey: decodeURIComponent(serviceKey),
    cond: JSON.stringify({ 서비스ID: serviceId }),
    returnType: 'JSON',
  })

  const res = await fetch(`${BASE_URL}/serviceDetail?${searchParams}`)
  if (!res.ok) throw new Error(`Gov24 Detail API error: ${res.status}`)

  const json = await res.json()
  return json.data?.[0] || null
}
