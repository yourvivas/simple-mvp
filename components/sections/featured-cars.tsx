"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ExternalLink, Fuel, Gauge, RefreshCw, Settings2 } from "lucide-react"

import type { CarListing } from "@/app/api/cars/route"

const REFRESH_INTERVAL = 5 * 60 * 1000 // 5분

function formatPrice(price: number) {
  return price.toLocaleString("ko-KR") + "만원"
}

function formatMileage(km: number) {
  return km.toLocaleString("ko-KR") + "km"
}

function CarPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
      <svg
        viewBox="0 0 120 60"
        className="w-3/4 opacity-30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="10" y="20" width="100" height="28" rx="6" fill="currentColor" />
        <path
          d="M20 20 L30 8 L90 8 L100 20"
          stroke="currentColor"
          strokeWidth="3"
          fill="currentColor"
          fillOpacity="0.5"
        />
        <circle cx="32" cy="48" r="9" fill="white" stroke="currentColor" strokeWidth="3" />
        <circle cx="88" cy="48" r="9" fill="white" stroke="currentColor" strokeWidth="3" />
        <circle cx="32" cy="48" r="4" fill="currentColor" />
        <circle cx="88" cy="48" r="4" fill="currentColor" />
      </svg>
    </div>
  )
}

function CarCard({ car }: { car: CarListing }) {
  const [imgError, setImgError] = useState(false)

  return (
    <a
      href={car.detailUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      {/* 차량 이미지 */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        {car.imageUrl && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={car.imageUrl}
            alt={`${car.manufacturer} ${car.model}`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <CarPlaceholder />
        )}
        {/* 진단차량 뱃지 */}
        <span className="absolute left-3 top-3 rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-semibold text-white shadow">
          SK진단
        </span>
      </div>

      {/* 카드 본문 */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* 제조사 + 모델명 */}
        <div>
          <p className="text-xs font-medium text-primary">{car.manufacturer}</p>
          <h3 className="mt-0.5 text-base font-bold text-foreground">
            {car.model}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{car.badge}</p>
        </div>

        {/* 스펙 태그 */}
        <div className="flex flex-wrap gap-1.5">
          <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            <Settings2 className="size-3" strokeWidth={2} />
            {car.year}
          </span>
          <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            <Gauge className="size-3" strokeWidth={2} />
            {formatMileage(car.mileage)}
          </span>
          {car.fuelType && (
            <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              <Fuel className="size-3" strokeWidth={2} />
              {car.fuelType}
            </span>
          )}
        </div>

        {/* 가격 + 링크 */}
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="text-xs text-muted-foreground">판매가</p>
            <p className="text-xl font-bold text-foreground">
              {formatPrice(car.price)}
            </p>
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            엔카에서 보기
            <ExternalLink className="size-3" strokeWidth={2} />
          </span>
        </div>
      </div>
    </a>
  )
}

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-sm">
      <div className="h-44 w-full animate-pulse bg-slate-200" />
      <div className="flex flex-col gap-3 p-4">
        <div className="space-y-1.5">
          <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-40 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-5 w-16 animate-pulse rounded-md bg-slate-200" />
          ))}
        </div>
        <div className="flex items-end justify-between pt-2">
          <div className="space-y-1">
            <div className="h-3 w-10 animate-pulse rounded bg-slate-200" />
            <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function FeaturedCars() {
  const [cars, setCars] = useState<CarListing[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchCars = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    try {
      const res = await fetch("/api/cars")
      if (!res.ok) return
      const data = await res.json()
      setCars(data.cars ?? [])
      setLastUpdated(new Date())
    } catch {
      // 네트워크 오류 무시 — 기존 데이터 유지
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchCars()

    timerRef.current = setInterval(() => {
      fetchCars(true)
    }, REFRESH_INTERVAL)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [fetchCars])

  const timeLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
    : null

  return (
    <section className="bg-[#f8f9fa] py-16">
      <div className="mx-auto max-w-7xl px-4">
        {/* 섹션 헤더 */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              SK엔카 진단차량
            </p>
            <h2 className="mt-1 text-3xl font-bold text-foreground">
              믿을 수 있는 진단 매물
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              SK엔카 전문 진단을 통과한 국산 인증 차량 TOP 6
            </p>
          </div>

          <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            {refreshing && (
              <RefreshCw className="size-3 animate-spin text-primary" strokeWidth={2} />
            )}
            {timeLabel && <span>업데이트: {timeLabel}</span>}
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700">
              5분마다 자동 갱신
            </span>
          </div>
        </div>

        {/* 카드 그리드 3×2 */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : cars.map((car) => <CarCard key={car.id} car={car} />)}
        </div>

        {/* 더보기 링크 */}
        {!loading && (
          <div className="mt-8 text-center">
            <a
              href="https://www.encar.com/dc/dc_carcheckedlist.do?carType=kor#!"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-slate-50"
            >
              SK엔카에서 전체 진단차량 보기
              <ExternalLink className="size-3.5" strokeWidth={2} />
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
