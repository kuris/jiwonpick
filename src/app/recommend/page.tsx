'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const ageGroups = ['청소년', '청년(19-34)', '중장년(35-64)', '노인(65+)']
const occupations = ['직장인', '자영업자', '소상공인', '예비창업자', '무직/구직', '학생', '농어업인']
const regions = ['서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주']

export default function RecommendPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    age: '',
    region: '',
    occupation: '',
    children: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const keywords: string[] = []
    if (form.age.includes('청년')) keywords.push('청년')
    if (form.age.includes('중장년')) keywords.push('중장년')
    if (form.age.includes('노인')) keywords.push('노인')
    if (form.occupation) keywords.push(form.occupation)
    if (form.region) keywords.push(form.region)
    if (form.children === '2+') keywords.push('다자녀')
    if (form.children === '1') keywords.push('육아')

    const q = keywords.join(' ')
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center">
          <Link href="/" className="font-bold text-blue-900">지원픽</Link>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">맞춤 혜택 찾기</h1>
        <p className="text-gray-600 mb-6">조건에 맞는 지원사업을 추천해 드립니다.</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm border space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">연령대</label>
            <select
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">선택</option>
              {ageGroups.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">거주 지역</label>
            <select
              value={form.region}
              onChange={(e) => setForm({ ...form, region: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">선택</option>
              {regions.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">직업/상태</label>
            <select
              value={form.occupation}
              onChange={(e) => setForm({ ...form, occupation: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">선택</option>
              {occupations.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">자녀 수</label>
            <select
              value={form.children}
              onChange={(e) => setForm({ ...form, children: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">해당없음</option>
              <option value="1">1명</option>
              <option value="2+">2명 이상 (다자녀)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            맞춤 지원사업 보기
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-4 text-center">
          추천 결과는 입력 조건 기반의 참고 정보이며, 실제 자격과 다를 수 있습니다.
        </p>
      </main>
    </div>
  )
}
