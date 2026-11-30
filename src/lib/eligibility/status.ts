export type ReceptionStatus =
  | 'open'
  | 'upcoming'
  | 'always'
  | 'closed'
  | 'check_org'

export type ApplicationType = 'new' | 'change' | 'stop' | 'unknown'

export interface StatusClassification {
  status: ReceptionStatus
  statusLabel: string
  applicationType: ApplicationType
  applicationTypeLabel: string | null
  /** '지금 신청 가능' 필터에 포함할지 여부 (신규 신청 가능한 접수 중/상시) */
  isNewApplyable: boolean
  periodDisplay: string
}

const STATUS_LABELS: Record<ReceptionStatus, string> = {
  open: '접수 중',
  upcoming: '접수 예정',
  always: '상시 신청',
  closed: '접수 종료',
  check_org: '기관 확인 필요',
}

/**
 * 한국 시간(KST, UTC+9) 기준 오늘 날짜를 YYYY-MM-DD 숫자로 반환합니다.
 */
export function getKstTodayString(now = new Date()): string {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

function toIsoDate(y: string, m: string, d: string): string | null {
  const year = parseInt(y, 10)
  const month = parseInt(m, 10)
  const day = parseInt(d, 10)
  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function parseExplicitDateRange(period: string): { start: string; end: string } | null {
  // 1) YYYY.MM.DD ~ YYYY.MM.DD / YYYY-MM-DD ~ YYYY-MM-DD / YYYY년 M월 D일 ~ YYYY년 M월 D일
  const fullRangeRe =
    /(\d{4})[.\-/년\s]+(\d{1,2})[.\-/월\s]+(\d{1,2})일?\s*[~～\-]\s*(\d{4})[.\-/년\s]+(\d{1,2})[.\-/월\s]+(\d{1,2})일?/
  const fullMatch = period.match(fullRangeRe)
  if (fullMatch) {
    const start = toIsoDate(fullMatch[1], fullMatch[2], fullMatch[3])
    const end = toIsoDate(fullMatch[4], fullMatch[5], fullMatch[6])
    if (start && end && start <= end) return { start, end }
    return null
  }

  // 2) YYYYMMDD ~ YYYYMMDD (기업마당 형식: 20260301 ~ 20260331)
  const compactRe = /(\d{4})(\d{2})(\d{2})\s*[~～\-]\s*(\d{4})(\d{2})(\d{2})/
  const compactMatch = period.match(compactRe)
  if (compactMatch) {
    const start = toIsoDate(compactMatch[1], compactMatch[2], compactMatch[3])
    const end = toIsoDate(compactMatch[4], compactMatch[5], compactMatch[6])
    if (start && end && start <= end) return { start, end }
    return null
  }

  return null
}

/**
 * 공고 제목·대상에서 신규/변경/중지 신청 유형을 구분합니다.
 */
export function detectApplicationType(title = '', target = ''): {
  applicationType: ApplicationType
  applicationTypeLabel: string | null
} {
  const combined = `${title} ${target}`

  if (/변경\s*신청/.test(title) || /중지\s*신청/.test(title)) {
    if (/중지\s*신청/.test(title)) {
      return { applicationType: 'stop', applicationTypeLabel: '중지 신청' }
    }
    return { applicationType: 'change', applicationTypeLabel: '변경 신청' }
  }

  if (/기존\s*(?:대상자|수혜자)만|변경신청을\s*원하는/.test(combined)) {
    return { applicationType: 'change', applicationTypeLabel: '변경 신청' }
  }

  if (/신규\s*신청|신규\s*모집/.test(combined)) {
    return { applicationType: 'new', applicationTypeLabel: '신규 신청' }
  }

  return { applicationType: 'unknown', applicationTypeLabel: null }
}

/**
 * 한국 시간 기준으로 접수 상태와 신청 유형을 판정합니다.
 */
export function classifyApplicationStatus(params: {
  period?: string
  periodType?: string
  title?: string
  target?: string
  now?: Date
}): StatusClassification {
  const rawPeriod = (params.period || '').trim()
  const periodType = (params.periodType || '').trim()
  const todayKst = getKstTodayString(params.now)

  const { applicationType, applicationTypeLabel } = detectApplicationType(
    params.title,
    params.target
  )

  let status: ReceptionStatus = 'check_org'

  // 1) 명시적 연도 포함 날짜 범위 우선 확인
  const range = rawPeriod ? parseExplicitDateRange(rawPeriod) : null
  if (range) {
    if (todayKst < range.start) {
      status = 'upcoming'
    } else if (todayKst > range.end) {
      status = 'closed'
    } else {
      status = 'open'
    }
  } else if (/마감|종료/.test(rawPeriod)) {
    status = 'closed'
  } else if (/상시|연중|수시/.test(rawPeriod) || /상시/.test(periodType)) {
    // 모호한 문구가 섞여있지 않은 경우 상시 신청
    if (/모집공고에\s*따름|별도\s*공고|추후\s*공고/.test(rawPeriod)) {
      status = 'check_org'
    } else {
      status = 'always'
    }
  } else {
    status = 'check_org'
  }

  // 변경·중지 신청은 신규 신청 가능 필터에서 제외
  const isNewApplyable =
    applicationType !== 'change' &&
    applicationType !== 'stop' &&
    (status === 'open' || status === 'always')

  return {
    status,
    statusLabel: STATUS_LABELS[status],
    applicationType,
    applicationTypeLabel,
    isNewApplyable,
    periodDisplay: rawPeriod || '기간 정보 없음 (기관 확인 필요)',
  }
}
