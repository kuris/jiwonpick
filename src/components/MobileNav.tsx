'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, MapPin, ShieldCheck, Sparkles, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { isAdminEmail } from '@/lib/auth/admin'

const mobileLinks = [
  { href: '/', label: '홈', icon: Home },
  { href: '/search', label: '검색', icon: Search },
  { href: '/recommend', label: '맞춤', icon: Sparkles },
  { href: '/region', label: '지역', icon: MapPin },
  { href: '/mypage', label: '내정보', icon: User },
]

function MobileNavLinks({
  activePath,
  isAdmin = false,
}: {
  activePath?: string | null
  isAdmin?: boolean
}) {
  const links = isAdmin
    ? [...mobileLinks, { href: '/admin', label: '관리자', icon: ShieldCheck }]
    : mobileLinks

  return (
    <div className="flex justify-around items-center h-16 px-2">
      {links.map((item) => {
        const isActive = item.href === '/'
          ? activePath === '/'
          : activePath === item.href || activePath?.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-1 w-14 py-1 rounded-xl transition-colors ${
              isActive
                ? item.href === '/admin'
                  ? 'text-indigo-600'
                  : 'text-blue-600'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <item.icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
            <span className={`text-[11px] ${isActive ? 'font-semibold' : 'font-medium'}`}>
              {item.label}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

function MobileNavInner() {
  const pathname = usePathname()
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setIsAdmin(isAdminEmail(data.user?.email))
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(isAdminEmail(session?.user?.email))
    })

    return () => subscription.unsubscribe()
  }, [])

  return <MobileNavLinks activePath={pathname} isAdmin={isAdmin} />
}

export function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 z-50 pb-safe">
      <Suspense fallback={<MobileNavLinks />}>
        <MobileNavInner />
      </Suspense>
    </nav>
  )
}
