const floatingItems = [
  { emoji: '🐷', left: '6%', size: 'text-2xl', duration: '18s', delay: '0s' },
  { emoji: '🍯', left: '14%', size: 'text-xl', duration: '22s', delay: '-5s' },
  { emoji: '🐝', left: '22%', size: 'text-lg', duration: '16s', delay: '-11s' },
  { emoji: '🐷', left: '31%', size: 'text-xl', duration: '24s', delay: '-3s' },
  { emoji: '🍯', left: '41%', size: 'text-2xl', duration: '20s', delay: '-14s' },
  { emoji: '🐷', left: '52%', size: 'text-lg', duration: '19s', delay: '-8s' },
  { emoji: '🐝', left: '61%', size: 'text-xl', duration: '17s', delay: '-2s' },
  { emoji: '🍯', left: '70%', size: 'text-2xl', duration: '23s', delay: '-12s' },
  { emoji: '🐷', left: '79%', size: 'text-xl', duration: '21s', delay: '-6s' },
  { emoji: '🐝', left: '88%', size: 'text-lg', duration: '15s', delay: '-9s' },
  { emoji: '🍯', left: '94%', size: 'text-xl', duration: '25s', delay: '-17s' },
]

/**
 * 홈 배경에 돼지와 벌꿀 이모지가 은은하게 흘러가도록 렌더링합니다.
 */
export function FloatingIcons() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
    >
      {floatingItems.map((item, idx) => (
        <span
          key={idx}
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
    </div>
  )
}
