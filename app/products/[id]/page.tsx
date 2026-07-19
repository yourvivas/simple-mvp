"use client"

import Link from "next/link"
import { notFound, useParams, useRouter } from "next/navigation"
import { CheckCircle2, ChevronLeft, ShoppingCart } from "lucide-react"
import { useEffect, useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useCart } from "@/contexts/cart-context"
import { fetchProduct } from "@/lib/firestore-data"
import { getProduct, type Product } from "@/lib/products-data"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { addItem, items } = useCart()
  const [added, setAdded] = useState(false)
  const [product, setProduct] = useState<Product | undefined>(() =>
    getProduct(params.id as string)
  )

  useEffect(() => {
    fetchProduct(params.id as string)
      .then((p) => {
        if (p) setProduct(p)
      })
      .catch(() => {
        // Firestore 연결 실패 시 기본 상품 데이터를 그대로 사용한다.
      })
  }, [params.id])

  if (!product) return notFound()

  const cartItem = items.find((i) => i.productId === product.id)

  const handleAddToCart = () => {
    addItem({ productId: product.id, name: product.name, price: product.price })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <Link
        href="/products"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
        상품 목록으로
      </Link>

      <div className="mt-8 grid gap-12 md:grid-cols-2">
        <div className="flex h-72 items-center justify-center rounded-xl bg-[#f0f4ff] md:h-auto md:min-h-72">
          <ShoppingCart className="size-20 text-primary opacity-20" strokeWidth={1} />
        </div>

        <div>
          {product.badge && (
            <span className="inline-block rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-white">
              {product.badge}
            </span>
          )}
          <p className="mt-2 text-sm text-muted-foreground">{product.category}</p>
          <h1 className="mt-1 text-3xl font-bold text-foreground">{product.name}</h1>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <div className="mt-6 space-y-2">
            {product.features.map((f) => (
              <div key={f} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 flex-shrink-0 text-primary" strokeWidth={1.5} />
                <span className="text-sm text-foreground">{f}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-3xl font-bold text-foreground">
              {product.price.toLocaleString("ko-KR")}
              <span className="ml-1 text-lg font-normal text-muted-foreground">원</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">재고 {product.stock}개 남음</p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={added}
              >
                {added ? "담겼습니다!" : cartItem ? `장바구니 (${cartItem.quantity})` : "장바구니 담기"}
              </Button>
              <button
                type="button"
                className={cn(buttonVariants({ size: "default" }), "flex-1")}
                onClick={() => {
                  addItem({ productId: product.id, name: product.name, price: product.price })
                  router.push("/checkout")
                }}
              >
                바로 구매하기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
