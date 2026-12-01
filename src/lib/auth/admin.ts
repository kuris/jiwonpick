export const ADMIN_EMAIL = 'phiskim@gmail.com'

/**
 * 해당 이메일이 관리자 계정(phiskim@gmail.com)인지 확인합니다.
 */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false
  return email.trim().toLowerCase() === ADMIN_EMAIL
}
