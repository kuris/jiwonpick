import { connection } from 'next/server'
import { catalog } from '@/lib/apptech/catalog'
import { kstNow, snapshotStatus, summarize } from '@/lib/apptech/model'

/** Public editorial data only. Does not access browser records or third-party services. */
export async function GET() {
  await connection()
  const now = kstNow()
  return Response.json({
    ...catalog,
    status: snapshotStatus(catalog.date, now.date),
    totals: summarize(catalog),
  }, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } })
}
