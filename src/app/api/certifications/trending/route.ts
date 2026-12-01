import { NextRequest, NextResponse } from 'next/server'
import {
  getDailyTrendingCertificationsByCategory,
  TRENDING_CATEGORIES,
  type TrendingCategory,
} from '@/lib/certifications/trending'

export async function GET(req: NextRequest) {
  const categoryParam = req.nextUrl.searchParams.get('category') || '전체'
  const category: TrendingCategory = TRENDING_CATEGORIES.includes(
    categoryParam as TrendingCategory
  )
    ? (categoryParam as TrendingCategory)
    : '전체'

  try {
    const payload = await getDailyTrendingCertificationsByCategory()
    return NextResponse.json({
      success: true,
      date: payload.date,
      updatedAt: payload.updatedAt,
      source: payload.source,
      category,
      items: payload.categories[category] || payload.categories['전체'],
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
