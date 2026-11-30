import Link from 'next/link'
import { Sparkles, ArrowLeft } from 'lucide-react'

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

        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">지원픽 로그인</h1>
        <p className="text-sm text-slate-500 leading-relaxed mb-7">
          관심 지원사업 저장 및 마감 임박 알림을 위해 로그인하세요.
        </p>

        <button className="w-full h-12 border border-slate-200 rounded-xl flex items-center justify-center gap-2.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-[0.99] transition-all cursor-pointer shadow-2xs">
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google로 계속하기
        </button>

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
