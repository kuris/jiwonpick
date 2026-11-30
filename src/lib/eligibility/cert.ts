export interface CertificationSpec {
  id: string
  name: string
  jmCd: string
  series: '기사' | '산업기사' | '기능사'
  aliases: string[]
  qnetInfoUrl: string
  qnetSelfCheckUrl: string
  eligibilitySummary: string
}

export const CERTIFICATION_CATALOG: CertificationSpec[] = [
  {
    id: 'elec_engineer',
    name: '전기기사',
    jmCd: '1150',
    series: '기사',
    aliases: ['전기기사', '전기 기사'],
    qnetInfoUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1150',
    qnetSelfCheckUrl: 'https://www.q-net.or.kr/anc001.do?id=anc00101&gSite=Q&gId=',
    eligibilitySummary:
      '관련학과 4년제 대학 졸업(예정), 동일·유사직무 실무경력 4년 이상, 전기산업기사 취득 후 실무 1년 이상, 전기기능사 취득 후 실무 3년 이상 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)',
  },
  {
    id: 'elec_ind_engineer',
    name: '전기산업기사',
    jmCd: '2150',
    series: '산업기사',
    aliases: ['전기산업기사', '전기 산업기사'],
    qnetInfoUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=2150',
    qnetSelfCheckUrl: 'https://www.q-net.or.kr/anc001.do?id=anc00101&gSite=Q&gId=',
    eligibilitySummary:
      '관련학과 전문대학 졸업(예정), 동일·유사직무 실무경력 2년 이상, 전기기능사 취득 후 실무 1년 이상 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)',
  },
]

export interface ParsedCertQuery {
  cert: CertificationSpec | null
  weekendOnly: boolean
  isCertOrFeeQuery: boolean
  remainingWithoutCert: string
}

/**
 * 검색어에서 자격증 종목(전기기사/전기산업기사 구분), 주말반, 자격증·응시료 키워드를 추출합니다.
 */
export function parseCertQuery(rawQuery: string): ParsedCertQuery {
  const trimmed = rawQuery.trim()
  const weekendOnly = /주말반|주말/.test(trimmed)
  let working = trimmed.replace(/주말반|주말/g, ' ').replace(/\s+/g, ' ').trim()

  // 긴 이름(전기산업기사)을 먼저 검사해 전기기사와 섞이지 않도록 함
  const sortedCatalog = [...CERTIFICATION_CATALOG].sort(
    (a, b) => b.name.length - a.name.length
  )

  let matchedCert: CertificationSpec | null = null
  for (const spec of sortedCatalog) {
    for (const alias of spec.aliases) {
      if (working.includes(alias)) {
        matchedCert = spec
        working = working.replace(alias, ' ').replace(/\s+/g, ' ').trim()
        break
      }
    }
    if (matchedCert) break
  }

  const isCertOrFeeQuery =
    Boolean(matchedCert) || /(?:자격증|응시료|국가기술자격|국비지원|직업훈련)/.test(trimmed)

  return {
    cert: matchedCert,
    weekendOnly,
    isCertOrFeeQuery,
    remainingWithoutCert: working,
  }
}

export type FeeSupportMatchBadge = '전기기사 지원 대상' | '지원 대상 시험 확인 필요'

/**
 * 지원사업 문구에서 해당 자격증 시험 지원 여부를 판정합니다.
 */
export function evaluateCertFeeSupport(params: {
  title: string
  target?: string
  summary?: string
  certName?: string
}): FeeSupportMatchBadge | null {
  const combined = `${params.title} ${params.target || ''} ${params.summary || ''}`
  if (params.certName && combined.includes(params.certName)) {
    return `${params.certName} 지원 대상` as FeeSupportMatchBadge
  }
  if (/(?:국가기술자격|자격증|자격시험|어학|응시료)/.test(combined)) {
    return '지원 대상 시험 확인 필요'
  }
  return null
}
