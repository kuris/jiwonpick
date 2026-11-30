import { Suspense } from 'react'
import { connection } from 'next/server'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  MonitorCheck,
} from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CBT_EXAM_SETS } from '@/lib/cbt/questions'
import { DynamicCbtSearch } from '@/components/DynamicCbtSearch'
import { createServiceClient } from '@/lib/supabase/admin'

interface BankSummaryItem {
  certKey: string
  certName: string
  count: number
}

async function AccumulatedCbtBank() {
  await connection()
  let bankList: BankSummaryItem[] = []
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY) {
    try {
      const supabase = createServiceClient()
      const { data, error } = await supabase
        .from('cbt_questions')
        .select('cert_key, cert_name')
        .order('created_at', { ascending: false })
        .limit(1000)

      if (!error && data) {
        const map = new Map<string, BankSummaryItem>()
        for (const row of data) {
          const key = String(row.cert_key)
          const existing = map.get(key)
          if (existing) {
            existing.count += 1
          } else {
            map.set(key, {
              certKey: key,
              certName: String(row.cert_name),
              count: 1,
            })
          }
        }
        bankList = Array.from(map.values())
      }
    } catch {
      bankList = []
    }
  }

  if (bankList.length === 0) return null

  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        <Database className="w-4 h-4 text-emerald-600" />
        <h2 className="text-lg font-bold text-slate-900">
          누적된 CBT 문제은행 ({bankList.length}개 종목)
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {bankList.map((item) => (
          <div
            key={item.certKey}
            className="bg-white rounded-2xl p-4 border border-emerald-200/80 shadow-xs flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                  문제은행 누적
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  총 {item.count}문항
                </span>
              </div>
              <div className="text-base font-bold text-slate-900">
                {item.certName}
              </div>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <Link
                href={`/certifications/cbt/play?cert=${encodeURIComponent(item.certName)}`}
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                모의고사 풀기 <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href={`/search?q=${encodeURIComponent(item.certName)}`}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                일정·훈련
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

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
            원하는 자격증을 검색해 모의고사를 생성하면 문제은행에 자동 누적되며, 부족한 부분은 고용24 국비 직업훈련으로 바로 보완할 수 있습니다.
          </p>
        </div>

        <DynamicCbtSearch />

        <Suspense fallback={null}>
          <AccumulatedCbtBank />
        </Suspense>

        <div className="rounded-2xl bg-blue-50/70 border border-blue-200/80 p-4 sm:p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            <strong className="text-slate-900 block mb-0.5">안내 및 저작권 준수</strong>
            본 모의고사는 학습을 돕기 위해 자체 제작·생성한 연습문제로 실제 시험 문제와 다를 수 있습니다. 실제 큐넷 CBT 시험 화면 안내는 공식 사이트에서 확인하세요.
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

        <h2 className="text-lg font-bold text-slate-900 mb-4">기본 제공 모의 CBT</h2>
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
                <h3 className="text-lg font-bold text-slate-900 mb-1.5">
                  {exam.certName} 모의 CBT
                </h3>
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
