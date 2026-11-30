export default function SourcesPage() {
  const sources = [
    {
      title: '행정안전부 공공서비스(혜택) 정보',
      org: '행정안전부',
      name: '대한민국 공공서비스(혜택) 정보',
      license: '이용허락범위 제한 없음',
      url: 'https://www.data.go.kr/data/15113968/openapi.do',
      linkLabel: '공공데이터포털',
    },
    {
      title: '기업마당 지원사업 정보',
      org: '중소벤처기업부 (기업마당)',
      name: '지원사업정보 API',
      license: '기업마당 이용약관 준수',
      url: 'https://www.bizinfo.go.kr',
      linkLabel: '기업마당',
    },
    {
      title: '한국장학재단 학자금지원정보',
      org: '한국장학재단',
      name: '학자금지원정보 (대학생·대학원생)',
      license: '이용허락범위 제한 없음 (공공데이터포털 표기 기준)',
      url: 'https://www.data.go.kr/data/15028252/fileData.do',
      linkLabel: '공공데이터포털',
    },
    {
      title: '한국사회보장정보원 자원정보서비스',
      org: '한국사회보장정보원',
      name: '자원정보서비스 현황 (민간 복지자원)',
      license: '무료 · 이용허락범위 제한 없음 (공공데이터포털 표기 기준)',
      url: 'https://www.data.go.kr/data/15001839/openapi.do',
      linkLabel: '공공데이터포털',
    },
    {
      title: '서울시 문화행사 정보',
      org: '서울특별시',
      name: '서울시 문화행사 정보 (OA-15486)',
      license: '공공누리 제1유형 (출처 표시 시 상업적 이용 및 변경 가능)',
      url: 'https://data.seoul.go.kr/dataList/OA-15486/A/1/datasetView.do',
      linkLabel: '서울열린데이터광장',
    },
    {
      title: '국가자격 시험일정 · 종목 정보',
      org: '한국산업인력공단 (큐넷)',
      name: '국가자격 시험일정 조회 서비스 (15074408)',
      license: '무료 · 공공데이터포털 이용허락범위 기준',
      url: 'https://www.data.go.kr/data/15074408/openapi.do',
      linkLabel: '공공데이터포털',
    },
    {
      title: '국민내일배움카드 훈련과정 정보',
      org: '고용노동부 · 한국고용정보원 (고용24)',
      name: '고용24 직업훈련과정 Open API / 공식 훈련 검색',
      license: '고용24 Open API 이용약관 준수',
      url: 'https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf2.do',
      linkLabel: '고용24',
    },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">공공데이터 출처 및 이용 안내</h1>
      <div className="space-y-6">
        {sources.map((s) => (
          <div key={s.title} className="border rounded-lg p-6 bg-white">
            <h2 className="text-xl font-semibold mb-3">{s.title}</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex gap-2">
                <dt className="w-32 shrink-0 text-gray-500">제공기관</dt>
                <dd>{s.org}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-32 shrink-0 text-gray-500">데이터명</dt>
                <dd>{s.name}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-32 shrink-0 text-gray-500">이용조건</dt>
                <dd>{s.license}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-32 shrink-0 text-gray-500">출처</dt>
                <dd>
                  <a
                    href={s.url}
                    className="text-blue-600 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.linkLabel}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        ))}

        <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
          <p>
            본 서비스는 위 공공데이터를 활용하여 정보를 제공합니다. 데이터의 저작권은 각 제공기관에 있으며, 본 서비스는 각 출처의 이용허락범위 내에서 정보를 가공·제공합니다.
          </p>
        </div>
      </div>
    </div>
  )
}
