import Link from 'next/link'
import { Award, ArrowRight, Search, Calendar, BookOpen, Wallet } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CERTIFICATION_CATALOG } from '@/lib/eligibility/cert'

const QUICK_SCENARIOS = [
  { query: '전기기사', label: '전기기사 일정·지원', desc: '시험 일정, 응시자격, 훈련·응시료 지원 통합 조회' },
  { query: '전기산업기사', label: '전기산업기사 일정·지원', desc: '전기기사와 분리된 산업기사 전용 일정·요건 확인' },
  { query: '40대 직장인 전기기사', label: '40대 직장인 전기기사', desc: '연령·재직 조건을 반영한 훈련 및 지원사업 찾기' },
  { query: '직장인 전기기사 주말반', label: '직장인 전기기사 주말반', desc: '토·일 주말 수업 훈련과정 우선 확인' },
  { query: '노원구 자격증 응시료 지원', label: '노원구 자격증 응시료 지원', desc: '우리 동네 거주자 응시료 지원 공고 찾기' },
]

export default function CertificationsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold mb-3">
            <Award className="w-3.5 h-3.5" /> 큐넷 · 고용24 · 정부24 연계
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            자격증·훈련·응시료 지원 찾기
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            자격증 이름을 검색하면 시험 일정, 응시자격 안내, 관련 직업훈련과 응시료 지원사업을 한 화면에서 확인할 수 있습니다.
          </p>
        </div>

        <form
          action="/search"
          className="flex items-center bg-white rounded-2xl border border-slate-200/90 shadow-xs focus-within:border-blue-500/60 focus-within:ring-4 focus-within:ring-blue-500/10 mb-10"
        >
          <Search className="w-5 h-5 text-slate-400 ml-5 shrink-0" />
          <input
            type="text"
            name="q"
            placeholder="자격증이나 상황 입력 (예: 전기기사, 40대 직장인 전기기사 주말반)"
            className="w-full h-14 px-4 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="mr-2.5 px-5 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:brightness-110 transition-all shrink-0 cursor-pointer"
          >
            검색
          </button>
        </form>

        <section className="mb-10">
          <h2 className="text-lg font-bold text-slate-900 mb-4">지원 종목 바로가기</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CERTIFICATION_CATALOG.map((cert) => (
              <Link
                key={cert.id}
                href={`/search?q=${encodeURIComponent(cert.name)}`}
                className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                    국가기술자격 · {cert.series}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{cert.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {cert.eligibilitySummary}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-bold text-slate-900 mb-4">상황별 검색 예시</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {QUICK_SCENARIOS.map((item) => (
              <Link
                key={item.query}
                href={`/search?q=${encodeURIComponent(item.query)}`}
                className="group bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-blue-300 transition-all"
              >
                <div className="font-bold text-sm text-slate-900 group-hover:text-blue-600 mb-1">
                  &ldquo;{item.label}&rdquo;
                </div>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 flex items-start gap-3">
            <Calendar className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <div className="font-bold text-slate-900 mb-1">시험 일정 · 응시자격</div>
              <p>큐넷 공식 일정 및 자가진단 링크를 구분해 안내합니다.</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="font-bold text-slate-900 mb-1">고용24 직업훈련</div>
              <p>국민내일배움카드 훈련과정 및 주말반 여부를 안내합니다.</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 flex items-start gap-3">
            <Wallet className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <div className="font-bold text-slate-900 mb-1">응시료 지원사업</div>
              <p>정부·지자체 자격증 응시료 지원 공고와 신청기간을 보여줍니다.</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
