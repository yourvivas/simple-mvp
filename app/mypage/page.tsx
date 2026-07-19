"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Package, User } from "lucide-react"

import { AuthGuard } from "@/components/auth/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/auth-context"
import { fetchOrdersByEmail, type Order } from "@/lib/firestore-data"

function MyPageContent() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    if (!user?.email) return
    fetchOrdersByEmail(user.email)
      .then(setOrders)
      .catch(() => {
        // Firestore 조회 실패 시 빈 목록을 유지한다.
      })
  }, [user?.email])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground">마이페이지</h1>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-3 space-y-0">
            <User className="size-5 text-primary" strokeWidth={1.5} />
            <CardTitle className="text-lg">내 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-sm text-muted-foreground">이름</span>
              <span className="text-sm font-medium text-foreground">{user?.name}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-sm text-muted-foreground">이메일</span>
              <span className="text-sm font-medium text-foreground">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">권한</span>
              <span className="text-sm font-medium text-foreground">
                {user?.role === "admin" ? "관리자" : "일반 회원"}
              </span>
            </div>
            <div className="pt-2">
              <Button variant="outline" size="sm" onClick={handleLogout} className="w-full">
                로그아웃
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3 space-y-0">
            <Package className="size-5 text-primary" strokeWidth={1.5} />
            <CardTitle className="text-lg">주문 현황</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">{orders.length}</p>
            <p className="text-sm text-muted-foreground">총 주문 건수</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10">
        <h2 className="text-xl font-semibold text-foreground">주문 내역</h2>

        {orders.length === 0 ? (
          <div className="mt-4 rounded-lg border border-border bg-[#f8f9fa] p-8 text-center">
            <p className="text-sm text-muted-foreground">아직 주문 내역이 없습니다.</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => router.push("/products")}
            >
              상품 보러가기
            </Button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">주문번호 {order.orderId}</p>
                      <ul className="mt-1 space-y-0.5">
                        {order.items.map((item, i) => (
                          <li key={i} className="text-sm text-foreground">
                            {item.name} × {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">
                        {order.total.toLocaleString("ko-KR")}원
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {new Date(order.paidAt).toLocaleDateString("ko-KR")}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">
                        {order.status}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {user?.role === "admin" && (
        <div className="mt-8">
          <Button onClick={() => router.push("/admin")} className="w-full md:w-auto">
            관리자 대시보드로 이동
          </Button>
        </div>
      )}
    </div>
  )
}

export default function MyPage() {
  return (
    <AuthGuard>
      <MyPageContent />
    </AuthGuard>
  )
}
