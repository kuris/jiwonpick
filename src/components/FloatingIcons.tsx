const floatingItems = [
  { emoji: '🐷', left: '5%', size: 'text-2xl', duration: '18s', delay: '0s' },
  { emoji: '🍯', left: '13%', size: 'text-xl', duration: '22s', delay: '-5s' },
  { emoji: '🎁', left: '21%', size: 'text-2xl', duration: '19s', delay: '-11s' },
  { emoji: '🐝', left: '29%', size: 'text-lg', duration: '16s', delay: '-3s' },
  { emoji: '🐷', left: '38%', size: 'text-xl', duration: '24s', delay: '-14s' },
  { emoji: '🎁', left: '47%', size: 'text-xl', duration: '20s', delay: '-8s' },
  { emoji: '🍯', left: '56%', size: 'text-2xl', duration: '21s', delay: '-2s' },
  { emoji: '🐝', left: '64%', size: 'text-lg', duration: '17s', delay: '-12s' },
  { emoji: '🐷', left: '73%', size: 'text-2xl', duration: '23s', delay: '-6s' },
  { emoji: '🎁', left: '82%', size: 'text-xl', duration: '18s', delay: '-9s' },
  { emoji: '🍯', left: '90%', size: 'text-xl', duration: '25s', delay: '-17s' },
  { emoji: '🐷', left: '95%', size: 'text-lg', duration: '20s', delay: '-4s' },
]

const floatingBubbles = [
  { text: '다자녀 혜택은 없나?', left: '8%', duration: '26s', delay: '-2s' },
  { text: '청년월세 나도 될까?', left: '24%', duration: '29s', delay: '-13s' },
  { text: '소상공인 지원금 뭐 있지?', left: '44%', duration: '27s', delay: '-7s' },
  { text: '창업 자금 받을 수 있나?', left: '62%', duration: '31s', delay: '-19s' },
  { text: '우리 동네 지원금은?', left: '78%', duration: '25s', delay: '-4s' },
  { text: '교육비 지원되려나?', left: '16%', duration: '30s', delay: '-21s' },
  { text: '중장년 재취업 혜택은?', left: '70%', duration: '28s', delay: '-11s' },
]

/**
 * 홈 배경에 빙글빙글 도는 돼지·벌꿀·선물 이모지와 짧은 고민 말풍선을 흘려보냅니다.
 */
export function FloatingIcons() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
    >
      {floatingItems.map((item, idx) => (
        <span
          key={`icon-${idx}`}
          className={`absolute top-0 ${item.size} animate-float-drift`}
          style={{
            left: item.left,
            animationDuration: item.duration,
            animationDelay: item.delay,
          }}
        >
          {item.emoji}
        </span>
      ))}

      {floatingBubbles.map((bubble, idx) => (
        <span
          key={`bubble-${idx}`}
          className="absolute top-0 px-3 py-1.5 rounded-full bg-white/75 backdrop-blur-xs border border-slate-200/70 shadow-xs text-[11px] sm:text-xs font-medium text-slate-500 whitespace-nowrap animate-float-drift-gentle"
          style={{
            left: bubble.left,
            animationDuration: bubble.duration,
            animationDelay: bubble.delay,
          }}
        >
          💭 {bubble.text}
        </span>
      ))}
    </div>
  )
}
