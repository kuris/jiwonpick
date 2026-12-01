'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  Bell,
  BellOff,
  BookOpen,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import type {
  AlertSettings,
  CbtHistoryItem,
  SavedRecommendProfile,
} from '@/lib/user/preferences'

interface AlertProgramItem {
  id: string
  title: string
  sourceName: string
  organization?: string
  statusInfo?: { statusLabel: string; periodDisplay: string }
  officialLink?: { url: string; label: string } | null
  alertReason: string
  isUrgent?: boolean
}

interface CbtAndAlertsSectionProps {
  cbtHistory: CbtHistoryItem[]
  alertSettings: AlertSettings
  profile: SavedRecommendProfile | null
  onRemoveCbt: (id: string) => void
  onClearCbt: () => void
  onToggleAlertSetting: (key: 'enabled' | 'cbtRelated' | 'deadlineSoon') => void
}

function formatDate(iso: string): string {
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

export function CbtAndAlertsSection({
  cbtHistory,
  alertSettings,
  profile,
  onRemoveCbt,
  onClearCbt,
  onToggleAlertSetting,
}: CbtAndAlertsSectionProps) {
  const [alerts, setAlerts] = useState<AlertProgramItem[]>([])
  const [loadingAlerts, setLoadingAlerts] = useState(false)

  useEffect(() => {
    if (!alertSettings.enabled) return
    let cancelled = false

    const loadAlerts = async () => {
      const queries: { q: string; reason: string }[] = []

      if (alertSettings.cbtRelated && cbtHistory.length > 0) {
        const uniqueCerts = Array.from(new Set(cbtHistory.map((c) => c.certName))).slice(0, 2)
        for (const cert of uniqueCerts) {
          queries.push({ q: `${cert} 자격증`, reason: `${cert} CBT 연계` })
        }
        queries.push({ q: '자격증 응시료 지원', reason: '자격증 응시료·훈련 지원' })
      }

      if (alertSettings.deadlineSoon && profile) {
        const parts: string[] = []
        if (profile.region) parts.push(profile.region)
        if (profile.occupation) parts.push(profile.occupation)
        if (profile.interestKeyword) parts.push(profile.interestKeyword)
        const q = parts.join(' ').trim()
        if (q) {
          queries.push({ q, reason: '내 조건 관련 공고' })
        }
      }

      if (queries.length === 0) {
        if (!cancelled) setAlerts([])
        return
      }

      setLoadingAlerts(true)
      try {
        const responses = await Promise.all(
          queries.slice(0, 3).map(async ({ q, reason }) => {
            const res = await fetch(
              `/api/search?q=${encodeURIComponent(q)}&onlyApplyable=true`
            )
            const json = await res.json()
            if (!json.success || !Array.isArray(json.data)) return []
            return json.data.slice(0, 4).map(
              (item: {
                id: string
                title: string
                sourceName: string
                organization?: string
                statusInfo?: { statusLabel: string; periodDisplay: string }
                officialLink?: { url: string; label: string } | null
              }) => {
                const label = item.statusInfo?.statusLabel || ''
                const isUrgent =
                  label.includes('마감') || label.includes('D-') || label.includes('임박')
                return {
                  id: item.id,
                  title: item.title,
                  sourceName: item.sourceName,
                  organization: item.organization,
                  statusInfo: item.statusInfo,
                  officialLink: item.officialLink,
                  alertReason: isUrgent ? `${reason} · 마감임박` : reason,
                  isUrgent,
                } as AlertProgramItem
              }
            )
          })
        )

        if (cancelled) return

        const deduped = new Map<string, AlertProgramItem>()
        for (const list of responses) {
          for (const item of list) {
            if (!deduped.has(item.id)) {
              deduped.set(item.id, item)
            }
          }
        }
        const sorted = Array.from(deduped.values())
          .sort((a, b) => Number(Boolean(b.isUrgent)) - Number(Boolean(a.isUrgent)))
          .slice(0, 6)

        setAlerts(sorted)
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoadingAlerts(false)
      }
    }

    loadAlerts()
    return () => {
      cancelled = true
    }
  }, [alertSettings, cbtHistory, profile])

  const visibleAlerts = alertSettings.enabled ? alerts : []

  return (
    <div className="space-y-8">
      {/* 관련 공고 알림 */}
      <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
              {alertSettings.enabled ? (
                <Bell className="w-5 h-5 text-blue-600" />
              ) : (
                <BellOff className="w-5 h-5 text-slate-400" />
              )}
              관련 공고 알림
              {alertSettings.enabled && visibleAlerts.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold">
                  {visibleAlerts.length}
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              내가 푼 CBT 자격증 및 저장된 맞춤 조건과 연계된 신청 가능 공고를 알려드립니다.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleAlertSetting('enabled')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              alertSettings.enabled
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
            }`}
          >
            {alertSettings.enabled ? '알림 켜짐' : '알림 꺼짐'}
          </button>
        </div>

        {alertSettings.enabled && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onToggleAlertSetting('cbtRelated')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                alertSettings.cbtRelated
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-500 border-slate-200'
              }`}
            >
              {alertSettings.cbtRelated ? '✓ ' : ''}CBT 자격증 연계 공고
            </button>
            <button
              type="button"
              onClick={() => onToggleAlertSetting('deadlineSoon')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                alertSettings.deadlineSoon
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-white text-slate-500 border-slate-200'
              }`}
            >
              {alertSettings.deadlineSoon ? '✓ ' : ''}내 조건 맞춤·마감 임박 공고
            </button>
          </div>
        )}

        {!alertSettings.enabled ? (
          <p className="text-sm text-slate-500 py-2">
            알림이 꺼져 있습니다. 상단 &lsquo;알림 꺼짐&rsquo; 버튼을 눌러 관련 공고 알림을 받아보세요.
          </p>
        ) : loadingAlerts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-slate-50 border border-slate-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : visibleAlerts.length === 0 ? (
          <p className="text-sm text-slate-500 py-2">
            표시할 관련 공고 알림이 없습니다. 모의 CBT를 풀거나 내 조건을 설정하면 맞춤 공고를 추천해 드려요.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleAlerts.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-2.5 transition-colors ${
                  item.isUrgent
                    ? 'border-amber-200 bg-amber-50/30 hover:border-amber-300'
                    : 'border-slate-200/80 hover:border-blue-200'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        item.isUrgent
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {item.alertReason}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {item.sourceName}
                    </span>
                  </div>
                  <Link
                    href={`/program/${item.id}`}
                    className="font-bold text-sm text-slate-900 hover:text-blue-600 transition-colors line-clamp-2"
                  >
                    {item.title}
                  </Link>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                  <span className="truncate">
                    {item.organization || item.statusInfo?.periodDisplay || '신청 가능'}
                  </span>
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
      </section>

      {/* 내가 푼 CBT */}
      <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
            <Award className="w-5 h-5 text-indigo-600" /> 내가 푼 CBT ({cbtHistory.length})
          </h2>
          <div className="flex items-center gap-3">
            <Link
              href="/certifications/cbt"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" /> 모의 CBT 풀기
            </Link>
            {cbtHistory.length > 0 && (
              <button
                type="button"
                onClick={onClearCbt}
                className="text-xs font-medium text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              >
                전체 삭제
              </button>
            )}
          </div>
        </div>

        {cbtHistory.length === 0 ? (
          <div className="text-center py-6 space-y-3">
            <p className="text-sm text-slate-500">
              아직 응시한 모의 CBT 기록이 없습니다. 자격증 모의고사를 풀고 채점하면 자동으로 기록됩니다.
            </p>
            <Link
              href="/certifications/cbt"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
            >
              모의 CBT 보러가기
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {cbtHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-200 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      {item.series}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        item.isPass
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.score}점 ({item.correctCount}/{item.totalCount}) ·{' '}
                      {item.isPass ? '합격 기준 통과' : '추가 학습 권장'}
                    </span>
                  </div>
                  <div className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {item.certName} 모의 CBT
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    응시일시: {formatDate(item.solvedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Link
                    href={item.playUrl}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-indigo-600 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" /> 다시 풀기
                  </Link>
                  <Link
                    href={`/search?q=${encodeURIComponent(item.searchQuery)}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                  >
                    <BookOpen className="w-3 h-3" /> 관련 공고
                  </Link>
                  <button
                    type="button"
                    onClick={() => onRemoveCbt(item.id)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                    aria-label="CBT 기록 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
