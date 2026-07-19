import type { Metadata } from "next"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const metadata: Metadata = {
  title: "About | Simple MVP",
  description: "Simple MVP의 회사 소개, 팀, 미션과 비전을 소개합니다.",
}

const TEAM = [
  { role: "대표", desc: "15년 이상의 업계 경험을 바탕으로 전체 사업 방향을 총괄합니다." },
  { role: "개발팀", desc: "엔터프라이즈급 서비스를 안정적으로 설계하고 운영합니다." },
  { role: "고객지원팀", desc: "1,000개 이상의 고객사와 함께한 지원 경험을 보유하고 있습니다." },
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <section>
        <h1 className="text-4xl font-bold text-foreground">회사 소개</h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          Simple MVP는 15년간 1,000개 이상의 기업과 함께 실용적인 비즈니스 솔루션을
          구축해 온 서비스 운영 전문 기업입니다. 검증된 프로세스와 엔터프라이즈급
          인프라를 바탕으로 고객사의 안정적인 성장을 지원합니다.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold text-foreground">팀 소개</h2>
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {TEAM.map((member) => (
            <Card key={member.role} className="border border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">{member.role}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">{member.desc}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">미션</h2>
          <p className="mt-3 text-base text-muted-foreground">
            검증된 솔루션과 안정적인 서비스 운영으로 고객사의 비즈니스 성장을
            실질적으로 지원하는 것을 목표로 합니다.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-foreground">비전</h2>
          <p className="mt-3 text-base text-muted-foreground">
            업계 표준을 준수하는 엔터프라이즈급 서비스 운영 경험을 바탕으로,
            신뢰할 수 있는 비즈니스 파트너로 자리매김하고자 합니다.
          </p>
        </div>
      </section>
    </div>
  )
}
