import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, Building2, Calendar, Users, FileText, AlertCircle, Tag } from 'lucide-react'
import { fetchGov24ServiceDetail } from '@/lib/api/gov24'
import { fetchBizinfoProgramById } from '@/lib/api/bizinfo'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { BookmarkButton } from '@/components/BookmarkButton'
import { classifyApplicationStatus } from '@/lib/eligibility/status'
import { resolveOfficialLink, type OfficialLinkInfo } from '@/lib/eligibility/links'

interface Props {
  params: Promise<{ id: string }>
  searchParams: Promise<{ returnTo?: string }>
}

interface NormalizedProgram {
  source: 'gov24' | 'bizinfo'
  sourceName: string
  category?: string
  title: string
  summary?: string
  target?: string
  content?: string
  period?: string
  periodType?: string
  method?: string
  organization?: string
  officialLink: OfficialLinkInfo | null
}

async function BackToSearchLink({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const sp = await searchParams
  const rawReturn = sp?.returnTo || ''
  const backHref = rawReturn.startsWith('/search') && !rawReturn.startsWith('//') ? rawReturn : '/search'

  return (
    <Link
      href={backHref}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors"
    >
      <ArrowLeft className="w-4 h-4" /> 검색 결과로 돌아가기
    </Link>
  )
}

export default function ProgramDetailPage({ params, searchParams }: Props) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        <Suspense
          fallback={
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> 검색 결과로 돌아가기
            </Link>
          }
        >
          <BackToSearchLink searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<ProgramDetailFallback />}>
          <ProgramDetail params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

function ProgramDetailFallback() {
  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-200/80 animate-pulse space-y-4">
      <div className="h-5 w-28 bg-slate-100 rounded-full" />
      <div className="h-8 w-3/4 bg-slate-200/80 rounded-xl" />
      <div className="h-4 w-full bg-slate-100 rounded-lg" />
      <div className="h-4 w-2/3 bg-slate-100 rounded-lg" />
    </div>
  )
}

async function loadProgram(id: string): Promise<NormalizedProgram | null> {
  const [source, ...idParts] = id.split('_')
  const sourceId = idParts.join('_')

  if (source === 'gov24') {
    const raw = await fetchGov24ServiceDetail(sourceId)
    if (!raw) return null
    return {
      source: 'gov24',
      sourceName: '행정안전부 공공서비스',
      title: raw.서비스명,
      summary: raw.서비스목적요약 || raw.서비스목적,
      target: raw.지원대상,
      content: raw.지원내용,
      period: raw.신청기한,
      periodType: raw.신청기한유형,
      method: raw.신청방법,
      organization: raw.소관기관명,
      officialLink: resolveOfficialLink({
        directApplyUrl: raw.온라인신청사이트URL,
        detailUrl: raw.상세조회URL,
      }),
    }
  }

  if (source === 'bizinfo') {
    const raw = await fetchBizinfoProgramById(sourceId)
    if (!raw) return null
    return {
      source: 'bizinfo',
      sourceName: '기업마당',
      category: raw.pldirSportRealmLclasCodeNm,
      title: raw.pblancNm,
      summary: raw.bsnsSumryCn,
      target: raw.trgetNm,
      period: raw.reqstBeginEndDe,
      organization: raw.jrsdInsttNm || raw.excInsttNm,
      officialLink: resolveOfficialLink({
        announcementUrl: raw.pblancUrl,
      }),
    }
  }

  return null
}

function OfficialApplyButton({
  link,
  className = '',
}: {
  link: OfficialLinkInfo
  className?: string
}) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:brightness-110 transition-all shadow-sm shadow-blue-600/20 shrink-0 ${className}`}
    >
      {link.label} <ExternalLink className="w-4 h-4" />
    </a>
  )
}

async function ProgramDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let program: NormalizedProgram | null = null
  try {
    program = await loadProgram(id)
  } catch (e) {
    console.error(e)
  }

  if (!program) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200/80 text-center">
        <p className="font-semibold text-slate-900">상세 정보를 불러올 수 없습니다.</p>
        <p className="text-sm text-slate-500 mt-1.5">해당 기관의 공식 공고를 확인해 주세요.</p>
      </div>
    )
  }

  const statusInfo = classifyApplicationStatus({
    period: program.period,
    periodType: program.periodType,
    title: program.title,
    target: program.target,
  })

  return (
    <>
      <div className="bg-white rounded-3xl shadow-[0_4px_24px_-4px_rgba(15,23,42,0.05)] border border-slate-200/80 overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                  program.source === 'gov24'
                    ? 'bg-blue-50 text-blue-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {program.sourceName}
              </span>
              <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                {statusInfo.statusLabel}
              </span>
              {statusInfo.applicationTypeLabel && (
                <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-rose-50 text-rose-700">
                  {statusInfo.applicationTypeLabel}
                </span>
              )}
              {program.category && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                  <Tag className="w-3 h-3" /> {program.category}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <BookmarkButton
                program={{
                  id,
                  title: program.title,
                  sourceName: program.sourceName,
                  organization: program.organization,
                  period: statusInfo.periodDisplay,
                  statusLabel: statusInfo.statusLabel,
                  url: program.officialLink?.url,
                }}
              />
              {program.officialLink && <OfficialApplyButton link={program.officialLink} className="flex-1 sm:flex-initial" />}
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3.5 leading-snug">
            {program.title}
          </h1>
          {program.summary && (
            <p className="text-slate-600 mt-3 leading-relaxed whitespace-pre-line">{program.summary}</p>
          )}
        </div>

        <div className="p-6 sm:p-8 space-y-7">
          {program.target && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <Users className="w-4 h-4 text-blue-600" /> 지원 대상
              </h2>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                {program.target}
              </p>
            </div>
          )}

          {program.content && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <FileText className="w-4 h-4 text-blue-600" /> 지원 내용
              </h2>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                {program.content}
              </p>
            </div>
          )}

          {program.period && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <Calendar className="w-4 h-4 text-blue-600" /> 신청 기간
              </h2>
              <p className="text-sm sm:text-base text-slate-700">{program.period}</p>
            </div>
          )}

          {program.method && (
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-2">신청 방법</h2>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                {program.method}
              </p>
            </div>
          )}

          {program.organization && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <Building2 className="w-4 h-4 text-blue-600" /> 담당 기관
              </h2>
              <p className="text-sm sm:text-base text-slate-700">{program.organization}</p>
            </div>
          )}
        </div>

        {program.officialLink && (
          <div className="p-6 sm:p-8 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              신청은 해당 기관 공식 페이지에서 진행됩니다.
            </p>
            <OfficialApplyButton link={program.officialLink} className="px-6 py-3" />
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-amber-50/80 border border-amber-200/80 rounded-2xl text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          본 정보는 공공데이터 API를 통해 제공됩니다. 세부 조건 및 신청 가능 여부는 공식 공고를 반드시 확인하세요.
        </span>
      </div>
    </>
  )
}
