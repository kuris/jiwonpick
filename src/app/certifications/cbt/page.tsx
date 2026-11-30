import Link from 'next/link'
import { ArrowRight, BookOpen, CheckCircle2, Clock, ExternalLink, MonitorCheck } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CBT_EXAM_SETS } from '@/lib/cbt/questions'
import { DynamicCbtSearch } from '@/components/DynamicCbtSearch'

export default function CbtIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-3">
            <MonitorCheck className="w-3.5 h-3.5" /> 무료 모의 CBT · 즉시 채점 &amp; 해설
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            자격증 모의 CBT 연습
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            자체 제작된 핵심 연습문제로 실전처럼 문제를 풀고, 부족한 부분은 고용24 국비 직업훈련으로 바로 보완해 보세요.
          </p>
        </div>

        <DynamicCbtSearch />

        <div className="rounded-2xl bg-blue-50/70 border border-blue-200/80 p-4 sm:p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            <strong className="text-slate-900 block mb-0.5">안내 및 저작권 준수</strong>
            본 모의고사는 학습을 돕기 위해 자체 제작한 연습문제로 실제 시험 문제와 다를 수 있습니다. 실제 큐넷 CBT 시험 화면 안내는 공식 사이트에서 확인하세요.
          </div>
          <a
            href="https://www.q-net.or.kr/man001.do?gSite=Q&gId="
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600 transition-colors shrink-0 self-start sm:self-center"
          >
            큐넷 공식 사이트 <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CBT_EXAM_SETS.map((exam) => (
            <div
              key={exam.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                    {exam.series}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" /> {exam.timeLimitMinutes}분 · {exam.questions.length}문항
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mb-1.5">
                  {exam.certName} 모의 CBT
                </h2>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  합격 기준 {exam.passScore}점 이상 · 문항별 즉시 해설 제공
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <Link
                  href={`/certifications/cbt/${exam.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
                >
                  모의고사 시작 <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href={`/search?q=${encodeURIComponent(exam.searchQuery)}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" /> 일정·훈련 보기
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  )
}
