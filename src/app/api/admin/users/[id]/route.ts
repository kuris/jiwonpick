import { NextRequest, NextResponse } from 'next/server'
import { isAdminEmail } from '@/lib/auth/admin'
import { requireAdminUser } from '@/lib/auth/admin-server'
import { createServiceClient } from '@/lib/supabase/admin'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireAdminUser()
  if (!auth.ok) return auth.response

  try {
    const { id } = await context.params
    const body = (await request.json()) as {
      action?: 'ban' | 'unban' | 'update_name'
      name?: string
    }

    const adminClient = createServiceClient()
    const { data: targetData, error: getError } = await adminClient.auth.admin.getUserById(id)

    if (getError || !targetData?.user) {
      return NextResponse.json(
        { success: false, error: '대상 회원을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    const targetUser = targetData.user

    if (body.action === 'ban') {
      if (isAdminEmail(targetUser.email)) {
        return NextResponse.json(
          { success: false, error: '최고 관리자 계정은 정지할 수 없습니다.' },
          { status: 400 }
        )
      }
      const { error } = await adminClient.auth.admin.updateUserById(id, {
        ban_duration: '876000h',
      })
      if (error) throw new Error(error.message)

      return NextResponse.json({
        success: true,
        message: '회원 계정이 정지되었습니다.',
      })
    }

    if (body.action === 'unban') {
      const { error } = await adminClient.auth.admin.updateUserById(id, {
        ban_duration: 'none',
      })
      if (error) throw new Error(error.message)

      return NextResponse.json({
        success: true,
        message: '회원 계정 정지가 해제되었습니다.',
      })
    }

    if (body.action === 'update_name') {
      const nextName = body.name?.trim()
      if (!nextName) {
        return NextResponse.json(
          { success: false, error: '변경할 이름을 입력해 주세요.' },
          { status: 400 }
        )
      }
      const { error } = await adminClient.auth.admin.updateUserById(id, {
        user_metadata: {
          ...(targetUser.user_metadata ?? {}),
          full_name: nextName,
        },
      })
      if (error) throw new Error(error.message)

      return NextResponse.json({
        success: true,
        message: '회원 이름이 변경되었습니다.',
      })
    }

    return NextResponse.json(
      { success: false, error: '지원하지 않는 작업입니다.' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Admin user update error:', error)
    return NextResponse.json(
      { success: false, error: '회원 정보 수정 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireAdminUser()
  if (!auth.ok) return auth.response

  try {
    const { id } = await context.params
    const adminClient = createServiceClient()
    const { data: targetData, error: getError } = await adminClient.auth.admin.getUserById(id)

    if (getError || !targetData?.user) {
      return NextResponse.json(
        { success: false, error: '대상 회원을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    if (isAdminEmail(targetData.user.email)) {
      return NextResponse.json(
        { success: false, error: '최고 관리자 계정은 삭제할 수 없습니다.' },
        { status: 400 }
      )
    }

    const { error } = await adminClient.auth.admin.deleteUser(id)
    if (error) throw new Error(error.message)

    return NextResponse.json({
      success: true,
      message: '회원이 삭제되었습니다.',
    })
  } catch (error) {
    console.error('Admin user delete error:', error)
    return NextResponse.json(
      { success: false, error: '회원 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
