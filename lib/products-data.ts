export interface Product {
  id: string
  name: string
  shortDescription: string
  description: string
  price: number
  category: string
  features: string[]
  stock: number
  badge?: string
}

export const PRODUCTS: Product[] = [
  {
    id: "test-100",
    name: "결제 테스트 상품",
    shortDescription: "결제 시스템 동작 확인용 100원 테스트 상품",
    description:
      "결제 시스템이 정상적으로 동작하는지 확인하기 위한 테스트 상품입니다. 실제 서비스가 제공되지 않으며, 결제 흐름 검증 용도로만 사용됩니다.",
    price: 100,
    category: "테스트",
    features: [
      "결제 흐름 검증용",
      "실제 서비스 미제공",
      "TossPayments 테스트 결제",
    ],
    stock: 999,
    badge: "테스트",
  },
  {
    id: "1",
    name: "기본 컨설팅 패키지",
    shortDescription: "중소기업을 위한 서비스 운영 컨설팅 입문 패키지",
    description:
      "현재 비즈니스 운영 상태를 진단하고 실질적인 개선 전략을 수립합니다. 3개월간 전담 컨설턴트가 배정되어 단계별 실행을 지원합니다.",
    price: 990000,
    category: "컨설팅",
    features: [
      "초기 비즈니스 진단 및 분석",
      "운영 전략 수립 보고서",
      "3개월 전담 컨설턴트 지원",
      "월 1회 정기 보고 미팅",
    ],
    stock: 10,
    badge: "인기",
  },
  {
    id: "2",
    name: "스탠다드 시스템 구축",
    shortDescription: "중견기업 수준의 안정적인 IT 인프라 구축 서비스",
    description:
      "요구사항 분석부터 시스템 설계, 구축, 테스트, 운영 인계까지 전 과정을 책임집니다. 엔터프라이즈 수준의 안정성을 보장합니다.",
    price: 3500000,
    category: "시스템 구축",
    features: [
      "요구사항 분석 및 설계",
      "시스템 구축 및 품질 테스트",
      "운영팀 교육 및 인계",
      "3개월 무상 유지보수",
    ],
    stock: 5,
  },
  {
    id: "3",
    name: "보안 감사 서비스",
    shortDescription: "IT 보안 취약점 전수 점검 및 개선안 제시",
    description:
      "최신 보안 위협을 기준으로 기업 IT 환경의 취약점을 전수 점검하고, 우선순위별 개선 로드맵을 제공합니다.",
    price: 1800000,
    category: "보안",
    features: [
      "네트워크 및 시스템 취약점 스캔",
      "보안 점검 결과 상세 보고서",
      "위험도별 개선 우선순위 제시",
      "임직원 보안 교육 1회 포함",
    ],
    stock: 8,
  },
  {
    id: "4",
    name: "24시간 고객지원 운영",
    shortDescription: "연중무휴 멀티채널 고객 문의 처리 대행",
    description:
      "전화, 이메일, 채팅 등 멀티채널을 통해 고객 문의를 24시간 처리합니다. 월간 운영 보고서로 서비스 품질을 투명하게 공개합니다.",
    price: 2200000,
    category: "고객지원",
    features: [
      "24/7 연중무휴 운영",
      "전화·이메일·채팅 멀티채널 지원",
      "월간 운영 보고서 제공",
      "SLA 99.9% 응답률 보장",
    ],
    stock: 3,
    badge: "추천",
  },
  {
    id: "5",
    name: "프리미엄 통합 패키지",
    shortDescription: "컨설팅 + 시스템 구축 + 보안 + 지원 All-in-One",
    description:
      "컨설팅부터 시스템 구축, 보안 감사, 고객 지원까지 비즈니스 운영의 전 영역을 단일 계약으로 해결합니다. 가장 경쟁력 있는 가격으로 제공됩니다.",
    price: 7900000,
    category: "통합",
    features: [
      "전 서비스 패키지 포함",
      "전담 어카운트 매니저 배정",
      "6개월 무상 지원",
      "우선 응대 서비스",
    ],
    stock: 2,
    badge: "BEST",
  },
  {
    id: "6",
    name: "품질 관리 모니터링",
    shortDescription: "실시간 서비스 품질 지표 모니터링 및 알림",
    description:
      "가동률, 응답 속도, 오류율 등 핵심 서비스 지표를 실시간으로 모니터링하고 이상 감지 시 즉각 알림을 발송합니다.",
    price: 1200000,
    category: "보안",
    features: [
      "24시간 실시간 모니터링",
      "이상 감지 즉각 알림 (문자/이메일)",
      "주간·월간 품질 리포트",
      "대시보드 접근 권한 제공",
    ],
    stock: 15,
  },
]

export const CATEGORIES = ["전체", ...Array.from(new Set(PRODUCTS.map((p) => p.category)))]

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id)
}
