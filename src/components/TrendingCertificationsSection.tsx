import { connection } from 'next/server'
import { Flame } from 'lucide-react'
import { getDailyTrendingCertificationsByCategory } from '@/lib/certifications/trending'
import { TrendingCertificationsTabs } from '@/components/TrendingCertificationsTabs'

/**
 * 실제 데이터 기반으로 매일 자동 갱신되는 카테고리별 '요즘 뜨는 인기·유망 자격증' 섹션을 렌더링합니다.
 */
export async function TrendingCertificationsSection() {
  await connection()
  const payload = await getDailyTrendingCertificationsByCategory()

  return (
    <TrendingCertificationsTabs
      date={payload.date}
      source={payload.source}
      initialCategories={payload.categories}
    />
  )
}

/**
 * 인기·유망 자격증 섹션 로딩 스켈레톤입니다.
 */
export function TrendingCertificationsSkeleton() {
  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-rose-500" />
          <h2 className="text-lg font-bold text-slate-900">요즘 뜨는 인기·유망 자격증</h2>
          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold">
            HOT
          </span>
        </div>
      </div>
      <div className="flex gap-2 mb-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-7 w-20 bg-slate-200/70 rounded-full animate-pulse"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-4 border border-rose-200/70 shadow-xs animate-pulse"
          >
            <div className="h-5 w-24 bg-rose-50 rounded-full mb-3" />
            <div className="h-4 w-40 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-full bg-slate-100 rounded mb-1" />
            <div className="h-3 w-3/4 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    </section>
  )
}
