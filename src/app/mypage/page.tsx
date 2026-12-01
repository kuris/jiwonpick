'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Bookmark,
  Clock,
  ExternalLink,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { createClient } from '@/lib/supabase/client'
import { isAdminEmail } from '@/lib/auth/admin'
import {
  clearCbtHistory,
  clearSearchHistory,
  fetchUserGgulData,
  removeCbtAttempt,
  removeSearchHistoryItem,
  saveAlertSettings,
  saveRecommendProfile,
  toggleBookmarkProgram,
  type AlertSettings,
  type BookmarkedProgram,
  type CbtHistoryItem,
  type SavedRecommendProfile,
  type SearchHistoryItem,
} from '@/lib/user/preferences'
import { CbtAndAlertsSection } from '@/components/mypage/CbtAndAlertsSection'

const AGE_GROUPS = ['청소년', '청년(19-34)', '중장년(35-64)', '노인(65+)']
const REGIONS = [
  '서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산',
  '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주',
]
const OCCUPATIONS = ['직장인', '자영업자', '소상공인', '예비창업자', '무직/구직', '학생', '농어업인']
const CHILDREN_OPTS = [
  { value: '', label: '해당없음' },
  { value: '1', label: '1명' },
  { value: '2+', label: '2명 이상' },
]
const MARITAL_OPTS = [
  { value: '', label: '상관없음' },
  { value: 'single', label: '미혼' },
  { value: 'married', label: '기혼' },
]
const SPECIAL_OPTS = [
  { value: '1인가구', label: '1인가구' },
  { value: '무주택', label: '무주택' },
  { value: '한부모', label: '한부모·조손' },
  { value: '장애인', label: '장애인' },
  { value: '다문화', label: '다문화' },
  { value: '보훈', label: '보훈·유공자' },
]

interface BenefitItem {
  id: string
  sourceName: string
  title: string
  summary?: string
  organization?: string
  regionInfo?: { displayLabel: string }
  statusInfo?: { statusLabel: string; periodDisplay: string }
  ageEval?: { badgeLabel: string }
  officialLink?: { url: string; label: string } | null
}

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

function buildProfileSearchUrl(p: SavedRecommendProfile): string {
  const params = new URLSearchParams({ mode: 'recommend' })
  if (p.age) params.set('age', p.age)
  if (p.region) params.set('region', p.region)
  if (p.occupation) params.set('occupation', p.occupation)
  if (p.children) params.set('children', p.children)
  if (p.maritalStatus) params.set('maritalStatus', p.maritalStatus)
  if (p.specialConditions && p.specialConditions.length > 0) {
    params.set('special', p.specialConditions.join(','))
  }

  const keywords: string[] = []
  if (p.exactAge?.trim()) {
    const cleanAge = p.exactAge.trim().replace(/[^0-9]/g, '')
    if (cleanAge) keywords.push(`${cleanAge}세`)
  } else {
    if (p.age?.includes('청소년')) keywords.push('청소년')
    if (p.age?.includes('청년')) keywords.push('청년')
    if (p.age?.includes('중장년')) keywords.push('중장년')
    if (p.age?.includes('노인')) keywords.push('노인')
  }
  if (p.occupation) keywords.push(p.occupation === '무직/구직' ? '구직' : p.occupation)
  if (p.children === '2+') keywords.push('다자녀')
  if (p.children === '1') keywords.push('육아')
  if (p.interestKeyword?.trim()) keywords.push(p.interestKeyword.trim())

  if (keywords.length > 0) params.set('q', keywords.join(' '))
  return `/search?${params.toString()}`
}

export default function MyPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState<SearchHistoryItem[]>([])
  const [bookmarks, setBookmarks] = useState<BookmarkedProgram[]>([])
  const [profile, setProfile] = useState<SavedRecommendProfile | null>(null)
  const [cbtHistory, setCbtHistory] = useState<CbtHistoryItem[]>([])
  const [alertSettings, setAlertSettings] = useState<AlertSettings>({
    enabled: true,
    cbtRelated: true,
    deadlineSoon: true,
  })

  const [editingProfile, setEditingProfile] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [form, setForm] = useState({
    exactAge: '',
    age: '',
    region: '',
    occupation: '',
    children: '',
    maritalStatus: '',
    specialConditions: [] as string[],
    interestKeyword: '',
  })

  const [myBenefits, setMyBenefits] = useState<BenefitItem[]>([])
  const [benefitsTotal, setBenefitsTotal] = useState(0)
  const [loadingBenefits, setLoadingBenefits] = useState(false)

  const loadMyBenefits = useCallback(async (p: SavedRecommendProfile | null) => {
    if (!p || (!p.exactAge && !p.age && !p.region && !p.occupation && !p.children && !p.interestKeyword)) {
      setMyBenefits([])
      setBenefitsTotal(0)
      return
    }

    setLoadingBenefits(true)
    try {
      const searchUrl = buildProfileSearchUrl(p)
      const qs = searchUrl.split('?')[1] || ''
      const res = await fetch(`/api/search?${qs}&onlyApplyable=true`)
      const data = await res.json()
      if (data.success) {
        setMyBenefits(data.data.slice(0, 6))
        setBenefitsTotal(data.total || 0)
      }
    } catch {
      // ignore
    } finally {
      setLoadingBenefits(false)
    }
  }, [])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      setUser(data.user ?? null)
      if (data.user) {
        const res = await fetchUserGgulData()
        setHistory(res.data.searchHistory)
        setBookmarks(res.data.bookmarks)
        setCbtHistory(res.data.cbtHistory)
        setAlertSettings(res.data.alertSettings)
        const saved = res.data.profile
        setProfile(saved)
        if (saved) {
          setForm({
            exactAge: saved.exactAge || '',
            age: saved.age || '',
            region: saved.region || '',
            occupation: saved.occupation || '',
            children: saved.children || '',
            maritalStatus: saved.maritalStatus || '',
            specialConditions: saved.specialConditions || [],
            interestKeyword: saved.interestKeyword || '',
          })
          loadMyBenefits(saved)
        } else {
          setEditingProfile(true)
        }
      }
      setLoading(false)
    })
  }, [loadMyBenefits])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await saveRecommendProfile(form)
      const updated: SavedRecommendProfile = {
        ...form,
        updatedAt: new Date().toISOString(),
      }
      setProfile(updated)
      setEditingProfile(false)
      await loadMyBenefits(updated)
    } finally {
      setSavingProfile(false)
    }
  }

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

  const handleRemoveCbt = async (id: string) => {
    const next = await removeCbtAttempt(id)
    setCbtHistory(next)
  }

  const handleClearCbt = async () => {
    await clearCbtHistory()
    setCbtHistory([])
  }

  const handleToggleAlertSetting = async (key: 'enabled' | 'cbtRelated' | 'deadlineSoon') => {
    const nextInput = {
      enabled: key === 'enabled' ? !alertSettings.enabled : alertSettings.enabled,
      cbtRelated: key === 'cbtRelated' ? !alertSettings.cbtRelated : alertSettings.cbtRelated,
      deadlineSoon: key === 'deadlineSoon' ? !alertSettings.deadlineSoon : alertSettings.deadlineSoon,
    }
    setAlertSettings(nextInput)
    const saved = await saveAlertSettings(nextInput)
    setAlertSettings(saved)
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0]

  const hasSavedConditions = Boolean(
    profile &&
      (profile.exactAge ||
        profile.age ||
        profile.region ||
        profile.occupation ||
        profile.children ||
        profile.maritalStatus ||
        (profile.specialConditions && profile.specialConditions.length > 0) ||
        profile.interestKeyword)
  )

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {loading ? (
          <div className="space-y-4">
            <div className="h-28 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
            <div className="h-64 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
          </div>
        ) : !user ? (
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 text-center max-w-md mx-auto mt-8 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">로그인이 필요합니다</h1>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              로그인하면 나이·지역 등 내 조건을 저장해 두고 나만의 혜택을 한 번에 모아볼 수 있어요.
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
              <div className="flex items-center gap-2 flex-wrap">
                {isAdminEmail(user.email) && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs sm:text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    관리자 대시보드
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  로그아웃
                </button>
              </div>
            </section>

            {/* 나만의 혜택 모아보기 */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
                    <Sparkles className="w-5 h-5 text-blue-600" /> 나만의 혜택 모아보기
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    나이·지역·직업·관심 키워드를 저장해 두면 지금 신청 가능한 맞춤 혜택을 자동으로 모아 보여줍니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProfile((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {editingProfile ? '설정 닫기' : '내 조건 설정'}
                </button>
              </div>

              {editingProfile && (
                <form
                  onSubmit={handleSaveProfile}
                  className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 sm:p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        정확한 나이 (선택, 예: 40)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={form.exactAge}
                        onChange={(e) => setForm({ ...form, exactAge: e.target.value })}
                        placeholder="예: 40"
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        관심 키워드 (선택, 예: 창업, 월세)
                      </label>
                      <input
                        type="text"
                        value={form.interestKeyword}
                        onChange={(e) => setForm({ ...form, interestKeyword: e.target.value })}
                        placeholder="예: 창업, 월세, 교육"
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">연령대</label>
                    <div className="flex flex-wrap gap-1.5">
                      {AGE_GROUPS.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => setForm({ ...form, age: form.age === a ? '' : a })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            form.age === a
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">거주 지역</label>
                    <div className="flex flex-wrap gap-1.5">
                      {REGIONS.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setForm({ ...form, region: form.region === r ? '' : r })}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            form.region === r
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">직업 / 상태</label>
                      <div className="flex flex-wrap gap-1.5">
                        {OCCUPATIONS.map((o) => (
                          <button
                            key={o}
                            type="button"
                            onClick={() => setForm({ ...form, occupation: form.occupation === o ? '' : o })}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                              form.occupation === o
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">혼인 여부</label>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {MARITAL_OPTS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setForm({ ...form, maritalStatus: opt.value })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                              form.maritalStatus === opt.value
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">자녀 수</label>
                      <div className="flex flex-wrap gap-1.5">
                        {CHILDREN_OPTS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setForm({ ...form, children: opt.value })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                              form.children === opt.value
                                ? 'bg-amber-600 text-white border-amber-600'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      추가 가구·상황 조건 (복수 선택)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SPECIAL_OPTS.map((opt) => {
                        const active = form.specialConditions.includes(opt.value)
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                specialConditions: active
                                  ? prev.specialConditions.filter((v) => v !== opt.value)
                                  : [...prev.specialConditions, opt.value],
                              }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                              active
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
                    >
                      {savingProfile ? '저장 중...' : '조건 저장하고 혜택 모아보기'}
                    </button>
                  </div>
                </form>
              )}

              {hasSavedConditions && profile && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {profile.exactAge && (
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                          만 {profile.exactAge}세
                        </span>
                      )}
                      {profile.age && (
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                          {profile.age}
                        </span>
                      )}
                      {profile.region && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          {profile.region}
                        </span>
                      )}
                      {profile.occupation && (
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                          {profile.occupation}
                        </span>
                      )}
                      {profile.children && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                          자녀 {profile.children === '2+' ? '2명 이상(다자녀)' : '1명'}
                        </span>
                      )}
                      {profile.maritalStatus && (
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                          {profile.maritalStatus === 'married' ? '기혼' : '미혼'}
                        </span>
                      )}
                      {profile.specialConditions?.map((cond) => (
                        <span
                          key={cond}
                          className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold"
                        >
                          {cond}
                        </span>
                      ))}
                      {profile.interestKeyword && (
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                          # {profile.interestKeyword}
                        </span>
                      )}
                    </div>
                    <Link
                      href={`${buildProfileSearchUrl(profile)}&onlyApplyable=true`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      전체 {benefitsTotal}건 보기 →
                    </Link>
                  </div>

                  {loadingBenefits ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 rounded-2xl bg-slate-50 border border-slate-200/70 animate-pulse" />
                      ))}
                    </div>
                  ) : myBenefits.length === 0 ? (
                    <p className="text-sm text-slate-500 py-3">
                      현재 저장된 조건으로 바로 신청 가능한 공고가 없습니다. 조건을 조금 넓히거나 전체 검색을 확인해 보세요.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {myBenefits.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between gap-3 hover:border-blue-200 transition-colors"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-2">
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                                {item.sourceName}
                              </span>
                              {item.statusInfo && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                                  {item.statusInfo.statusLabel}
                                </span>
                              )}
                              {item.regionInfo && (
                                <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-500">
                                  <MapPin className="w-3 h-3" /> {item.regionInfo.displayLabel}
                                </span>
                              )}
                            </div>
                            <Link
                              href={`/program/${item.id}`}
                              className="font-bold text-sm text-slate-900 hover:text-blue-600 transition-colors line-clamp-2"
                            >
                              {item.title}
                            </Link>
                            {item.ageEval && (
                              <p className="text-[11px] text-blue-600 font-medium mt-1">
                                {item.ageEval.badgeLabel}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                            <span className="truncate">{item.organization}</span>
                            {item.officialLink && (
                              <a
                                href={item.officialLink.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-blue-600 shrink-0"
                              >
                                {item.officialLink.label} <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* 관련 공고 알림 & 내가 푼 CBT */}
            <CbtAndAlertsSection
              cbtHistory={cbtHistory}
              alertSettings={alertSettings}
              profile={profile}
              onRemoveCbt={handleRemoveCbt}
              onClearCbt={handleClearCbt}
              onToggleAlertSetting={handleToggleAlertSetting}
            />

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
