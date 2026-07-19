import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface HeroProps {
  title: string
  subtitle: string
  ctaText: string
  ctaLink: string
}

export function Hero({ title, subtitle, ctaText, ctaLink }: HeroProps) {
  return (
    <section className="border-b border-border bg-white py-16 px-4">
      <div className="mx-auto max-w-7xl text-center">
        <h1 className="text-4xl font-bold text-foreground">{title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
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
