import { NextResponse } from 'next/server'
import { listAllAuthUsers, requireAdminUser } from '@/lib/auth/admin-server'
import { createServiceClient } from '@/lib/supabase/admin'
import type {
  BookmarkedProgram,
  SavedRecommendProfile,
  SearchHistoryItem,
} from '@/lib/user/preferences'

function getKstDateKey(date: Date): string {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000)
  return kst.toISOString().slice(0, 10)
}

function isUserBanned(bannedUntil?: string | null): boolean {
  if (!bannedUntil) return false
  const ts = Date.parse(bannedUntil)
  return Number.isFinite(ts) && ts > Date.now()
}

function toSortedDistribution(map: Map<string, number>, limit = 10) {
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export async function GET() {
  const auth = await requireAdminUser()
  if (!auth.ok) return auth.response

  try {
    const users = await listAllAuthUsers()
    const now = Date.now()
    const dayMs = 24 * 60 * 60 * 1000
    const todayKst = getKstDateKey(new Date(now))

    let newToday = 0
    let newLast7d = 0
    let newLast30d = 0
    let activeLast7d = 0
    let activeLast30d = 0
    let bannedCount = 0
    let profileCompletedCount = 0
    let totalBookmarks = 0
    let totalSearchHistory = 0

    // 최근 14일 일별 가입자 수 초기화
    const dailySignupMap = new Map<string, number>()
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now - i * dayMs)
      dailySignupMap.set(getKstDateKey(d), 0)
    }

    const regionDist = new Map<string, number>()
    const ageDist = new Map<string, number>()
    const occupationDist = new Map<string, number>()
    const keywordCounts = new Map<string, number>()
    const bookmarkCounts = new Map<
      string,
      { id: string; title: string; sourceName: string; count: number }
    >()

    for (const u of users) {
      const createdMs = Date.parse(u.created_at)
      const createdKst = getKstDateKey(new Date(createdMs))

      if (createdKst === todayKst) newToday += 1
      if (now - createdMs <= 7 * dayMs) newLast7d += 1
      if (now - createdMs <= 30 * dayMs) newLast30d += 1

      if (dailySignupMap.has(createdKst)) {
        dailySignupMap.set(createdKst, (dailySignupMap.get(createdKst) ?? 0) + 1)
      }

      if (u.last_sign_in_at) {
        const lastSignInMs = Date.parse(u.last_sign_in_at)
        if (now - lastSignInMs <= 7 * dayMs) activeLast7d += 1
        if (now - lastSignInMs <= 30 * dayMs) activeLast30d += 1
      }

      if (isUserBanned(u.banned_until)) {
        bannedCount += 1
      }

      const meta = (u.user_metadata ?? {}) as Record<string, unknown>

      // 맞춤 조건 분석
      const profile = meta.ggul_profile as SavedRecommendProfile | undefined
      if (
        profile &&
        (profile.age ||
          profile.exactAge ||
          profile.region ||
          profile.occupation ||
          profile.interestKeyword)
      ) {
        profileCompletedCount += 1
        if (profile.region) {
          regionDist.set(profile.region, (regionDist.get(profile.region) ?? 0) + 1)
        }
        if (profile.age) {
          ageDist.set(profile.age, (ageDist.get(profile.age) ?? 0) + 1)
        }
        if (profile.occupation) {
          occupationDist.set(
            profile.occupation,
            (occupationDist.get(profile.occupation) ?? 0) + 1
          )
        }
      }

      // 북마크 분석
      const bookmarks = Array.isArray(meta.ggul_bookmarks)
        ? (meta.ggul_bookmarks as BookmarkedProgram[])
        : []
      totalBookmarks += bookmarks.length
      for (const b of bookmarks) {
        if (!b?.id || !b?.title) continue
        const existing = bookmarkCounts.get(b.id)
        if (existing) {
          existing.count += 1
        } else {
          bookmarkCounts.set(b.id, {
            id: b.id,
            title: b.title,
            sourceName: b.sourceName || '기타',
            count: 1,
          })
        }
      }

      // 검색 이력 분석
      const history = Array.isArray(meta.ggul_search_history)
        ? (meta.ggul_search_history as SearchHistoryItem[])
        : []
      totalSearchHistory += history.length
      for (const h of history) {
        const q = h?.query?.trim()
        if (!q) continue
        keywordCounts.set(q, (keywordCounts.get(q) ?? 0) + 1)
      }
    }

    const dailySignups = Array.from(dailySignupMap.entries()).map(([date, count]) => ({
      date,
      label: date.slice(5).replace('-', '/'),
      count,
    }))

    const topKeywords = toSortedDistribution(keywordCounts, 10)
    const topBookmarks = Array.from(bookmarkCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)

    // DB 테이블 통계 (cbt_questions, programs, program_reports)
    const adminClient = createServiceClient()

    let cbtTotal = 0
    let cbtCerts: { certName: string; count: number }[] = []
    try {
      const { data: cbtRows, count } = await adminClient
        .from('cbt_questions')
        .select('cert_name', { count: 'exact' })
        .limit(2000)

      cbtTotal = count ?? cbtRows?.length ?? 0
      const certMap = new Map<string, number>()
      for (const row of cbtRows ?? []) {
        const name = (row as { cert_name?: string }).cert_name
        if (name) {
          certMap.set(name, (certMap.get(name) ?? 0) + 1)
        }
      }
      cbtCerts = Array.from(certMap.entries())
        .map(([certName, cnt]) => ({ certName, count: cnt }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
    } catch {
      // 테이블 미생성 등 무시
    }

    let programsCount = 0
    try {
      const { count } = await adminClient
        .from('programs')
        .select('id', { count: 'exact', head: true })
      programsCount = count ?? 0
    } catch {
      // ignore
    }

    let pendingReportsCount = 0
    try {
      const { count } = await adminClient
        .from('program_reports')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending')
      pendingReportsCount = count ?? 0
    } catch {
      // ignore
    }

    return NextResponse.json({
      success: true,
      data: {
        users: {
          total: users.length,
          newToday,
          newLast7d,
          newLast30d,
          activeLast7d,
          activeLast30d,
          bannedCount,
          profileCompletedCount,
          profileCompletionRate:
            users.length > 0 ? Math.round((profileCompletedCount / users.length) * 100) : 0,
        },
        engagement: {
          totalBookmarks,
          totalSearchHistory,
          topKeywords,
          topBookmarks,
        },
        distributions: {
          regions: toSortedDistribution(regionDist, 8),
          ages: toSortedDistribution(ageDist, 6),
          occupations: toSortedDistribution(occupationDist, 8),
        },
        dailySignups,
        system: {
          cbtTotal,
          cbtCerts,
          programsCount,
          pendingReportsCount,
        },
      },
    })
  } catch (error) {
    console.error('Admin stats error:', error)
    return NextResponse.json(
      { success: false, error: '통계를 불러오는 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
