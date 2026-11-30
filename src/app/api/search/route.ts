import { NextRequest, NextResponse } from 'next/server'
import { fetchGov24Services } from '@/lib/api/gov24'
import { fetchBizinfoPrograms } from '@/lib/api/bizinfo'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const keyword = searchParams.get('q') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const source = searchParams.get('source') || 'all' // all | gov24 | bizinfo

  try {
    const results: any[] = []

    // 공공데이터포털 (정부24 혜택)
    if (source === 'all' || source === 'gov24') {
      try {
        const gov24 = await fetchGov24Services({ page, perPage: 50, keyword })
        results.push(
          ...gov24.data.map((item) => ({
            id: `gov24_${item.서비스ID}`,
            source: 'gov24',
            sourceName: '행정안전부 공공서비스',
            title: item.서비스명,
            summary: item.서비스목적요약 || item.지원내용,
            target: item.지원대상,
            organization: item.소관기관명,
            period: item.신청기한,
            method: item.신청방법,
            url: item.온라인신청사이트URL,
            raw: item,
          }))
        )
      } catch (e) {
        console.error('Gov24 fetch error:', e)
      }
    }

    // 기업마당
    if (source === 'all' || source === 'bizinfo') {
      try {
        const bizinfo = await fetchBizinfoPrograms({ page, pageSize: 50, keyword })
        results.push(
          ...bizinfo.map((item) => ({
            id: `bizinfo_${item.pblancId}`,
            source: 'bizinfo',
            sourceName: '기업마당',
            title: item.pblancNm,
            summary: item.bsnsSumryCn,
            target: item.trgetNm,
            organization: item.jrsdInsttNm || item.excInsttNm,
            period: item.reqstBeginEndDe,
            category: item.pldirSportRealmLclasCodeNm,
            url: item.pblancUrl,
            raw: item,
          }))
        )
      } catch (e) {
        console.error('Bizinfo fetch error:', e)
      }
    }

    return NextResponse.json({
      success: true,
      total: results.length,
      page,
      data: results,
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { success: false, error: '검색 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
