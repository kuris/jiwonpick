import { NextRequest, NextResponse } from 'next/server'
import { fetchGov24Services } from '@/lib/api/gov24'
import { fetchBizinfoPrograms } from '@/lib/api/bizinfo'
import { fetchKosafPrograms } from '@/lib/api/kosaf'
import { fetchSswisResources } from '@/lib/api/sswis'
import {
  doesEventOverlapWeek,
  fetchSeoulCulturalEvents,
} from '@/lib/api/seoulEvents'
import { fetchQnetSchedule, resolveQnetCertification } from '@/lib/api/qnet'
import { fetchWork24Trainings } from '@/lib/api/work24'
import {
  evaluateCertFeeSupport,
  parseCertQuery,
  type FeeSupportMatchBadge,
} from '@/lib/eligibility/cert'
import {
  evaluateAgeEligibility,
  hasExtraQualificationRequirements,
  parseSearchQuery,
  type AgeEvaluation,
} from '@/lib/eligibility/age'
import {
  classifyApplicationStatus,
  type StatusClassification,
} from '@/lib/eligibility/status'
import {
  extractRegionInfo,
  matchesRegionFilter,
  type RegionInfo,
} from '@/lib/eligibility/region'
import { resolveOfficialLink, type OfficialLinkInfo } from '@/lib/eligibility/links'
import {
  evaluateRecommendation,
  type RecommendTier,
} from '@/lib/eligibility/recommend'

export type ItemType = 'benefit' | 'scholarship' | 'welfare' | 'culture' | 'cert'

interface SearchItem {
  id: string
  source: 'gov24' | 'bizinfo' | 'kosaf' | 'sswis' | 'seoul'
  sourceName: string
  itemType: ItemType
  title: string
  summary?: string
  target?: string
  criteria?: string
  organization?: string
  orgType?: string
  period?: string
  periodType?: string
  category?: string
  amount?: string
  place?: string
  isFree?: boolean
  isLoan?: boolean
  dataReferenceDate?: string
  method?: string
  url?: string
  officialLink: OfficialLinkInfo | null
  regionInfo: RegionInfo
  statusInfo: StatusClassification
  ageEval?: AgeEvaluation
  hasExtraRequirements?: boolean
  matchReasons?: string[]
  feeSupportBadge?: FeeSupportMatchBadge | null
  recommendTier?: RecommendTier
  recommendReasons?: string[]
  recommendNeedsCheck?: boolean
}

const KEYWORD_SYNONYMS: Record<string, string[]> = {
  직장인: ['근로자', '재직자', '근로'],
  자영업자: ['자영업', '소상공인'],
  구직: ['구직', '취업', '실업'],
  농어업인: ['농업', '어업', '농어업'],
  예비창업자: ['예비창업', '창업'],
  창업지원금: ['창업지원', '창업자금', '창업'],
  노인: ['노인', '어르신', '고령'],
  중장년: ['중장년', '신중년', '재취업'],
  주거: ['주거', '전세', '월세', '임대', '주택'],
  교육: ['교육', '장학', '훈련'],
  생활비: ['생활', '생계', '수당'],
}

function expandTokens(tokens: string[]): string[] {
  const expanded = new Set<string>()
  for (const token of tokens) {
    expanded.add(token)
    const synonyms = KEYWORD_SYNONYMS[token]
    if (synonyms) {
      for (const s of synonyms) expanded.add(s)
    }
  }
  return Array.from(expanded).slice(0, 6)
}

function countTokenMatches(item: SearchItem, tokens: string[]): number {
  if (tokens.length === 0) return 0
  const haystack = [
    item.title,
    item.summary,
    item.target,
    item.organization,
    item.category,
    item.place,
    item.regionInfo.displayLabel,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return tokens.reduce((score, token) => {
    const candidates = [token, ...(KEYWORD_SYNONYMS[token] || [])]
    const matched = candidates.some((term) => haystack.includes(term.toLowerCase()))
    return matched ? score + 1 : score
  }, 0)
}

const LOW_INCOME_RE =
  /(?:저소득|기초생활|생계급여|의료급여|주거급여|교육급여|차상위|수급자|한부모|조손)/

function matchesIncomeLevel(item: SearchItem, selectedPct: number): boolean {
  const haystack = [item.title, item.summary, item.target, item.criteria]
    .filter(Boolean)
    .join(' ')

  // 1) '중위소득 N%'가 명시된 경우: 사용자 소득 %가 기준 이하(selectedPct <= N)면 해당
  const pctMatches = Array.from(haystack.matchAll(/중위소득\s*(\d{2,3})\s*%/g))
  if (pctMatches.length > 0) {
    return pctMatches.some((m) => selectedPct <= parseInt(m[1], 10))
  }

  // 2) 퍼센트 미명시 저소득·기초·차상위 공고 (100% 이하 선택 시 포함)
  if (selectedPct <= 100 && LOW_INCOME_RE.test(haystack)) {
    if (selectedPct <= 50) {
      return /(?:기초생활|생계급여|의료급여|주거급여|교육급여|차상위|저소득|수급자)/.test(haystack)
    }
    return true
  }

  return false
}

const AGE_STATUS_PRIORITY: Record<AgeEvaluation['status'], number> = {
  matched: 0,
  partial: 1,
  no_limit: 2,
  unknown: 3,
  mismatch: 4,
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawQ = searchParams.get('q')?.trim() || ''
  const explicitRegion = searchParams.get('region')?.trim() || ''
  const onlyApplyable = searchParams.get('onlyApplyable') === 'true'
  const incomeLevelParam = searchParams.get('incomeLevel')?.trim() || (searchParams.get('lowIncome') === 'true' ? '90' : '')
  const selectedIncomePct = incomeLevelParam ? parseInt(incomeLevelParam, 10) : null
  const source = searchParams.get('source') || 'all'
  const typeFilter = (searchParams.get('type') || 'all') as 'all' | ItemType
  const page = parseInt(searchParams.get('page') || '1', 10)

  const recMode = searchParams.get('mode') === 'recommend'
  const recAge = searchParams.get('age')?.trim() || ''
  const recOccupation = searchParams.get('occupation')?.trim() || ''
  const recChildren = searchParams.get('children')?.trim() || ''
  const recMarital = searchParams.get('maritalStatus')?.trim() || ''
  const recSpecial = (searchParams.get('special')?.trim() || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const parsedCert = parseCertQuery(rawQ)
  const parsed = parseSearchQuery(
    parsedCert.cert ? parsedCert.remainingWithoutCert : rawQ
  )
  const activeRegion = explicitRegion || parsed.regionFilter || ''
  const activeSigungu = parsed.sigunguFilter || ''
  const tokens = parsed.remainingKeywords.slice(0, 5)

  const isScholarshipQuery =
    typeFilter === 'scholarship' ||
    tokens.some((t) => /장학|학자금/.test(t))
  const isPrivateScholarshipQuery = rawQ.includes('민간') && isScholarshipQuery
  const isCultureQuery =
    typeFilter === 'culture' ||
    parsed.thisWeekFilter ||
    parsed.freeOnlyFilter ||
    tokens.some((t) => /행사|공연|전시|문화|체험/.test(t))
  const isWelfareQuery =
    typeFilter === 'welfare' ||
    tokens.some((t) => /복지|자원|시설/.test(t))

  const isBroadAgeOnly = Boolean(parsed.ageFilter) && tokens.length === 0
  const fetchKeywords =
    parsedCert.cert || parsedCert.isCertOrFeeQuery
      ? ['자격증', '응시료', ...expandTokens(tokens)].slice(0, 5)
      : tokens.length > 0
      ? expandTokens(tokens)
    : selectedIncomePct !== null
    ? ['중위소득', '저소득']
    : activeSigungu
    ? [activeSigungu]
    : activeRegion
    ? [activeRegion]
    : ['']

  const sourceStatus: Record<string, { available: boolean; reason?: string }> = {}

  try {
    const itemMap = new Map<string, SearchItem>()
    const tasks: Promise<void>[] = []

    const addGov24Items = (list: Awaited<ReturnType<typeof fetchGov24Services>>['data']) => {
      for (const item of list) {
        const id = `gov24_${item.서비스ID}`
        if (itemMap.has(id)) continue
        const title = item.서비스명
        const summary = item.서비스목적요약 || item.지원내용
        const target = item.지원대상
        const organization = item.소관기관명
        const period = item.신청기한
        const officialLink = resolveOfficialLink({
          directApplyUrl: item.온라인신청사이트URL,
          detailUrl: item.상세조회URL,
        })
        itemMap.set(id, {
          id,
          source: 'gov24',
          sourceName: '행정안전부 공공서비스',
          itemType: 'benefit',
          title,
          summary,
          target,
          criteria: item.선정기준,
          organization,
          orgType: item.소관기관유형,
          period,
          periodType: item.신청기한유형,
          method: item.신청방법,
          url: officialLink?.url,
          officialLink,
          regionInfo: extractRegionInfo({
            organization,
            orgType: item.소관기관유형,
            title,
            target,
          }),
          statusInfo: classifyApplicationStatus({
            period,
            periodType: item.신청기한유형,
            title,
            target,
          }),
        })
      }
    }

    const addBizinfoItems = (list: Awaited<ReturnType<typeof fetchBizinfoPrograms>>) => {
      for (const item of list) {
        const id = `bizinfo_${item.pblancId}`
        if (itemMap.has(id)) continue
        const title = item.pblancNm
        const summary = item.bsnsSumryCn
        const target = item.trgetNm
        const organization = item.jrsdInsttNm || item.excInsttNm
        const period = item.reqstBeginEndDe
        const officialLink = resolveOfficialLink({
          announcementUrl: item.pblancUrl,
        })
        itemMap.set(id, {
          id,
          source: 'bizinfo',
          sourceName: '기업마당',
          itemType: 'benefit',
          title,
          summary,
          target,
          organization,
          period,
          category: item.pldirSportRealmLclasCodeNm,
          url: officialLink?.url,
          officialLink,
          regionInfo: extractRegionInfo({ organization, title, target }),
          statusInfo: classifyApplicationStatus({ period, title, target }),
        })
      }
    }

    // 1) 정부24 & 기업마당
    const includeGovBiz =
      typeFilter === 'all' || typeFilter === 'benefit' || typeFilter === 'cert'

    if (includeGovBiz && (source === 'all' || source === 'gov24')) {
      if (isBroadAgeOnly || recMode) {
        for (const p of [1, 2, 3]) {
          tasks.push(
            fetchGov24Services({ page: p, perPage: 100 })
              .then((res) => addGov24Items(res.data))
              .catch((e) => console.error(`Gov24 broad fetch error (p=${p}):`, e))
          )
        }
      }
      if (!isBroadAgeOnly) {
        const perPage = fetchKeywords.length > 1 ? 30 : 50
        for (const term of fetchKeywords) {
          tasks.push(
            fetchGov24Services({ page, perPage, keyword: term || undefined })
              .then((res) => addGov24Items(res.data))
              .catch((e) => console.error(`Gov24 fetch error (${term}):`, e))
          )
        }
      }
    }

    if (includeGovBiz && (source === 'all' || source === 'bizinfo')) {
      if (isBroadAgeOnly || recMode) {
        tasks.push(
          fetchBizinfoPrograms({ page: 1, pageSize: 100 })
            .then((res) => addBizinfoItems(res))
            .catch((e) => console.error('Bizinfo broad fetch error:', e))
        )
      } else {
        const pageSize = fetchKeywords.length > 1 ? 30 : 50
        for (const term of fetchKeywords) {
          tasks.push(
            fetchBizinfoPrograms({ page, pageSize, keyword: term || undefined })
              .then((res) => addBizinfoItems(res))
              .catch((e) => console.error(`Bizinfo fetch error (${term}):`, e))
          )
        }
      }
    }

    // 2) 한국장학재단 학자금지원정보
    if (
      (typeFilter === 'all' || typeFilter === 'scholarship') &&
      (source === 'all' || source === 'kosaf')
    ) {
      tasks.push(
        fetchKosafPrograms().then((res) => {
          sourceStatus.kosaf = { available: res.available, reason: res.reason }
          for (const item of res.items) {
            const officialLink = resolveOfficialLink({
              announcementUrl: item.url || 'https://www.kosaf.go.kr',
            })
            itemMap.set(item.id, {
              id: item.id,
              source: 'kosaf',
              sourceName: '한국장학재단',
              itemType: 'scholarship',
              title: item.productName,
              summary: [item.target, item.amount ? `지원금액: ${item.amount}` : '']
                .filter(Boolean)
                .join(' · '),
              target: item.target,
              organization: item.organization,
              period: item.period,
              category: item.badgeLabel,
              amount: item.amount,
              isLoan: item.isLoan,
              dataReferenceDate: item.dataReferenceDate,
              url: officialLink?.url,
              officialLink,
              regionInfo: extractRegionInfo({
                organization: item.organization,
                orgType: item.orgType,
                title: item.productName,
                target: item.target,
              }),
              statusInfo: classifyApplicationStatus({
                period: item.period,
                title: item.productName,
                target: item.target,
              }),
            })
          }
        })
      )
    }

    // 3) 한국사회보장정보원 자원정보서비스 (민간 복지)
    if (
      (typeFilter === 'all' || typeFilter === 'welfare') &&
      (source === 'all' || source === 'sswis')
    ) {
      tasks.push(
        fetchSswisResources({ sigungu: activeSigungu || undefined }).then((res) => {
          sourceStatus.sswis = { available: res.available, reason: res.reason }
          for (const item of res.items) {
            const officialLink = resolveOfficialLink({
              announcementUrl: item.homepage,
            })
            itemMap.set(item.id, {
              id: item.id,
              source: 'sswis',
              sourceName: '사회보장정보원 자원정보',
              itemType: 'welfare',
              title: `${item.facilityName} - ${item.serviceName}`,
              summary: [item.address, item.phone ? `문의: ${item.phone}` : '']
                .filter(Boolean)
                .join(' · '),
              organization: item.facilityName,
              category: '민간 복지시설',
              url: officialLink?.url,
              officialLink: officialLink
                ? { ...officialLink, label: '기관 홈페이지 보기' }
                : null,
              regionInfo: {
                sido: item.sido || null,
                sigungu: item.sigungu || null,
                displayLabel: [item.sido, item.sigungu].filter(Boolean).join(' ') || '지역 확인 필요',
                locationBasis: 'unknown',
              },
              statusInfo: {
                status: 'check_org',
                statusLabel: officialLink ? '기관 홈페이지 보기' : '기관에 문의',
                applicationType: 'unknown',
                applicationTypeLabel: null,
                isNewApplyable: false,
                periodDisplay: '접수 일정 기관 문의',
              },
            })
          }
        })
      )
    }

    // 4) 서울시 문화행사 정보 (무료 공연·전시·체험)
    if (
      (typeFilter === 'all' || typeFilter === 'culture') &&
      (source === 'all' || source === 'seoul')
    ) {
      tasks.push(
        fetchSeoulCulturalEvents({
          onlyFree: parsed.freeOnlyFilter,
          guname: activeSigungu || undefined,
        }).then((res) => {
          sourceStatus.seoul = {
            available: res.items.length > 0 || !res.reason,
            reason: res.usingSampleKey
              ? 'SEOUL_OPEN_API_KEY 미설정으로 샘플(최대 5건) 조회 중'
              : res.reason,
          }
          for (const item of res.items) {
            if (parsed.thisWeekFilter && !doesEventOverlapWeek(item.strtDate, item.endDate)) {
              continue
            }
            const officialLink = resolveOfficialLink({
              announcementUrl: item.url,
            })
            itemMap.set(item.id, {
              id: item.id,
              source: 'seoul',
              sourceName: '서울시 문화행사',
              itemType: 'culture',
              title: item.title,
              summary: [
                item.place ? `장소: ${item.place}` : '',
                item.useTrgt ? `대상: ${item.useTrgt}` : '',
                item.useFee ? `요금: ${item.useFee}` : '',
              ]
                .filter(Boolean)
                .join(' · '),
              target: item.useTrgt,
              organization: item.orgName,
              period: item.dateText,
              category: item.codename,
              place: item.place,
              isFree: item.isFree,
              url: officialLink?.url,
              officialLink,
              regionInfo: {
                sido: '서울',
                sigungu: item.guname || null,
                displayLabel: item.guname ? `서울 ${item.guname}` : '서울',
                locationBasis: 'unknown',
              },
              statusInfo: {
                status: 'check_org',
                statusLabel: item.isFree ? '무료 행사' : '유료 행사',
                applicationType: 'unknown',
                applicationTypeLabel: null,
                isNewApplyable: false,
                periodDisplay: item.dateText || '행사 일정 확인 필요',
              },
            })
          }
        })
      )
    }

    // 5) 자격증 시험일정(큐넷) & 직업훈련(고용24) 조회
    let certSection: {
      certName: string
      schedule: Awaited<ReturnType<typeof fetchQnetSchedule>>
      trainings: Awaited<ReturnType<typeof fetchWork24Trainings>>
    } | null = null

    const certSearchKeyword =
      parsedCert.cert?.name || parsedCert.extractedCertName || tokens[0] || ''

    if (parsedCert.cert || parsedCert.isCertOrFeeQuery || typeFilter === 'cert') {
      tasks.push(
        (async () => {
          const resolvedCert = await resolveQnetCertification(
            certSearchKeyword || '자격증·직업훈련',
            parsedCert.cert
          )
          const [schedule, trainings] = await Promise.all([
            fetchQnetSchedule(resolvedCert),
            fetchWork24Trainings({
              keyword: certSearchKeyword,
              weekendOnly: parsedCert.weekendOnly,
            }),
          ])
          sourceStatus.qnet = { available: schedule.available, reason: schedule.reason }
          sourceStatus.work24 = { available: trainings.available, reason: trainings.reason }
          certSection = {
            certName: resolvedCert.name,
            schedule,
            trainings,
          }
        })()
      )
    }

    await Promise.all(tasks)

    let results = Array.from(itemMap.values())

    // 1) 유형 필터
    if (typeFilter !== 'all' && typeFilter !== 'cert') {
      results = results.filter((item) => item.itemType === typeFilter)
    }
    if (typeFilter === 'cert') {
      results = results.filter((item) =>
        /(?:자격증|응시료|국가기술자격|자격시험|훈련|내일배움)/.test(
          `${item.title} ${item.summary || ''} ${item.target || ''}`
        )
      )
    }

    // 2) 장학금 검색 시 학자금 대출 제외, 민간 장학금 검색 시 민간재단 우선/필터
    if (isScholarshipQuery && !rawQ.includes('대출')) {
      results = results.filter((item) => !item.isLoan)
    }
    if (isPrivateScholarshipQuery) {
      results = results.filter(
        (item) => item.itemType === 'scholarship' && item.category === '민간 장학금'
      )
    }

    // 3) 지역(시도 + 시군구) 필터
    if (activeRegion || activeSigungu) {
      results = results.filter((item) =>
        matchesRegionFilter(item.regionInfo, activeRegion, true, activeSigungu)
      )
    }

    // 4) 나이 조건 평가 (연령 조건 확인되는 데이터 적용, 불일치 제외)
    if (parsed.ageFilter) {
      const evaluated: SearchItem[] = []
      for (const item of results) {
        const ageText = [item.title, item.target, item.criteria, item.summary]
          .filter(Boolean)
          .join(' ')
        const ageEval = evaluateAgeEligibility(ageText, parsed.ageFilter)
        if (ageEval.status !== 'mismatch') {
          evaluated.push({ ...item, ageEval })
        }
      }
      results = evaluated
    }

    // 5) 맞춤 추천 평가
    if (recMode) {
      const recommended: SearchItem[] = []
      for (const item of results) {
        const recEval = evaluateRecommendation({
          title: item.title,
          summary: item.summary,
          target: item.target,
          regionInfo: item.regionInfo,
          profile: {
            age: recAge || undefined,
            region: activeRegion || undefined,
            occupation: recOccupation || undefined,
            children: recChildren || undefined,
            maritalStatus: recMarital || undefined,
            specialConditions: recSpecial.length > 0 ? recSpecial : undefined,
          },
        })
        if (recEval.tier !== 'excluded') {
          recommended.push({
            ...item,
            recommendTier: recEval.tier,
            recommendReasons: recEval.reasons,
            recommendNeedsCheck: recEval.needsCheck,
          })
        }
      }
      results = recommended
    }

    // 6) 추가 자격 확인 필요 여부 및 추천 근거 생성
    results = results.map((item) => {
      const fullText = [item.title, item.summary, item.target, item.criteria]
        .filter(Boolean)
        .join(' ')
      const hasExtraRequirements = hasExtraQualificationRequirements(fullText)
      const matchReasons: string[] = []

      if (item.ageEval?.status === 'matched') {
        matchReasons.push(item.ageEval.badgeLabel)
      } else if (item.ageEval?.status === 'partial') {
        matchReasons.push(item.ageEval.badgeLabel)
      }

      if (activeRegion) {
        if (item.regionInfo.sido === '전국') {
          matchReasons.push('전국 신청 가능')
        } else if (item.regionInfo.sido === activeRegion) {
          if (item.regionInfo.locationBasis === 'residence') {
            matchReasons.push(`${activeRegion} 거주 요건 일치`)
          } else if (item.regionInfo.locationBasis === 'business') {
            matchReasons.push(`${activeRegion} 사업장 소재지 일치`)
          } else if (item.regionInfo.locationBasis === 'both') {
            matchReasons.push(`${activeRegion} 거주·사업장 요건 일치`)
          } else {
            matchReasons.push(`${activeRegion} 공고 (거주·사업장 확인 필요)`)
          }
        }
      } else if (activeSigungu && item.regionInfo.sigungu === activeSigungu) {
        matchReasons.push(`${activeSigungu} 지역 일치`)
      }

      const feeSupportBadge = parsedCert.isCertOrFeeQuery
        ? evaluateCertFeeSupport({
            title: item.title,
            target: item.target,
            summary: item.summary,
            certName: parsedCert.cert?.name || parsedCert.extractedCertName || undefined,
          })
        : null

      return {
        ...item,
        hasExtraRequirements,
        matchReasons,
        feeSupportBadge,
      }
    })

    // 7) '지금 신청 가능' 및 '소득 기준' 필터 (신규 신청 불가 시 예정/확인필요 백업 보관)
    if (selectedIncomePct !== null && !Number.isNaN(selectedIncomePct)) {
      results = results.filter((item) => matchesIncomeLevel(item, selectedIncomePct))
    }

    let fallbackItems: SearchItem[] = []
    if (onlyApplyable) {
      const nonApplyable = results.filter(
        (item) =>
          !item.statusInfo.isNewApplyable &&
          (item.statusInfo.status === 'upcoming' || item.statusInfo.status === 'check_org')
      )
      results = results.filter((item) => item.statusInfo.isNewApplyable)
      if (results.length === 0) {
        fallbackItems = nonApplyable.slice(0, 10)
      }
    }

    // 7) 키워드 필터 (문화행사/복지/장학금 등 추가 데이터도 키워드 관련성 반영)
    if (tokens.length > 0 && !isCultureQuery && !isWelfareQuery) {
      results = results.filter(
        (item) =>
          item.source === 'gov24' ||
          item.source === 'bizinfo' ||
          countTokenMatches(item, tokens) > 0
      )
    }

    // 8) 정렬
    results.sort((a, b) => {
      if (parsed.ageFilter && a.ageEval && b.ageEval) {
        const ageDiff =
          AGE_STATUS_PRIORITY[a.ageEval.status] -
          AGE_STATUS_PRIORITY[b.ageEval.status]
        if (ageDiff !== 0) return ageDiff
      }

      if (recMode && a.recommendTier !== b.recommendTier) {
        return a.recommendTier === 'matched' ? -1 : 1
      }

      if (a.statusInfo.isNewApplyable !== b.statusInfo.isNewApplyable) {
        return a.statusInfo.isNewApplyable ? -1 : 1
      }

      if (tokens.length > 0) {
        const tokenDiff = countTokenMatches(b, tokens) - countTokenMatches(a, tokens)
        if (tokenDiff !== 0) return tokenDiff
      }

      if (activeSigungu) {
        const aSg = a.regionInfo.sigungu === activeSigungu ? 1 : 0
        const bSg = b.regionInfo.sigungu === activeSigungu ? 1 : 0
        if (aSg !== bSg) return bSg - aSg
      }

      if (activeRegion) {
        const aExact = a.regionInfo.sido === activeRegion ? 1 : 0
        const bExact = b.regionInfo.sido === activeRegion ? 1 : 0
        if (aExact !== bExact) return bExact - aExact
      }

      return 0
    })

    return NextResponse.json({
      success: true,
      total: results.length,
      page,
      parsedQuery: {
        ageLabel: parsed.ageFilter?.label || null,
        ageRawToken: parsed.ageFilter?.rawToken || null,
        region: activeRegion || null,
        sigungu: activeSigungu || null,
        thisWeek: parsed.thisWeekFilter,
        freeOnly: parsed.freeOnlyFilter,
        certName: parsedCert.cert?.name || parsedCert.extractedCertName || null,
        weekendOnly: parsedCert.weekendOnly,
        keywords: tokens,
      },
      certSection,
      sourceStatus,
      fallbackData: fallbackItems,
      data: results,
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { success: false, error: '검색 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
