export interface OfficialLinkInfo {
  url: string
  label: string
  isDirectApply: boolean
}

const HOST_LABELS: Array<{ match: RegExp; label: string }> = [
  { match: /hometax\.go\.kr/i, label: '홈택스에서 확인' },
  { match: /bokjiro\.go\.kr/i, label: '복지로에서 확인' },
  { match: /gov\.kr/i, label: '정부24에서 확인' },
  { match: /bizinfo\.go\.kr/i, label: '기업마당에서 확인' },
  { match: /kosaf\.go\.kr/i, label: '한국장학재단에서 확인' },
  { match: /culture\.seoul\.go\.kr/i, label: '서울문화포털에서 확인' },
  { match: /work24\.go\.kr|work\.go\.kr/i, label: '고용24에서 확인' },
  { match: /sbiz\.or\.kr/i, label: '소상공인마당에서 확인' },
  { match: /k-startup\.go\.kr/i, label: 'K-Startup에서 확인' },
]

/**
 * 온라인 신청 직링크, 공고 URL, 상세조회 URL 중 우선순위에 따라 링크와 실제 목적지 라벨을 반환합니다.
 */
export function resolveOfficialLink(params: {
  directApplyUrl?: string
  announcementUrl?: string
  detailUrl?: string
}): OfficialLinkInfo | null {
  const candidates = [
    { url: params.directApplyUrl, isDirectApply: true },
    { url: params.announcementUrl, isDirectApply: false },
    { url: params.detailUrl, isDirectApply: false },
  ]

  for (const candidate of candidates) {
    const trimmed = (candidate.url || '').trim()
    if (!trimmed || !/^https?:\/\//i.test(trimmed)) continue

    let label = candidate.isDirectApply ? '공식 신청 페이지' : '공식 공고 확인'
    for (const host of HOST_LABELS) {
      if (host.match.test(trimmed)) {
        label = host.label
        break
      }
    }

    return {
      url: trimmed,
      label,
      isDirectApply: candidate.isDirectApply,
    }
  }

  return null
}
