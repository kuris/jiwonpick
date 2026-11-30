'use client'

import { useState } from 'react'
import { Calculator } from 'lucide-react'

/**
 * 2026년 보건복지부 고시 기준 중위소득 100% (원/월)
 */
const MEDIAN_INCOME_2026: Record<number, number> = {
  1: 2564238,
  2: 4199292,
  3: 5359036,
  4: 6494738,
  5: 7556719,
  6: 8555952,
}

const BRACKETS = [50, 75, 90, 100, 120, 150] as const

function mapPctToBracket(pct: number): string {
  for (const b of BRACKETS) {
    if (pct <= b) return String(b)
  }
  return ''
}

function getBracketLabel(bracket: string): string {
  if (!bracket) return '중위소득 150% 초과 (소득 무관 혜택 추천)'
  if (bracket === '50') return '기초생활 · 중위소득 50% 이하'
  return `중위소득 ${bracket}% 이하`
}

interface IncomeCalculatorProps {
  onApply: (incomeLevel: string) => void
}

/**
 * 가구원 수와 월 소득(만원)으로 2026년 기준 중위소득 비율(%)을 계산하고 필터에 바로 적용합니다.
 */
export function IncomeCalculator({ onApply }: IncomeCalculatorProps) {
  const [householdSize, setHouseholdSize] = useState<number>(1)
  const [monthlyManwon, setMonthlyManwon] = useState<string>('220')

  const incomeWon = Math.max(0, Number(monthlyManwon || 0)) * 10000
  const baseWon = MEDIAN_INCOME_2026[householdSize] || MEDIAN_INCOME_2026[1]
  const pct = Math.round((incomeWon / baseWon) * 1000) / 10
  const bracket = mapPctToBracket(pct)

  return (
    <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-4 sm:p-5 space-y-4">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <Calculator className="w-4 h-4 text-amber-600" />
        2026년 기준 중위소득 간편 계산기
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            가구원 수 (본인 포함)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setHouseholdSize(n)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  householdSize === n
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
                }`}
              >
                {n === 6 ? '6인+' : `${n}인`}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            세전 가구 합산 월소득 (만원)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={5000}
              value={monthlyManwon}
              onChange={(e) => setMonthlyManwon(e.target.value)}
              placeholder="예: 220"
              className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
            />
            <span className="text-xs font-medium text-slate-500 shrink-0">만원</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-amber-200/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs space-y-0.5">
          <div className="text-slate-500">
            {householdSize}인 가구 100% 기준:{' '}
            <strong className="text-slate-700">{baseWon.toLocaleString('ko-KR')}원/월</strong>
          </div>
          <div className="text-sm font-bold text-slate-900">
            예상 비율: <span className="text-amber-700">약 {pct}%</span> ·{' '}
            <span className="text-blue-700">{getBracketLabel(bracket)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onApply(bracket)}
          className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition-colors cursor-pointer shrink-0"
        >
          이 기준 적용하기
        </button>
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        ※ 2026년 보건복지부 기준 중위소득 고시 기준 단순 참고 계산입니다. 실제 복지 선정은 재산·근로소득 공제 등이 반영된 ‘소득인정액’으로 심사됩니다.
      </p>
    </div>
  )
}
