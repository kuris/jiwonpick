import { NextResponse } from 'next/server'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { isAdminEmail } from './admin'

export type AdminAuthResult =
  | { ok: true; user: User }
  | { ok: false; response: NextResponse }

/**
 * 서버 API 라우트에서 현재 요청자가 관리자(phiskim@gmail.com)인지 검증합니다.
 */
export async function requireAdminUser(): Promise<AdminAuthResult> {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: '로그인이 필요합니다.' },
        { status: 401 }
      ),
    }
  }

  if (!isAdminEmail(user.email)) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: '관리자 권한이 없습니다.' },
        { status: 403 }
      ),
    }
  }

  return { ok: true, user }
}

/**
 * Supabase Auth listUsers를 페이지네이션하여 전체 회원 목록을 가져옵니다.
 */
export async function listAllAuthUsers() {
  const { createServiceClient } = await import('@/lib/supabase/admin')
  const adminClient = createServiceClient()

  const allUsers: User[] = []
  let page = 1
  const perPage = 1000

  while (true) {
    const { data, error } = await adminClient.auth.admin.listUsers({
      page,
      perPage,
    })
    if (error) {
      throw new Error(error.message)
    }
    const batch = data?.users ?? []
    allUsers.push(...batch)
    if (batch.length < perPage) break
    page += 1
  }

  return allUsers
}
