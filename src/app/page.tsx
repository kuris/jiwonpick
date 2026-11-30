import { Search, Users, Briefcase, Home, GraduationCap, Heart, Store, Rocket } from 'lucide-react'
import Link from 'next/link'

const categories = [
  { slug: 'youth', name: '청년', icon: Users },
  { slug: 'middle', name: '중장년', icon: Users },
  { slug: 'senior', name: '노인', icon: Heart },
  { slug: 'worker', name: '직장인', icon: Briefcase },
  { slug: 'smallbiz', name: '소상공인', icon: Store },
  { slug: 'startup', name: '예비창업자', icon: Rocket },
  { slug: 'education', name: '교육', icon: GraduationCap },
  { slug: 'housing', name: '주거', icon: Home },
]

const recommendedKeywords = [
  '다자녀', '생활비', '소상공인', '창업지원금', '청년월세', '교육비', '중장년', '주거지원'
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">지</div>
            <span className="font-bold text-xl text-blue-900">지원픽</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/search" className="hover:text-blue-600">통합검색</Link>
            <Link href="/recommend" className="hover:text-blue-600">맞춤 혜택</Link>
            <Link href="/region" className="hover:text-blue-600">지역별 지원</Link>
            <Link href="/login" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">로그인</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-4xl mx-auto px-4 pt-16 pb-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            나에게 맞는 정부 지원금, 한 번에.
          </h1>
          <p className="text-gray-600 text-lg">
            몰라서 놓치는 지원 혜택이 없도록.
          </p>
        </div>

        {/* Search */}
        <form action="/search" className="relative max-w-2xl mx-auto mb-8">
          <input
            type="text"
            name="q"
            placeholder="어떤 지원사업을 찾으시나요?"
            className="w-full h-14 pl-5 pr-14 text-lg rounded-2xl border-2 border-blue-200 focus:border-blue-500 focus:outline-none shadow-lg"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
            <Search className="w-5 h-5" />
          </button>
        </form>

        {/* Recommended Keywords */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {recommendedKeywords.map((kw) => (
            <Link
              key={kw}
              href={`/search?q=${encodeURIComponent(kw)}`}
              className="px-4 py-1.5 bg-white border border-gray-200 rounded-full text-sm hover:border-blue-400 hover:text-blue-600 transition"
            >
              {kw}
            </Link>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { label: '전체 지원사업', value: '연동 대기' },
            { label: '신청 가능', value: '연동 대기' },
            { label: '이번 주 마감', value: '연동 대기' },
            { label: '신규 등록', value: '연동 대기' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl p-4 text-center shadow-sm border">
              <div className="text-2xl font-bold text-blue-600">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Categories */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">카테고리별 지원사업</h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border hover:border-blue-400 hover:shadow-md transition"
              >
                <cat.icon className="w-6 h-6 text-blue-600" />
                <span className="text-xs text-center">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-gray-50 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-sm text-gray-500 space-y-2 mb-6">
            <p>지원픽은 정부기관에서 운영하는 공식 서비스가 아닌, 공개된 공공데이터를 활용하여 지원사업 정보를 제공하는 민간 정보 서비스입니다.</p>
            <p>지원사업의 세부 조건, 지원금액 및 신청 가능 여부는 해당 기관의 공식 공고를 반드시 확인하시기 바랍니다.</p>
            <p>지원픽은 지원사업 신청을 대행하거나 지원금 지급을 보장하지 않습니다.</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
            <Link href="/about" className="hover:text-gray-700">서비스 소개</Link>
            <Link href="/terms" className="hover:text-gray-700">이용약관</Link>
            <Link href="/privacy" className="hover:text-gray-700">개인정보 처리방침</Link>
            <Link href="/sources" className="hover:text-gray-700">공공데이터 출처</Link>
            <Link href="/disclaimer" className="hover:text-gray-700">면책 및 유의사항</Link>
          </div>
          <p className="text-xs text-gray-400 mt-4">© {new Date().getFullYear()} 지원픽 (JiwonPick)</p>
        </div>
      </footer>
    </div>
  )
}
