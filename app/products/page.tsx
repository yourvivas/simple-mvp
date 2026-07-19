"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ShoppingCart } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useCart } from "@/contexts/cart-context"
import { fetchProducts } from "@/lib/firestore-data"
import { CATEGORIES, PRODUCTS, type Product } from "@/lib/products-data"

export default function ProductsPage() {
  const [selected, setSelected] = useState("전체")
  const [products, setProducts] = useState<Product[]>(PRODUCTS)
  const { addItem } = useCart()

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(() => {
        // Firestore 연결 실패 시 기본 상품 데이터를 그대로 사용한다.
      })
  }, [])

  const filtered =
    selected === "전체" ? products : products.filter((p) => p.category === selected)

  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <h1 className="text-4xl font-bold text-foreground">상품 목록</h1>
      <p className="mt-4 max-w-2xl text-base text-muted-foreground">
        비즈니스 성장을 위한 전문 서비스 패키지를 선택하세요.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              selected === cat
                ? "border-primary bg-primary text-white"
                : "border-border bg-white text-muted-foreground hover:border-primary hover:text-primary"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => (
          <Card key={product.id} className="relative flex flex-col border border-border shadow-sm">
            {product.badge && (
              <span className="absolute right-4 top-4 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">
                {product.badge}
              </span>
            )}

            <div className="flex h-36 items-center justify-center rounded-t-lg bg-[#f0f4ff]">
              <ShoppingCart className="size-12 text-primary opacity-30" strokeWidth={1} />
            </div>

            <CardHeader className="pb-2">
              <p className="text-xs text-muted-foreground">{product.category}</p>
              <CardTitle className="text-lg leading-tight">{product.name}</CardTitle>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-4">
              <p className="text-sm text-muted-foreground">{product.shortDescription}</p>

              <ul className="space-y-1">
                {product.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="size-1.5 flex-shrink-0 rounded-full bg-primary" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-auto">
                <p className="text-xl font-bold text-foreground">
                  {product.price.toLocaleString("ko-KR")}
                  <span className="ml-0.5 text-sm font-normal text-muted-foreground">원</span>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">재고 {product.stock}개</p>

                <div className="mt-3 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      addItem({ productId: product.id, name: product.name, price: product.price })
                    }
                  >
                    장바구니
                  </Button>
                  <Link
                    href={`/products/${product.id}`}
                    className={cn(buttonVariants({ size: "sm" }), "flex-1")}
                  >
                    자세히 보기
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
