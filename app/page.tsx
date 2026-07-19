import { Headphones, ShieldCheck, Zap } from "lucide-react"

import { Hero } from "@/components/sections/hero"
import { FeaturedCars } from "@/components/sections/featured-cars"
import { Features } from "@/components/sections/features"
import { Cta } from "@/components/sections/cta"

const FEATURES = [
  {
    icon: Zap,
    title: "빠른 개발",
    description:
      "검증된 개발 프로세스로 평균 4주 이내 프로덕션 배포를 진행하며 일정을 지킵니다.",
  },
  {
    icon: ShieldCheck,
    title: "안정적인 서비스",
    description:
      "99.9% 가동률을 유지하는 엔터프라이즈급 인프라를 기반으로 서비스를 운영합니다.",
  },
  {
    icon: Headphones,
    title: "24/7 지원",
    description: "연중무휴 고객 지원팀이 상시 대기하며 문의 사항에 신속하게 대응합니다.",
  },
]

export default function Home() {
  return (
    <>
      <Hero
        title="신뢰할 수 있는 비즈니스 솔루션을 제공합니다"
        subtitle="15년간 1,000개 이상의 기업과 함께한 검증된 솔루션으로 비즈니스 성장을 지원합니다."
        ctaText="지금 시작하기"
        ctaLink="/contact"
      />
      <FeaturedCars />
      <Features features={FEATURES} />
      <Cta
        title="지금 문의하세요"
        subtitle="전문 상담팀이 24시간 이내에 답변드립니다."
        ctaText="문의하기"
        ctaLink="/contact"
      />
    </>
  )
}
