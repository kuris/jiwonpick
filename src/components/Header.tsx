'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut, Search, ShieldCheck, Sparkles, User as UserIcon } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { isAdminEmail } from '@/lib/auth/admin'

interface HeaderProps {
  searchQuery?: string
  showSearch?: boolean
}

const navItems = [
  { href: '/search', label: '통합검색' },
  { href: '/recommend', label: '맞춤 혜택' },
  { href: '/region', label: '지역별 지원' },
  { href: '/certifications', label: '자격증·훈련' },
]

function DesktopNavLinks({
  activePath,
  user,
  onLogout,
}: {
  activePath?: string | null
  user?: User | null
  onLogout?: () => void
}) {
  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0]

  return (
    <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
      {navItems.map((item) => {
        const isActive =
          activePath === item.href || activePath?.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-2 rounded-lg transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
      <div className="w-px h-4 bg-slate-200 mx-2" />
      {user ? (
        <div className="flex items-center gap-2">
          {isAdminEmail(user.email) && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                activePath === '/admin' || activePath?.startsWith('/admin/')
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>관리자</span>
            </Link>
          )}
          <Link
            href="/mypage"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/70 transition-colors text-xs font-semibold"
          >
            <UserIcon className="w-3.5 h-3.5 text-blue-600" />
            <span>{displayName || '내 꿀정보'}</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors text-xs font-medium cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            로그아웃
          </button>
        </div>
      ) : (
        <Link
          href="/login"
          className="px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 active:scale-[0.98] transition-all text-sm font-medium shadow-sm"
        >
          로그인
        </Link>
      )}
    </nav>
  )
}

function DesktopNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUser(null)
    router.refresh()
  }

  return <DesktopNavLinks activePath={pathname} user={user} onLogout={handleLogout} />
}

export function Header({ searchQuery, showSearch = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-blue-600/25 group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900">
            꿀정보
          </span>
        </Link>

        {showSearch && (
          <form action="/search" className="flex-1 max-w-md">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 ml-0.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                name="q"
                defaultValue={searchQuery}
                placeholder="지원사업 검색..."
                className="w-full h-10 pl-10 pr-4 bg-slate-100/80 border border-transparent focus:bg-white focus:border-blue-500/40 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all"
              />
            </div>
          </form>
        )}

        <Suspense fallback={<DesktopNavLinks />}>
          <DesktopNav />
        </Suspense>
      </div>
    </header>
  )
}
