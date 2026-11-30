'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, MonitorCheck } from 'lucide-react'
import { CERTIFICATION_CATALOG, type CertCategory } from '@/lib/eligibility/cert'
import { findCbtExamByCertName } from '@/lib/cbt/questions'

const CATEGORIES: Array<'전체' | CertCategory> = [
  '전체',
  'IT·데이터',
  '전기·설비',
  '건설·안전·중장비',
  '회계·사무',
  '보건·복지·조리',
]

export function CertificationsBrowser() {
  const [selected, setSelected] = useState<'전체' | CertCategory>('전체')

  const filtered =
    selected === '전체'
      ? CERTIFICATION_CATALOG
      : CERTIFICATION_CATALOG.filter((c) => c.category === selected)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = selected === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((cert) => {
          const cbtExam = findCbtExamByCertName(cert.name)
          return (
            <div
              key={cert.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
                    {['기술사', '기능장', '기사', '산업기사', '기능사'].includes(cert.series)
                      ? `국가기술자격 · ${cert.series}`
                      : cert.series}
                  </span>
                  {cert.category && (
                    <span className="text-[11px] text-slate-400 font-medium">
                      {cert.category}
                    </span>
                  )}
                </div>
                <div className="text-base font-bold text-slate-900 mb-1.5">{cert.name}</div>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {cert.eligibilitySummary}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <Link
                  href={`/search?q=${encodeURIComponent(cert.name)}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-700 text-xs font-semibold transition-colors"
                >
                  일정·훈련 <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href={
                    cbtExam
                      ? `/certifications/cbt/${cbtExam.id}`
                      : `/certifications/cbt/play?cert=${encodeURIComponent(cert.name)}`
                  }
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                >
                  <MonitorCheck className="w-3.5 h-3.5" /> CBT
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
