import { fetchQnetSchedule, resolveQnetCertification } from '@/lib/api/qnet'
import { fetchWork24Trainings } from '@/lib/api/work24'
import {
  CERTIFICATION_CATALOG,
  type CertCategory,
  type CertificationSpec,
} from '@/lib/eligibility/cert'
import { getKstTodayString } from '@/lib/eligibility/status'
import { createServiceClient } from '@/lib/supabase/admin'

export type TrendingCategory = '전체' | CertCategory

export const TRENDING_CATEGORIES: TrendingCategory[] = [
  '전체',
  'IT·데이터',
  '전기·설비',
  '건설·안전·중장비',
  '회계·사무',
  '보건·복지·조리',
]

export interface TrendingCertItem {
  id: string
  query: string
  name: string
  category: CertCategory
  series: string
  tag: string
  desc: string
  score: number
  metrics: {
    regStatus: 'open' | 'upcoming' | 'closed' | 'unannounced' | 'check_qnet' | 'none'
    regStatusLabel: string
    nextExamDate?: string
    trainingCount: number
    searchCount: number
    cbtCount: number
  }
}

export interface TrendingCertByCategoryPayload {
  date: string
  updatedAt: string
  source: 'realtime_api_daily' | 'fallback'
  categories: Record<TrendingCategory, TrendingCertItem[]>
}

const SETTINGS_KEY = 'trending_certifications_daily_v2'
const FALLBACK_RETRY_MS = 10 * 60 * 1000

let memoryCache: {
  payload: TrendingCertByCategoryPayload
  cachedAt: number
} | null = null

let inFlightRefresh: Promise<TrendingCertByCategoryPayload> | null = null

function hasSupabaseAdmin(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
  )
}

function isValidPayload(data: unknown): data is TrendingCertByCategoryPayload {
  if (!data || typeof data !== 'object') return false
  const obj = data as Record<string, unknown>
  if (typeof obj.date !== 'string' || !obj.categories || typeof obj.categories !== 'object') {
    return false
  }
  const cats = obj.categories as Record<string, unknown>
  return Array.isArray(cats['전체']) && cats['전체'].length > 0
}

async function fetchStoredTrending(): Promise<TrendingCertByCategoryPayload | null> {
  if (!hasSupabaseAdmin()) return null
  try {
    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('admin_settings')
      .select('value')
      .eq('key', SETTINGS_KEY)
      .maybeSingle()

    if (error || !data?.value) return null
    return isValidPayload(data.value) ? data.value : null
  } catch {
    return null
  }
}

async function saveStoredTrending(payload: TrendingCertByCategoryPayload): Promise<void> {
  if (!hasSupabaseAdmin()) return
  try {
    const supabase = createServiceClient()
    await supabase.from('admin_settings').upsert(
      {
        key: SETTINGS_KEY,
        value: payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    )
  } catch {
    // 저장 실패는 응답을 막지 않음
  }
}

async function fetchSearchCountsLast7Days(): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  if (!hasSupabaseAdmin()) return counts

  try {
    const supabase = createServiceClient()
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const { data, error } = await supabase
      .from('search_logs')
      .select('keyword')
      .gte('created_at', sevenDaysAgo)
      .limit(500)

    if (error || !data) return counts

    for (const row of data) {
      const kw = typeof row.keyword === 'string' ? row.keyword.trim().toLowerCase() : ''
      if (!kw) continue
      counts.set(kw, (counts.get(kw) || 0) + 1)
    }
  } catch {
    // ignore
  }
  return counts
}

async function fetchCbtQuestionCounts(): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  if (!hasSupabaseAdmin()) return counts

  try {
    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('cbt_questions')
      .select('cert_key')
      .limit(1000)

    if (error || !data) return counts

    for (const row of data) {
      const key = typeof row.cert_key === 'string' ? row.cert_key.trim().toLowerCase() : ''
      if (!key) continue
      counts.set(key, (counts.get(key) || 0) + 1)
    }
  } catch {
    // ignore
  }
  return counts
}

function countMatchingSearches(cert: CertificationSpec, searchCounts: Map<string, number>): number {
  let total = 0
  const targets = [cert.name, ...cert.aliases].map((s) => s.toLowerCase())
  for (const [kw, cnt] of searchCounts.entries()) {
    if (targets.some((t) => kw.includes(t) || t.includes(kw))) {
      total += cnt
    }
  }
  return total
}

function countMatchingCbt(cert: CertificationSpec, cbtCounts: Map<string, number>): number {
  const key = cert.name.replace(/\s+/g, '').toLowerCase()
  let total = cbtCounts.get(key) || 0
  for (const alias of cert.aliases) {
    const aliasKey = alias.replace(/\s+/g, '').toLowerCase()
    if (aliasKey !== key) {
      total += cbtCounts.get(aliasKey) || 0
    }
  }
  return total
}

function buildTagAndDesc(params: {
  cert: CertificationSpec
  regStatus: TrendingCertItem['metrics']['regStatus']
  regStatusLabel: string
  nextExamDate?: string
  trainingCount: number
  searchCount: number
}): { tag: string; desc: string } {
  const { cert, regStatus, regStatusLabel, nextExamDate, trainingCount, searchCount } = params

  let tag = cert.category || cert.series
  if (regStatus === 'open') {
    tag = '큐넷 접수 중'
  } else if (regStatus === 'upcoming') {
    tag = '시험 접수 예정'
  } else if (trainingCount >= 10) {
    tag = `국비훈련 ${trainingCount}건+`
  } else if (trainingCount > 0) {
    tag = `국비훈련 ${trainingCount}건`
  } else if (searchCount > 0) {
    tag = `인기 검색 ${searchCount}회`
  }

  const parts: string[] = []
  if (regStatus === 'open' || regStatus === 'upcoming') {
    parts.push(
      nextExamDate
        ? `큐넷 ${regStatusLabel} (다음 시험 ${nextExamDate})`
        : `큐넷 ${regStatusLabel}`
    )
  }
  if (trainingCount > 0) {
    parts.push(`고용24 국비훈련 ${trainingCount}개 과정 운영 중`)
  }
  if (searchCount > 0) {
    parts.push(`최근 7일 검색 ${searchCount}회`)
  }

  const desc =
    parts.length > 0
      ? parts.join(' · ')
      : cert.eligibilitySummary

  return { tag, desc }
}

async function evaluateCertification(
  cert: CertificationSpec,
  searchCounts: Map<string, number>,
  cbtCounts: Map<string, number>
): Promise<TrendingCertItem> {
  const searchQuery = cert.aliases[0] || cert.name
  const searchCount = countMatchingSearches(cert, searchCounts)
  const cbtCount = countMatchingCbt(cert, cbtCounts)

  const [work24Res, qnetRes] = await Promise.allSettled([
    fetchWork24Trainings({ keyword: searchQuery }),
    (async () => {
      const resolved = await resolveQnetCertification(cert.name, cert)
      if (!resolved) return null
      return fetchQnetSchedule(resolved)
    })(),
  ])

  const trainingCount =
    work24Res.status === 'fulfilled' && work24Res.value.available
      ? work24Res.value.courses.length
      : 0

  let regStatus: TrendingCertItem['metrics']['regStatus'] = 'none'
  let regStatusLabel = '일정 확인'
  let nextExamDate: string | undefined

  if (qnetRes.status === 'fulfilled' && qnetRes.value?.available) {
    const schedules = qnetRes.value.schedules
    const openSch = schedules.find((s) => s.regStatus === 'open')
    const upcomingSch = schedules.find((s) => s.regStatus === 'upcoming')
    const targetSch = openSch || upcomingSch || schedules[0]

    if (targetSch) {
      regStatus = targetSch.regStatus
      regStatusLabel = targetSch.regStatusLabel
      const candidateDate =
        targetSch.docExamDate && targetSch.docExamDate !== '일정 확인 필요'
          ? targetSch.docExamDate
          : targetSch.pracExamDate && targetSch.pracExamDate !== '일정 확인 필요'
            ? targetSch.pracExamDate
            : undefined
      nextExamDate = candidateDate
    }
  }

  let score = 0
  if (regStatus === 'open') score += 45
  else if (regStatus === 'upcoming') score += 30
  else if (regStatus === 'closed') score += 5

  score += Math.min(trainingCount * 2, 35)
  score += Math.min(searchCount * 5, 30)
  if (cbtCount > 0) score += 10

  const { tag, desc } = buildTagAndDesc({
    cert,
    regStatus,
    regStatusLabel,
    nextExamDate,
    trainingCount,
    searchCount,
  })

  return {
    id: cert.id,
    query: searchQuery,
    name: cert.name,
    category: cert.category || 'IT·데이터',
    series: cert.series,
    tag,
    desc,
    score,
    metrics: {
      regStatus,
      regStatusLabel,
      nextExamDate,
      trainingCount,
      searchCount,
      cbtCount,
    },
  }
}

function buildFallbackPayload(today: string): TrendingCertByCategoryPayload {
  const allItems: TrendingCertItem[] = CERTIFICATION_CATALOG.map((cert, idx) => ({
    id: cert.id,
    query: cert.aliases[0] || cert.name,
    name: cert.name,
    category: cert.category || 'IT·데이터',
    series: cert.series,
    tag: cert.category || cert.series,
    desc: cert.eligibilitySummary,
    score: Math.max(1, 30 - idx),
    metrics: {
      regStatus: 'none',
      regStatusLabel: '일정 확인',
      trainingCount: 0,
      searchCount: 0,
      cbtCount: 0,
    },
  }))

  return {
    date: today,
    updatedAt: new Date().toISOString(),
    source: 'fallback',
    categories: groupByCategory(allItems),
  }
}

function groupByCategory(items: TrendingCertItem[]): Record<TrendingCategory, TrendingCertItem[]> {
  const sortedAll = [...items].sort((a, b) => b.score - a.score)

  const categories: Record<TrendingCategory, TrendingCertItem[]> = {
    '전체': sortedAll.slice(0, 6),
    'IT·데이터': [],
    '전기·설비': [],
    '건설·안전·중장비': [],
    '회계·사무': [],
    '보건·복지·조리': [],
  }

  for (const cat of TRENDING_CATEGORIES) {
    if (cat === '전체') continue
    categories[cat] = sortedAll.filter((item) => item.category === cat).slice(0, 6)
  }

  return categories
}

async function generateRealtimeTrending(today: string): Promise<TrendingCertByCategoryPayload> {
  const [searchCounts, cbtCounts] = await Promise.all([
    fetchSearchCountsLast7Days(),
    fetchCbtQuestionCounts(),
  ])

  const evaluated: TrendingCertItem[] = []
  const BATCH_SIZE = 6
  for (let i = 0; i < CERTIFICATION_CATALOG.length; i += BATCH_SIZE) {
    const batch = CERTIFICATION_CATALOG.slice(i, i + BATCH_SIZE)
    const results = await Promise.all(
      batch.map((cert) => evaluateCertification(cert, searchCounts, cbtCounts))
    )
    evaluated.push(...results)
  }

  const hasAnyRealSignal = evaluated.some(
    (item) =>
      item.metrics.trainingCount > 0 ||
      item.metrics.searchCount > 0 ||
      item.metrics.regStatus === 'open' ||
      item.metrics.regStatus === 'upcoming'
  )

  const payload: TrendingCertByCategoryPayload = {
    date: today,
    updatedAt: new Date().toISOString(),
    source: hasAnyRealSignal ? 'realtime_api_daily' : 'fallback',
    categories: groupByCategory(evaluated),
  }

  if (hasAnyRealSignal) {
    await saveStoredTrending(payload)
  }

  memoryCache = { payload, cachedAt: Date.now() }
  return payload
}

/**
 * 실제 데이터(큐넷 시험일정 + 고용24 국비훈련 개설 수 + 최근 7일 검색로그 + CBT 문제은행) 기반으로
 * 오늘(KST) 카테고리별 인기·유망 자격증을 조회하고 1일 1회 자동 갱신합니다.
 */
export async function getDailyTrendingCertificationsByCategory(options?: {
  forceRefresh?: boolean
}): Promise<TrendingCertByCategoryPayload> {
  const forceRefresh = options?.forceRefresh ?? false
  const today = getKstTodayString()

  if (!forceRefresh && memoryCache) {
    const isFreshSuccess =
      memoryCache.payload.source === 'realtime_api_daily' &&
      memoryCache.payload.date === today
    const isRecentFallback =
      memoryCache.payload.source === 'fallback' &&
      Date.now() - memoryCache.cachedAt < FALLBACK_RETRY_MS

    if (isFreshSuccess || isRecentFallback) {
      return memoryCache.payload
    }
  }

  const stored = await fetchStoredTrending()
  if (!forceRefresh && stored && stored.date === today) {
    memoryCache = { payload: stored, cachedAt: Date.now() }
    return stored
  }

  if (!inFlightRefresh || forceRefresh) {
    inFlightRefresh = generateRealtimeTrending(today)
      .catch(() => stored || buildFallbackPayload(today))
      .finally(() => {
        inFlightRefresh = null
      })
  }

  return inFlightRefresh
}
