export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">서비스 소개</h1>
      <div className="prose prose-gray">
        <p className="text-lg text-gray-600 mb-6">
          지원픽은 대한민국 정부 및 공공기관에서 제공하는 각종 지원금, 복지 혜택, 창업 지원사업 정보를 한곳에서 쉽게 검색하고 비교할 수 있도록 돕는 민간 정보 서비스입니다.
        </p>
        <h2 className="text-xl font-semibold mt-8 mb-4">주요 기능</h2>
        <ul className="space-y-2 text-gray-700">
          <li>• 정부 및 공공기관 지원사업 통합검색</li>
          <li>• 지역별, 카테고리별 지원사업 탐색</li>
          <li>• 맞춤형 지원사업 추천 (규칙 기반)</li>
          <li>• 관심 지원사업 저장</li>
          <li>• 마감 임박 지원사업 확인</li>
        </ul>
        <h2 className="text-xl font-semibold mt-8 mb-4">데이터 출처</h2>
        <p className="text-gray-700">
          본 서비스는 공공데이터포털 및 기업마당 등에서 제공하는 공식 개방 API를 통해 데이터를 수집합니다.
          데이터는 주기적으로 갱신되며, 최신 정보는 각 기관의 공식 공고를 확인하시기 바랍니다.
        </p>
      </div>
    </div>
  )
}
