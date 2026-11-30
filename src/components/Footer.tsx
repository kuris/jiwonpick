import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-8 border-b border-slate-100">
          <div className="space-y-2 max-w-2xl">
            <div className="font-bold text-slate-900 text-base mb-3">지원픽 (JiwonPick)</div>
            <p className="text-xs leading-relaxed text-slate-500">
              지원픽은 정부기관에서 운영하는 공식 서비스가 아닌, 공개된 공공데이터를 활용하여 지원사업 정보를 제공하는 민간 정보 서비스입니다.
            </p>
            <p className="text-xs leading-relaxed text-slate-500">
              지원사업의 세부 조건, 지원금액 및 신청 가능 여부는 해당 기관의 공식 공고를 반드시 확인하시기 바라며, 지원픽은 신청 대행이나 지급을 보장하지 않습니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-500 shrink-0">
            <Link href="/about" className="hover:text-slate-900 transition-colors">서비스 소개</Link>
            <Link href="/terms" className="hover:text-slate-900 transition-colors">이용약관</Link>
            <Link href="/privacy" className="hover:text-slate-900 transition-colors">개인정보 처리방침</Link>
            <Link href="/sources" className="hover:text-slate-900 transition-colors">공공데이터 출처</Link>
            <Link href="/disclaimer" className="hover:text-slate-900 transition-colors">면책 및 유의사항</Link>
          </div>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© 2026 지원픽 (JiwonPick). All rights reserved.</p>
          <p>공공데이터포털 · 기업마당 Open API 기반</p>
        </div>
      </div>
    </footer>
  )
}
