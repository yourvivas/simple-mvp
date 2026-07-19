"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, Loader2, XCircle } from "lucide-react"
import { Suspense, useEffect, useRef, useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"
import { useCart } from "@/contexts/cart-context"
import { saveOrder } from "@/lib/firestore-data"

type Status = "confirming" | "success" | "error"

function SuccessContent() {
  const searchParams = useSearchParams()
  const { items, total, clearCart } = useCart()
  const { user } = useAuth()
  const done = useRef(false)
  const [status, setStatus] = useState<Status>("confirming")
  const [errorMsg, setErrorMsg] = useState("")

  const paymentKey = searchParams.get("paymentKey") ?? ""
  const orderId = searchParams.get("orderId") ?? ""
  const amount = searchParams.get("amount") ?? String(total)
  const userEmail = searchParams.get("userEmail") ?? user?.email ?? ""

  useEffect(() => {
    if (done.current) return
    done.current = true

    async function confirm() {
      try {
        // 1. 서버사이드 TossPayments 결제 승인
        const res = await fetch("/api/confirm-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.message ?? "결제 승인 실패")
        }

        // 2. Firestore에 주문 저장
        await saveOrder({
          orderId,
          paymentKey,
          items: items.map((i) => ({ name: i.name, price: i.price, quantity: i.quantity })),
          total: Number(amount),
          status: "결제 완료",
          paidAt: new Date().toISOString(),
          userEmail,
          userId: user?.id,
        })

        clearCart()
        setStatus("success")
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "결제 처리 중 오류가 발생했습니다.")
        setStatus("error")
      }
    }

    void confirm()
  }, [paymentKey, orderId, amount, items, clearCart, userEmail, user])

  if (status === "confirming") {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Loader2 className="mx-auto size-16 animate-spin text-primary" strokeWidth={1.5} />
        <h1 className="mt-6 text-2xl font-bold text-foreground">결제 승인 중...</h1>
        <p className="mt-2 text-sm text-muted-foreground">잠시만 기다려 주세요.</p>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <XCircle className="mx-auto size-16 text-red-400" strokeWidth={1.5} />
        <h1 className="mt-6 text-2xl font-bold text-foreground">결제 실패</h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorMsg}</p>
        <Link href="/checkout" className={cn(buttonVariants(), "mt-6 inline-flex")}>
          다시 시도하기
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <CheckCircle2 className="mx-auto size-16 text-green-500" strokeWidth={1.5} />
      <h1 className="mt-6 text-3xl font-bold text-foreground">결제 완료</h1>
      <p className="mt-3 text-base text-muted-foreground">
        주문이 정상적으로 접수되었습니다.
      </p>

      <div className="mt-8 rounded-lg border border-border bg-white p-6 text-left">
        <div className="flex justify-between border-b border-border pb-3 text-sm">
          <span className="text-muted-foreground">주문 번호</span>
          <span className="font-mono text-xs text-foreground">{orderId}</span>
        </div>
        <div className="flex justify-between pt-3 text-sm">
          <span className="text-muted-foreground">결제 금액</span>
          <span className="font-semibold text-foreground">
            {Number(amount).toLocaleString("ko-KR")}원
          </span>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/mypage" className={cn(buttonVariants())}>
          주문 내역 확인
        </Link>
        <Link href="/products" className={cn(buttonVariants({ variant: "outline" }))}>
          계속 쇼핑하기
        </Link>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  )
}
