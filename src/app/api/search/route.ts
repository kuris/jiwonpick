import { NextRequest, NextResponse } from 'next/server'
import { fetchGov24Services } from '@/lib/api/gov24'
import { fetchBizinfoPrograms } from '@/lib/api/bizinfo'

interface SearchItem {
  id: string
  source: 'gov24' | 'bizinfo'
  sourceName: string
  title: string
  summary?: string
  target?: string
  organization?: string
  period?: string
  category?: string
  method?: string
  url?: string
  raw: unknown
}

const KEYWORD_SYNONYMS: Record<string, string[]> = {
  직장인: ['근로자', '재직자', '근로'],
  자영업자: ['자영업', '소상공인'],
  구직: ['구직', '취업', '실업'],
  농어업인: ['농업', '어업', '농어업'],
  예비창업자: ['예비창업', '창업'],
  창업지원금: ['창업지원', '창업자금', '창업'],
  노인: ['노인', '어르신', '고령'],
  중장년: ['중장년', '신중년', '재취업'],
  주거: ['주거', '전세', '월세', '임대', '주택'],
  교육: ['교육', '장학', '훈련'],
  생활비: ['생활', '생계', '수당'],
}

function expandTokens(tokens: string[]): string[] {
  const expanded = new Set<string>()
  for (const token of tokens) {
    expanded.add(token)
    const synonyms = KEYWORD_SYNONYMS[token]
    if (synonyms) {
      for (const s of synonyms) expanded.add(s)
    }
  }
  return Array.from(expanded).slice(0, 6)
}

function countTokenMatches(item: SearchItem, tokens: string[]): number {
  if (tokens.length === 0) return 0
  const haystack = [
    item.title,
    item.summary,
    item.target,
    item.organization,
    item.category,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return tokens.reduce((score, token) => {
    const candidates = [token, ...(KEYWORD_SYNONYMS[token] || [])]
    const matched = candidates.some((term) => haystack.includes(term.toLowerCase()))
    return matched ? score + 1 : score
  }, 0)
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const keyword = searchParams.get('q')?.trim() || ''
  const page = parseInt(searchParams.get('page') || '1')
  const source = searchParams.get('source') || 'all' // all | gov24 | bizinfo

  const tokens = keyword ? keyword.split(/\s+/).filter(Boolean).slice(0, 5) : []
  const queryTerms = tokens.length > 0 ? expandTokens(tokens) : ['']

  try {
    const itemMap = new Map<string, SearchItem>()

    const tasks: Promise<void>[] = []

    // 공공데이터포털 (정부24 혜택) - 공백으로 나뉜 키워드별 병렬 조회 후 합산
    if (source === 'all' || source === 'gov24') {
      const perPage = tokens.length > 1 ? 30 : 50
      for (const term of queryTerms) {
        tasks.push(
          fetchGov24Services({ page, perPage, keyword: term || undefined })
            .then((gov24) => {
              for (const item of gov24.data) {
                const id = `gov24_${item.서비스ID}`
                if (!itemMap.has(id)) {
                  itemMap.set(id, {
                    id,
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
                  })
                }
              }
            })
            .catch((e) => {
              console.error(`Gov24 fetch error (${term}):`, e)
            })
        )
      }
    }

    // 기업마당 - 키워드별 병렬 조회 후 합산
    if (source === 'all' || source === 'bizinfo') {
      const pageSize = tokens.length > 1 ? 30 : 50
      for (const term of queryTerms) {
        tasks.push(
          fetchBizinfoPrograms({ page, pageSize, keyword: term || undefined })
            .then((bizinfo) => {
              for (const item of bizinfo) {
                const id = `bizinfo_${item.pblancId}`
                if (!itemMap.has(id)) {
                  itemMap.set(id, {
                    id,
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
                  })
                }
              }
            })
            .catch((e) => {
              console.error(`Bizinfo fetch error (${term}):`, e)
            })
        )
      }
    }

    await Promise.all(tasks)

    const results = Array.from(itemMap.values())

    // 여러 키워드가 입력된 경우, 일치하는 키워드 수가 많은 순으로 정렬
    if (tokens.length > 1) {
      results.sort((a, b) => countTokenMatches(b, tokens) - countTokenMatches(a, tokens))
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
