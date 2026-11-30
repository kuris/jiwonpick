import Link from 'next/link'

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
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center">
          <Link href="/" className="font-bold text-blue-900">지원픽</Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">지역별 지원사업</h1>
        <p className="text-gray-600 mb-8">거주 지역에 맞는 지원사업을 찾아보세요.</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <Link
            href="/search"
            className="bg-blue-600 text-white rounded-xl p-4 text-center hover:bg-blue-700"
          >
            <div className="font-semibold">전국</div>
            <div className="text-xs opacity-80">전체 지원사업</div>
          </Link>
          {regions.map((r) => (
            <Link
              key={r.code}
              href={`/search?q=${encodeURIComponent(r.name)}`}
              className="bg-white border rounded-xl p-4 text-center hover:border-blue-400 hover:shadow-md transition"
            >
              <div className="font-semibold">{r.name}</div>
              <div className="text-xs text-gray-500">{r.full}</div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
