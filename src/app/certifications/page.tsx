import Link from 'next/link'
import { Award, ArrowRight, Search, Calendar, BookOpen, Wallet, Flame } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CERTIFICATION_CATALOG, type CertCategory } from '@/lib/eligibility/cert'

const CATEGORY_ORDER: CertCategory[] = [
  'IT·데이터',
  '전기·설비',
  '건설·안전·중장비',
  '회계·사무',
  '보건·복지·조리',
]

const TRENDING_CERTS = [
  {
    query: 'ADsP',
    name: 'ADsP (데이터분석 준전문가)',
    tag: 'AI·데이터 취업 필수',
    desc: '비전공자도 단기 취득 가능한 데이터·AI 입문 1순위 국가공인 자격',
  },
  {
    query: 'SQLD',
    name: 'SQLD (SQL 개발자)',
    tag: 'IT·기획 직무 인기',
    desc: '개발·마케팅·PM 직군에서 우대하는 데이터베이스 실무 자격',
  },
  {
    query: '산업안전기사',
    name: '산업안전기사',
    tag: '법정 선임 수요 급증',
    desc: '중대재해처벌법 이후 제조·건설 현장 채용 우대 대표 자격증',
  },
  {
    query: '지게차운전기능사',
    name: '지게차운전기능사',
    tag: '중장년 재취업 TOP',
    desc: '물류센터·현장 취업 수요가 높고 내일배움카드 국비훈련이 풍부',
  },
  {
    query: '요양보호사',
    name: '요양보호사',
    tag: '고령화 유망 직종',
    desc: '국비지원 교육기관이 많고 연령 제한 없이 안정적인 취업 가능',
  },
  {
    query: '드론자격증',
    name: '드론 조종자 (초경량비행장치)',
    tag: '스마트·모빌리티',
    desc: '방제·측량·영상촬영 등 공공·민간 분야 활용도가 빠르게 확대 중',
  },
]

const QUICK_SCENARIOS = [
  { query: '정보처리기사', label: '정보처리기사 일정·지원', desc: 'IT 대표 국가기술자격 시험 일정 및 국비훈련 조회' },
  { query: '지게차운전기능사', label: '지게차운전기능사 국비훈련', desc: '학력·경력 제한 없는 기능사 일정 및 훈련과정 찾기' },
  { query: '컴퓨터활용능력', label: '컴퓨터활용능력 내일배움카드', desc: '사무·취업 필수 자격증 국비지원 훈련 확인' },
  { query: '40대 직장인 자격증 주말반', label: '40대 직장인 주말반 훈련', desc: '연령·재직 조건을 반영한 토·일 주말반 과정 우선 조회' },
  { query: '요양보호사 국비지원', label: '요양보호사 국비지원', desc: '국민내일배움카드 교육기관 및 지원사업 찾기' },
  { query: '자격증 응시료 지원', label: '우리 동네 응시료 지원', desc: '정부·지자체 자격증 시험 응시료 지원 공고 모음' },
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
            원하는 자격증이나 훈련 분야를 검색하면 시험 일정, 응시자격 안내, 관련 직업훈련과 응시료 지원사업을 한 화면에서 확인할 수 있습니다.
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
            placeholder="자격증이나 훈련 분야 입력 (예: 정보처리기사, 지게차운전기능사, 40대 직장인 주말반)"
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
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-rose-500" />
            <h2 className="text-lg font-bold text-slate-900">요즘 뜨는 인기·유망 자격증</h2>
            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold">
              HOT
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {TRENDING_CERTS.map((item) => (
              <Link
                key={item.query}
                href={`/search?q=${encodeURIComponent(item.query)}`}
                className="group bg-white rounded-2xl p-4 border border-rose-200/70 shadow-xs hover:border-rose-400 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-semibold">
                    {item.tag}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="font-bold text-sm text-slate-900 group-hover:text-rose-600 mb-1">
                  {item.name}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-10 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">분야별 주요 자격증 바로가기</h2>
            <span className="text-xs text-slate-500">
              목록에 없는 자격증도 위 검색창에 입력하면 전체 조회됩니다.
            </span>
          </div>

          {CATEGORY_ORDER.map((category) => {
            const items = CERTIFICATION_CATALOG.filter((c) => c.category === category)
            if (items.length === 0) return null
            return (
              <div key={category} className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-700">{category}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {items.map((cert) => (
                    <Link
                      key={cert.id}
                      href={`/search?q=${encodeURIComponent(cert.name)}`}
                      className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
                          {['기술사', '기능장', '기사', '산업기사', '기능사'].includes(cert.series)
                            ? `국가기술자격 · ${cert.series}`
                            : cert.series}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <div className="text-base font-bold text-slate-900 mb-1.5">{cert.name}</div>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {cert.eligibilitySummary}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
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
