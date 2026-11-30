import { getKstTodayString } from '@/lib/eligibility/status'
import type { CertificationSpec } from '@/lib/eligibility/cert'

export interface QnetScheduleItem {
  round: string
  docRegPeriod: string
  docExamDate: string
  docPassDate: string
  pracRegPeriod: string
  pracExamDate: string
  pracPassDate: string
  regStatus: 'open' | 'upcoming' | 'closed' | 'unannounced' | 'check_qnet'
  regStatusLabel: '접수 중' | '접수 예정' | '접수 종료' | '일정 미공개' | '큐넷에서 확인'
}

export interface QnetCertResult {
  cert: CertificationSpec
  available: boolean
  reason?: string
  dataReferenceDate?: string
  schedules: QnetScheduleItem[]
}

const QNET_SCHD_URL =
  'https://apis.data.go.kr/B490007/qualExamSchd/getQualExamSchdList'

const lastValidQnetCache = new Map<string, QnetScheduleItem[]>()

function formatYmd(raw?: string): string {
  const s = (raw || '').trim()
  if (/^\d{8}$/.test(s)) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`
  }
  return s
}

function classifyRegStatus(
  startRaw?: string,
  endRaw?: string,
  now = new Date()
): {
  regStatus: QnetScheduleItem['regStatus']
  regStatusLabel: QnetScheduleItem['regStatusLabel']
} {
  const start = formatYmd(startRaw)
  const end = formatYmd(endRaw)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    return { regStatus: 'unannounced', regStatusLabel: '일정 미공개' }
  }
  const today = getKstTodayString(now)
  if (today < start) return { regStatus: 'upcoming', regStatusLabel: '접수 예정' }
  if (today > end) return { regStatus: 'closed', regStatusLabel: '접수 종료' }
  return { regStatus: 'open', regStatusLabel: '접수 중' }
}

interface RawQnetItem {
  description?: string
  docRegStartDt?: string
  docRegEndDt?: string
  docExamStartDt?: string
  docExamEndDt?: string
  docPassDt?: string
  pracRegStartDt?: string
  pracRegEndDt?: string
  pracExamStartDt?: string
  pracExamEndDt?: string
  pracPassDt?: string
}

/**
 * 한국산업인력공단(큐넷) 국가자격 시험일정 조회 서비스(15074408)를 호출합니다.
 * 승인/키 오류 시 임의 일정을 채우지 않고 '큐넷에서 확인' 상태를 반환합니다.
 */
export async function fetchQnetSchedule(
  cert: CertificationSpec,
  now = new Date()
): Promise<QnetCertResult> {
  const serviceKey = process.env.QNET_API_KEY || process.env.DATA_GO_KR_SERVICE_KEY
  if (!serviceKey) {
    return {
      cert,
      available: false,
      reason: 'DATA_GO_KR_SERVICE_KEY / QNET_API_KEY 미설정',
      schedules: [],
    }
  }

  const implYy = getKstTodayString(now).slice(0, 4)

  try {
    const sp = new URLSearchParams({
      serviceKey: decodeURIComponent(serviceKey),
      numOfRows: '20',
      pageNo: '1',
      dataFormat: 'json',
      implYy,
      qualgbCd: 'T',
      jmCd: cert.jmCd,
    })

    const res = await fetch(`${QNET_SCHD_URL}?${sp}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) {
      const cached = lastValidQnetCache.get(cert.jmCd) || []
      return {
        cert,
        available: cached.length > 0,
        reason: `큐넷 시험일정 API 오류 (${res.status} - 공공데이터포털 15074408 활용신청 필요)`,
        schedules: cached,
      }
    }

    const json = await res.json()
    const rawItems: RawQnetItem[] = json?.body?.items || json?.items || []
    const schedules: QnetScheduleItem[] = rawItems.map((row) => {
      const docStatus = classifyRegStatus(row.docRegStartDt, row.docRegEndDt, now)
      const docRegPeriod =
        row.docRegStartDt && row.docRegEndDt
          ? `${formatYmd(row.docRegStartDt)} ~ ${formatYmd(row.docRegEndDt)}`
          : '일정 미공개'
      const docExamDate = row.docExamStartDt
        ? row.docExamEndDt && row.docExamEndDt !== row.docExamStartDt
          ? `${formatYmd(row.docExamStartDt)} ~ ${formatYmd(row.docExamEndDt)}`
          : formatYmd(row.docExamStartDt)
        : '일정 미공개'
      const pracRegPeriod =
        row.pracRegStartDt && row.pracRegEndDt
          ? `${formatYmd(row.pracRegStartDt)} ~ ${formatYmd(row.pracRegEndDt)}`
          : '일정 미공개'
      const pracExamDate = row.pracExamStartDt
        ? row.pracExamEndDt && row.pracExamEndDt !== row.pracExamStartDt
          ? `${formatYmd(row.pracExamStartDt)} ~ ${formatYmd(row.pracExamEndDt)}`
          : formatYmd(row.pracExamStartDt)
        : '일정 미공개'

      return {
        round: row.description || `${implYy}년 정시`,
        docRegPeriod,
        docExamDate,
        docPassDate: row.docPassDt ? formatYmd(row.docPassDt) : '일정 미공개',
        pracRegPeriod,
        pracExamDate,
        pracPassDate: row.pracPassDt ? formatYmd(row.pracPassDt) : '일정 미공개',
        regStatus: docStatus.regStatus,
        regStatusLabel: docStatus.regStatusLabel,
      }
    })

    if (schedules.length > 0) {
      lastValidQnetCache.set(cert.jmCd, schedules)
    }

    return {
      cert,
      available: schedules.length > 0,
      dataReferenceDate: getKstTodayString(now),
      schedules: schedules.length > 0 ? schedules : lastValidQnetCache.get(cert.jmCd) || [],
    }
  } catch (e) {
    const cached = lastValidQnetCache.get(cert.jmCd) || []
    return {
      cert,
      available: cached.length > 0,
      reason: e instanceof Error ? e.message : '큐넷 일정 조회 실패',
      schedules: cached,
    }
  }
}
