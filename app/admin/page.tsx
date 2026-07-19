"use client"

import { useEffect, useState } from "react"
import { BarChart3, Package, ShoppingCart, Users } from "lucide-react"

import { AuthGuard } from "@/components/auth/auth-guard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  fetchAllMembers,
  fetchAllOrders,
  type MemberRecord,
  type Order,
} from "@/lib/firestore-data"
import { PRODUCTS } from "@/lib/products-data"

function AdminContent() {
  const [users, setUsers] = useState<MemberRecord[]>([])
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    fetchAllMembers()
      .then(setUsers)
      .catch(() => {
        // Firestore 조회 실패 시 빈 목록을 유지한다.
      })
    fetchAllOrders()
      .then(setOrders)
      .catch(() => {
        // Firestore 조회 실패 시 빈 목록을 유지한다.
      })
  }, [])

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0)

  const STATS = [
    { icon: Users, label: "가입 회원", value: `${users.length}명`, color: "text-blue-600" },
    { icon: Package, label: "등록 상품", value: `${PRODUCTS.length}개`, color: "text-green-600" },
    { icon: ShoppingCart, label: "총 주문", value: `${orders.length}건`, color: "text-orange-600" },
    {
      icon: BarChart3,
      label: "총 매출",
      value: `${totalRevenue.toLocaleString("ko-KR")}원`,
      color: "text-purple-600",
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground">관리자 대시보드</h1>
      <p className="mt-1 text-sm text-muted-foreground">Simple MVP 운영 현황</p>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-5">
              <stat.icon className={`size-6 ${stat.color}`} strokeWidth={1.5} />
              <p className="mt-2 text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold text-foreground">회원 목록</h2>
          {users.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">가입한 회원이 없습니다.</p>
          ) : (
            <div className="mt-3 overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-[#f8f9fa]">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">이름</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">이메일</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">권한</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id} className={i % 2 === 0 ? "bg-white" : "bg-[#f8f9fa]"}>
                      <td className="px-4 py-3 text-foreground">{u.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            u.role === "admin"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {u.role === "admin" ? "관리자" : "일반"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-foreground">최근 주문</h2>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">주문 내역이 없습니다.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {orders.slice(0, 5).map((order) => (
                <Card key={order.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">{order.orderId}</p>
                        <p className="mt-0.5 text-sm text-foreground">
                          {order.items.map((i) => i.name).join(", ")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {order.total.toLocaleString("ko-KR")}원
                        </p>
                        <span className="mt-0.5 inline-block rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">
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
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-semibold text-foreground">상품 목록</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-[#f8f9fa]">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">상품명</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">카테고리</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">가격</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">재고</th>
              </tr>
            </thead>
            <tbody>
              {PRODUCTS.map((p, i) => (
                <tr key={p.id} className={i % 2 === 0 ? "bg-white" : "bg-[#f8f9fa]"}>
                  <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                  <td className="px-4 py-3 text-right text-foreground">
                    {p.price.toLocaleString("ko-KR")}원
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default function AdminPage() {
  return (
    <AuthGuard adminOnly>
      <AdminContent />
    </AuthGuard>
  )
}
