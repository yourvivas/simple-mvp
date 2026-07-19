import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CtaProps {
  title: string
  subtitle: string
  ctaText: string
  ctaLink: string
}

export function Cta({ title, subtitle, ctaText, ctaLink }: CtaProps) {
  return (
    <section className="border-t border-border bg-[#f8f9fa] py-16 px-4">
      <div className="mx-auto max-w-7xl text-center">
        <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground">
          {subtitle}
        </p>
        <div className="mt-8">
          <Link
            href={ctaLink}
            className={cn(buttonVariants({ size: "lg" }), "h-11 px-6 text-base")}
          >
            {ctaText}
          </Link>
        </div>
      </div>
    </section>
  )
}
