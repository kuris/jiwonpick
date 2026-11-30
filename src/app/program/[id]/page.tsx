import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, Building2, Calendar, Users, FileText } from 'lucide-react'
import { fetchGov24ServiceDetail } from '@/lib/api/gov24'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProgramDetailPage({ params }: Props) {
  const { id } = await params
  const [source, ...idParts] = id.split('_')
  const sourceId = idParts.join('_')

  let program: any = null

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
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <Link href="/search" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
            <ArrowLeft className="w-4 h-4" /> 검색으로 돌아가기
          </Link>
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-gray-500">상세 정보를 불러올 수 없습니다.</p>
            <p className="text-sm text-gray-400 mt-2">공식 공고를 확인해 주세요.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/search" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="w-4 h-4" /> 검색으로 돌아가기
        </Link>

        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b">
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              행정안전부 공공서비스
            </span>
            <h1 className="text-2xl font-bold mt-3">{program.서비스명}</h1>
            {program.서비스목적요약 && (
              <p className="text-gray-600 mt-2">{program.서비스목적요약}</p>
            )}
          </div>

          <div className="p-6 space-y-6">
            {program.지원대상 && (
              <div>
                <h2 className="flex items-center gap-2 font-semibold mb-2">
                  <Users className="w-4 h-4 text-blue-600" /> 지원 대상
                </h2>
                <p className="text-gray-700 whitespace-pre-line">{program.지원대상}</p>
              </div>
            )}

            {program.지원내용 && (
              <div>
                <h2 className="flex items-center gap-2 font-semibold mb-2">
                  <FileText className="w-4 h-4 text-blue-600" /> 지원 내용
                </h2>
                <p className="text-gray-700 whitespace-pre-line">{program.지원내용}</p>
              </div>
            )}

            {program.신청기한 && (
              <div>
                <h2 className="flex items-center gap-2 font-semibold mb-2">
                  <Calendar className="w-4 h-4 text-blue-600" /> 신청 기간
                </h2>
                <p className="text-gray-700">{program.신청기한}</p>
              </div>
            )}

            {program.신청방법 && (
              <div>
                <h2 className="font-semibold mb-2">신청 방법</h2>
                <p className="text-gray-700 whitespace-pre-line">{program.신청방법}</p>
              </div>
            )}

            {program.소관기관명 && (
              <div>
                <h2 className="flex items-center gap-2 font-semibold mb-2">
                  <Building2 className="w-4 h-4 text-blue-600" /> 담당 기관
                </h2>
                <p className="text-gray-700">{program.소관기관명}</p>
              </div>
            )}
          </div>

          {program.온라인신청사이트URL && (
            <div className="p-6 bg-gray-50 border-t">
              <a
                href={program.온라인신청사이트URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                공식 신청 페이지 <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-xs text-gray-500 mt-3">
                신청은 해당 기관 공식 페이지에서 진행됩니다.
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
          본 정보는 공공데이터포털 API를 통해 제공됩니다. 세부 조건 및 신청 가능 여부는 공식 공고를 반드시 확인하세요.
        </div>
      </div>
    </div>
  )
}
