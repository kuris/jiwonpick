export interface AgeFilter {
  min: number
  max: number
  label: string
  isDecade: boolean
  rawToken: string
}

export type AgeMatchStatus = 'matched' | 'partial' | 'no_limit' | 'unknown' | 'mismatch'

export interface AgeEvaluation {
  status: AgeMatchStatus
  /** 실제 공고에서 확인된 신청자 연령 범위 설명 (예: '만 35~49세', '만 65세 이하') */
  detectedRangeLabel?: string
  /** 40대 등 범위 검색 시 일부만 해당하는 경우의 실제 일치 범위 */
  partialRangeLabel?: string
  /** 사용자에게 보여줄 상태 라벨 */
  badgeLabel: string
}

interface AgeRange {
  min: number
  max: number
  label: string
}

const REGION_ALIAS_MAP: Record<string, string> = {
  서울: '서울', 서울특별시: '서울', 서울시: '서울',
  부산: '부산', 부산광역시: '부산', 부산시: '부산',
  대구: '대구', 대구광역시: '대구', 대구시: '대구',
  인천: '인천', 인천광역시: '인천', 인천시: '인천',
  광주: '광주', 광주광역시: '광주', 광주시: '광주',
  대전: '대전', 대전광역시: '대전', 대전시: '대전',
  울산: '울산', 울산광역시: '울산', 울산시: '울산',
  세종: '세종', 세종특별자치시: '세종', 세종시: '세종',
  경기: '경기', 경기도: '경기',
  강원: '강원', 강원도: '강원', 강원특별자치도: '강원',
  충북: '충북', 충청북도: '충북',
  충남: '충남', 충청남도: '충남',
  전북: '전북', 전라북도: '전북', 전북특별자치도: '전북',
  전남: '전남', 전라남도: '전남',
  경북: '경북', 경상북도: '경북',
  경남: '경남', 경상남도: '경남',
  제주: '제주', 제주도: '제주', 제주특별자치도: '제주',
}

export interface ParsedSearchQuery {
  rawQuery: string
  ageFilter: AgeFilter | null
  regionFilter: string | null
  sigunguFilter: string | null
  thisWeekFilter: boolean
  freeOnlyFilter: boolean
  remainingKeywords: string[]
}

/**
 * 검색어에서 나이 조건('40세', '만 40세', '40살', '40대'), 지역/시군구, 주간/무료 조건, 나머지 키워드를 분리합니다.
 */
export function parseSearchQuery(rawQuery: string): ParsedSearchQuery {
  let working = rawQuery.trim()
  let ageFilter: AgeFilter | null = null
  let thisWeekFilter = false
  let freeOnlyFilter = false

  if (/이번\s*주/.test(working)) {
    thisWeekFilter = true
    working = working.replace(/이번\s*주/g, ' ').trim()
  }

  // 1) '40대' (10대~90대)
  const decadeMatch = working.match(/(?:^|\s)([1-9]0)\s*대(?=\s|$)/)
  if (decadeMatch) {
    const base = parseInt(decadeMatch[1], 10)
    ageFilter = {
      min: base,
      max: base + 9,
      label: `${base}대 (${base}~${base + 9}세)`,
      isDecade: true,
      rawToken: decadeMatch[0].trim(),
    }
    working = working.replace(decadeMatch[0], ' ').trim()
  }

  // 2) '만 40세', '40세', '40 세', '40살'
  if (!ageFilter) {
    const singleAgeMatch = working.match(/(?:^|\s)(?:만\s*)?(\d{1,3})\s*(?:세|살)(?=\s|$)/)
    if (singleAgeMatch) {
      const age = parseInt(singleAgeMatch[1], 10)
      if (age >= 0 && age <= 120) {
        ageFilter = {
          min: age,
          max: age,
          label: `만 ${age}세`,
          isDecade: false,
          rawToken: singleAgeMatch[0].trim(),
        }
        working = working.replace(singleAgeMatch[0], ' ').trim()
      }
    }
  }

  // 3) 지역(시도/시군구) 및 무료 키워드 추출
  const tokens = working.split(/\s+/).filter(Boolean)
  let regionFilter: string | null = null
  let sigunguFilter: string | null = null
  const remainingKeywords: string[] = []

  for (const token of tokens) {
    if (token === '무료') {
      freeOnlyFilter = true
      continue
    }
    const normalizedRegion = REGION_ALIAS_MAP[token]
    if (!regionFilter && normalizedRegion) {
      regionFilter = normalizedRegion
    } else if (!sigunguFilter && /^[가-힣]{1,6}(?:구|군|시)$/.test(token)) {
      sigunguFilter = token
    } else {
      remainingKeywords.push(token)
    }
  }

  return {
    rawQuery: rawQuery.trim(),
    ageFilter,
    regionFilter,
    sigunguFilter,
    thisWeekFilter,
    freeOnlyFilter,
    remainingKeywords,
  }
}

const CHILD_CONTEXT_RE =
  /(?:자녀|아동|영아|유아|신생아|태아|출생아|미성년|초등학생|중학생|고등학생|어린이|아이를?\s*둔|양육|보육|출산|손자|손녀|부양가족)/

const NON_AGE_UNIT_RE =
  /(?:원|만원|억원|천원|명|인|가구|세대|년|개월|일|회|차|%|퍼센트|점|시간|평|㎡)/

/**
 * 문맥상 신청자 본인의 나이가 아닌 경우(자녀 나이, 금액, 인원, 기간 등)를 걸러냅니다.
 */
function isChildOrNonApplicantContext(text: string, matchIndex: number, matchLength: number): boolean {
  const before = text.slice(Math.max(0, matchIndex - 22), matchIndex)
  const after = text.slice(matchIndex + matchLength, Math.min(text.length, matchIndex + matchLength + 24))

  // 바로 뒤에 비연령 단위가 붙으면 제외 (단, '세', '살'은 이미 매칭에 포함됨)
  if (new RegExp(`^\\s*${NON_AGE_UNIT_RE.source}`).test(after)) {
    return true
  }

  // '만 12세 이하 자녀', '만 6세 미만 아동', '자녀(만 18세 이하)' 등 자녀/아동 조건 문맥 제외
  if (CHILD_CONTEXT_RE.test(after)) {
    // 단, "보호자"나 "부모"가 앞에 있더라도 "만 12세 이하 자녀를 둔 보호자"는 자녀 조건임
    return true
  }
  if (/(?:자녀|아동|영유아|출생아|미성년자녀|부양가족)[\s(,:·]*(?:가|이|의|는|은)?\s*$/.test(before)) {
    return true
  }

  return false
}

/**
 * 공고 텍스트에서 신청자 본인의 연령 조건 범위를 추출합니다.
 */
export function extractApplicantAgeConstraints(text: string): {
  ranges: AgeRange[]
  explicitNoLimit: boolean
} {
  if (!text) return { ranges: [], explicitNoLimit: false }

  const explicitNoLimit = /(?:연령\s*제한\s*없음|연령\s*무관|나이\s*제한\s*없음|누구든지\s*가능|전\s*연령)/.test(text)
  const ranges: AgeRange[] = []
  const consumedSpans: Array<[number, number]> = []

  const isConsumed = (start: number, end: number) =>
    consumedSpans.some(([s, e]) => start < e && end > s)

  // 1) 범위형: 만 35~49세, 19~34세 이하, 만 19세~만 34세
  const rangeRe =
    /(?:만\s*)?(\d{1,3})\s*(?:세|살)?\s*[~～\-〜]\s*(?:만\s*)?(\d{1,3})\s*(?:세|살)(?:\s*(이하|미만))?/g
  for (const m of text.matchAll(rangeRe)) {
    const start = m.index ?? 0
    const end = start + m[0].length
    if (isConsumed(start, end)) continue
    if (isChildOrNonApplicantContext(text, start, m[0].length)) continue

    const min = parseInt(m[1], 10)
    let max = parseInt(m[2], 10)
    if (m[3] === '미만') max -= 1
    if (min <= max && min >= 0 && max <= 120) {
      ranges.push({ min, max, label: `만 ${min}~${max}세` })
      consumedSpans.push([start, end])
    }
  }

  // 2) 단일 경계형: 만 40세 이상 / 이하 / 미만 / 초과
  const boundRe = /(?:만\s*)?(\d{1,3})\s*(?:세|살)\s*(이상|이하|미만|초과)/g
  for (const m of text.matchAll(boundRe)) {
    const start = m.index ?? 0
    const end = start + m[0].length
    if (isConsumed(start, end)) continue
    if (isChildOrNonApplicantContext(text, start, m[0].length)) continue

    const val = parseInt(m[1], 10)
    if (val < 0 || val > 120) continue
    const op = m[2]

    if (op === '이상') {
      ranges.push({ min: val, max: 120, label: `만 ${val}세 이상` })
    } else if (op === '초과') {
      ranges.push({ min: val + 1, max: 120, label: `만 ${val + 1}세 이상` })
    } else if (op === '이하') {
      ranges.push({ min: 0, max: val, label: `만 ${val}세 이하` })
    } else if (op === '미만') {
      ranges.push({ min: 0, max: Math.max(0, val - 1), label: `만 ${val}세 미만` })
    }
    consumedSpans.push([start, end])
  }

  return { ranges, explicitNoLimit }
}

export function hasExtraQualificationRequirements(text: string): boolean {
  if (!text) return false
  return /(?:소득|중위소득|재산|자산|업력|사업장|매출|청약통장|출생연도|무주택|건강보험료)/.test(
    text
  )
}

/**
 * 공고의 연령 조건과 사용자 나이 조건을 비교합니다.
 */
export function evaluateAgeEligibility(text: string, ageFilter: AgeFilter): AgeEvaluation {
  const { ranges, explicitNoLimit } = extractApplicantAgeConstraints(text)

  if (ranges.length === 0) {
    if (explicitNoLimit) {
      return {
        status: 'no_limit',
        detectedRangeLabel: '연령 제한 없음',
        badgeLabel: '연령 제한 없음',
      }
    }
    return {
      status: 'unknown',
      badgeLabel: '연령 조건 확인 필요',
    }
  }

  // 여러 연령 구간 중 하나라도 사용자 나이 조건과 겹치는지 판정
  let bestOverlap: { min: number; max: number; rangeLabel: string } | null = null

  for (const r of ranges) {
    const overlapMin = Math.max(r.min, ageFilter.min)
    const overlapMax = Math.min(r.max, ageFilter.max)
    if (overlapMin <= overlapMax) {
      bestOverlap = { min: overlapMin, max: overlapMax, rangeLabel: r.label }
      break
    }
  }

  if (!bestOverlap) {
    return {
      status: 'mismatch',
      detectedRangeLabel: ranges.map((r) => r.label).join(', '),
      badgeLabel: `대상 연령 아님 (${ranges[0].label})`,
    }
  }

  // 40대(40~49세)처럼 범위 검색인데 공고가 일부 구간(예: 45~49세)만 포함하는 경우
  if (
    ageFilter.isDecade &&
    (bestOverlap.min > ageFilter.min || bestOverlap.max < ageFilter.max)
  ) {
    const partialLabel =
      bestOverlap.min === bestOverlap.max
        ? `만 ${bestOverlap.min}세`
        : `만 ${bestOverlap.min}~${bestOverlap.max}세`
    return {
      status: 'partial',
      detectedRangeLabel: bestOverlap.rangeLabel,
      partialRangeLabel: partialLabel,
      badgeLabel: `일부 연령 일치 (${partialLabel})`,
    }
  }

  return {
    status: 'matched',
    detectedRangeLabel: bestOverlap.rangeLabel,
    badgeLabel: `${ageFilter.isDecade ? ageFilter.label : ageFilter.label} 조건 일치 (${bestOverlap.rangeLabel})`,
  }
}
