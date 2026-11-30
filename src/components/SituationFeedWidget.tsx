'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle, Search, X } from 'lucide-react'

const SITUATION_EXAMPLES = [
  { query: '40세 창업', desc: '만 40세 + 창업 분야 함께 검색' },
  { query: '서울 40세 창업', desc: '서울 지역 + 만 40세 + 창업' },
  { query: '1인가구 생활비', desc: '1인가구 생활·주거 지원 찾기' },
  { query: '다자녀 교육비', desc: '다둥이·다자녀 가구 혜택 모음' },
  { query: '청년월세', desc: '신규·변경 신청 구분 조회' },
  { query: '신혼부부 주거', desc: '신혼부부 전세·월세·주택 지원' },
  { query: '노원구 민간 복지', desc: '우리 동네 민간 복지시설 찾기' },
  { query: '민간 장학금', desc: '민간재단 장학금만 모아보기' },
  { query: '중장년 서울 다자녀', desc: '연령·지역·자녀 복합 검색' },
  { query: '한부모 지원', desc: '한부모·조손가정 양육·생활 지원' },
  { query: '직장인', desc: '근로자·재직자 지원사업' },
]

/**
 * 홈 우측 하단에 채팅창처럼 상황별 검색 예시가 계속 스크롤되는 위젯.
 * 클릭하면 해당 상황 검색어로 바로 이동합니다.
 */
export function SituationFeedWidget() {
  const router = useRouter()
  const [minimized, setMinimized] = useState(false)

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="hidden xl:inline-flex fixed right-6 bottom-6 z-30 items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg hover:bg-blue-600 transition-colors cursor-pointer"
      >
        <MessageCircle className="w-4 h-4" />
        상황별 검색 예시
      </button>
    )
  }

  return (
    <aside
      aria-label="상황별 검색 예시"
      className="hidden xl:flex fixed right-6 bottom-6 z-30 w-72 flex-col rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_12px_36px_-8px_rgba(15,23,42,0.14)] overflow-hidden"
    >
      <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold">
          <MessageCircle className="w-4 h-4" />
          이렇게 검색해 보세요
        </div>
        <button
          type="button"
          onClick={() => setMinimized(true)}
          aria-label="예시 창 닫기"
          className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative h-56 overflow-hidden px-3 py-2 bg-slate-50/70">
        <div className="animate-chat-scroll space-y-2.5">
          {[...SITUATION_EXAMPLES, ...SITUATION_EXAMPLES].map((item, idx) => (
            <button
              key={`${item.query}-${idx}`}
              type="button"
              onClick={() => router.push(`/search?q=${encodeURIComponent(item.query)}`)}
              className="w-full text-left rounded-2xl rounded-tl-xs bg-white border border-slate-200/80 px-3.5 py-2.5 shadow-2xs hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600">
                  &ldquo;{item.query}&rdquo;
                </span>
                <Search className="w-3 h-3 text-slate-300 group-hover:text-blue-600 shrink-0" />
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
