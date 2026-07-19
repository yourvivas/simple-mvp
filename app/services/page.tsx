import type { Metadata } from "next"
import { Headphones, LayoutGrid, ShieldCheck, Wrench } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Services | Simple MVP",
  description: "Simple MVP가 제공하는 서비스 목록을 확인하세요.",
}

const SERVICES = [
  {
    icon: LayoutGrid,
    title: "서비스 운영 컨설팅",
    description:
      "15년간 축적된 업계 표준 프로세스를 바탕으로 서비스 운영 전략을 수립합니다.",
  },
  {
    icon: Wrench,
    title: "시스템 구축 및 유지보수",
    description:
      "엔터프라이즈급 인프라 구축부터 안정적인 유지보수까지 전 과정을 지원합니다.",
  },
  {
    icon: ShieldCheck,
    title: "품질 및 보안 관리",
    description: "99.9% 가동률 기준의 모니터링 체계로 서비스 품질을 관리합니다.",
  },
  {
    icon: Headphones,
    title: "고객 지원 운영",
    description: "24시간 상시 대응 체계로 고객 문의 사항을 신속하게 처리합니다.",
  },
]

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <h1 className="text-4xl font-bold text-foreground">제공 서비스</h1>
      <p className="mt-4 max-w-2xl text-base text-muted-foreground">
        Simple MVP는 아래와 같은 서비스를 통해 고객사의 비즈니스 운영을 지원합니다.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
        {SERVICES.map((service) => (
          <Card key={service.title} className="border border-border shadow-sm">
            <CardHeader>
              <service.icon className="size-8 text-primary" strokeWidth={1.5} />
              <CardTitle className="mt-4 text-xl">{service.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                {service.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
