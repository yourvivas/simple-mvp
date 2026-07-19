import Link from "next/link"
import { AtSign, Briefcase, Code2 } from "lucide-react"

const SOCIAL_LINKS = [
  { href: "https://github.com", label: "GitHub", icon: Code2 },
  { href: "https://linkedin.com", label: "LinkedIn", icon: Briefcase },
  { href: "https://twitter.com", label: "Twitter", icon: AtSign },
]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-[#f8f9fa]">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground">Simple MVP</p>
            <p className="text-sm text-muted-foreground">
              서울특별시 강남구 테헤란로 123
            </p>
            <p className="text-sm text-muted-foreground">02-1234-5678</p>
          </div>

          <div className="flex items-center gap-4">
            {SOCIAL_LINKS.map((social) => (
              <Link
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <social.icon className="size-5" />
              </Link>
            ))}
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          &copy; {year} Simple MVP. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
