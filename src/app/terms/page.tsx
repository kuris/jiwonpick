export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">이용약관</h1>
      <div className="space-y-6 text-gray-700 text-sm leading-relaxed">
        <p>
          본 약관은 꿀정보(이하 &quot;서비스&quot;)가 제공하는 정부 및 공공기관 지원사업 정보 검색 서비스의 이용과 관련하여 서비스와 이용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.
        </p>

        <div>
          <h2 className="font-semibold text-base mb-2 text-gray-900">1. 서비스의 내용</h2>
          <p>
            서비스는 공공데이터포털 및 기업마당 등에서 제공하는 공개 API 데이터를 기반으로 지원사업 검색, 지역별 조회, 맞춤형 추천 기능을 제공합니다.
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-base mb-2 text-gray-900">2. 정보의 한계 및 면책</h2>
          <p>
            서비스에 게시된 지원사업 정보는 각 기관의 사정에 따라 수시로 변경되거나 마감될 수 있습니다. 실제 신청 자격, 지원 금액, 접수 기간 등은 반드시 해당 기관의 공식 공고를 통해 최종 확인하시기 바랍니다.
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-base mb-2 text-gray-900">3. 회원의 의무</h2>
          <p>
            이용자는 서비스를 정상적인 정보 조회 목적으로만 이용해야 하며, 자동화된 대량 수집(크롤링)이나 서비스 운영을 방해하는 행위를 해서는 안 됩니다.
          </p>
        </div>

        <p className="text-xs text-gray-400 pt-4">시행일자: 2026년 1월 1일</p>
      </div>
    </div>
  )
}
