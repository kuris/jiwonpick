'use client'

import { useState } from 'react'
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import type {
  BookmarkedProgram,
  SavedRecommendProfile,
  SearchHistoryItem,
} from '@/lib/user/preferences'

export interface AdminUserItem {
  id: string
  email: string
  name: string
  avatarUrl: string | null
  provider: string
  createdAt: string
  lastSignInAt: string | null
  emailConfirmedAt: string | null
  isBanned: boolean
  bannedUntil: string | null
  isAdmin: boolean
  hasProfile: boolean
  profile: SavedRecommendProfile | null
  bookmarkCount: number
  bookmarks: BookmarkedProgram[]
  searchHistoryCount: number
  searchHistory: SearchHistoryItem[]
}

export interface AdminUsersResponse {
  users: AdminUserItem[]
  total: number
  page: number
  limit: number
  totalPages: number
  summary: {
    all: number
    active: number
    banned: number
  }
}

interface AdminUsersViewProps {
  data: AdminUsersResponse | null
  loading: boolean
  query: string
  status: 'all' | 'active' | 'banned'
  page: number
  onQueryChange: (q: string) => void
  onSearchSubmit: (e: React.FormEvent) => void
  onStatusChange: (status: 'all' | 'active' | 'banned') => void
  onPageChange: (page: number) => void
  onRefresh: () => void
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return '-'
  }
}

export function AdminUsersView({
  data,
  loading,
  query,
  status,
  page,
  onQueryChange,
  onSearchSubmit,
  onStatusChange,
  onPageChange,
  onRefresh,
}: AdminUsersViewProps) {
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null)
  const [editingName, setEditingName] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const handleOpenDetail = (u: AdminUserItem) => {
    setSelectedUser(u)
    setEditingName(u.name)
    setFeedback(null)
  }

  const handleUserAction = async (
    userId: string,
    action: 'ban' | 'unban' | 'update_name',
    name?: string
  ) => {
    setActionLoadingId(userId)
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, name }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setFeedback({ type: 'err', text: json.error || '요청 처리에 실패했습니다.' })
        return
      }
      setFeedback({ type: 'ok', text: json.message || '처리되었습니다.' })
      if (selectedUser && selectedUser.id === userId) {
        setSelectedUser((prev) =>
          prev
            ? {
                ...prev,
                name: action === 'update_name' && name ? name : prev.name,
                isBanned: action === 'ban' ? true : action === 'unban' ? false : prev.isBanned,
              }
            : null
        )
      }
      onRefresh()
    } catch {
      setFeedback({ type: 'err', text: '네트워크 오류가 발생했습니다.' })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDeleteUser = async (u: AdminUserItem) => {
    if (
      !window.confirm(
        `정말 '${u.email}' 회원을 영구 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`
      )
    ) {
      return
    }
    setActionLoadingId(u.id)
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setFeedback({ type: 'err', text: json.error || '회원 삭제에 실패했습니다.' })
        return
      }
      setFeedback({ type: 'ok', text: json.message || '회원이 삭제되었습니다.' })
      if (selectedUser?.id === u.id) setSelectedUser(null)
      onRefresh()
    } catch {
      setFeedback({ type: 'err', text: '네트워크 오류가 발생했습니다.' })
    } finally {
      setActionLoadingId(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* 검색 및 필터 바 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { key: 'all', label: `전체 (${data?.summary.all ?? 0})` },
                { key: 'active', label: `정상 (${data?.summary.active ?? 0})` },
                { key: 'banned', label: `정지 (${data?.summary.banned ?? 0})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => onStatusChange(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  status === tab.key
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <form onSubmit={onSearchSubmit} className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="이메일 또는 이름 검색..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </form>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">새로고침</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="p-0.5 hover:opacity-70 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 회원 목록 테이블 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading && !data ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : !data || data.users.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            조건에 맞는 회원이 없습니다.
          </div>
        ) : (
          <>
            {/* 데스크톱 테이블 */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">회원</th>
                    <th className="py-3 px-3">상태</th>
                    <th className="py-3 px-3">활동 요약</th>
                    <th className="py-3 px-3">가입일</th>
                    <th className="py-3 px-3">최근 로그인</th>
                    <th className="py-3 px-4 text-right">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {data.users.map((u) => {
                    const busy = actionLoadingId === u.id
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                              {u.name[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-slate-900 truncate">
                                  {u.name}
                                </span>
                                {u.isAdmin && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                    <ShieldCheck className="w-3 h-3" /> 관리자
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          {u.isBanned ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-semibold">
                              <Ban className="w-3 h-3" /> 정지됨
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                              <CheckCircle2 className="w-3 h-3" /> 정상
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-slate-600">
                          <div className="flex flex-wrap gap-1">
                            {u.hasProfile && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                                맞춤설정
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              북마크 {u.bookmarkCount}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              검색 {u.searchHistoryCount}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTime(u.createdAt)}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTime(u.lastSignInAt)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenDetail(u)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 transition-colors cursor-pointer"
                              title="상세 보기"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {!u.isAdmin && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    handleUserAction(u.id, u.isBanned ? 'unban' : 'ban')
                                  }
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                                    u.isBanned
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                      : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                  }`}
                                >
                                  {u.isBanned ? '정지 해제' : '정지'}
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDeleteUser(u)}
                                  className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
                                  title="회원 삭제"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* 모바일 카드 리스트 */}
            <div className="md:hidden divide-y divide-slate-100">
              {data.users.map((u) => {
                const busy = actionLoadingId === u.id
                return (
                  <div key={u.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-slate-900 truncate">
                            {u.name}
                          </span>
                          {u.isAdmin && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                              관리자
                            </span>
                          )}
                          {u.isBanned ? (
                            <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-semibold">
                              정지
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                              정상
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(u)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer shrink-0"
                      >
                        상세
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        북마크 {u.bookmarkCount} · 검색 {u.searchHistoryCount}
                      </span>
                      <span>가입 {formatDateTime(u.createdAt)}</span>
                    </div>
                    {!u.isAdmin && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleUserAction(u.id, u.isBanned ? 'unban' : 'ban')}
                          className="flex-1 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
                        >
                          {u.isBanned ? '정지 해제' : '계정 정지'}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteUser(u)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-600 cursor-pointer disabled:opacity-50"
                        >
                          삭제
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* 페이지네이션 */}
            {data.totalPages > 1 && (
              <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  총 {data.total}명 중 {(page - 1) * data.limit + 1}–
                  {Math.min(page * data.limit, data.total)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-2.5 font-semibold text-slate-700">
                    {page} / {data.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= data.totalPages}
                    onClick={() => onPageChange(page + 1)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 회원 상세 모달 */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">회원 상세 정보</h3>
                <p className="text-xs text-slate-500">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 이름 수정 */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">표시 이름</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  disabled={actionLoadingId === selectedUser.id}
                  onClick={() =>
                    handleUserAction(selectedUser.id, 'update_name', editingName)
                  }
                  className="px-3.5 h-9 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                >
                  저장
                </button>
              </div>
            </div>

            {/* 기본 메타 정보 */}
            <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 rounded-2xl p-3.5 border border-slate-200/70">
              <div>
                <span className="text-slate-400 block">로그인 방식</span>
                <span className="font-semibold text-slate-800">{selectedUser.provider}</span>
              </div>
              <div>
                <span className="text-slate-400 block">계정 상태</span>
                <span className="font-semibold text-slate-800">
                  {selectedUser.isBanned ? '정지됨' : '정상'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">가입일</span>
                <span className="font-semibold text-slate-800">
                  {formatDateTime(selectedUser.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">최근 로그인</span>
                <span className="font-semibold text-slate-800">
                  {formatDateTime(selectedUser.lastSignInAt)}
                </span>
              </div>
            </div>

            {/* 저장된 맞춤 조건 */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700">저장된 맞춤 조건</h4>
              {selectedUser.hasProfile && selectedUser.profile ? (
                <div className="flex flex-wrap gap-1.5">
                  {selectedUser.profile.exactAge && (
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                      만 {selectedUser.profile.exactAge}세
                    </span>
                  )}
                  {selectedUser.profile.age && (
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                      {selectedUser.profile.age}
                    </span>
                  )}
                  {selectedUser.profile.region && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                      {selectedUser.profile.region}
                    </span>
                  )}
                  {selectedUser.profile.occupation && (
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                      {selectedUser.profile.occupation}
                    </span>
                  )}
                  {selectedUser.profile.interestKeyword && (
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                      #{selectedUser.profile.interestKeyword}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">설정된 맞춤 조건이 없습니다.</p>
              )}
            </div>

            {/* 최근 북마크 & 검색 이력 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700">
                  관심 저장 ({selectedUser.bookmarkCount})
                </h4>
                {selectedUser.bookmarks.length === 0 ? (
                  <p className="text-xs text-slate-400">없음</p>
                ) : (
                  <ul className="space-y-1.5">
                    {selectedUser.bookmarks.slice(0, 5).map((b) => (
                      <li key={b.id} className="text-xs text-slate-700 truncate">
                        • {b.title}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700">
                  최근 검색 ({selectedUser.searchHistoryCount})
                </h4>
                {selectedUser.searchHistory.length === 0 ? (
                  <p className="text-xs text-slate-400">없음</p>
                ) : (
                  <ul className="space-y-1.5">
                    {selectedUser.searchHistory.slice(0, 5).map((h) => (
                      <li key={h.url} className="text-xs text-slate-700 truncate">
                        • {h.query}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
