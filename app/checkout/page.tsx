"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Minus, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { useCart } from "@/contexts/cart-context"

const TOSS_CLIENT_KEY =
  process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? "test_ck_docs_Ovk5rk1EwkEbP0W43n07xlzm"

declare global {
  interface Window {
    TossPayments: (clientKey: string) => {
      requestPayment: (method: string, options: Record<string, unknown>) => Promise<void>
    }
  }
}

export default function CheckoutPage() {
  const { items, total, updateQuantity, removeItem } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const [buyerName, setBuyerName] = useState(user?.name ?? "")
  const [buyerEmail, setBuyerEmail] = useState(user?.email ?? "")
  const [buyerPhone, setBuyerPhone] = useState("")
  const [paying, setPaying] = useState(false)

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-base text-muted-foreground">장바구니가 비어 있습니다.</p>
        <Link href="/products" className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>
          상품 보러가기
        </Link>
      </div>
    )
  }

  const handlePayment = async () => {
    if (!buyerName.trim() || !buyerPhone.trim()) {
      alert("이름과 연락처를 입력해 주세요.")
      return
    }

    const orderId = `order_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const orderName =
      items.length === 1
        ? items[0].name
        : `${items[0].name} 외 ${items.length - 1}건`

    const successUrl = `${window.location.origin}/checkout/success?orderId=${orderId}&userEmail=${encodeURIComponent(buyerEmail)}`
    const failUrl = `${window.location.origin}/checkout/fail`

    setPaying(true)
    try {
      if (typeof window.TossPayments === "undefined") {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script")
          script.src = "https://js.tosspayments.com/v1/payment"
          script.onload = () => resolve()
          script.onerror = () => reject(new Error("TossPayments 스크립트 로드 실패"))
          document.head.appendChild(script)
        })
      }

      const toss = window.TossPayments(TOSS_CLIENT_KEY)
      await toss.requestPayment("카드", {
        amount: total,
        orderId,
        orderName,
        customerName: buyerName,
        customerEmail: buyerEmail,
        successUrl,
        failUrl,
      })
    } catch (err) {
      if (err instanceof Error && err.message !== "결제가 취소되었습니다.") {
        alert(`결제 오류: ${err.message}`)
      }
    } finally {
      setPaying(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground">결제</h1>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">주문 상품</h2>
            <div className="mt-3 divide-y divide-border rounded-lg border border-border bg-white">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 p-4">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.price.toLocaleString("ko-KR")}원
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="flex size-6 items-center justify-center rounded border border-border text-muted-foreground hover:text-foreground"
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="w-6 text-center text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="flex size-6 items-center justify-center rounded border border-border text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>
                  <p className="w-28 text-right text-sm font-semibold text-foreground">
                    {(item.price * item.quantity).toLocaleString("ko-KR")}원
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">주문자 정보</h2>
            <div className="mt-3 space-y-4 rounded-lg border border-border bg-white p-4">
              <div className="space-y-2">
                <Label htmlFor="buyer-name">이름 *</Label>
                <Input
                  id="buyer-name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="홍길동"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buyer-email">이메일</Label>
                <Input
                  id="buyer-email"
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="example@company.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buyer-phone">연락처 *</Label>
                <Input
                  id="buyer-phone"
                  type="tel"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="010-1234-5678"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="h-fit rounded-lg border border-border bg-white p-5">
          <h2 className="text-lg font-semibold text-foreground">결제 금액</h2>
          <div className="mt-4 space-y-2">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {item.name} × {item.quantity}
                </span>
                <span className="text-foreground">
                  {(item.price * item.quantity).toLocaleString("ko-KR")}원
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-border pt-4">
            <div className="flex justify-between font-semibold">
              <span className="text-foreground">합계</span>
              <span className="text-xl text-foreground">{total.toLocaleString("ko-KR")}원</span>
            </div>
          </div>

          <Button
            className="mt-6 w-full"
            size="lg"
            onClick={handlePayment}
            disabled={paying}
          >
            {paying ? "처리 중..." : `${total.toLocaleString("ko-KR")}원 결제하기`}
          </Button>

          <p className="mt-3 text-center text-xs text-muted-foreground">
            TossPayments 테스트 결제 모드
          </p>
        </div>
      </div>
    </div>
  )
}
