export interface CbtQuestion {
  id: string
  subject: string
  question: string
  choices: [string, string, string, string]
  answerIndex: 0 | 1 | 2 | 3
  explanation: string
}

export interface CbtExamSet {
  id: string
  certName: string
  series: string
  timeLimitMinutes: number
  passScore: number
  searchQuery: string
  questions: CbtQuestion[]
}

export const CBT_EXAM_SETS: CbtExamSet[] = [
  {
    id: 'info_proc_engineer',
    certName: '정보처리기사',
    series: '국가기술자격 · 기사',
    timeLimitMinutes: 10,
    passScore: 60,
    searchQuery: '정보처리기사',
    questions: [
      {
        id: 'ip_1',
        subject: '소프트웨어 설계',
        question: '객체지향 설계 원칙(SOLID) 중 "기존 코드를 변경하지 않고 기능을 확장할 수 있어야 한다"는 원칙은 무엇인가?',
        choices: [
          '단일 책임 원칙 (SRP)',
          '개방-폐쇄 원칙 (OCP)',
          '리스코프 치환 원칙 (LSP)',
          '의존 역전 원칙 (DIP)',
        ],
        answerIndex: 1,
        explanation: '개방-폐쇄 원칙(OCP)은 확장에는 열려 있고, 기존 코드의 수정에는 닫혀 있어야 한다는 원칙입니다.',
      },
      {
        id: 'ip_2',
        subject: '데이터베이스 구축',
        question: '관계형 데이터베이스 정규화 과정에서 이행적 함수 종속(A → B, B → C일 때 A → C)을 제거하는 단계는?',
        choices: ['제1정규형 (1NF)', '제2정규형 (2NF)', '제3정규형 (3NF)', 'BCNF'],
        answerIndex: 2,
        explanation: '제2정규형은 부분 함수 종속을 제거하고, 제3정규형(3NF)은 비주요 속성 간의 이행적 함수 종속을 제거합니다.',
      },
      {
        id: 'ip_3',
        subject: '프로그래밍 언어 활용',
        question: '운영체제 프로세스 스케줄링 중 선점형(Preemptive) 방식에 해당하는 것은?',
        choices: ['FCFS (선입선출)', 'SJF (최단 작업 우선)', 'HRN', 'Round Robin (라운드 로빈)'],
        answerIndex: 3,
        explanation: '라운드 로빈(RR)은 할당 시간(Time Quantum)이 끝나면 CPU를 선점해 다음 프로세스에 넘기는 선점형 스케줄링입니다.',
      },
      {
        id: 'ip_4',
        subject: '정보시스템 구축관리',
        question: '소프트웨어 테스트 기법 중 프로그램의 내부 구조나 로직을 보지 않고 명세서 기반으로 입력·출력을 검증하는 기법은?',
        choices: [
          '화이트박스 테스트',
          '블랙박스 테스트',
          '단위 테스트',
          '분기 커버리지 테스트',
        ],
        answerIndex: 1,
        explanation: '블랙박스 테스트(동등 분할, 경계값 분석 등)는 내부 소스 코드가 아닌 기능 명세를 바탕으로 검증합니다.',
      },
      {
        id: 'ip_5',
        subject: '데이터 입출력 구현',
        question: 'SQL에서 테이블의 기존 행(레코드) 값을 수정할 때 사용하는 DML 명령어는?',
        choices: ['ALTER', 'MODIFY', 'UPDATE', 'REPLACE'],
        answerIndex: 2,
        explanation: 'ALTER는 테이블 구조를 변경하는 DDL이며, 데이터 값을 수정하는 DML은 UPDATE입니다.',
      },
    ],
  },
  {
    id: 'elec_engineer',
    certName: '전기기사',
    series: '국가기술자격 · 기사',
    timeLimitMinutes: 10,
    passScore: 60,
    searchQuery: '전기기사',
    questions: [
      {
        id: 'el_1',
        subject: '전기자기학',
        question: '진공 중에서 두 점전하 사이에 작용하는 정전기력에 관한 설명으로 옳은 것은?',
        choices: [
          '두 전하량의 합에 비례하고 거리에 반비례한다.',
          '두 전하량의 곱에 비례하고 거리의 제곱에 반비례한다.',
          '두 전하량의 곱에 반비례하고 거리의 제곱에 비례한다.',
          '매질의 유전율에 비례한다.',
        ],
        answerIndex: 1,
        explanation: '쿨롱의 법칙에 따라 정전기력 F = k(q1·q2)/r² 로, 두 전하량의 곱에 비례하고 거리의 제곱에 반비례합니다.',
      },
      {
        id: 'el_2',
        subject: '전력공학',
        question: '송전선로에서 페란티(Ferranti) 현상이 주로 발생하는 조건은?',
        choices: [
          '중부하 또는 단락 상태',
          '무부하 또는 경부하 상태',
          '역률이 1일 때',
          '지상 역률 부하가 크게 걸릴 때',
        ],
        answerIndex: 1,
        explanation: '페란티 현상은 무부하·경부하 시 선로의 충전전류(진상)로 인해 수전단 전압이 송전단 전압보다 높아지는 현상입니다.',
      },
      {
        id: 'el_3',
        subject: '전기기기',
        question: '3상 유도전동기의 회전방향을 반대로 바꾸고자 할 때 가장 간단한 방법은?',
        choices: [
          '전원 전압을 1/2로 낮춘다.',
          '전원 주파수를 2배로 높인다.',
          '3선 중 임의의 2선을 서로 바꾸어 접속한다.',
          '회전자 권선을 단락시킨다.',
        ],
        answerIndex: 2,
        explanation: '3상 전원선 중 임의의 두 선(상)을 바꾸면 회전자계의 방향이 반대가 되어 전동기 회전방향이 역전됩니다.',
      },
      {
        id: 'el_4',
        subject: '회로이론',
        question: 'RLC 직렬 공진회로에서 공진 시의 특성으로 옳지 않은 것은?',
        choices: [
          '임피던스가 최소(R)가 된다.',
          '전류가 최대가 된다.',
          '역률이 1이 된다.',
          '유도성 리액턴스와 용량성 리액턴스의 합이 최대가 된다.',
        ],
        answerIndex: 3,
        explanation: '직렬 공진 시 XL = XC가 되어 서로 상쇄되므로 리액턴스 성분이 0이 되고 임피던스는 순수 저항 R만 남습니다.',
      },
      {
        id: 'el_5',
        subject: '전기설비기술기준',
        question: '한국전기설비규정(KEC)에서 교류 저압의 전압 범위 기준으로 옳은 것은?',
        choices: [
          '500V 이하',
          '600V 이하',
          '1,000V 이하',
          '1,500V 이하',
        ],
        answerIndex: 2,
        explanation: 'KEC 기준에 따라 저압은 교류 1,000V 이하, 직류 1,500V 이하로 정의됩니다.',
      },
    ],
  },
  {
    id: 'forklift_craftsman',
    certName: '지게차운전기능사',
    series: '국가기술자격 · 기능사',
    timeLimitMinutes: 10,
    passScore: 60,
    searchQuery: '지게차운전기능사',
    questions: [
      {
        id: 'fl_1',
        subject: '지게차 주행·작업안전',
        question: '지게차에 화물을 적재한 상태로 경사진 내리막길을 주행할 때 올바른 주행 방법은?',
        choices: [
          '전진으로 빠르게 내려간다.',
          '후진으로 내려간다.',
          '포크를 최대한 높이 올리고 내려간다.',
          '변속기를 중립(N)에 두고 내려간다.',
        ],
        answerIndex: 1,
        explanation: '화물을 실은 지게차는 시야 확보와 화물 낙하·전도 방지를 위해 오르막은 전진, 내리막은 후진 주행이 원칙입니다.',
      },
      {
        id: 'fl_2',
        subject: '건설기계 기관·장치',
        question: '디젤기관에서 연료계통에 공기가 유입되었을 때 나타나는 주된 현상은?',
        choices: [
          '엔진 회전수가 급격히 상승한다.',
          '시동이 걸리지 않거나 부조(헌팅) 현상이 발생한다.',
          '냉각수 온도가 급격히 내려간다.',
          '배기가스가 완전히 무색이 된다.',
        ],
        answerIndex: 1,
        explanation: '디젤 연료 라인에 공기가 들어가면 연료 분사가 원활하지 않아 시동 불량이나 출력 저하가 발생하므로 공기빼기가 필요합니다.',
      },
      {
        id: 'fl_3',
        subject: '유압장치',
        question: '지게차 마스트를 앞뒤로 기울이는(틸팅) 역할을 하는 유압장치는?',
        choices: ['리프트 실린더', '틸트 실린더', '조향 실린더', '릴리프 밸브'],
        answerIndex: 1,
        explanation: '리프트 실린더는 포크의 상하 승강, 틸트 실린더는 마스트의 전·후 경사(틸팅)를 담당합니다.',
      },
      {
        id: 'fl_4',
        subject: '안전관리 및 법규',
        question: '지게차 작업 종료 후 주차할 때의 조치로 올바른 것은?',
        choices: [
          '포크를 지면에서 50cm 띄워 둔다.',
          '포크를 지면에 완전히 내리고 주차브레이크를 체결한다.',
          '경사로에 주차할 때는 바퀴 고임목을 사용하지 않는다.',
          '시동 키를 꽂아둔 채 자리를 비운다.',
        ],
        answerIndex: 1,
        explanation: '주차 시에는 포크를 바닥에 완전히 내리고, 마스트를 약간 앞으로 기울인 뒤 주차브레이크 체결 및 시동 키를 제거합니다.',
      },
      {
        id: 'fl_5',
        subject: '화물 적재',
        question: '지게차로 화물을 들어 올려 주행할 때 포크의 적정 높이는 지면으로부터 약 얼마인가?',
        choices: ['약 10~30cm', '약 80~100cm', '약 150cm 이상', '운전자 눈높이'],
        answerIndex: 0,
        explanation: '주행 시에는 무게중심을 낮추기 위해 포크를 지면에서 약 10~30cm 정도만 띄우고 마스트를 뒤로 젖혀(후경) 주행합니다.',
      },
    ],
  },
  {
    id: 'ind_safety_engineer',
    certName: '산업안전기사',
    series: '국가기술자격 · 기사',
    timeLimitMinutes: 10,
    passScore: 60,
    searchQuery: '산업안전기사',
    questions: [
      {
        id: 'is_1',
        subject: '안전관리론',
        question: '하인리히(Heinrich)의 사고발생 비율(1 : 29 : 300 법칙)에서 "29"가 의미하는 것은?',
        choices: ['중상 또는 사망', '경상해', '무상해 사고(아차사고)', '재산 손실'],
        answerIndex: 1,
        explanation: '하인리히 법칙은 중상(1) : 경상(29) : 무상해 잠재사고(300)의 비율을 의미합니다.',
      },
      {
        id: 'is_2',
        subject: '인간공학 및 시스템안전',
        question: '기계·설비 고장 시에도 시스템이 안전한 방향으로 작동하거나 정지하도록 설계하는 원리는?',
        choices: ['풀프루프 (Fool-Proof)', '페일세이프 (Fail-Safe)', '인터록 (Interlock)', '템퍼프루프'],
        answerIndex: 1,
        explanation: '페일세이프는 고장이나 오작동이 발생해도 안전 상태를 유지하도록 하는 설계며, 풀프루프는 인간의 실수를 방지하는 설계입니다.',
      },
      {
        id: 'is_3',
        subject: '기계·전기위험방지',
        question: '정전작업 시 작업 전·후에 실시하는 감전방지 조치 중 가장 기본적인 검전 작업은 언제 실시하는가?',
        choices: [
          '전원을 차단하기 직전만',
          '전원을 차단한 후 작업 시작 직전',
          '작업이 모두 끝난 후',
          '접지선을 철거한 후',
        ],
        answerIndex: 1,
        explanation: '전원을 차단하고 잠금·표지판(LOTO)을 설치한 뒤, 실제로 무전압 상태인지 검전기로 확인 후 단락접지를 실시합니다.',
      },
      {
        id: 'is_4',
        subject: '화학설비위험방지',
        question: '인화성 액체의 증기가 공기와 혼합되어 점화원에 의해 연소가 일어날 수 있는 최저 온도를 무엇이라 하는가?',
        choices: ['발화점', '연소점', '인화점', '비등점'],
        answerIndex: 2,
        explanation: '인화점은 외부 점화원이 있을 때 불이 붙는 최저 온도이며, 발화점은 점화원 없이 스스로 불이 붙는 최저 온도입니다.',
      },
      {
        id: 'is_5',
        subject: '건설안전기술',
        question: '산업안전보건법상 추락 위험이 있는 장소에 설치하는 안전난간의 상부 난간대 설치 높이 기준은 바닥면으로부터 얼마 이상인가?',
        choices: ['60cm 이상', '75cm 이상', '90cm 이상', '120cm 이상'],
        answerIndex: 2,
        explanation: '표준 안전난간의 상부 난간대는 바닥면·발판면으로부터 90cm 이상 지점에 설치해야 합니다(120cm 이하).',
      },
    ],
  },
  {
    id: 'com_skill_1',
    certName: '컴퓨터활용능력',
    series: '대한상공회의소',
    timeLimitMinutes: 10,
    passScore: 60,
    searchQuery: '컴퓨터활용능력',
    questions: [
      {
        id: 'cs_1',
        subject: '컴퓨터 일반',
        question: 'CPU와 주기억장치(RAM) 사이의 속도 차이를 줄이기 위해 사용되는 고속 메모리는?',
        choices: ['가상 메모리', '캐시 메모리 (Cache)', '플래시 메모리', 'ROM'],
        answerIndex: 1,
        explanation: '캐시 메모리(SRAM)는 CPU와 주기억장치 사이의 병목 현상을 줄여 처리 속도를 높이는 고속 메모리입니다.',
      },
      {
        id: 'cs_2',
        subject: '스프레드시트 일반',
        question: '엑셀(Excel)에서 수식 복사 시 행과 열이 모두 고정되도록 하는 절대참조 기호 표기는?',
        choices: ['A1', '$A1', 'A$1', '$A$1'],
        answerIndex: 3,
        explanation: '$A$1은 열(A)과 행(1) 앞에 모두 $가 붙어 수식을 이동·복사해도 참조 위치가 변하지 않는 절대참조입니다.',
      },
      {
        id: 'cs_3',
        subject: '스프레드시트 일반',
        question: '엑셀에서 표의 첫 번째 열에서 특정 값을 찾아 같은 행의 지정된 열 값을 반환하는 함수는?',
        choices: ['HLOOKUP', 'VLOOKUP', 'COUNTIF', 'SUMIFS'],
        answerIndex: 1,
        explanation: 'VLOOKUP(Vertical Lookup)은 수직(첫 열) 기준으로 값을 찾고, HLOOKUP은 수평(첫 행) 기준으로 찾습니다.',
      },
      {
        id: 'cs_4',
        subject: '컴퓨터 일반',
        question: '네트워크에서 도메인 이름(예: www.example.com)을 IP 주소로 변환해 주는 서버는?',
        choices: ['DHCP 서버', 'DNS 서버', 'FTP 서버', 'Proxy 서버'],
        answerIndex: 1,
        explanation: 'DNS(Domain Name System)는 사람이 읽는 도메인 주소를 컴퓨터가 통신할 수 있는 IP 주소로 변환합니다.',
      },
      {
        id: 'cs_5',
        subject: '데이터베이스 일반',
        question: '데이터베이스에서 각 레코드를 유일하게 식별할 수 있으며 NULL 값을 가질 수 없는 키는?',
        choices: ['외래키 (Foreign Key)', '기본키 (Primary Key)', '후보키', '대체키'],
        answerIndex: 1,
        explanation: '기본키(PK)는 개체 무결성 제약조건에 따라 중복될 수 없고 NULL 값을 허용하지 않습니다.',
      },
    ],
  },
]

export function getCbtExamById(id: string): CbtExamSet | undefined {
  return CBT_EXAM_SETS.find((e) => e.id === id)
}

export function findCbtExamByCertName(name?: string | null): CbtExamSet | undefined {
  if (!name) return undefined
  const normalized = name.replace(/\s+/g, '').toLowerCase()
  return CBT_EXAM_SETS.find(
    (e) =>
      e.certName.replace(/\s+/g, '').toLowerCase().includes(normalized) ||
      normalized.includes(e.certName.replace(/\s+/g, '').toLowerCase())
  )
}
