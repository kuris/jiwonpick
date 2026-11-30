import { NextRequest, NextResponse } from 'next/server'
import { fetchGov24Services } from '@/lib/api/gov24'
import { fetchBizinfoPrograms } from '@/lib/api/bizinfo'
import {
  evaluateAgeEligibility,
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

interface SearchItem {
  id: string
  source: 'gov24' | 'bizinfo'
  sourceName: string
  title: string
  summary?: string
  target?: string
  criteria?: string
  organization?: string
  orgType?: string
  period?: string
  periodType?: string
  category?: string
  method?: string
  url?: string
  officialLink: OfficialLinkInfo | null
  regionInfo: RegionInfo
  statusInfo: StatusClassification
  ageEval?: AgeEvaluation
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
  const source = searchParams.get('source') || 'all'
  const page = parseInt(searchParams.get('page') || '1', 10)

  // 맞춤 추천 전용 파라미터
  const recMode = searchParams.get('mode') === 'recommend'
  const recAge = searchParams.get('age')?.trim() || ''
  const recOccupation = searchParams.get('occupation')?.trim() || ''
  const recChildren = searchParams.get('children')?.trim() || ''

  const parsed = parseSearchQuery(rawQ)
  const activeRegion = explicitRegion || parsed.regionFilter || ''
  const tokens = parsed.remainingKeywords.slice(0, 5)

  // 나이 단독 검색('40세', '40대')일 때는 광범위 풀을 불러와 자격 조건으로 필터링
  const isBroadAgeOnly = Boolean(parsed.ageFilter) && tokens.length === 0
  const fetchKeywords =
    tokens.length > 0
      ? expandTokens(tokens)
      : activeRegion
      ? [activeRegion]
      : ['']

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

    if (source === 'all' || source === 'gov24') {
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

    if (source === 'all' || source === 'bizinfo') {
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

    await Promise.all(tasks)

    let results = Array.from(itemMap.values())

    // 1) 지역 필터 적용 (지정된 경우 해당 지역 + 전국 공고)
    if (activeRegion) {
      results = results.filter((item) =>
        matchesRegionFilter(item.regionInfo, activeRegion, true)
      )
    }

    // 2) 나이 조건 평가 및 불일치 공고 제외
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

    // 3) 맞춤 추천 평가 (충돌 공고 제외 + 추천 이유/지역만 일치 구분)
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

    // 4) '지금 신청 가능' 필터 (신규 신청 가능한 접수 중 / 상시만)
    if (onlyApplyable) {
      results = results.filter((item) => item.statusInfo.isNewApplyable)
    }

    // 5) 정렬: 나이 일치도 -> 맞춤 티어 -> 신규 신청 가능 우선 -> 키워드 일치도 -> 지역 직접 일치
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
        keywords: tokens,
      },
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
