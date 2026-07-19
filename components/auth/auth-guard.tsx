"use client"

import { useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"

import { useAuth } from "@/contexts/auth-context"

interface AuthGuardProps {
  children: ReactNode
  adminOnly?: boolean
}

export function AuthGuard({ children, adminOnly = false }: AuthGuardProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.replace("/auth/login")
      return
    }
    if (adminOnly && user.role !== "admin") {
      router.replace("/")
    }
  }, [user, loading, adminOnly, router])

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">로딩 중...</p>
      </div>
    )
  }

  if (!user) return null
  if (adminOnly && user.role !== "admin") return null

  return <>{children}</>
}
