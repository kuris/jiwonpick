import Link from 'next/link'
import { connection } from 'next/server'
import { ArrowRight, Building2, Calendar } from 'lucide-react'
import { fetchGov24Services } from '@/lib/api/gov24'
import { fetchBizinfoPrograms } from '@/lib/api/bizinfo'
import { classifyApplicationStatus } from '@/lib/eligibility/status'

interface PreviewProgram {
  id: string
  source: 'gov24' | 'bizinfo'
  sourceName: string
  title: string
  summary?: string
  organization?: string
  period?: string
  statusLabel: string
  status: string
}

/**
 * 정부24와 기업마당에서 최신 지원사업 최대 6건을 불러와 미리보기 카드로 렌더링합니다.
 */
export async function LatestPrograms() {
  await connection()
  const [gov24Res, bizinfoRes] = await Promise.allSettled([
    fetchGov24Services({ page: 1, perPage: 3 }),
    fetchBizinfoPrograms({ page: 1, pageSize: 3 }),
  ])

  const items: PreviewProgram[] = []

  if (gov24Res.status === 'fulfilled') {
    for (const item of gov24Res.value.data.slice(0, 3)) {
      const statusInfo = classifyApplicationStatus({
        period: item.신청기한,
        periodType: item.신청기한유형,
        title: item.서비스명,
        target: item.지원대상,
      })
      items.push({
        id: `gov24_${item.서비스ID}`,
        source: 'gov24',
        sourceName: '정부24',
        title: item.서비스명,
        summary: item.서비스목적요약 || item.지원내용,
        organization: item.소관기관명,
        period: item.신청기한,
        statusLabel: statusInfo.statusLabel,
        status: statusInfo.status,
      })
    }
  }

  if (bizinfoRes.status === 'fulfilled') {
    for (const item of bizinfoRes.value.slice(0, 3)) {
      const statusInfo = classifyApplicationStatus({
        period: item.reqstBeginEndDe,
        title: item.pblancNm,
        target: item.trgetNm,
      })
      items.push({
        id: `bizinfo_${item.pblancId}`,
        source: 'bizinfo',
        sourceName: '기업마당',
        title: item.pblancNm,
        summary: item.bsnsSumryCn,
        organization: item.jrsdInsttNm || item.excInsttNm,
        period: item.reqstBeginEndDe,
        statusLabel: statusInfo.statusLabel,
        status: statusInfo.status,
      })
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200/80 p-8 text-center text-sm text-slate-500">
        최신 공고를 불러오지 못했습니다.{' '}
        <Link href="/search" className="text-blue-600 font-semibold hover:underline">
          통합검색에서 확인하기
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.slice(0, 6).map((item) => (
        <Link
          key={item.id}
          href={`/program/${item.id}`}
          className="group flex flex-col justify-between rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.04)] hover:border-blue-200 hover:shadow-md hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    item.source === 'gov24'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {item.sourceName}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                  {item.statusLabel}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>

            <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
              {item.title}
            </h3>

            {item.summary && (
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">
                {item.summary}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-1 text-[11px] text-slate-400">
            {item.organization && (
              <div className="flex items-center gap-1.5 truncate">
                <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                <span className="truncate">{item.organization}</span>
              </div>
            )}
            {item.period && (
              <div className="flex items-center gap-1.5 truncate">
                <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                <span className="truncate">{item.period}</span>
              </div>
            )}
          </div>
        </Link>
      ))}
    </div>
  )
}

export function LatestProgramsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white p-5 border border-slate-200/80 animate-pulse space-y-3"
        >
          <div className="h-5 w-16 bg-slate-100 rounded-full" />
          <div className="h-5 w-4/5 bg-slate-200/80 rounded-lg" />
          <div className="h-4 w-full bg-slate-100 rounded-lg" />
          <div className="h-4 w-2/3 bg-slate-100 rounded-lg" />
        </div>
      ))}
    </div>
  )
}
