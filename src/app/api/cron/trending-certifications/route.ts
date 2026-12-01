import { NextRequest, NextResponse } from 'next/server'
import { getDailyTrendingCertificationsByCategory } from '@/lib/certifications/trending'

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return true

  const authHeader = req.headers.get('authorization')
  if (authHeader === `Bearer ${secret}`) return true

  const querySecret = req.nextUrl.searchParams.get('secret')
  return querySecret === secret
}

async function handleRefresh(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = await getDailyTrendingCertificationsByCategory({ forceRefresh: true })
    return NextResponse.json({
      success: true,
      date: payload.date,
      source: payload.source,
      updatedAt: payload.updatedAt,
      totalAll: payload.categories['전체'].length,
      categories: Object.fromEntries(
        Object.entries(payload.categories).map(([cat, list]) => [cat, list.length])
      ),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  return handleRefresh(req)
}

export async function POST(req: NextRequest) {
  return handleRefresh(req)
}
