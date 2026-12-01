'use client'

import {
  Activity,
  Award,
  Bookmark,
  Database,
  RefreshCw,
  Search,
  SlidersHorizontal,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'

export interface AdminStatsData {
  users: {
    total: number
    newToday: number
    newLast7d: number
    newLast30d: number
    activeLast7d: number
    activeLast30d: number
    bannedCount: number
    profileCompletedCount: number
    profileCompletionRate: number
  }
  engagement: {
    totalBookmarks: number
    totalSearchHistory: number
    topKeywords: { label: string; count: number }[]
    topBookmarks: { id: string; title: string; sourceName: string; count: number }[]
  }
  distributions: {
    regions: { label: string; count: number }[]
    ages: { label: string; count: number }[]
    occupations: { label: string; count: number }[]
  }
  dailySignups: { date: string; label: string; count: number }[]
  system: {
    cbtTotal: number
    cbtCerts: { certName: string; count: number }[]
    programsCount: number
    pendingReportsCount: number
  }
}

interface AdminStatsViewProps {
  stats: AdminStatsData | null
  loading: boolean
  onRefresh: () => void
}

function DistributionList({
  title,
  items,
  barColor,
}: {
  title: string
  items: { label: string; count: number }[]
  barColor: string
}) {
  const max = items.reduce((acc, cur) => Math.max(acc, cur.count), 1)

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <h3 className="text-sm font-bold text-slate-900 mb-3.5">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">수집된 데이터가 없습니다.</p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 truncate">{item.label}</span>
                <span className="font-semibold text-slate-900 tabular-nums">{item.count}명</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor}`}
                  style={{ width: `${Math.max(6, Math.round((item.count / max) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function AdminStatsView({ stats, loading, onRefresh }: AdminStatsViewProps) {
  if (loading && !stats) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-white border border-slate-200/80 animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
        <p className="text-sm text-slate-500 mb-4">통계 데이터를 불러오지 못했습니다.</p>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> 다시 시도
        </button>
      </div>
    )
  }

  const maxDailySignup = stats.dailySignups.reduce((m, d) => Math.max(m, d.count), 1)

  return (
    <div className="space-y-6">
      {/* 상단 액션 바 */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-500">
          실시간 Supabase Auth 회원 및 서비스 이용 지표입니다.
        </p>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          새로고침
        </button>
      </div>

      {/* 핵심 KPI 카드 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">전체 회원 수</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {stats.users.total.toLocaleString()}명
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            오늘 +{stats.users.newToday} · 7일 +{stats.users.newLast7d} · 정지 {stats.users.bannedCount}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">최근 7일 활성 회원</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {stats.users.activeLast7d.toLocaleString()}명
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            최근 30일 활성 {stats.users.activeLast30d.toLocaleString()}명
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">맞춤 조건 설정률</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {stats.users.profileCompletionRate}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.users.profileCompletedCount}명이 내 조건 저장
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">누적 북마크 / 검색</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {stats.engagement.totalBookmarks.toLocaleString()} /{' '}
            {stats.engagement.totalSearchHistory.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            관심 저장 · 최근 검색 이력 합계
          </p>
        </div>
      </div>

      {/* 최근 14일 신규 가입 추이 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-5">
          <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            최근 14일 신규 가입 추이
          </h3>
          <span className="text-xs text-slate-400">최근 30일 총 {stats.users.newLast30d}명</span>
        </div>
        <div className="grid grid-cols-14 gap-1.5 sm:gap-2 items-end h-36 pt-4">
          {stats.dailySignups.map((d) => {
            const heightPct = d.count === 0 ? 6 : Math.max(14, Math.round((d.count / maxDailySignup) * 100))
            return (
              <div key={d.date} className="flex flex-col items-center justify-end h-full gap-1.5 group">
                <span className="text-[10px] font-semibold text-slate-500 tabular-nums">
                  {d.count > 0 ? d.count : ''}
                </span>
                <div className="w-full flex items-end justify-center flex-1">
                  <div
                    title={`${d.date}: ${d.count}명`}
                    className={`w-full max-w-[24px] rounded-t-md transition-all ${
                      d.count > 0
                        ? 'bg-gradient-to-t from-blue-600 to-indigo-500 group-hover:brightness-110'
                        : 'bg-slate-100'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 truncate max-w-full">{d.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 회원 조건 분포 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DistributionList
          title="회원 지역 분포"
          items={stats.distributions.regions}
          barColor="bg-emerald-500"
        />
        <DistributionList
          title="회원 연령대 분포"
          items={stats.distributions.ages}
          barColor="bg-blue-500"
        />
        <DistributionList
          title="회원 직업·상태 분포"
          items={stats.distributions.occupations}
          barColor="bg-indigo-500"
        />
      </div>

      {/* 인기 검색어 & 인기 관심 지원사업 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3.5">
            <Search className="w-4 h-4 text-indigo-600" />
            회원 인기 검색어 TOP 10
          </h3>
          {stats.engagement.topKeywords.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">검색 이력이 아직 없습니다.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {stats.engagement.topKeywords.map((kw, idx) => (
                <span
                  key={kw.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
                >
                  <span className="text-[11px] font-bold text-blue-600">{idx + 1}</span>
                  <span>{kw.label}</span>
                  <span className="text-[11px] text-slate-400">({kw.count})</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3.5">
            <Bookmark className="w-4 h-4 text-amber-500" />
            인기 관심 저장 지원사업
          </h3>
          {stats.engagement.topBookmarks.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">북마크 데이터가 아직 없습니다.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.engagement.topBookmarks.map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                      {b.title}
                    </p>
                    <p className="text-[11px] text-slate-400">{b.sourceName}</p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold tabular-nums">
                    {b.count}명
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 시스템 / 데이터 현황 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Database className="w-4 h-4 text-slate-700" />
            데이터베이스 &amp; CBT 문제은행 현황
          </h3>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
              CBT 총 {stats.system.cbtTotal.toLocaleString()}문항
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
              DB 저장 공고 {stats.system.programsCount.toLocaleString()}건
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
              미처리 신고 {stats.system.pendingReportsCount.toLocaleString()}건
            </span>
          </div>
        </div>

        {stats.system.cbtCerts.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {stats.system.cbtCerts.map((cert) => (
              <div
                key={cert.certName}
                className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 truncate">
                  <Award className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{cert.certName}</span>
                </span>
                <span className="text-xs font-bold text-slate-900 shrink-0 tabular-nums">
                  {cert.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
