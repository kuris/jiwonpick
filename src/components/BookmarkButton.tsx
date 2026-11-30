'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bookmark } from 'lucide-react'
import {
  fetchUserGgulData,
  toggleBookmarkProgram,
  type BookmarkedProgram,
} from '@/lib/user/preferences'

interface BookmarkButtonProps {
  program: Omit<BookmarkedProgram, 'savedAt'>
  initialSaved?: boolean
  compact?: boolean
}

/**
 * 관심 지원사업 저장/해제 버튼. 비로그인 시 로그인 페이지로 안내합니다.
 */
export function BookmarkButton({ program, initialSaved, compact = false }: BookmarkButtonProps) {
  const router = useRouter()
  const [saved, setSaved] = useState(Boolean(initialSaved))
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (initialSaved !== undefined) {
      setSaved(initialSaved)
      return
    }
    let mounted = true
    fetchUserGgulData().then(({ userId, data }) => {
      if (!mounted || !userId) return
      setSaved(data.bookmarks.some((b) => b.id === program.id))
    })
    return () => {
      mounted = false
    }
  }, [initialSaved, program.id])

  const handleClick = async () => {
    if (busy) return
    setBusy(true)
    try {
      const res = await toggleBookmarkProgram(program)
      if (res.requiresLogin) {
        router.push('/login')
        return
      }
      setSaved(res.saved)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      title={saved ? '관심 지원사업에서 제거' : '관심 지원사업으로 저장'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
        compact ? 'px-3 py-2' : 'px-4 py-2.5'
      } ${
        saved
          ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
      }`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-amber-500 text-amber-500' : ''}`} />
      <span>{saved ? '저장됨' : '관심 저장'}</span>
    </button>
  )
}
