import { NextRequest, NextResponse } from 'next/server'
import { isAdminEmail } from '@/lib/auth/admin'
import { listAllAuthUsers, requireAdminUser } from '@/lib/auth/admin-server'
import type {
  BookmarkedProgram,
  SavedRecommendProfile,
  SearchHistoryItem,
} from '@/lib/user/preferences'

function isUserBanned(bannedUntil?: string | null): boolean {
  if (!bannedUntil) return false
  const ts = Date.parse(bannedUntil)
  return Number.isFinite(ts) && ts > Date.now()
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser()
  if (!auth.ok) return auth.response

  try {
    const { searchParams } = new URL(request.url)
    const query = (searchParams.get('q') || '').trim().toLowerCase()
    const status = searchParams.get('status') || 'all' // 'all' | 'active' | 'banned'
    const page = Math.max(1, Number(searchParams.get('page') || 1))
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)))

    const users = await listAllAuthUsers()

    const mapped = users
      .map((u) => {
        const meta = (u.user_metadata ?? {}) as Record<string, unknown>
        const name =
          (meta.full_name as string) ||
          (meta.name as string) ||
          u.email?.split('@')[0] ||
          '이름 없음'
        const avatarUrl = (meta.avatar_url as string) || (meta.picture as string) || null
        const provider =
          (u.app_metadata?.provider as string) ||
          (Array.isArray(u.app_metadata?.providers)
            ? (u.app_metadata.providers[0] as string)
            : 'email')
        const banned = isUserBanned(u.banned_until)
        const profile = (meta.ggul_profile as SavedRecommendProfile) || null
        const bookmarks = Array.isArray(meta.ggul_bookmarks)
          ? (meta.ggul_bookmarks as BookmarkedProgram[])
          : []
        const searchHistory = Array.isArray(meta.ggul_search_history)
          ? (meta.ggul_search_history as SearchHistoryItem[])
          : []

        const hasProfile = Boolean(
          profile &&
            (profile.exactAge ||
              profile.age ||
              profile.region ||
              profile.occupation ||
              profile.interestKeyword)
        )

        return {
          id: u.id,
          email: u.email || '',
          name,
          avatarUrl,
          provider,
          createdAt: u.created_at,
          lastSignInAt: u.last_sign_in_at || null,
          emailConfirmedAt: u.email_confirmed_at || null,
          isBanned: banned,
          bannedUntil: u.banned_until || null,
          isAdmin: isAdminEmail(u.email),
          hasProfile,
          profile,
          bookmarkCount: bookmarks.length,
          bookmarks: bookmarks.slice(0, 10),
          searchHistoryCount: searchHistory.length,
          searchHistory: searchHistory.slice(0, 10),
        }
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

    const filtered = mapped.filter((u) => {
      if (status === 'active' && u.isBanned) return false
      if (status === 'banned' && !u.isBanned) return false
      if (query) {
        const matchEmail = u.email.toLowerCase().includes(query)
        const matchName = u.name.toLowerCase().includes(query)
        if (!matchEmail && !matchName) return false
      }
      return true
    })

    const total = filtered.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const safePage = Math.min(page, totalPages)
    const offset = (safePage - 1) * limit
    const items = filtered.slice(offset, offset + limit)

    return NextResponse.json({
      success: true,
      data: {
        users: items,
        total,
        page: safePage,
        limit,
        totalPages,
        summary: {
          all: mapped.length,
          active: mapped.filter((u) => !u.isBanned).length,
          banned: mapped.filter((u) => u.isBanned).length,
        },
      },
    })
  } catch (error) {
    console.error('Admin users list error:', error)
    return NextResponse.json(
      { success: false, error: '회원 목록을 불러오는 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
