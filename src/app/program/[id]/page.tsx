import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, Building2, Calendar, Users, FileText, AlertCircle } from 'lucide-react'
import { fetchGov24ServiceDetail } from '@/lib/api/gov24'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

interface Props {
  params: Promise<{ id: string }>
}

export default function ProgramDetailPage({ params }: Props) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        <Link
          href="/search"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> 검색 결과로 돌아가기
        </Link>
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

async function ProgramDetail({ params }: Props) {
  const { id } = await params
  const [source, ...idParts] = id.split('_')
  const sourceId = idParts.join('_')

  let program: Awaited<ReturnType<typeof fetchGov24ServiceDetail>> = null

  if (source === 'gov24') {
    try {
      program = await fetchGov24ServiceDetail(sourceId)
    } catch (e) {
      console.error(e)
    }
  }

  if (!program && source !== 'bizinfo') {
    // 기업마당은 목록에서 상세 정보 대부분 제공되므로 별도 호출 없이 안내
  }

  if (!program) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200/80 text-center">
        <p className="font-semibold text-slate-900">상세 정보를 불러올 수 없습니다.</p>
        <p className="text-sm text-slate-500 mt-1.5">해당 기관의 공식 공고를 확인해 주세요.</p>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-3xl shadow-[0_4px_24px_-4px_rgba(15,23,42,0.05)] border border-slate-200/80 overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-100">
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700">
            행정안전부 공공서비스
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3.5 leading-snug">
            {program.서비스명}
          </h1>
          {program.서비스목적요약 && (
            <p className="text-slate-600 mt-3 leading-relaxed">{program.서비스목적요약}</p>
          )}
        </div>

        <div className="p-6 sm:p-8 space-y-7">
          {program.지원대상 && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <Users className="w-4 h-4 text-blue-600" /> 지원 대상
              </h2>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                {program.지원대상}
              </p>
            </div>
          )}

          {program.지원내용 && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <FileText className="w-4 h-4 text-blue-600" /> 지원 내용
              </h2>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                {program.지원내용}
              </p>
            </div>
          )}

          {program.신청기한 && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <Calendar className="w-4 h-4 text-blue-600" /> 신청 기간
              </h2>
              <p className="text-sm sm:text-base text-slate-700">{program.신청기한}</p>
            </div>
          )}

          {program.신청방법 && (
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-2">신청 방법</h2>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                {program.신청방법}
              </p>
            </div>
          )}

          {program.소관기관명 && (
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                <Building2 className="w-4 h-4 text-blue-600" /> 담당 기관
              </h2>
              <p className="text-sm sm:text-base text-slate-700">{program.소관기관명}</p>
            </div>
          )}
        </div>

        {program.온라인신청사이트URL && (
          <div className="p-6 sm:p-8 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              신청은 해당 기관 공식 페이지에서 진행됩니다.
            </p>
            <a
              href={program.온라인신청사이트URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:brightness-110 transition-all shadow-sm shadow-blue-600/20"
            >
              공식 신청 페이지 <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-amber-50/80 border border-amber-200/80 rounded-2xl text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          본 정보는 공공데이터포털 API를 통해 제공됩니다. 세부 조건 및 신청 가능 여부는 공식 공고를 반드시 확인하세요.
        </span>
      </div>
    </>
  )
}
