export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">개인정보 처리방침</h1>
      <div className="space-y-6 text-gray-700 text-sm">
        <p>꿀정보(이하 &quot;서비스&quot;)는 이용자의 개인정보를 중요시하며, 「개인정보 보호법」을 준수합니다.</p>
        
        <div>
          <h2 className="font-semibold text-base mb-2">1. 수집하는 개인정보</h2>
          <p>서비스는 회원가입 시 Google OAuth를 통해 이메일, 이름, 프로필 사진을 수집할 수 있습니다. 주민등록번호, 정확한 주소, 계좌번호 등 불필요한 개인정보는 수집하지 않습니다.</p>
        </div>
        
        <div>
          <h2 className="font-semibold text-base mb-2">2. 개인정보의 이용 목적</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>관심 지원사업 저장 및 관리</li>
            <li>맞춤형 검색 조건 저장</li>
            <li>서비스 이용 통계 분석 (비식별)</li>
          </ul>
        </div>
        
        <div>
          <h2 className="font-semibold text-base mb-2">3. 개인정보의 보유 및 파기</h2>
          <p>회원 탈퇴 시 개인정보는 즉시 파기됩니다. 비식별 검색 로그는 서비스 개선 목적으로 일정 기간 보관될 수 있습니다.</p>
        </div>
        
        <div>
          <h2 className="font-semibold text-base mb-2">4. 제3자 제공</h2>
          <p>서비스는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만, 법령에 의한 경우는 예외로 합니다.</p>
        </div>
        
        <div>
          <h2 className="font-semibold text-base mb-2">5. 문의</h2>
          <p>개인정보 관련 문의는 서비스 내 문의하기를 통해 접수해 주시기 바랍니다.</p>
        </div>
      </div>
    </div>
  )
}
