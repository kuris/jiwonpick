export default function DisclaimerPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">면책 및 유의사항</h1>
      <div className="space-y-6 text-gray-700">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="font-medium text-blue-900">
            꿀정보는 정부기관에서 운영하는 공식 서비스가 아닌, 공개된 공공데이터를 활용하여 지원사업 정보를 제공하는 민간 정보 서비스입니다.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-lg mb-2">정보의 정확성</h2>
          <p>
            본 서비스에서 제공하는 정보는 공공데이터 API를 통해 수집된 것으로, 실제 지원사업의 세부 조건, 지원금액, 신청 기간 등은 변경될 수 있습니다.
            반드시 해당 기관의 공식 공고를 확인하시기 바랍니다.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-lg mb-2">신청 대행 불가</h2>
          <p>
            꿀정보는 지원사업 신청을 대행하거나 지원금 지급을 보장하지 않습니다.
            실제 신청은 각 기관의 공식 홈페이지 또는 신청 시스템을 통해 직접 진행하셔야 합니다.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-lg mb-2">추천 결과의 한계</h2>
          <p>
            맞춤형 추천 결과는 사용자가 입력한 조건을 기반으로 한 참고 정보이며, 실제 지원 자격이나 수급 가능성을 보장하지 않습니다.
          </p>
        </div>
      </div>
    </div>
  )
}
