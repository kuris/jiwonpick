'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { BarChart3, Lock, ShieldCheck, Users } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { createClient } from '@/lib/supabase/client'
import { isAdminEmail } from '@/lib/auth/admin'
import {
  AdminStatsView,
  type AdminStatsData,
} from '@/components/admin/AdminStatsView'
import {
  AdminUsersView,
  type AdminUsersResponse,
} from '@/components/admin/AdminUsersView'

type AdminTab = 'stats' | 'users'

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<AdminTab>('stats')

  const [stats, setStats] = useState<AdminStatsData | null>(null)
  const [statsLoading, setStatsLoading] = useState(false)

  const [usersData, setUsersData] = useState<AdminUsersResponse | null>(null)
  const [usersLoading, setUsersLoading] = useState(false)
  const [userQuery, setUserQuery] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [userStatus, setUserStatus] = useState<'all' | 'active' | 'banned'>('all')
  const [userPage, setUserPage] = useState(1)

  const isAuthorized = isAdminEmail(user?.email)

  const fetchStats = useCallback(async () => {
    setStatsLoading(true)
    try {
      const res = await fetch('/api/admin/stats')
      const json = await res.json()
      if (json.success) {
        setStats(json.data)
      }
    } catch {
      // ignore
    } finally {
      setStatsLoading(false)
    }
  }, [])

  const fetchUsers = useCallback(
    async (q: string, status: 'all' | 'active' | 'banned', page: number) => {
      setUsersLoading(true)
      try {
        const params = new URLSearchParams({
          status,
          page: String(page),
          limit: '20',
        })
        if (q.trim()) params.set('q', q.trim())
        const res = await fetch(`/api/admin/users?${params.toString()}`)
        const json = await res.json()
        if (json.success) {
          setUsersData(json.data)
        }
      } catch {
        // ignore
      } finally {
        setUsersLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null)
      setAuthLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (authLoading || !isAuthorized) return
    let cancelled = false

    const loadInitial = async () => {
      try {
        const res = await fetch('/api/admin/stats')
        const json = await res.json()
        if (!cancelled && json.success) {
          setStats(json.data)
        }
      } catch {
        // ignore
      }
    }

    loadInitial()
    return () => {
      cancelled = true
    }
  }, [authLoading, isAuthorized])

  useEffect(() => {
    if (authLoading || !isAuthorized) return
    let cancelled = false

    const loadUsers = async () => {
      try {
        const params = new URLSearchParams({
          status: userStatus,
          page: String(userPage),
          limit: '20',
        })
        if (searchTerm.trim()) params.set('q', searchTerm.trim())
        const res = await fetch(`/api/admin/users?${params.toString()}`)
        const json = await res.json()
        if (!cancelled && json.success) {
          setUsersData(json.data)
        }
      } catch {
        // ignore
      }
    }

    loadUsers()
    return () => {
      cancelled = true
    }
  }, [authLoading, isAuthorized, searchTerm, userStatus, userPage])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setUserPage(1)
    setSearchTerm(userQuery)
  }

  const handleStatusChange = (nextStatus: 'all' | 'active' | 'banned') => {
    setUserStatus(nextStatus)
    setUserPage(1)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {authLoading ? (
          <div className="space-y-4">
            <div className="h-24 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
            <div className="h-72 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
          </div>
        ) : !user ? (
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 text-center max-w-md mx-auto mt-10 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">관리자 로그인이 필요합니다</h1>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              관리자 계정으로 로그인한 뒤 이용해 주세요.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-indigo-600 transition-colors"
            >
              로그인 페이지로 이동
            </Link>
          </div>
        ) : !isAuthorized ? (
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 text-center max-w-md mx-auto mt-10 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">접근 권한이 없습니다</h1>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              이 페이지는 지정된 최고 관리자 계정 전용입니다.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              홈으로 돌아가기
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 관리자 헤더 배너 */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-sm shadow-indigo-600/20 shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                      관리자 센터
                    </h1>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                      ADMIN
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {user.email} · 서비스 전반 통계 및 회원 관리
                  </p>
                </div>
              </div>

              {/* 탭 전환 */}
              <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200/70 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab('stats')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'stats'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  전반적인 통계
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'users'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  회원 관리
                  {usersData && (
                    <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                      {usersData.summary.all}
                    </span>
                  )}
                </button>
              </div>
            </section>

            {activeTab === 'stats' ? (
              <AdminStatsView stats={stats} loading={statsLoading} onRefresh={fetchStats} />
            ) : (
              <AdminUsersView
                data={usersData}
                loading={usersLoading}
                query={userQuery}
                status={userStatus}
                page={userPage}
                onQueryChange={setUserQuery}
                onSearchSubmit={handleSearchSubmit}
                onStatusChange={handleStatusChange}
                onPageChange={setUserPage}
                onRefresh={() => {
                  fetchUsers(searchTerm, userStatus, userPage)
                  fetchStats()
                }}
              />
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
