import Link from 'next/link'
import { MapPin, Globe } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

const regions = [
  { code: '11', name: '서울', full: '서울특별시' },
  { code: '41', name: '경기', full: '경기도' },
  { code: '28', name: '인천', full: '인천광역시' },
  { code: '26', name: '부산', full: '부산광역시' },
  { code: '27', name: '대구', full: '대구광역시' },
  { code: '30', name: '대전', full: '대전광역시' },
  { code: '29', name: '광주', full: '광주광역시' },
  { code: '31', name: '울산', full: '울산광역시' },
  { code: '36', name: '세종', full: '세종특별자치시' },
  { code: '42', name: '강원', full: '강원특별자치도' },
  { code: '43', name: '충북', full: '충청북도' },
  { code: '44', name: '충남', full: '충청남도' },
  { code: '45', name: '전북', full: '전북특별자치도' },
  { code: '46', name: '전남', full: '전라남도' },
  { code: '47', name: '경북', full: '경상북도' },
  { code: '48', name: '경남', full: '경상남도' },
  { code: '50', name: '제주', full: '제주특별자치도' },
]

export default function RegionIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-3">
            <MapPin className="w-3.5 h-3.5" /> 전국 17개 시·도
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            지역별 지원사업
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            거주하고 계신 지역의 맞춤형 지자체 지원사업을 찾아보세요.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          <Link
            href="/search"
            className="group bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-blue-600/15 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center mb-3">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-base">전국</div>
              <div className="text-xs text-blue-100 mt-0.5">전체 지원사업 보기</div>
            </div>
          </Link>

          {regions.map((r) => (
            <Link
              key={r.code}
              href={`/search?region=${encodeURIComponent(r.name)}`}
              className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors">
                  {r.name}
                </span>
                <MapPin className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
              </div>
              <div className="text-xs text-slate-500">{r.full}</div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  )
}
