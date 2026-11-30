import Link from 'next/link'
import { Sparkles, ArrowLeft } from 'lucide-react'
import { GoogleLoginButton } from './GoogleLoginButton'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 relative flex items-center justify-center px-4 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[320px] rounded-full bg-gradient-to-r from-blue-200/35 via-indigo-200/25 to-sky-200/30 blur-3xl"
      />

      <div className="relative bg-white rounded-3xl p-8 sm:p-10 shadow-[0_12px_40px_-8px_rgba(15,23,42,0.08)] border border-slate-200/80 max-w-sm w-full text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white mx-auto mb-5 shadow-md shadow-blue-600/25">
          <Sparkles className="w-6 h-6" />
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">꿀정보 로그인</h1>
        <p className="text-sm text-slate-500 leading-relaxed mb-7">
          관심 지원사업 저장 및 마감 임박 알림을 위해 로그인하세요.
        </p>

        <GoogleLoginButton />

        <p className="text-xs text-slate-400 mt-6">
          로그인 없이도 지원사업 검색 및 상세보기가 가능합니다.
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 mt-5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> 홈으로 돌아가기
        </Link>
      </div>
    </div>
  )
}
