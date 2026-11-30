'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ExternalLink,
  Building2,
  Calendar,
  Users,
  SearchX,
  X,
  MapPin,
  CheckCircle2,
  Sparkles,
  Filter,
  Calculator,
  MonitorCheck,
} from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { BookmarkButton } from '@/components/BookmarkButton'
import { IncomeCalculatorModal } from '@/components/IncomeCalculator'
import { recordSearchHistory } from '@/lib/user/preferences'
import { findCbtExamByCertName } from '@/lib/cbt/questions'

interface SearchResult {
  id: string
  source: string
  sourceName: string
  itemType?: 'benefit' | 'scholarship' | 'welfare' | 'culture'
  title: string
  summary?: string
  target?: string
  organization?: string
  period?: string
  category?: string
  amount?: string
  place?: string
  isFree?: boolean
  dataReferenceDate?: string
  url?: string
  officialLink?: {
    url: string
    label: string
    isDirectApply: boolean
  } | null
  regionInfo?: {
    sido: string | null
    sigungu: string | null
    displayLabel: string
  }
  statusInfo?: {
    status: 'open' | 'upcoming' | 'always' | 'closed' | 'check_org'
    statusLabel: string
    applicationType: 'new' | 'change' | 'stop' | 'unknown'
    applicationTypeLabel: string | null
    isNewApplyable: boolean
    periodDisplay: string
  }
  ageEval?: {
    status: 'matched' | 'partial' | 'no_limit' | 'unknown' | 'mismatch'
    detectedRangeLabel?: string
    partialRangeLabel?: string
    badgeLabel: string
  }
  hasExtraRequirements?: boolean
  matchReasons?: string[]
  feeSupportBadge?: string | null
  recommendTier?: 'matched' | 'region_only' | 'excluded'
  recommendReasons?: string[]
  recommendNeedsCheck?: boolean
}

interface ParsedQueryInfo {
  ageLabel: string | null
  ageRawToken: string | null
  region: string | null
  sigungu?: string | null
  thisWeek?: boolean
  freeOnly?: boolean
  certName?: string | null
  weekendOnly?: boolean
  keywords: string[]
}

interface CertSectionData {
  certName: string
  schedule: {
    cert: {
      name: string
      jmCd: string
      series: string
      qnetInfoUrl: string
      qnetSelfCheckUrl: string
      eligibilitySummary: string
    }
    available: boolean
    reason?: string
    dataReferenceDate?: string
    schedules: Array<{
      round: string
      docRegPeriod: string
      docExamDate: string
      docPassDate: string
      pracRegPeriod: string
      pracExamDate: string
      pracPassDate: string
      regStatusLabel: string
    }>
  }
  trainings: {
    available: boolean
    reason?: string
    officialSearchUrl: string
    courses: Array<{
      id: string
      title: string
      institution: string
      region: string
      recruitPeriod: string
      coursePeriod: string
      selfPayAmount: string
      weekendLabel: string
      url: string
    }>
  }
}

const TYPE_TABS = [
  { value: 'all', label: '전체' },
  { value: 'benefit', label: '정부 혜택' },
  { value: 'cert', label: '자격증·훈련' },
  { value: 'scholarship', label: '장학금·학자금' },
  { value: 'welfare', label: '민간 복지' },
  { value: 'culture', label: '무료 문화행사' },
] as const

const STATUS_BADGE_STYLE: Record<string, string> = {
  open: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  always: 'bg-sky-50 text-sky-700 border-sky-200/70',
  upcoming: 'bg-amber-50 text-amber-700 border-amber-200/70',
  closed: 'bg-slate-100 text-slate-500 border-slate-200/70',
  check_org: 'bg-orange-50 text-orange-700 border-orange-200/70',
}

const INCOME_LEVELS = [
  { value: '', label: '소득 무관' },
  { value: '50', label: '기초·중위 50% 이하' },
  { value: '75', label: '중위 75% 이하' },
  { value: '90', label: '중위 90% 이하' },
  { value: '100', label: '중위 100% 이하' },
  { value: '120', label: '중위 120% 이하' },
  { value: '150', label: '중위 150% 이하' },
] as const
const AGE_BADGE_STYLE: Record<string, string> = {
  matched: 'bg-blue-50 text-blue-700 border-blue-200/70',
  partial: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  no_limit: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  unknown: 'bg-slate-100 text-slate-600 border-slate-200/70',
}

function ProgramCard({
  item,
  returnTo,
  showRecommendReasons,
}: {
  item: SearchResult
  returnTo: string
  showRecommendReasons?: boolean
}) {
  const detailHref = `/program/${item.id}?returnTo=${encodeURIComponent(returnTo)}`
  const linkInfo = item.officialLink || (item.url ? { url: item.url, label: '공식 페이지에서 확인', isDirectApply: false } : null)

  return (
    <div className="group bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.04)] hover:border-blue-200 hover:shadow-md transition-all">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* 상단 상태 / 출처 / 지역 / 연령 배지 */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                item.source === 'gov24'
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {item.sourceName}
            </span>

            {item.statusInfo && (
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  STATUS_BADGE_STYLE[item.statusInfo.status] || STATUS_BADGE_STYLE.check_org
                }`}
              >
                {item.statusInfo.statusLabel}
              </span>
            )}

            {item.statusInfo?.isNewApplyable && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                지금 신청 가능
              </span>
            )}

            {item.hasExtraRequirements && (
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70">
                추가 자격 확인 필요
              </span>
            )}

            {item.feeSupportBadge && (
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  item.feeSupportBadge === '지원 대상 시험 확인 필요'
                    ? 'bg-orange-50 text-orange-700 border border-orange-200/70'
                    : 'bg-blue-600 text-white'
                }`}
              >
                {item.feeSupportBadge}
              </span>
            )}

            {item.statusInfo?.applicationTypeLabel && (
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  item.statusInfo.applicationType === 'new'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {item.statusInfo.applicationTypeLabel}
              </span>
            )}

            {item.category && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                {item.category}
              </span>
            )}

            {typeof item.isFree === 'boolean' && (
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  item.isFree
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {item.isFree ? '무료' : '유료'}
              </span>
            )}

            {item.regionInfo && (
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                <MapPin className="w-3 h-3 text-slate-400" />
                {item.regionInfo.displayLabel}
              </span>
            )}

            {item.ageEval && (
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  AGE_BADGE_STYLE[item.ageEval.status] || AGE_BADGE_STYLE.unknown
                }`}
              >
                {item.ageEval.badgeLabel}
              </span>
            )}
          </div>

          <h2 className="font-bold text-lg text-slate-900 mb-2 leading-snug">
            <Link href={detailHref} className="hover:text-blue-600 transition-colors">
              {item.title}
            </Link>
          </h2>

          {item.summary && (
            <p className="text-sm text-slate-600 line-clamp-2 mb-3 leading-relaxed">
              {item.summary}
            </p>
          )}

          {/* 추천/일치 근거 */}
          {((showRecommendReasons && item.recommendReasons && item.recommendReasons.length > 0) ||
            (item.matchReasons && item.matchReasons.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              {(showRecommendReasons && item.recommendReasons?.length
                ? item.recommendReasons
                : item.matchReasons || []
              ).map((reason) => (
                <span
                  key={reason}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-blue-50/70 text-blue-700"
                >
                  <CheckCircle2 className="w-3 h-3" /> {reason}
                </span>
              ))}
              {item.recommendNeedsCheck && (
                <span className="text-[11px] text-slate-400">
                  · 세부 자격은 공고 확인 필요
                </span>
              )}
            </div>
          )}

          {item.ageEval && (item.ageEval.status === 'matched' || item.ageEval.status === 'partial') && (
            <p className="text-[11px] text-slate-400 mb-3">
              ※ 연령 조건만 확인된 결과입니다. 소득·거주 요건 등 세부 자격은 공식 공고를 확인하세요.
            </p>
          )}

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
            {item.organization && (
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {item.organization}
              </span>
            )}
            {item.target && (
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="line-clamp-1">{item.target}</span>
              </span>
            )}
            {(item.statusInfo?.periodDisplay || item.period) && (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {item.statusInfo?.periodDisplay || item.period}
              </span>
            )}
            {item.dataReferenceDate && (
              <span className="text-slate-400">
                기준일: {item.dataReferenceDate}
              </span>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col gap-2 shrink-0">
          {linkInfo ? (
            <a
              href={linkInfo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors"
            >
              {linkInfo.label} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              href={detailHref}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl hover:bg-slate-200 transition-colors"
            >
              상세 보기
            </Link>
          )}
          <BookmarkButton
            compact
            program={{
              id: item.id,
              title: item.title,
              sourceName: item.sourceName,
              organization: item.organization,
              period: item.statusInfo?.periodDisplay || item.period,
              statusLabel: item.statusInfo?.statusLabel,
              url: linkInfo?.url,
            }}
          />
        </div>
      </div>
    </div>
  )
}

function SearchResults() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const query = searchParams.get('q') || ''
  const regionParam = searchParams.get('region') || ''
  const typeParam = searchParams.get('type') || 'all'
  const onlyApplyable = searchParams.get('onlyApplyable') === 'true'
  const incomeLevel = searchParams.get('incomeLevel') || (searchParams.get('lowIncome') === 'true' ? '90' : '')
  const mode = searchParams.get('mode') || ''
  const recAge = searchParams.get('age') || ''
  const recOccupation = searchParams.get('occupation') || ''
  const recChildren = searchParams.get('children') || ''

  const [results, setResults] = useState<SearchResult[]>([])
  const [fallbackResults, setFallbackResults] = useState<SearchResult[]>([])
  const [certSection, setCertSection] = useState<CertSectionData | null>(null)
  const [parsedQuery, setParsedQuery] = useState<ParsedQueryInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showIncomeCalc, setShowIncomeCalc] = useState(false)
  const [editingAge, setEditingAge] = useState(false)
  const [ageDraft, setAgeDraft] = useState('')

  const currentSearchUrl = useMemo(() => {
    const qs = searchParams.toString()
    return qs ? `/search?${qs}` : '/search'
  }, [searchParams])

  useEffect(() => {
    async function search() {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(`/api/search?${searchParams.toString()}`)
        const data = await res.json()
        if (data.success) {
          setResults(data.data)
          setFallbackResults(data.fallbackData || [])
          setCertSection(data.certSection || null)
          setParsedQuery(data.parsedQuery || null)
          const label =
            query ||
            (regionParam ? `${regionParam} 지원사업` : '')
          if (label) {
            recordSearchHistory({
              query: label,
              url: currentSearchUrl,
              total: data.total,
            }).catch(() => {})
          }
        } else {
          setError(data.error || '검색 실패')
        }
      } catch {
        setError('검색 중 오류가 발생했습니다.')
      } finally {
        setLoading(false)
      }
    }
    search()
  }, [searchParams])

  const updateParams = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams.toString())
    mutate(next)
    const qs = next.toString()
    router.push(qs ? `/search?${qs}` : '/search')
  }

  const removeAgeFromQuery = () => {
    updateParams((p) => {
      if (parsedQuery?.ageRawToken) {
        const cleaned = query.replace(parsedQuery.ageRawToken, '').replace(/\s+/g, ' ').trim()
        if (cleaned) p.set('q', cleaned)
        else p.delete('q')
      }
      p.delete('age')
    })
  }

  const applyNewAgeToken = (newAgeText: string) => {
    const clean = newAgeText.trim()
    if (!clean) {
      removeAgeFromQuery()
      setEditingAge(false)
      return
    }
    const normalized = /^\d+$/.test(clean) ? `${clean}세` : clean
    updateParams((p) => {
      if (parsedQuery?.ageRawToken) {
        const replaced = query.replace(parsedQuery.ageRawToken, normalized).replace(/\s+/g, ' ').trim()
        p.set('q', replaced)
      } else {
        p.set('q', `${normalized} ${query}`.trim())
      }
    })
    setEditingAge(false)
  }

  const removeRegionFilter = () => {
    updateParams((p) => {
      p.delete('region')
      if (parsedQuery?.region && query.includes(parsedQuery.region)) {
        const cleaned = query.replace(parsedQuery.region, '').replace(/\s+/g, ' ').trim()
        if (cleaned) p.set('q', cleaned)
        else p.delete('q')
      }
    })
  }

  const toggleApplyable = () => {
    updateParams((p) => {
      if (onlyApplyable) p.delete('onlyApplyable')
      else p.set('onlyApplyable', 'true')
    })
  }

  const setIncomeLevel = (val: string) => {
    updateParams((p) => {
      p.delete('lowIncome')
      if (!val) p.delete('incomeLevel')
      else p.set('incomeLevel', val)
    })
  }

  const isRecommendMode = mode === 'recommend'
  const matchedResults = isRecommendMode
    ? results.filter((r) => r.recommendTier !== 'region_only')
    : results
  const regionOnlyResults = isRecommendMode
    ? results.filter((r) => r.recommendTier === 'region_only')
    : []

  const activeRegionLabel = regionParam || parsedQuery?.region || ''

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header showSearch searchQuery={query} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {isRecommendMode ? (
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                맞춤 혜택 추천 결과
              </span>
            ) : query ? (
              <>
                <span className="text-blue-600">&ldquo;{query}&rdquo;</span> 검색 결과
              </>
            ) : activeRegionLabel ? (
              <>
                <span className="text-blue-600">{activeRegionLabel}</span> 지원사업
              </>
            ) : (
              '전체 지원사업'
            )}
          </h1>
          {!loading && (
            <span className="text-sm font-medium text-slate-500">
              총 <strong className="text-slate-900">{results.length}</strong>건
            </span>
          )}
        </div>

        {/* 유형별 탭 */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {TYPE_TABS.map((tab) => {
            const active = typeParam === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() =>
                  updateParams((p) => {
                    if (tab.value === 'all') p.delete('type')
                    else p.set('type', tab.value)
                  })
                }
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* 적용 조건 및 필터 바 (모바일 대응) */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {parsedQuery?.sigungu && (
            <span className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
              시·군·구: {parsedQuery.sigungu}
            </span>
          )}
          {parsedQuery?.thisWeek && (
            <span className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
              이번 주 일정
            </span>
          )}
          {parsedQuery?.freeOnly && (
            <span className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
              무료만 보기
            </span>
          )}
          {parsedQuery?.ageLabel && (
            editingAge ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  applyNewAgeToken(ageDraft)
                }}
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-full bg-blue-50 border border-blue-300"
              >
                <input
                  type="text"
                  value={ageDraft}
                  onChange={(e) => setAgeDraft(e.target.value)}
                  placeholder="예: 35세, 40대"
                  autoFocus
                  className="w-24 text-xs font-semibold text-blue-900 bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-[11px] font-bold text-blue-700 px-1.5 cursor-pointer"
                >
                  적용
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAge(false)}
                  className="text-blue-500 cursor-pointer"
                  aria-label="수정 취소"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
                <button
                  type="button"
                  onClick={() => {
                    setAgeDraft(parsedQuery.ageRawToken || '')
                    setEditingAge(true)
                  }}
                  className="hover:underline cursor-pointer"
                  title="클릭하여 나이 조건 수정"
                >
                  {parsedQuery.ageLabel}
                </button>
                <button
                  type="button"
                  onClick={removeAgeFromQuery}
                  aria-label="연령 조건 제거"
                  className="hover:text-blue-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )
          )}

          {activeRegionLabel && (
            <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
              <select
                aria-label="지역 조건 변경"
                value={activeRegionLabel}
                onChange={(e) =>
                  updateParams((p) => {
                    const nextRegion = e.target.value
                    if (parsedQuery?.region && query.includes(parsedQuery.region)) {
                      p.set('q', query.replace(parsedQuery.region, nextRegion).trim())
                      p.delete('region')
                    } else {
                      p.set('region', nextRegion)
                    }
                  })
                }
                className="bg-transparent font-semibold text-emerald-700 focus:outline-none cursor-pointer"
              >
                {['서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'].map((r) => (
                  <option key={r} value={r} className="text-slate-900 bg-white">
                    지역: {r}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={removeRegionFilter}
                aria-label="지역 조건 제거"
                className="hover:text-emerald-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {isRecommendMode && recAge && (
            <span className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
              연령: {recAge}
            </span>
          )}
          {isRecommendMode && recOccupation && (
            <span className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
              직업: {recOccupation}
            </span>
          )}
          {isRecommendMode && recChildren && (
            <span className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
              자녀: {recChildren === '2+' ? '2명 이상(다자녀)' : '1명'}
            </span>
          )}

          <button
            type="button"
            onClick={toggleApplyable}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              onlyApplyable
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            지금 신청 가능만 보기
          </button>

          <select
            aria-label="소득 기준 선택"
            value={incomeLevel}
            onChange={(e) => setIncomeLevel(e.target.value)}
            className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer focus:outline-none ${
              incomeLevel
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {INCOME_LEVELS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white text-slate-900">
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowIncomeCalc((v) => !v)}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold border border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            소득 계산기
          </button>
        </div>

        <IncomeCalculatorModal
          open={showIncomeCalc}
          onClose={() => setShowIncomeCalc(false)}
          onApply={(level) => setIncomeLevel(level)}
        />

        {loading && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200/70 animate-pulse">
                <div className="flex gap-2 mb-3">
                  <div className="h-5 w-24 bg-slate-100 rounded-full" />
                  <div className="h-5 w-16 bg-slate-100 rounded-full" />
                </div>
                <div className="h-6 bg-slate-200/80 rounded-lg w-3/4 mb-3" />
                <div className="h-4 bg-slate-100 rounded-lg w-1/2" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-5 text-sm text-rose-700 font-medium">
            {error}
          </div>
        )}

        {!loading && !error && certSection && (
          <section className="space-y-4 mb-8">
            {/* 1) 시험 일정 및 응시자격 */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-blue-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                      {['기술사', '기능장', '기사', '산업기사', '기능사'].includes(
                        certSection.schedule.cert.series
                      )
                        ? `국가기술자격 · ${certSection.schedule.cert.series}`
                        : certSection.schedule.cert.series}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                      {certSection.schedule.available && certSection.schedule.schedules[0]
                        ? certSection.schedule.schedules[0].regStatusLabel
                        : '큐넷에서 확인'}
                    </span>
                    {certSection.schedule.dataReferenceDate && (
                      <span className="text-[11px] text-slate-400">
                        기준일: {certSection.schedule.dataReferenceDate}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {certSection.certName} 시험 일정 및 응시자격
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(() => {
                    const matchedCbt = findCbtExamByCertName(certSection.certName)
                    return (
                      <Link
                        href={
                          matchedCbt
                            ? `/certifications/cbt/${matchedCbt.id}`
                            : '/certifications/cbt'
                        }
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition-colors"
                      >
                        <MonitorCheck className="w-3.5 h-3.5" />{' '}
                        {matchedCbt ? '모의 CBT 풀기' : '모의 CBT 연습'}
                      </Link>
                    )
                  })()}
                  <a
                    href={certSection.schedule.cert.qnetSelfCheckUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    큐넷 응시자격 자가진단 <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={certSection.schedule.cert.qnetInfoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
                  >
                    큐넷 공식 일정 <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {certSection.schedule.available && certSection.schedule.schedules.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {certSection.schedule.schedules.slice(0, 4).map((sch, idx) => (
                    <div
                      key={`${sch.round}-${idx}`}
                      className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{sch.round}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-700">
                          {sch.regStatusLabel}
                        </span>
                      </div>
                      <div className="text-blue-700 font-semibold">
                        필기 원서접수: {sch.docRegPeriod}
                      </div>
                      <div className="text-slate-600">
                        필기 시험: {sch.docExamDate} (발표: {sch.docPassDate})
                      </div>
                      <div className="text-slate-600">
                        실기 원서접수: {sch.pracRegPeriod}
                      </div>
                      <div className="text-slate-600">
                        실기 시험: {sch.pracExamDate} (발표: {sch.pracPassDate})
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800 mb-1">
                    공식 시험일정 API 연동 대기 중 (큐넷에서 확인)
                  </p>
                  <p>
                    {certSection.schedule.reason || '원본 시험일정을 불러오지 못했습니다.'} 위 &lsquo;큐넷 공식 일정&rsquo; 버튼에서 최신 원서접수·시험일을 확인하세요.
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3.5 text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">공식 응시자격 요약:</strong>{' '}
                {certSection.schedule.cert.eligibilitySummary}
              </div>
            </div>

            {/* 2) 관련 직업훈련 (고용24) */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  관련 직업훈련 ({certSection.certName} · 고용24)
                </h3>
                <a
                  href={certSection.trainings.officialSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  고용24에서 훈련과정 검색 <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {certSection.trainings.available && certSection.trainings.courses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {certSection.trainings.courses.slice(0, 6).map((c) => (
                    <a
                      key={c.id}
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-slate-200/80 p-3.5 hover:border-blue-300 transition-colors block space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 line-clamp-1">{c.title}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium shrink-0">
                          {c.weekendLabel}
                        </span>
                      </div>
                      <div className="text-slate-500">
                        {c.institution} · {c.region}
                      </div>
                      <div className="text-slate-500">
                        일정: {c.coursePeriod} · 자비부담: {c.selfPayAmount}
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  {certSection.trainings.reason || '고용24 공식 훈련 검색에서 지역·주말반 조건으로 과정을 확인하실 수 있습니다.'}
                </p>
              )}
            </div>

            {results.length > 0 && (
              <h3 className="text-base font-bold text-slate-900 pt-2">
                관련 응시료 · 훈련 지원사업 ({results.length}건)
              </h3>
            )}
          </section>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-12 px-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <SearchX className="w-6 h-6" />
              </div>
              <p className="font-semibold text-slate-900">
                {onlyApplyable
                  ? '현재 바로 신규 신청할 수 있는 공고가 없습니다.'
                  : '조건에 맞는 검색 결과가 없습니다.'}
              </p>
              <p className="text-sm text-slate-500 mt-1.5">
                {onlyApplyable
                  ? '아래에서 접수 예정이거나 기관 확인이 필요한 관련 공고를 확인하거나, 직접 필터를 넓혀보세요.'
                  : parsedQuery?.ageLabel
                  ? '연령 조건을 수정·제거하거나 더 넓은 키워드(예: 창업, 생활비, 주거)로 검색해 보세요.'
                  : '다른 키워드나 카테고리로 다시 검색해 보세요.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-5">
                {parsedQuery?.sigungu && (
                  <button
                    type="button"
                    onClick={() =>
                      updateParams((p) => {
                        const cleaned = query.replace(parsedQuery.sigungu!, '').replace(/\s+/g, ' ').trim()
                        if (cleaned) p.set('q', cleaned)
                        else p.delete('q')
                        p.set('region', '서울')
                      })
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    서울 전체로 넓혀서 보기
                  </button>
                )}
                {onlyApplyable && (
                  <button
                    type="button"
                    onClick={toggleApplyable}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    전체 접수 상태 보기
                  </button>
                )}
                {parsedQuery?.ageLabel && (
                  <button
                    type="button"
                    onClick={removeAgeFromQuery}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    연령 조건 제거하고 검색
                  </button>
                )}
              </div>
            </div>

            {onlyApplyable && fallbackResults.length > 0 && (
              <section>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-3">
                  접수 예정 · 기관 확인이 필요한 관련 공고 ({fallbackResults.length})
                </h2>
                <div className="space-y-3.5">
                  {fallbackResults.map((item) => (
                    <ProgramCard
                      key={item.id}
                      item={item}
                      returnTo={currentSearchUrl}
                      showRecommendReasons={isRecommendMode}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {!loading && !error && matchedResults.length > 0 && (
          <div className="space-y-3.5">
            {matchedResults.map((item) => (
              <ProgramCard
                key={item.id}
                item={item}
                returnTo={currentSearchUrl}
                showRecommendReasons={isRecommendMode}
              />
            ))}
          </div>
        )}

        {!loading && !error && regionOnlyResults.length > 0 && (
          <section className="mt-10">
            <div className="mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {activeRegionLabel ? `${activeRegionLabel} 지역의 다른 혜택` : '함께 확인해 볼 혜택'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                거주 지역 조건은 맞지만 연령·직업 등 세부 조건은 공고 확인이 필요한 사업입니다.
              </p>
            </div>
            <div className="space-y-3.5">
              {regionOnlyResults.map((item) => (
                <ProgramCard
                  key={item.id}
                  item={item}
                  returnTo={currentSearchUrl}
                  showRecommendReasons={isRecommendMode}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 p-12 text-center text-sm text-slate-500">검색 결과를 불러오는 중...</div>}>
      <SearchResults />
    </Suspense>
  )
}
