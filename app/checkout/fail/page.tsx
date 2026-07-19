"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { XCircle } from "lucide-react"
import { Suspense } from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function FailContent() {
  const searchParams = useSearchParams()
  const message = searchParams.get("message") ?? "결제가 취소되었거나 오류가 발생했습니다."
  const code = searchParams.get("code") ?? ""

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <XCircle className="mx-auto size-16 text-red-400" strokeWidth={1.5} />
      <h1 className="mt-6 text-3xl font-bold text-foreground">결제 실패</h1>
      <p className="mt-3 text-base text-muted-foreground">{message}</p>
      {code && (
        <p className="mt-1 text-xs text-muted-foreground">오류 코드: {code}</p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/checkout" className={cn(buttonVariants())}>
          다시 시도하기
        </Link>
        <Link href="/products" className={cn(buttonVariants({ variant: "outline" }))}>
          상품 목록으로
        </Link>
      </div>
    </div>
  )
}

export default function CheckoutFailPage() {
  return (
    <Suspense>
      <FailContent />
    </Suspense>
  )
}
