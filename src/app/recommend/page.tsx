'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, ArrowRight, Calculator } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { IncomeCalculatorModal } from '@/components/IncomeCalculator'
import { fetchUserGgulData, saveRecommendProfile } from '@/lib/user/preferences'

const ageGroups = ['청소년', '청년(19-34)', '중장년(35-64)', '노인(65+)']
const occupations = ['직장인', '자영업자', '소상공인', '예비창업자', '무직/구직', '학생', '농어업인']
const regions = ['서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주']
const childrenOptions = [
  { value: '', label: '해당없음' },
  { value: '1', label: '1명' },
  { value: '2+', label: '2명 이상 (다자녀)' },
]
const maritalOptions = [
  { value: '', label: '상관없음' },
  { value: 'single', label: '미혼' },
  { value: 'married', label: '기혼' },
]
const specialOptions = [
  { value: '1인가구', label: '1인가구' },
  { value: '무주택', label: '무주택 (월세·전세)' },
  { value: '한부모', label: '한부모·조손' },
  { value: '장애인', label: '장애인' },
  { value: '다문화', label: '다문화가족' },
  { value: '보훈', label: '국가유공자·보훈' },
]
const incomeOptions = [
  { value: '', label: '상관없음' },
  { value: '50', label: '기초생활 · 중위 50% 이하' },
  { value: '75', label: '중위소득 75% 이하' },
  { value: '90', label: '중위소득 90% 이하' },
  { value: '100', label: '중위소득 100% 이하' },
  { value: '120', label: '중위소득 120% 이하' },
  { value: '150', label: '중위소득 150% 이하' },
]

export default function RecommendPage() {
  const router = useRouter()
  const [showCalc, setShowCalc] = useState(false)
  const [form, setForm] = useState({
    age: '',
    region: '',
    occupation: '',
    children: '',
    maritalStatus: '',
    incomeLevel: '',
    specialConditions: [] as string[],
  })

  useEffect(() => {
    fetchUserGgulData().then(({ userId, data }) => {
      if (userId && data.profile) {
        setForm({
          age: data.profile.age || '',
          region: data.profile.region || '',
          occupation: data.profile.occupation || '',
          children: data.profile.children || '',
          maritalStatus: data.profile.maritalStatus || '',
          incomeLevel: data.profile.incomeLevel || (data.profile.lowIncome ? '90' : ''),
          specialConditions: data.profile.specialConditions || [],
        })
      }
    })
  }, [])

  function toggleSpecial(val: string) {
    setForm((prev) => ({
      ...prev,
      specialConditions: prev.specialConditions.includes(val)
        ? prev.specialConditions.filter((v) => v !== val)
        : [...prev.specialConditions, val],
    }))
  }

  function toggleField(field: keyof typeof form, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field] === value ? '' : value,
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    saveRecommendProfile(form).catch(() => {})
    const params = new URLSearchParams()
    params.set('mode', 'recommend')
    if (form.age) params.set('age', form.age)
    if (form.region) params.set('region', form.region)
    if (form.occupation) params.set('occupation', form.occupation)
    if (form.children) params.set('children', form.children)
    if (form.maritalStatus) params.set('maritalStatus', form.maritalStatus)
    if (form.incomeLevel) params.set('incomeLevel', form.incomeLevel)
    if (form.specialConditions.length > 0) {
      params.set('special', form.specialConditions.join(','))
    }

    const keywords: string[] = []
    if (form.age.includes('청소년')) keywords.push('청소년')
    if (form.age.includes('청년')) keywords.push('청년')
    if (form.age.includes('중장년')) keywords.push('중장년')
    if (form.age.includes('노인')) keywords.push('노인')
    if (form.occupation) {
      keywords.push(form.occupation === '무직/구직' ? '구직' : form.occupation)
    }
    if (form.children === '2+') keywords.push('다자녀')
    if (form.children === '1') keywords.push('육아')

    if (keywords.length > 0) {
      params.set('q', keywords.join(' '))
    }

    router.push(`/search?${params.toString()}`)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> 30초 맞춤 진단
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            맞춤 혜택 찾기
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            해당하는 조건을 선택하면 받을 수 있는 지원사업을 찾아드려요.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(15,23,42,0.05)] border border-slate-200/80 space-y-7"
        >
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3">연령대</label>
            <div className="flex flex-wrap gap-2">
              {ageGroups.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleField('age', a)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                    form.age === a
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20'
                      : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3">거주 지역</label>
            <div className="flex flex-wrap gap-2">
              {regions.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => toggleField('region', r)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                    form.region === r
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20'
                      : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3">직업 / 상태</label>
            <div className="flex flex-wrap gap-2">
              {occupations.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => toggleField('occupation', o)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                    form.occupation === o
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20'
                      : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3">혼인 여부</label>
            <div className="flex flex-wrap gap-2">
              {maritalOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, maritalStatus: opt.value })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                    form.maritalStatus === opt.value
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20'
                      : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3">자녀 수</label>
            <div className="flex flex-wrap gap-2">
              {childrenOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, children: opt.value })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                    form.children === opt.value
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20'
                      : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <label className="block text-sm font-bold text-slate-900">소득 조건 (기준 중위소득)</label>
              <button
                type="button"
                onClick={() => setShowCalc((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" />
                {showCalc ? '계산기 닫기' : '내 소득 % 계산해보기'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {incomeOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, incomeLevel: opt.value })}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                    form.incomeLevel === opt.value
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-600/20'
                      : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-amber-300 hover:bg-amber-50/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <IncomeCalculatorModal
              open={showCalc}
              onClose={() => setShowCalc(false)}
              onApply={(level) => setForm({ ...form, incomeLevel: level })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3">추가 가구·상황 조건 (복수 선택)</label>
            <div className="flex flex-wrap gap-2">
              {specialOptions.map((opt) => {
                const active = form.specialConditions.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleSpecial(opt.value)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                        : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-13 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl hover:brightness-110 active:scale-[0.99] font-semibold text-base flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            맞춤 지원사업 보기 <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-xs text-slate-400 mt-5 text-center">
          추천 결과는 입력 조건 기반의 참고 정보이며, 실제 자격과 다를 수 있습니다.
        </p>
      </main>

      <Footer />
    </div>
  )
}
