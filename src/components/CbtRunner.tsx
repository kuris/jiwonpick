'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  Wallet,
  XCircle,
} from 'lucide-react'
import type { CbtExamSet } from '@/lib/cbt/questions'
import { recordCbtAttempt } from '@/lib/user/preferences'

export function CbtRunner({ exam }: { exam: CbtExamSet }) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [savedToMypage, setSavedToMypage] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(exam.timeLimitMinutes * 60)
  const recordedRef = useRef(false)

  useEffect(() => {
    if (submitted) return
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setSubmitted(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [submitted])

  const total = exam.questions.length
  const answeredCount = Object.keys(answers).length
  const correctCount = exam.questions.filter(
    (q) => answers[q.id] === q.answerIndex
  ).length
  const score = Math.round((correctCount / total) * 100)
  const isPass = score >= exam.passScore

  useEffect(() => {
    if (!submitted || recordedRef.current) return
    recordedRef.current = true
    const playUrl =
      exam.id.startsWith('bank_') || exam.id.startsWith('gen_')
        ? `/certifications/cbt/play?cert=${encodeURIComponent(exam.certName)}`
        : `/certifications/cbt/${exam.id}`

    recordCbtAttempt({
      examId: exam.id,
      certName: exam.certName,
      series: exam.series,
      searchQuery: exam.searchQuery,
      playUrl,
      score,
      correctCount,
      totalCount: total,
      passScore: exam.passScore,
      isPass,
    }).then((saved) => {
      if (saved) setSavedToMypage(true)
    })
  }, [submitted, exam, score, correctCount, total, isPass])

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  const handleReset = () => {
    recordedRef.current = false
    setSavedToMypage(false)
    setAnswers({})
    setSubmitted(false)
    setSecondsLeft(exam.timeLimitMinutes * 60)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      {/* 상단 상태 바 */}
      <div className="sticky top-16 z-20 bg-white/95 backdrop-blur rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-indigo-600 mb-0.5">{exam.series}</div>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
            {exam.certName} 모의 CBT
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            {mm}:{ss}
          </div>
          <div className="text-xs font-semibold text-slate-600">
            응답 {answeredCount}/{total}
          </div>
          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              채점하기
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 다시 풀기
            </button>
          )}
        </div>
      </div>

      {/* 채점 결과 요약 */}
      {submitted && (
        <div
          className={`rounded-2xl p-6 border ${
            isPass
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-amber-50/70 border-amber-200'
          } space-y-4`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-600 mb-1">
                모의고사 채점 결과
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                {score}점{' '}
                <span className="text-base font-semibold text-slate-600">
                  ({correctCount} / {total} 정답)
                </span>
              </div>
            </div>
            <span
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                isPass
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {isPass ? `합격 기준(${exam.passScore}점) 통과` : '추가 학습 권장'}
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href={`/search?q=${encodeURIComponent(exam.searchQuery)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" /> {exam.certName} 국비 직업훈련 찾기
            </Link>
            <Link
              href={`/search?q=${encodeURIComponent('자격증 응시료 지원')}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              <Wallet className="w-3.5 h-3.5" /> 응시료 지원사업 찾기
            </Link>
            {savedToMypage && (
              <Link
                href="/mypage"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600/10 border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-600/15 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> 마이페이지에 응시 기록 저장됨
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 문항 목록 */}
      <div className="space-y-4">
        {exam.questions.map((q, idx) => {
          const picked = answers[q.id]
          const isCorrect = picked === q.answerIndex
          return (
            <div
              key={q.id}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  {idx + 1}번 · {q.subject}
                </span>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isCorrect ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> 정답
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> 오답 (정답: {q.answerIndex + 1}번)
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                {q.question}
              </p>

              <div className="space-y-2">
                {q.choices.map((choice, cIdx) => {
                  const isSelected = picked === cIdx
                  const isAnswer = q.answerIndex === cIdx
                  let btnStyle =
                    'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/30'
                  if (!submitted && isSelected) {
                    btnStyle = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                  } else if (submitted && isAnswer) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold'
                  } else if (submitted && isSelected && !isAnswer) {
                    btnStyle = 'border-rose-400 bg-rose-50 text-rose-900'
                  }

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: cIdx }))
                      }
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-2.5 ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${btnStyle}`}
                    >
                      <span className="font-bold shrink-0">{cIdx + 1}.</span>
                      <span>{choice}</span>
                    </button>
                  )
                })}
              </div>

              {submitted && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">해설:</strong> {q.explanation}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="pt-2">
        <Link
          href="/certifications/cbt"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> 다른 종목 모의 CBT 목록으로
        </Link>
      </div>
    </div>
  )
}
