# 지원픽 (JiwonPick)

> 나에게 맞는 정부 지원금, 한 번에.

대한민국 정부 및 공공기관의 지원금, 복지 혜택, 창업 지원사업 등을 한곳에서 검색하고 비교할 수 있는 웹서비스입니다.

## 기술 스택

- **Frontend**: Next.js 16, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase PostgreSQL
- **Auth**: Supabase Auth (Google OAuth)
- **Deployment**: Vercel

## 시작하기

### 1. 환경변수 설정

```bash
cp .env.example .env.local
```

`.env.local`에 다음 값을 입력합니다:

```env
NEXT_PUBLIC_SUPABASE_URL=https://ybhiznlelnpwaicyoifa.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_secret_key

# 공공데이터 API (선택, 없으면 개발 모드)
DATA_GO_KR_SERVICE_KEY=
BIZINFO_API_KEY=

# AdSense (선택)
NEXT_PUBLIC_ADSENSE_CLIENT=
```

### 2. Supabase 스키마 적용

1. [Supabase Dashboard](https://supabase.com/dashboard/project/ybhiznlelnpwaicyoifa) 접속
2. SQL Editor에서 `supabase/schema.sql` 내용 실행

### 3. 개발 서버 실행

```bash
npm install
npm run dev
```

## 공공데이터 API 연동

### 행정안전부 공공서비스(혜택) 정보
- 신청: https://www.data.go.kr/data/15113968/openapi.do
- 엔드포인트: `https://api.odcloud.kr/api/gov24/v3/serviceList`
- 이용허락범위: 제한 없음

### 기업마당 지원사업
- 신청: https://www.bizinfo.go.kr/web/lay1/program/S1T175C174/apiList.do
- 엔드포인트: `https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do`

## Google AdSense 연동

기존 chatgpts.kr 도메인의 AdSense 계정을 활용합니다.

1. `.env.local`에 `NEXT_PUBLIC_ADSENSE_CLIENT` 설정
2. `public/ads.txt`에 실제 publisher ID 입력
3. 광고 슬롯 ID 환경변수 설정

## Google OAuth 설정

Supabase Auth에서 Google Provider를 활성화하고, Google Cloud Console에서 OAuth 클라이언트 ID를 발급받아 연결합니다.

## 배포

```bash
# Vercel 배포
npx vercel
```

환경변수를 Vercel 대시보드에서도 설정해야 합니다.

## 주의사항

- 본 서비스는 정부 공식 서비스가 아닙니다.
- API 키가 없으면 테스트 데이터 모드로 동작합니다.
- 실제 신청은 각 기관 공식 홈페이지에서 진행해야 합니다.
