export interface RegionInfo {
  /** '전국' 또는 시도 약칭 ('서울', '경기' 등), 불명확하면 null */
  sido: string | null
  /** 시·군·구 명칭 (예: '중구', '당진시'), 없으면 null */
  sigungu: string | null
  /** 화면 표시용 라벨 (예: '전국', '서울 중구', '충남 당진시') */
  displayLabel: string
  /** 거주지 요건 / 사업장 소재지 요건 구분 */
  locationBasis: 'residence' | 'business' | 'both' | 'unknown'
}

const SIDO_PATTERNS: Array<{ pattern: RegExp; sido: string }> = [
  { pattern: /서울특별시|서울시|서울/, sido: '서울' },
  { pattern: /부산광역시|부산시|부산/, sido: '부산' },
  { pattern: /대구광역시|대구시|대구/, sido: '대구' },
  { pattern: /인천광역시|인천시|인천/, sido: '인천' },
  { pattern: /광주광역시|광주시|광주/, sido: '광주' },
  { pattern: /대전광역시|대전시|대전/, sido: '대전' },
  { pattern: /울산광역시|울산시|울산/, sido: '울산' },
  { pattern: /세종특별자치시|세종시|세종/, sido: '세종' },
  { pattern: /경기도|경기/, sido: '경기' },
  { pattern: /강원특별자치도|강원도|강원/, sido: '강원' },
  { pattern: /충청북도|충북/, sido: '충북' },
  { pattern: /충청남도|충남/, sido: '충남' },
  { pattern: /전북특별자치도|전라북도|전북/, sido: '전북' },
  { pattern: /전라남도|전남/, sido: '전남' },
  { pattern: /경상북도|경북/, sido: '경북' },
  { pattern: /경상남도|경남/, sido: '경남' },
  { pattern: /제주특별자치도|제주도|제주/, sido: '제주' },
]

function detectLocationBasis(text: string): RegionInfo['locationBasis'] {
  const hasResidence = /(?:거주|주민등록|전입|구민|시민|도민|세대원)/.test(text)
  const hasBusiness = /(?:사업장|본점|지점|소재지|창업기업|중소기업|소상공인)/.test(text)
  if (hasResidence && hasBusiness) return 'both'
  if (hasBusiness) return 'business'
  if (hasResidence) return 'residence'
  return 'unknown'
}

/**
 * 기관명·기관유형·제목·대상에서 적용 지역(전국/시도/시군구)과 거주지/사업장 구분을 판별합니다.
 */
export function extractRegionInfo(params: {
  organization?: string
  orgType?: string
  title?: string
  target?: string
}): RegionInfo {
  const org = (params.organization || '').trim()
  const orgType = (params.orgType || '').trim()
  const title = (params.title || '').trim()
  const locationBasis = detectLocationBasis(`${title} ${params.target || ''}`)

  // 1) 소관기관명에서 시도 + 시군구 확인
  for (const { pattern, sido } of SIDO_PATTERNS) {
    if (pattern.test(org)) {
      const sigunguMatch = org.match(
        new RegExp(`${pattern.source}\\s+([가-힣]{1,6}(?:시|군|구))`)
      )
      const sigungu = sigunguMatch ? sigunguMatch[1] : null
      return {
        sido,
        sigungu,
        displayLabel: sigungu ? `${sido} ${sigungu}` : sido,
        locationBasis,
      }
    }
  }

  // 2) 제목에서 명시적 지역 확인 (예: "(서울 중구) ...", "(세종시 거주)")
  for (const { pattern, sido } of SIDO_PATTERNS) {
    if (pattern.test(title)) {
      return {
        sido,
        sigungu: null,
        displayLabel: sido,
        locationBasis,
      }
    }
  }

  // 3) 중앙행정기관 / 공공기관 / 전국 명시
  if (
    /중앙행정기관|공공기관|국가/.test(orgType) ||
    /부$|청$|위원회$/.test(org) ||
    /전국/.test(`${org} ${title} ${params.target || ''}`)
  ) {
    return {
      sido: '전국',
      sigungu: null,
      displayLabel: '전국',
      locationBasis,
    }
  }

  return {
    sido: null,
    sigungu: null,
    displayLabel: '지역 확인 필요',
    locationBasis,
  }
}

/**
 * 공고가 사용자가 선택한 지역(시·도 또는 시·군·구)에 해당하는지 확인합니다.
 */
export function matchesRegionFilter(
  regionInfo: RegionInfo,
  selectedRegion: string,
  includeNationwide = true,
  selectedSigungu = ''
): boolean {
  if (selectedSigungu) {
    return (
      regionInfo.sigungu === selectedSigungu ||
      regionInfo.displayLabel.includes(selectedSigungu)
    )
  }
  if (!selectedRegion) return true
  if (regionInfo.sido === selectedRegion) return true
  if (includeNationwide && regionInfo.sido === '전국') return true
  return false
}
