# 미등록 API 등록 사이트 목록 (`.env.local` 기준)

현재 `.env.local`을 확인한 결과, **공공데이터포털 키(`DATA_GO_KR_SERVICE_KEY`)**, **기업마당(`BIZINFO_API_KEY`)**, **서울시 열린데이터광장(`SEOUL_OPEN_API_KEY`)**, **고용24(`WORK24_AUTH_KEY`)** 모두 등록 완료되었습니다.

---

## 1. 새로 키 발급 및 `.env.local` 등록이 필요한 사이트
- 없음 (필수·선택 키 모두 `.env.local` 등록 완료)
- **운영 서버(Vercel) 반영 필요:** Vercel 프로젝트(`jiwonpick` → Settings → Environment Variables)에도 `SEOUL_OPEN_API_KEY`, `WORK24_AUTH_KEY`를 동일하게 등록 후 재배포해야 합니다.

---

## 2. 공공데이터포털 (`data.go.kr`) — 기존 키(`DATA_GO_KR_SERVICE_KEY`)로 **활용신청만 추가 확인**

`DATA_GO_KR_SERVICE_KEY`가 이미 설정되어 있으므로 새 키를 `.env.local`에 넣을 필요는 없으며, **같은 공공데이터포털 계정에서 아래 API들이 "활용신청" 되어 있는지만 확인**하시면 됩니다.

1. **한국산업인력공단_국가자격 시험일정 조회 서비스** (`15074408` / `B490007/qualExamSchd`)
   - 용도: 큐넷 시험 일정 조회
2. **한국산업인력공단_국가자격 종목 목록 정보** (`InquiryListNationalQualifcationSVC/getList`)
   - 용도: 이번에 추가한 전체 국가자격 종목코드(`jmCd`) 자동 매칭
3. **한국사회보장정보원_자원정보서비스** (선택)
   - 용도: 민간 복지시설·자원 정보 조회
