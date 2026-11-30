export default function SourcesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">공공데이터 출처 및 이용 안내</h1>
      <div className="space-y-8">
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-3">행정안전부 공공서비스(혜택) 정보</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex"><dt className="w-32 text-gray-500">제공기관</dt><dd>행정안전부</dd></div>
            <div className="flex"><dt className="w-32 text-gray-500">데이터명</dt><dd>대한민국 공공서비스(혜택) 정보</dd></div>
            <div className="flex"><dt className="w-32 text-gray-500">이용허락범위</dt><dd>제한 없음</dd></div>
            <div className="flex"><dt className="w-32 text-gray-500">출처</dt><dd><a href="https://www.data.go.kr/data/15113968/openapi.do" className="text-blue-600 hover:underline" target="_blank" rel="noopener">공공데이터포털</a></dd></div>
          </dl>
        </div>
        
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-3">기업마당 지원사업 정보</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex"><dt className="w-32 text-gray-500">제공기관</dt><dd>중소벤처기업부 (기업마당)</dd></div>
            <div className="flex"><dt className="w-32 text-gray-500">데이터명</dt><dd>지원사업정보 API</dd></div>
            <div className="flex"><dt className="w-32 text-gray-500">이용조건</dt><dd>기업마당 이용약관 준수</dd></div>
            <div className="flex"><dt className="w-32 text-gray-500">출처</dt><dd><a href="https://www.bizinfo.go.kr" className="text-blue-600 hover:underline" target="_blank" rel="noopener">기업마당</a></dd></div>
          </dl>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
          <p>본 서비스는 위 공공데이터를 활용하여 정보를 제공합니다. 데이터의 저작권은 각 제공기관에 있으며, 본 서비스는 데이터의 가공 및 재구성에 대한 권한을 갖습니다.</p>
        </div>
      </div>
    </div>
  )
}
