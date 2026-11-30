'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Sparkles } from 'lucide-react'

const SUGGESTED_CERTS = [
  'ADsP',
  'SQLD',
  '공인중개사',
  '요양보호사',
  '전산회계 1급',
  '소방설비기사',
  '한식조리기능사',
]

export function DynamicCbtSearch() {
  const router = useRouter()
  const [cert, setCert] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = cert.trim()
    if (trimmed.length < 2) return
    router.push(`/certifications/cbt/play?cert=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="bg-white rounded-2xl border border-indigo-200/80 p-5 sm:p-6 shadow-xs mb-8 space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-indigo-600" />
        <h2 className="text-base font-bold text-slate-900">
          원하는 자격증으로 모의 CBT 바로 만들기
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center bg-slate-50 rounded-xl border border-slate-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10"
      >
        <Search className="w-4 h-4 text-slate-400 ml-4 shrink-0" />
        <input
          type="text"
          value={cert}
          onChange={(e) => setCert(e.target.value)}
          placeholder="자격증 이름 입력 (예: ADsP, 공인중개사, 요양보호사, 소방설비기사)"
          className="w-full h-12 px-3 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          className="mr-1.5 px-4 h-9 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors shrink-0 cursor-pointer"
        >
          모의고사 생성
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400">추천:</span>
        {SUGGESTED_CERTS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() =>
              router.push(`/certifications/cbt/play?cert=${encodeURIComponent(name)}`)
            }
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-medium transition-colors cursor-pointer"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
