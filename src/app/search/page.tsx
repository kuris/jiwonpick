'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, Building2, Calendar, Users, SearchX } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

interface SearchResult {
  id: string
  source: string
  sourceName: string
  title: string
  summary?: string
  target?: string
  organization?: string
  period?: string
  category?: string
  url?: string
}

function SearchResults() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function search() {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        if (data.success) {
          setResults(data.data)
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
  }, [query])

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header showSearch searchQuery={query} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-baseline justify-between mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {query ? (
              <>
                <span className="text-blue-600">&ldquo;{query}&rdquo;</span> 검색 결과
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

        {!loading && !error && results.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-20 px-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <SearchX className="w-6 h-6" />
            </div>
            <p className="font-semibold text-slate-900">검색 결과가 없습니다.</p>
            <p className="text-sm text-slate-500 mt-1.5">다른 키워드나 카테고리로 다시 검색해 보세요.</p>
          </div>
        )}

        <div className="space-y-3.5">
          {results.map((item) => (
            <div
              key={item.id}
              className="group bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.04)] hover:border-blue-200 hover:shadow-md transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        item.source === 'gov24'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {item.sourceName}
                    </span>
                    {item.category && (
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {item.category}
                      </span>
                    )}
                  </div>

                  <h2 className="font-bold text-lg text-slate-900 mb-2 leading-snug">
                    <Link
                      href={`/program/${item.id}`}
                      className="hover:text-blue-600 transition-colors"
                    >
                      {item.title}
                    </Link>
                  </h2>

                  {item.summary && (
                    <p className="text-sm text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                      {item.summary}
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
                    {item.period && (
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {item.period}
                      </span>
                    )}
                  </div>
                </div>

                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors"
                  >
                    신청하기 <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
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
