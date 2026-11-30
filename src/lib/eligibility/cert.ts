export type CertCategory =
  | 'IT·데이터'
  | '전기·설비'
  | '건설·안전·중장비'
  | '회계·사무'
  | '보건·복지·조리'

export interface CertificationSpec {
  id: string
  name: string
  jmCd: string
  qualgbCd?: 'T' | 'S'
  series: string
  category?: CertCategory
  aliases: string[]
  qnetInfoUrl: string
  qnetSelfCheckUrl: string
  eligibilitySummary: string
}

const QNET_SELF_CHECK_URL =
  'https://www.q-net.or.kr/anc001.do?id=anc00101&gSite=Q&gId='
const QNET_SEARCH_INFO_URL =
  'https://www.q-net.or.kr/crf005.do?id=crf00501&gSite=Q&gId='

export function getEligibilitySummaryBySeries(series: string): string {
  switch (series) {
    case '기술사':
      return '기사 취득 후 실무경력 4년, 산업기사 취득 후 5년, 기능사 취득 후 7년, 관련학과 대졸 후 실무 6년 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)'
    case '기능장':
      return '산업기사·기능사 취득 후 일정 실무경력, 또는 동일·유사직무 실무경력 9년 이상 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)'
    case '기사':
      return '관련학과 4년제 대학 졸업(예정), 동일·유사직무 실무경력 4년 이상, 산업기사 취득 후 실무 1년 이상, 기능사 취득 후 실무 3년 이상 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)'
    case '산업기사':
      return '관련학과 전문대학 졸업(예정), 동일·유사직무 실무경력 2년 이상, 기능사 취득 후 실무 1년 이상 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)'
    case '기능사':
      return '학력·경력·연령 제한 없이 누구나 응시 가능 (일부 종목은 결격사유 확인 필요)'
    default:
      return '종목별 응시자격(학력·경력·교육이수 등)이 다르므로 큐넷 또는 시행기관 공식 안내에서 확인이 필요합니다.'
  }
}

export function buildQnetInfoUrl(jmCd?: string): string {
  if (jmCd) {
    return `https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=${encodeURIComponent(jmCd)}`
  }
  return QNET_SEARCH_INFO_URL
}

export const CERTIFICATION_CATALOG: CertificationSpec[] = [
  // IT·데이터
  {
    id: 'info_proc_engineer',
    name: '정보처리기사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기사',
    category: 'IT·데이터',
    aliases: ['정보처리기사', '정처기'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기사'),
  },
  {
    id: 'info_proc_ind',
    name: '정보처리산업기사',
    jmCd: '',
    qualgbCd: 'T',
    series: '산업기사',
    category: 'IT·데이터',
    aliases: ['정보처리산업기사'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('산업기사'),
  },
  {
    id: 'bigdata_engineer',
    name: '빅데이터분석기사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기사',
    category: 'IT·데이터',
    aliases: ['빅데이터분석기사', '빅분기'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기사'),
  },
  {
    id: 'com_skill_1',
    name: '컴퓨터활용능력',
    jmCd: '',
    series: '대한상공회의소',
    category: 'IT·데이터',
    aliases: ['컴퓨터활용능력', '컴활', '컴활1급', '컴활2급', '컴퓨터활용능력1급', '컴퓨터활용능력2급'],
    qnetInfoUrl: 'https://license.korcham.net/',
    qnetSelfCheckUrl: 'https://license.korcham.net/',
    eligibilitySummary: '학력·경력 제한 없이 누구나 응시 가능 (대한상공회의소 주관 국가기술자격)',
  },
  {
    id: 'adsp',
    name: 'ADsP (데이터분석 준전문가)',
    jmCd: '',
    series: '국가공인민간',
    category: 'IT·데이터',
    aliases: ['ADsP', 'adsp', '데이터분석준전문가', '데이터분석 준전문가'],
    qnetInfoUrl: 'https://www.dataq.or.kr/',
    qnetSelfCheckUrl: 'https://www.dataq.or.kr/',
    eligibilitySummary: '학력·경력 제한 없이 누구나 응시 가능 (한국데이터산업진흥원 주관 국가공인 자격)',
  },
  {
    id: 'sqld',
    name: 'SQLD (SQL 개발자)',
    jmCd: '',
    series: '국가공인민간',
    category: 'IT·데이터',
    aliases: ['SQLD', 'sqld', 'SQL개발자', 'SQL 개발자'],
    qnetInfoUrl: 'https://www.dataq.or.kr/',
    qnetSelfCheckUrl: 'https://www.dataq.or.kr/',
    eligibilitySummary: '학력·경력 제한 없이 누구나 응시 가능 (한국데이터산업진흥원 주관 국가공인 자격)',
  },
  {
    id: 'gtq',
    name: 'GTQ (그래픽기술자격)',
    jmCd: '',
    series: '국가공인민간',
    category: 'IT·데이터',
    aliases: ['GTQ', 'gtq', '그래픽기술자격', '포토샵자격증'],
    qnetInfoUrl: 'https://license.kpc.or.kr/',
    qnetSelfCheckUrl: 'https://license.kpc.or.kr/',
    eligibilitySummary: '연령·학력·경력 제한 없이 누구나 응시 가능 (한국생산성본부 주관 국가공인 자격)',
  },

  // 전기·설비
  {
    id: 'elec_engineer',
    name: '전기기사',
    jmCd: '1150',
    qualgbCd: 'T',
    series: '기사',
    category: '전기·설비',
    aliases: ['전기기사', '전기 기사'],
    qnetInfoUrl: buildQnetInfoUrl('1150'),
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary:
      '관련학과 4년제 대학 졸업(예정), 동일·유사직무 실무경력 4년 이상, 전기산업기사 취득 후 실무 1년 이상, 전기기능사 취득 후 실무 3년 이상 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)',
  },
  {
    id: 'elec_ind_engineer',
    name: '전기산업기사',
    jmCd: '2150',
    qualgbCd: 'T',
    series: '산업기사',
    category: '전기·설비',
    aliases: ['전기산업기사', '전기 산업기사'],
    qnetInfoUrl: buildQnetInfoUrl('2150'),
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary:
      '관련학과 전문대학 졸업(예정), 동일·유사직무 실무경력 2년 이상, 전기기능사 취득 후 실무 1년 이상 등 (정확한 응시 가능 여부는 큐넷 응시자격 자가진단에서 확인 필요)',
  },
  {
    id: 'elec_craftsman',
    name: '전기기능사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기능사',
    category: '전기·설비',
    aliases: ['전기기능사', '전기 기능사'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기능사'),
  },
  {
    id: 'fire_elec_engineer',
    name: '소방설비기사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기사',
    category: '전기·설비',
    aliases: ['소방설비기사', '소방설비기사(전기)', '소방설비기사(기계)'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기사'),
  },

  // 건설·안전·중장비
  {
    id: 'ind_safety_engineer',
    name: '산업안전기사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기사',
    category: '건설·안전·중장비',
    aliases: ['산업안전기사'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기사'),
  },
  {
    id: 'arch_engineer',
    name: '건축기사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기사',
    category: '건설·안전·중장비',
    aliases: ['건축기사'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기사'),
  },
  {
    id: 'forklift_craftsman',
    name: '지게차운전기능사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기능사',
    category: '건설·안전·중장비',
    aliases: ['지게차운전기능사', '지게차 기능사', '지게차'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기능사'),
  },
  {
    id: 'excavator_craftsman',
    name: '굴착기운전기능사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기능사',
    category: '건설·안전·중장비',
    aliases: ['굴착기운전기능사', '굴삭기운전기능사', '굴착기'],
  qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기능사'),
  },
  {
    id: 'drone_pilot',
    name: '초경량비행장치 조종자 (드론)',
    jmCd: '',
    series: '국가자격',
    category: '건설·안전·중장비',
    aliases: ['드론자격증', '드론', '초경량비행장치'],
    qnetInfoUrl: 'https://www.kotsa.or.kr/',
    qnetSelfCheckUrl: 'https://www.kotsa.or.kr/',
    eligibilitySummary: '만 14세 이상, 지정 전문교육기관 비행경력(1종 20시간 등) 이수 시 응시 가능 (한국교통안전공단)',
  },

  // 회계·사무
  {
    id: 'comp_accounting',
    name: '전산회계',
    jmCd: '',
    series: '국가공인민간',
    category: '회계·사무',
    aliases: ['전산회계', '전산회계1급', '전산회계2급', '전산회계 1급', '전산회계 2급'],
    qnetInfoUrl: 'https://license.kacpta.or.kr/',
    qnetSelfCheckUrl: 'https://license.kacpta.or.kr/',
    eligibilitySummary: '학력·경력 제한 없이 누구나 응시 가능 (한국세무사회 주관 국가공인 자격)',
  },
  {
    id: 'comp_tax',
    name: '전산세무',
    jmCd: '',
    series: '국가공인민간',
    category: '회계·사무',
    aliases: ['전산세무', '전산세무1급', '전산세무2급', '전산세무 1급', '전산세무 2급'],
    qnetInfoUrl: 'https://license.kacpta.or.kr/',
    qnetSelfCheckUrl: 'https://license.kacpta.or.kr/',
    eligibilitySummary: '학력·경력 제한 없이 누구나 응시 가능 (한국세무사회 주관 국가공인 자격)',
  },
  {
    id: 'realtor',
    name: '공인중개사',
    jmCd: '',
    qualgbCd: 'S',
    series: '국가전문자격',
    category: '회계·사무',
    aliases: ['공인중개사'],
    qnetInfoUrl: 'https://www.q-net.or.kr/man001.do?gSite=L&gId=08',
    qnetSelfCheckUrl: 'https://www.q-net.or.kr/man001.do?gSite=L&gId=08',
    eligibilitySummary: '결격사유에 해당하지 않는 누구나 응시 가능 (큐넷 국가전문자격)',
  },

  // 보건·복지·조리
  {
    id: 'care_worker',
    name: '요양보호사',
    jmCd: '',
    series: '국가자격',
    category: '보건·복지·조리',
    aliases: ['요양보호사'],
    qnetInfoUrl: 'https://www.kuksiwon.or.kr/',
    qnetSelfCheckUrl: 'https://www.kuksiwon.or.kr/',
    eligibilitySummary: '지정 교육기관에서 표준교육과정(320시간 등, 자격 소지자 감면 가능) 이수 후 시험 응시 가능',
  },
  {
    id: 'social_worker',
    name: '사회복지사 1급',
    jmCd: '',
    qualgbCd: 'S',
    series: '국가전문자격',
    category: '보건·복지·조리',
    aliases: ['사회복지사 1급', '사회복지사1급', '사회복지사'],
    qnetInfoUrl: 'https://www.q-net.or.kr/man001.do?gSite=L&gId=22',
    qnetSelfCheckUrl: 'https://www.q-net.or.kr/man001.do?gSite=L&gId=22',
    eligibilitySummary: '사회복지사 2급 자격 취득(학력별 실무경력 요건 충족) 후 응시 가능 (큐넷 국가전문자격)',
  },
  {
    id: 'korean_cook',
    name: '한식조리기능사',
    jmCd: '',
    qualgbCd: 'T',
    series: '기능사',
    category: '보건·복지·조리',
    aliases: ['한식조리기능사', '조리기능사'],
    qnetInfoUrl: QNET_SEARCH_INFO_URL,
    qnetSelfCheckUrl: QNET_SELF_CHECK_URL,
    eligibilitySummary: getEligibilitySummaryBySeries('기능사'),
  },
  {
    id: 'barista',
    name: '바리스타',
    jmCd: '',
    series: '민간/직업훈련',
    category: '보건·복지·조리',
    aliases: ['바리스타', '바리스타2급', '바리스타1급'],
    qnetInfoUrl: 'https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf2.do',
    qnetSelfCheckUrl: 'https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf2.do',
    eligibilitySummary: '별도 학력·경력 제한 없이 교육 이수 및 실기·필기 평가로 취득 가능 (국민내일배움카드 국비훈련 다수)',
  },
]

export interface ParsedCertQuery {
  cert: CertificationSpec | null
  weekendOnly: boolean
  isCertOrFeeQuery: boolean
  extractedCertName: string | null
  remainingWithoutCert: string
}

const CERT_SUFFIX_REGEX =
  /([가-힣A-Za-z0-9]+(?:기술사|기능장|산업기사|기사|기능사|관리사|지도사|평가사|중개사|보호사|복지사|상담사|조리사|미용사|면허))/

const NOISE_FOR_CERT_EXTRACTION =
  /(?:40대|20대|30대|50대|60대|청년|중장년|직장인|취준생|대학생|구직자|자격증|응시료|국가기술자격|국비지원|직업훈련|내일배움카드|국민내일배움카드|시험일정|일정|지원사업|지원|주말반|주말|야간반|야간|평일반|평일|찾기|추천|안내|어떻게|방법)/g

export function inferSeriesFromName(name: string): string {
  if (/기술사/.test(name)) return '기술사'
  if (/기능장/.test(name)) return '기능장'
  if (/산업기사/.test(name)) return '산업기사'
  if (/기사/.test(name)) return '기사'
  if (/기능사/.test(name)) return '기능사'
  if (/중개사|복지사|감정평가사|노무사|세무사|관세사/.test(name)) return '국가전문자격'
  return '자격·훈련'
}

/**
 * 검색어에서 자격증 종목, 주말반, 자격증·응시료·훈련 키워드를 추출합니다.
 */
export function parseCertQuery(rawQuery: string): ParsedCertQuery {
  const trimmed = rawQuery.trim()
  const weekendOnly = /주말반|주말/.test(trimmed)
  let working = trimmed.replace(/주말반|주말/g, ' ').replace(/\s+/g, ' ').trim()

  // 긴 alias를 먼저 검사해 산업기사 등이 기사와 섞이지 않도록 함
  const sortedEntries = CERTIFICATION_CATALOG.flatMap((spec) =>
    spec.aliases.map((alias) => ({ spec, alias }))
  ).sort((a, b) => b.alias.length - a.alias.length)

  let matchedCert: CertificationSpec | null = null
  for (const { spec, alias } of sortedEntries) {
    if (working.includes(alias)) {
      matchedCert = spec
      working = working.replace(alias, ' ').replace(/\s+/g, ' ').trim()
      break
    }
  }

  let extractedCertName: string | null = matchedCert?.name || null
  if (!extractedCertName) {
    const suffixMatch = working.match(CERT_SUFFIX_REGEX)
    if (suffixMatch) {
      extractedCertName = suffixMatch[1]
    }
  }

  const hasCertKeywords =
    /(?:자격증|응시료|국가기술자격|국비지원|직업훈련|내일배움|시험일정)/.test(trimmed) ||
    Boolean(extractedCertName)

  if (!extractedCertName && hasCertKeywords) {
    const cleaned = working
      .replace(NOISE_FOR_CERT_EXTRACTION, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (cleaned.length >= 2) {
      extractedCertName = cleaned
    }
  }

  return {
    cert: matchedCert,
    weekendOnly,
    isCertOrFeeQuery: Boolean(matchedCert) || hasCertKeywords,
    extractedCertName,
    remainingWithoutCert: working,
  }
}

export type FeeSupportMatchBadge = string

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
    return `${params.certName} 지원 대상`
  }
  if (/(?:국가기술자격|자격증|자격시험|어학|응시료)/.test(combined)) {
    return '지원 대상 시험 확인 필요'
  }
  return null
}
