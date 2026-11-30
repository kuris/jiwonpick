import { createClient } from '@/lib/supabase/client'

export interface SearchHistoryItem {
  query: string
  url: string
  total?: number
  searchedAt: string
}

export interface BookmarkedProgram {
  id: string
  title: string
  sourceName: string
  organization?: string
  period?: string
  statusLabel?: string
  url?: string
  savedAt: string
}

export interface SavedRecommendProfile {
  exactAge?: string
  age?: string
  region?: string
  occupation?: string
  children?: string
  maritalStatus?: string
  incomeLevel?: string
  specialConditions?: string[]
  lowIncome?: boolean
  interestKeyword?: string
  updatedAt: string
}

export interface UserGgulData {
  searchHistory: SearchHistoryItem[]
  bookmarks: BookmarkedProgram[]
  profile: SavedRecommendProfile | null
}

const MAX_HISTORY = 15
const MAX_BOOKMARKS = 30

/**
 * 현재 로그인한 사용자의 검색 이력, 관심 지원사업, 맞춤 조건을 불러옵니다.
 */
export async function fetchUserGgulData(): Promise<{
  userId: string | null
  data: UserGgulData
}> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      userId: null,
      data: { searchHistory: [], bookmarks: [], profile: null },
    }
  }

  const meta = user.user_metadata || {}
  return {
    userId: user.id,
    data: {
      searchHistory: Array.isArray(meta.ggul_search_history)
        ? (meta.ggul_search_history as SearchHistoryItem[])
        : [],
      bookmarks: Array.isArray(meta.ggul_bookmarks)
        ? (meta.ggul_bookmarks as BookmarkedProgram[])
        : [],
      profile: (meta.ggul_profile as SavedRecommendProfile) || null,
    },
  }
}

/**
 * 로그인 사용자의 검색 이력을 저장합니다. (동일 URL 중복 제거, 최대 15건)
 */
export async function recordSearchHistory(item: Omit<SearchHistoryItem, 'searchedAt'>) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const current: SearchHistoryItem[] = Array.isArray(user.user_metadata?.ggul_search_history)
    ? user.user_metadata.ggul_search_history
    : []

  const filtered = current.filter((h) => h.url !== item.url)
  const next: SearchHistoryItem[] = [
    { ...item, searchedAt: new Date().toISOString() },
    ...filtered,
  ].slice(0, MAX_HISTORY)

  await supabase.auth.updateUser({
    data: { ggul_search_history: next },
  })
}

export async function removeSearchHistoryItem(url: string): Promise<SearchHistoryItem[]> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const current: SearchHistoryItem[] = Array.isArray(user.user_metadata?.ggul_search_history)
    ? user.user_metadata.ggul_search_history
    : []

  const next = current.filter((h) => h.url !== url)
  await supabase.auth.updateUser({
    data: { ggul_search_history: next },
  })
  return next
}

export async function clearSearchHistory(): Promise<void> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase.auth.updateUser({
    data: { ggul_search_history: [] },
  })
}

/**
 * 관심 지원사업을 저장하거나 해제합니다.
 */
export async function toggleBookmarkProgram(
  program: Omit<BookmarkedProgram, 'savedAt'>
): Promise<{ saved: boolean; bookmarks: BookmarkedProgram[]; requiresLogin?: boolean }> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { saved: false, bookmarks: [], requiresLogin: true }
  }

  const current: BookmarkedProgram[] = Array.isArray(user.user_metadata?.ggul_bookmarks)
    ? user.user_metadata.ggul_bookmarks
    : []

  const exists = current.some((b) => b.id === program.id)
  const next = exists
    ? current.filter((b) => b.id !== program.id)
    : [{ ...program, savedAt: new Date().toISOString() }, ...current].slice(0, MAX_BOOKMARKS)

  await supabase.auth.updateUser({
    data: { ggul_bookmarks: next },
  })

  return { saved: !exists, bookmarks: next }
}

export async function saveRecommendProfile(
  profile: Omit<SavedRecommendProfile, 'updatedAt'>
): Promise<void> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase.auth.updateUser({
    data: {
      ggul_profile: {
        ...profile,
        updatedAt: new Date().toISOString(),
      },
    },
  })
}
