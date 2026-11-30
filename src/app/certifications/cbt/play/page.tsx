'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CbtRunner } from '@/components/CbtRunner'
import type { CbtExamSet } from '@/lib/cbt/questions'

function DynamicCbtPlayContent() {
  const searchParams = useSearchParams()
  const cert = (searchParams.get('cert') || '').trim()

  const [exam, setExam] = useState<CbtExamSet | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!cert) {
      setLoading(false)
      setError('자격증 이름이 지정되지 않았습니다.')
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetch('/api/cbt/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ certName: cert }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        if (data.success && data.exam) {
          setExam(data.exam)
        } else {
          setError(data.error || '모의 CBT 문제를 생성하지 못했습니다.')
        }
      })
      .catch(() => {
        if (!cancelled) setError('네트워크 오류가 발생했습니다. 다시 시도해 주세요.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [cert])

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
        <div className="text-base font-bold text-slate-900 flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          &ldquo;{cert}&rdquo; 모의 CBT 10문항 출제 중...
        </div>
        <p className="text-xs text-slate-500">
          핵심 출제 영역을 바탕으로 학습용 연습문제를 생성하고 있습니다.
        </p>
      </div>
    )
  }

  if (error || !exam) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">모의 CBT 생성 안내</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          {error || '문제를 불러오지 못했습니다.'}
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link
            href="/certifications/cbt"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 기본 모의 CBT 목록으로
          </Link>
          {cert && (
            <Link
              href={`/search?q=${encodeURIComponent(cert)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              {cert} 일정·훈련 보기
            </Link>
          )}
        </div>
      </div>
    )
  }

  return <CbtRunner exam={exam} />
}

export default function DynamicCbtPlayPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        <Suspense
          fallback={
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
              불러오는 중...
            </div>
          }
        >
          <DynamicCbtPlayContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
