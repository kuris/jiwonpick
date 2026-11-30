'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Bookmark,
  Clock,
  ExternalLink,
  LogOut,
  Search,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { createClient } from '@/lib/supabase/client'
import {
  clearSearchHistory,
  fetchUserGgulData,
  removeSearchHistoryItem,
  toggleBookmarkProgram,
  type BookmarkedProgram,
  type SavedRecommendProfile,
  type SearchHistoryItem,
} from '@/lib/user/preferences'

function formatRelativeDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

export default function MyPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState<SearchHistoryItem[]>([])
  const [bookmarks, setBookmarks] = useState<BookmarkedProgram[]>([])
  const [profile, setProfile] = useState<SavedRecommendProfile | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      setUser(data.user ?? null)
      if (data.user) {
        const res = await fetchUserGgulData()
        setHistory(res.data.searchHistory)
        setBookmarks(res.data.bookmarks)
        setProfile(res.data.profile)
      }
      setLoading(false)
    })
  }, [])

  const handleDeleteHistory = async (url: string) => {
    const next = await removeSearchHistoryItem(url)
    setHistory(next)
  }

  const handleClearHistory = async () => {
    await clearSearchHistory()
    setHistory([])
  }

  const handleRemoveBookmark = async (item: BookmarkedProgram) => {
    const res = await toggleBookmarkProgram(item)
    setBookmarks(res.bookmarks)
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const buildProfileSearchUrl = (p: SavedRecommendProfile) => {
    const params = new URLSearchParams({ mode: 'recommend' })
    if (p.age) params.set('age', p.age)
    if (p.region) params.set('region', p.region)
    if (p.occupation) params.set('occupation', p.occupation)
    if (p.children) params.set('children', p.children)
    const keywords: string[] = []
    if (p.age?.includes('청소년')) keywords.push('청소년')
    if (p.age?.includes('청년')) keywords.push('청년')
    if (p.age?.includes('중장년')) keywords.push('중장년')
    if (p.age?.includes('노인')) keywords.push('노인')
    if (p.occupation) keywords.push(p.occupation === '무직/구직' ? '구직' : p.occupation)
    if (p.children === '2+') keywords.push('다자녀')
    if (p.children === '1') keywords.push('육아')
    if (keywords.length > 0) params.set('q', keywords.join(' '))
    return `/search?${params.toString()}`
  }

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {loading ? (
          <div className="space-y-4">
            <div className="h-28 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
            <div className="h-48 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
          </div>
        ) : !user ? (
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 text-center max-w-md mx-auto mt-8 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">로그인이 필요합니다</h1>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              로그인하면 최근 검색 이력, 관심 지원사업 저장, 맞춤 조건 자동 저장 기능을 이용할 수 있어요.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-blue-600 transition-colors"
            >
              Google로 로그인하기
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 계정 요약 */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  {displayName?.[0] || 'U'}
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">
                    {displayName}님의 꿀정보
                  </h1>
                  {user.email && (
                    <p className="text-xs sm:text-sm text-slate-500 truncate">{user.email}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                로그아웃
              </button>
            </section>

            {/* 내 맞춤 조건 바로가기 */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between gap-3 mb-3">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
                  <Sparkles className="w-5 h-5 text-blue-600" /> 내 저장 맞춤 조건
                </h2>
                <Link
                  href="/recommend"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  조건 수정하기
                </Link>
              </div>
              {profile && (profile.age || profile.region || profile.occupation || profile.children) ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {profile.age && (
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                        {profile.age}
                      </span>
                    )}
                    {profile.region && (
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                        {profile.region}
                      </span>
                    )}
                    {profile.occupation && (
                      <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                        {profile.occupation}
                      </span>
                    )}
                    {profile.children && (
                      <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                        자녀 {profile.children === '2+' ? '2명 이상(다자녀)' : '1명'}
                      </span>
                    )}
                  </div>
                  <Link
                    href={buildProfileSearchUrl(profile)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:brightness-110 transition-all shrink-0"
                  >
                    이 조건으로 바로 찾기
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  아직 저장된 맞춤 조건이 없습니다.{' '}
                  <Link href="/recommend" className="text-blue-600 font-semibold hover:underline">
                    맞춤 혜택 찾기
                  </Link>
                  에서 조건을 선택하면 자동으로 저장됩니다.
                </p>
              )}
            </section>

            {/* 관심 지원사업 */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
                  <Bookmark className="w-5 h-5 text-amber-500" /> 관심 지원사업 ({bookmarks.length})
                </h2>
              </div>

              {bookmarks.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  아직 저장한 관심 지원사업이 없습니다. 검색 결과나 상세 페이지에서 &lsquo;관심 저장&rsquo;을 눌러보세요.
                </p>
              ) : (
                <div className="space-y-3">
                  {bookmarks.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-200 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                            {item.sourceName}
                          </span>
                          {item.statusLabel && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {item.statusLabel}
                            </span>
                          )}
                        </div>
                        <Link
                          href={`/program/${item.id}`}
                          className="font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        {item.organization && (
                          <p className="text-xs text-slate-500 mt-1 truncate">
                            {item.organization}
                            {item.period ? ` · ${item.period}` : ''}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
                          >
                            확인 <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveBookmark(item)}
                          className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                          aria-label="관심 저장 삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 최근 검색 이력 */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
                  <Clock className="w-5 h-5 text-indigo-600" /> 내 최근 검색 이력 ({history.length})
                </h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="text-xs font-medium text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    전체 삭제
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  최근 검색 이력이 없습니다. 검색을 이용하면 자동으로 기록됩니다.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {history.map((h) => (
                    <div
                      key={h.url}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <Link
                        href={h.url}
                        className="flex items-center gap-2.5 min-w-0 flex-1 group"
                      >
                        <Search className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
                        <span className="text-sm font-medium text-slate-800 group-hover:text-blue-600 truncate">
                          {h.query}
                        </span>
                        {typeof h.total === 'number' && (
                          <span className="text-xs text-slate-400 shrink-0">
                            ({h.total}건)
                          </span>
                        )}
                      </Link>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline text-[11px] text-slate-400">
                          {formatRelativeDate(h.searchedAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteHistory(h.url)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          aria-label="검색 이력 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
