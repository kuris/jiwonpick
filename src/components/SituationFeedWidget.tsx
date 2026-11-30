'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle, Search } from 'lucide-react'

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
 * 홈 우측 영역에 채팅창처럼 상황별 검색 예시가 자동 스크롤되며
 * 마우스 휠/터치로도 직접 위아래 스크롤할 수 있는 위젯입니다.
 */
export function SituationFeedWidget() {
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) return

    const timer = window.setInterval(() => {
      if (paused || !scrollRef.current) return
      const target = scrollRef.current
      const half = target.scrollHeight / 2
      if (half <= 0) return

      if (target.scrollTop >= half) {
        target.scrollTop = 0
      } else {
        target.scrollTop += 1
      }
    }, 35)

    return () => window.clearInterval(timer)
  }, [paused])

  return (
    <aside
      aria-label="상황별 검색 예시"
      className="w-full flex flex-col rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_12px_36px_-8px_rgba(15,23,42,0.08)] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold">
          <MessageCircle className="w-4 h-4" />
          이렇게 검색해 보세요
        </div>
        <span className="text-[10px] font-medium text-blue-100">스크롤 · 클릭 가능</span>
      </div>

      <div
        ref={scrollRef}
        className="h-64 overflow-y-auto px-3 py-2.5 bg-slate-50/70 space-y-2.5"
      >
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
    </aside>
  )
}
