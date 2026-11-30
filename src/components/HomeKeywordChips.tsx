'use client'

import { useRouter } from 'next/navigation'

/**
 * 첫 검색 동선이 애드센스 전면 광고(#google_vignette)로 가로막히지 않도록
 * <a> 대신 button + router.push로 검색 페이지로 이동합니다.
 */
export function HomeKeywordChips({ keywords }: { keywords: string[] }) {
  const router = useRouter()

  return (
    <div className="flex flex-wrap justify-center lg:justify-start items-center gap-2 mt-5">
      <span className="text-xs font-medium text-slate-400 mr-1">인기 키워드</span>
      {keywords.map((kw) => (
        <button
          key={kw}
          type="button"
          onClick={() => router.push(`/search?q=${encodeURIComponent(kw)}`)}
          className="px-3.5 py-1.5 bg-white/90 border border-slate-200/80 rounded-full text-xs sm:text-sm font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-600 transition-all shadow-2xs cursor-pointer"
        >
          # {kw}
        </button>
      ))}
    </div>
  )
}
