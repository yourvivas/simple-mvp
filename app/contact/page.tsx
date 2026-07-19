import type { Metadata } from "next"
import { Mail, MapPin, Phone } from "lucide-react"

import { ContactForm } from "@/components/sections/contact-form"

export const metadata: Metadata = {
  title: "Contact | Simple MVP",
  description: "Simple MVP에 문의하세요.",
}

const CONTACT_INFO = [
  { icon: MapPin, label: "서울특별시 강남구 테헤란로 123" },
  { icon: Phone, label: "02-1234-5678" },
  { icon: Mail, label: "contact@simplemvp.com" },
]

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <h1 className="text-4xl font-bold text-foreground">문의하기</h1>
      <p className="mt-4 max-w-2xl text-base text-muted-foreground">
        아래 정보를 남겨주시면 담당자가 확인 후 순차적으로 답변드립니다.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-2">
        <div className="space-y-4">
          {CONTACT_INFO.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <item.icon className="size-5 text-primary" strokeWidth={1.5} />
              <span className="text-base text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>

        <ContactForm />
      </div>
    </div>
  )
}
