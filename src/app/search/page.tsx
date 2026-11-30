'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, Building2, Calendar, Users } from 'lucide-react'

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
      } catch (e) {
        setError('검색 중 오류가 발생했습니다.')
      } finally {
        setLoading(false)
      }
    }
    search()
  }, [query])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="font-bold text-blue-900">지원픽</Link>
          <form action="/search" className="flex-1 max-w-md mx-4">
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="지원사업 검색..."
              className="w-full px-4 py-2 border rounded-lg text-sm"
            />
          </form>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-4">
          {query ? `"${query}" 검색 결과` : '전체 지원사업'}
          {!loading && <span className="text-gray-500 font-normal ml-2">({results.length}건)</span>}
        </h1>

        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-5 animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p>검색 결과가 없습니다.</p>
            <p className="text-sm mt-2">다른 키워드로 검색해 보세요.</p>
          </div>
        )}

        <div className="space-y-4">
          {results.map((item) => (
            <div key={item.id} className="bg-white rounded-xl p-5 shadow-sm border hover:shadow-md transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      item.source === 'gov24' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {item.sourceName}
                    </span>
                    {item.category && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {item.category}
                      </span>
                    )}
                  </div>
                  <h2 className="font-semibold text-lg mb-2">
                    <Link href={`/program/${item.id}`} className="hover:text-blue-600">
                      {item.title}
                    </Link>
                  </h2>
                  {item.summary && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{item.summary}</p>
                  )}
                  <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                    {item.organization && (
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {item.organization}
                      </span>
                    )}
                    {item.target && (
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" /> {item.target}
                      </span>
                    )}
                    {item.period && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {item.period}
                      </span>
                    )}
                  </div>
                </div>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                  >
                    신청하기 <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">로딩 중...</div>}>
      <SearchResults />
    </Suspense>
  )
}
