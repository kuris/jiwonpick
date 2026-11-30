import { evaluateAgeEligibility, type AgeFilter } from './age'
import type { RegionInfo } from './region'

export interface RecommendProfile {
  age?: string
  region?: string
  occupation?: string
  children?: string
  maritalStatus?: string
  specialConditions?: string[]
}

export type RecommendTier = 'matched' | 'region_only' | 'excluded'

export interface RecommendEvaluation {
  tier: RecommendTier
  reasons: string[]
  needsCheck: boolean
}

const AGE_GROUP_FILTERS: Record<string, AgeFilter> = {
  청소년: { min: 13, max: 18, label: '청소년 (13~18세)', isDecade: true, rawToken: '청소년' },
  '청년(19-34)': { min: 19, max: 34, label: '청년 (만 19~34세)', isDecade: true, rawToken: '청년' },
  '중장년(35-64)': { min: 35, max: 64, label: '중장년 (35~64세)', isDecade: true, rawToken: '중장년' },
  '노인(65+)': { min: 65, max: 120, label: '노인 (만 65세 이상)', isDecade: true, rawToken: '노인' },
}

const SCHOOL_ONLY_PATTERNS: Array<{ pattern: RegExp; allowedAges: string[] }> = [
  { pattern: /초등학생\s*(?:본인|전용|대상)?|초등학교\s*재학생/, allowedAges: ['청소년'] },
  { pattern: /중학생\s*(?:본인|전용|대상)?/, allowedAges: ['청소년'] },
  { pattern: /고등학생\s*(?:본인|전용|대상)?/, allowedAges: ['청소년'] },
  { pattern: /어르신\s*전용|경로우대|노인\s*전용/, allowedAges: ['노인(65+)'] },
]

/**
 * 맞춤 혜택 추천 시 공고가 선택한 조건(연령·지역·직업·자녀)과 충돌하는지 판정합니다.
 */
export function evaluateRecommendation(params: {
  title: string
  summary?: string
  target?: string
  regionInfo: RegionInfo
  profile: RecommendProfile
}): RecommendEvaluation {
  const { title, summary = '', target = '', regionInfo, profile } = params
  const fullText = `${title} ${summary} ${target}`
  const reasons: string[] = []
  let needsCheck = false

  // 1) 지역 판정
  let regionMatched = false
  if (profile.region) {
    if (regionInfo.sido && regionInfo.sido !== '전국' && regionInfo.sido !== profile.region) {
      return { tier: 'excluded', reasons: [], needsCheck: false }
    }
    if (regionInfo.sido === profile.region) {
      regionMatched = true
      reasons.push(`${profile.region} 거주 조건 일치`)
    } else if (regionInfo.sido === '전국') {
      regionMatched = true
      reasons.push('전국 신청 가능')
    }
  }

  // 2) 연령대 판정 (통합검색과 동일한 기준 + 학생/노인 전용 충돌 제외)
  let ageConflict = false
  if (profile.age) {
    const ageFilter = AGE_GROUP_FILTERS[profile.age]
    // 초등학생 전용 등 명백한 신분/연령 충돌 체크 (단, 보호자/부모/자녀 지원은 제외)
    for (const rule of SCHOOL_ONLY_PATTERNS) {
      if (
        rule.pattern.test(`${title} ${target}`) &&
        !/부모|보호자|자녀를\s*둔|양육/.test(target) &&
        !rule.allowedAges.includes(profile.age)
      ) {
        ageConflict = true
        break
      }
    }

    if (!ageConflict && ageFilter) {
      const ageEval = evaluateAgeEligibility(`${title} ${target}`, ageFilter)
      if (ageEval.status === 'mismatch') {
        ageConflict = true
      } else if (ageEval.status === 'matched' || ageEval.status === 'partial') {
        reasons.push(`${profile.age} 연령 조건 일치`)
      } else if (ageEval.status === 'no_limit') {
        reasons.push('연령 제한 없음')
      } else {
        needsCheck = true
      }
    }
  }

  if (ageConflict) {
    // 지역만 일치하는 경우에도 초등학생 전용 같은 명백한 충돌 공고는 제외
    return { tier: 'excluded', reasons: [], needsCheck: false }
  }

  // 3) 직업/상태 매칭 근거 확인
  if (profile.occupation) {
    const occKeywords =
      profile.occupation === '직장인'
        ? ['직장인', '근로자', '재직자']
        : profile.occupation === '무직/구직'
        ? ['구직', '취업', '실업']
        : [profile.occupation]

    if (occKeywords.some((k) => fullText.includes(k))) {
      reasons.push(`${profile.occupation} 대상 포함`)
    } else {
      needsCheck = true
    }
  }

  // 4) 자녀 조건 매칭 근거 확인
  if (profile.children === '2+' && /다자녀|다둥이|두\s*자녀|세\s*자녀/.test(fullText)) {
    reasons.push('다자녀 조건 포함')
  } else if (profile.children === '1' && /자녀|육아|양육|출산/.test(fullText)) {
    reasons.push('자녀·양육 지원 포함')
  }

  // 5) 혼인 여부(기혼/미혼) 판정
  if (profile.maritalStatus === 'single') {
    if (/신혼부부|난임부부|혼인신고|배우자\s*출산/.test(`${title} ${target}`) && !/미혼|1인가구/.test(fullText)) {
      return { tier: 'excluded', reasons: [], needsCheck: false }
    }
    if (/미혼|1인가구|단독가구/.test(fullText)) {
      reasons.push('미혼·1인가구 조건 포함')
    }
  } else if (profile.maritalStatus === 'married') {
    if (/미혼자만|미혼에\s*한함|미혼\s*한부모/.test(`${title} ${target}`)) {
      return { tier: 'excluded', reasons: [], needsCheck: false }
    }
    if (/신혼부부|부부|맞벌이|난임부부|출산|다자녀/.test(fullText)) {
      reasons.push('기혼·가족 대상 포함')
    }
  }

  // 6) 추가 가구·상황 조건 매칭
  if (profile.specialConditions && profile.specialConditions.length > 0) {
    const CONDITION_KEYWORDS: Record<string, { keywords: string[]; reason: string }> = {
      '1인가구': { keywords: ['1인가구', '1인 가구', '단독가구', '독거'], reason: '1인가구 조건 포함' },
      무주택: { keywords: ['무주택', '월세', '전세', '임대', '주거'], reason: '무주택·주거 조건 포함' },
      한부모: { keywords: ['한부모', '조손', '미혼모', '미혼부'], reason: '한부모·조손 조건 포함' },
      장애인: { keywords: ['장애인', '장애'], reason: '장애인 지원 포함' },
      다문화: { keywords: ['다문화', '결혼이민', '외국인'], reason: '다문화가족 지원 포함' },
      보훈: { keywords: ['보훈', '국가유공자', '유공자', '참전'], reason: '보훈·유공자 지원 포함' },
    }
    for (const cond of profile.specialConditions) {
      const rule = CONDITION_KEYWORDS[cond]
      if (rule && rule.keywords.some((k) => fullText.includes(k))) {
        reasons.push(rule.reason)
      }
    }
  }

  // 지역만 맞고 나머지 선택 조건(연령/직업/자녀/혼인/추가조건)의 직접적 일치 근거가 부족한 경우
  const nonRegionSelected = Boolean(
    profile.age ||
      profile.occupation ||
      profile.children ||
      profile.maritalStatus ||
      (profile.specialConditions && profile.specialConditions.length > 0)
  )
  const nonRegionReasons = reasons.filter(
    (r) => !r.includes('거주 조건 일치') && !r.includes('전국 신청 가능')
  )

  if (profile.region && regionMatched && nonRegionSelected && nonRegionReasons.length === 0) {
    return {
      tier: 'region_only',
      reasons,
      needsCheck: true,
    }
  }

  return {
    tier: 'matched',
    reasons,
    needsCheck,
  }
}
