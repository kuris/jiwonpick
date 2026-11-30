export interface Work24TrainingCourse {
  id: string
  title: string
  institution: string
  region: string
  recruitPeriod: string
  coursePeriod: string
  selfPayAmount: string
  weekendStatus: 'weekend' | 'weekday' | 'check_required'
  weekendLabel: '주말반(토·일)' | '평일반' | '요일 확인 필요'
  url: string
}

export interface Work24SearchResult {
  available: boolean
  reason?: string
  officialSearchUrl: string
  courses: Work24TrainingCourse[]
}

const WORK24_API_URL =
  'https://www.work24.go.kr/cm/openApi/call/hr/callOpenApiSvcInfo310L01.do'

export const WORK24_OFFICIAL_TRAINING_URL =
  'https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf2.do'

function extractXmlTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'i'))
  return m
    ? m[1]
        .replace(/<!\[CDATA\[|\]\]>/g, '')
        .replace(/&amp;/g, '&')
        .trim()
    : ''
}

function formatSelfPay(raw: string): string {
  if (!raw) return '고용24 확인 필요'
  const num = Number(raw.replace(/,/g, ''))
  if (!Number.isNaN(num)) {
    return num === 0 ? '0원 (국비지원)' : `${num.toLocaleString('ko-KR')}원`
  }
  return raw
}

/**
 * 고용24(구 HRD-Net) 국민내일배움카드 훈련과정 Open API를 조회합니다.
 * 인증키(WORK24_AUTH_KEY)가 없으면 가짜 데이터를 만들지 않고 공식 훈련 검색 링크를 안내합니다.
 */
export async function fetchWork24Trainings(params: {
  keyword: string
  weekendOnly?: boolean
}): Promise<Work24SearchResult> {
  const authKey = process.env.WORK24_AUTH_KEY || process.env.HRD_API_KEY
  if (!authKey) {
    return {
      available: false,
      reason: 'WORK24_AUTH_KEY 미설정 — 고용24 공식 훈련 검색에서 직접 확인 가능',
      officialSearchUrl: WORK24_OFFICIAL_TRAINING_URL,
      courses: [],
    }
  }

  try {
    const sp = new URLSearchParams({
      authKey,
      returnType: 'XML',
      outType: '1',
      pageNum: '1',
      pageSize: '20',
      srchTraProcessNm: params.keyword,
    })

    const res = await fetch(`${WORK24_API_URL}?${sp}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) {
      return {
        available: false,
        reason: `고용24 API 응답 오류 (${res.status})`,
        officialSearchUrl: WORK24_OFFICIAL_TRAINING_URL,
        courses: [],
      }
    }

    const xml = await res.text()
    const blocks = xml.match(/<scn_list>[\s\S]*?<\/scn_list>/gi) || []
    const courses: Work24TrainingCourse[] = blocks.map((b, idx) => {
      const title = extractXmlTag(b, 'title') || extractXmlTag(b, 'subTitle')
      const institution = extractXmlTag(b, 'subTitle') || extractXmlTag(b, 'traInstNm') || '훈련기관'
      const region = extractXmlTag(b, 'address') || '지역 확인 필요'
      const start = extractXmlTag(b, 'traStartDate')
      const end = extractXmlTag(b, 'traEndDate')
      const coursePeriod = start && end ? `${start} ~ ${end}` : '일정 확인 필요'
      const selfPay = formatSelfPay(extractXmlTag(b, 'realMan'))
      const link = extractXmlTag(b, 'titleLink') || WORK24_OFFICIAL_TRAINING_URL
      const trprId = extractXmlTag(b, 'trprId') || String(idx)
      const trprDegr = extractXmlTag(b, 'trprDegr')
      const id = trprDegr ? `${trprId}_${trprDegr}` : `${trprId}_${idx}`

      const hasWeekend = /토|일|주말/.test(title)
      const weekendStatus = hasWeekend ? 'weekend' : 'check_required'
      const weekendLabel = hasWeekend ? '주말반(토·일)' : '요일 확인 필요'

      return {
        id: `work24_${id}`,
        title,
        institution,
        region,
        recruitPeriod: coursePeriod,
        coursePeriod,
        selfPayAmount: selfPay,
        weekendStatus,
        weekendLabel,
        url: link,
      }
    })

    if (params.weekendOnly) {
      courses.sort((a, b) =>
        a.weekendStatus === b.weekendStatus ? 0 : a.weekendStatus === 'weekend' ? -1 : 1
      )
    }

    return {
      available: courses.length > 0,
      officialSearchUrl: WORK24_OFFICIAL_TRAINING_URL,
      courses,
    }
  } catch (e) {
    return {
      available: false,
      reason: e instanceof Error ? e.message : '고용24 조회 실패',
      officialSearchUrl: WORK24_OFFICIAL_TRAINING_URL,
      courses: [],
    }
  }
}
