'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Flame } from 'lucide-react'
import type {
  TrendingCategory,
  TrendingCertItem,
} from '@/lib/certifications/trending'

const CATEGORIES: TrendingCategory[] = [
  '전체',
  'IT·데이터',
  '전기·설비',
  '건설·안전·중장비',
  '회계·사무',
  '보건·복지·조리',
]

interface Props {
  date: string
  source: 'realtime_api_daily' | 'fallback'
  initialCategories: Record<TrendingCategory, TrendingCertItem[]>
}

export function TrendingCertificationsTabs({
  date,
  source,
  initialCategories,
}: Props) {
  const [selected, setSelected] = useState<TrendingCategory>('전체')
  const [categoriesMap, setCategoriesMap] =
    useState<Record<TrendingCategory, TrendingCertItem[]>>(initialCategories)
  const [loading, setLoading] = useState(false)

  const formattedDate = date.replace(/-/g, '.')
  const items = categoriesMap[selected] || []

  async function handleSelectCategory(cat: TrendingCategory) {
    setSelected(cat)
    if (categoriesMap[cat] && categoriesMap[cat].length > 0) {
      return
    }
    setLoading(true)
    try {
      const res = await fetch(
        `/api/certifications/trending?category=${encodeURIComponent(cat)}`
      )
      const json = await res.json()
      if (json?.success && Array.isArray(json.items)) {
        setCategoriesMap((prev) => ({
          ...prev,
          [cat]: json.items,
        }))
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mb-10">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-rose-500" />
          <h2 className="text-lg font-bold text-slate-900">요즘 뜨는 인기·유망 자격증</h2>
          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold">
            HOT
          </span>
        </div>
        <span className="text-xs text-slate-500">
          {source === 'realtime_api_daily'
            ? `큐넷·고용24·검색 데이터 기준 · ${formattedDate} 갱신`
            : `${formattedDate} 기준`}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((cat) => {
          const active = selected === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-600'
              }`}
            >
              {cat}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {Array.from({ length: 3 }).map((_, idx) => (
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
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/search?q=${encodeURIComponent(item.query)}`}
              className="group bg-white rounded-2xl p-4 border border-rose-200/70 shadow-xs hover:border-rose-400 hover:shadow-md transition-all flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-semibold">
                    {item.tag}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="font-bold text-sm text-slate-900 group-hover:text-rose-600 mb-1">
                  {item.name}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {item.desc}
                </p>
              </div>

              {(item.metrics.regStatus === 'open' ||
                item.metrics.regStatus === 'upcoming' ||
                item.metrics.trainingCount > 0 ||
                item.metrics.searchCount > 0 ||
                item.metrics.cbtCount > 0) && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                  {item.metrics.regStatus === 'open' && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                      접수 중
                    </span>
                  )}
                  {item.metrics.regStatus === 'upcoming' && (
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-semibold">
                      접수 예정
                    </span>
                  )}
                  {item.metrics.trainingCount > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                      국비훈련 {item.metrics.trainingCount}건
                    </span>
                  )}
                  {item.metrics.searchCount > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-semibold">
                      검색 {item.metrics.searchCount}회
                    </span>
                  )}
                  {item.metrics.cbtCount > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      CBT {item.metrics.cbtCount}문항
                    </span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
