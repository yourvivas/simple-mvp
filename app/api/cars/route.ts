import { NextResponse } from "next/server"

export interface CarListing {
  id: number
  manufacturer: string
  model: string
  badge: string
  year: string
  mileage: number
  price: number
  fuelType: string
  gearbox: string
  imageUrl: string
  detailUrl: string
}

// 서버사이드 인메모리 캐시 (5분)
let cache: { cars: CarListing[]; timestamp: number } | null = null
const CACHE_TTL = 5 * 60 * 1000

const ENCAR_API =
  "https://api.encar.com/search/car/list/premium?" +
  "count=true" +
  "&q=(And.Hidden.N._.Condition.Y._.CarType.Y.)" +
  "&sr=%7CModifiedDate%7C0%7C6" +
  "&v=4"

const MOCK_CARS: CarListing[] = [
  {
    id: 1,
    manufacturer: "현대",
    model: "쏘나타",
    badge: "2.0 가솔린 스마트",
    year: "22년형",
    mileage: 38000,
    price: 2190,
    fuelType: "가솔린",
    gearbox: "자동",
    imageUrl: "",
    detailUrl: "https://www.encar.com/dc/dc_carcheckedlist.do?carType=kor#!",
  },
  {
    id: 2,
    manufacturer: "기아",
    model: "K5",
    badge: "2.0 가솔린 프레스티지",
    year: "22년형",
    mileage: 42000,
    price: 2450,
    fuelType: "가솔린",
    gearbox: "자동",
    imageUrl: "",
    detailUrl: "https://www.encar.com/dc/dc_carcheckedlist.do?carType=kor#!",
  },
  {
    id: 3,
    manufacturer: "현대",
    model: "투싼",
    badge: "1.6T 가솔린 스마트",
    year: "21년형",
    mileage: 55000,
    price: 2680,
    fuelType: "가솔린",
    gearbox: "자동",
    imageUrl: "",
    detailUrl: "https://www.encar.com/dc/dc_carcheckedlist.do?carType=kor#!",
  },
  {
    id: 4,
    manufacturer: "기아",
    model: "스포티지",
    badge: "1.6T 가솔린 프레스티지",
    year: "22년형",
    mileage: 31000,
    price: 3100,
    fuelType: "가솔린",
    gearbox: "자동",
    imageUrl: "",
    detailUrl: "https://www.encar.com/dc/dc_carcheckedlist.do?carType=kor#!",
  },
  {
    id: 5,
    manufacturer: "현대",
    model: "그랜저",
    badge: "2.5 가솔린 캘리그래피",
    year: "21년형",
    mileage: 48000,
    price: 3850,
    fuelType: "가솔린",
    gearbox: "자동",
    imageUrl: "",
    detailUrl: "https://www.encar.com/dc/dc_carcheckedlist.do?carType=kor#!",
  },
  {
    id: 6,
    manufacturer: "제네시스",
    model: "G80",
    badge: "2.5T 가솔린 프리미엄",
    year: "22년형",
    mileage: 25000,
    price: 5200,
    fuelType: "가솔린",
    gearbox: "자동",
    imageUrl: "",
    detailUrl: "https://www.encar.com/dc/dc_carcheckedlist.do?carType=kor#!",
  },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCar(r: any): CarListing {
  // type "001" 외부 정면 사진을 우선 선택, 없으면 ordering 1순위 사용
  const photos: { type: string; location: string; ordering: number }[] =
    r.Photos ?? []
  const mainPhoto =
    photos.find((p) => p.type === "001") ??
    photos.sort((a, b) => a.ordering - b.ordering)[0]
  const photoLocation: string = mainPhoto?.location ?? ""
  const id: number = r.Id ?? 0
  return {
    id,
    manufacturer: r.Manufacturer ?? "",
    model: r.Model ?? "",
    badge: [r.Badge, r.BadgeDetail].filter(Boolean).join(" "),
    year: r.FormYear ?? (r.Year ? `${r.Year}년형` : ""),
    mileage: r.Mileage ?? 0,
    price: r.Price ?? 0,
    fuelType: r.FuelType ?? r.FuelName ?? "",
    gearbox: r.Transmission ?? r.GearboxName ?? "",
    imageUrl: photoLocation ? `/api/car-image?p=${encodeURIComponent(photoLocation)}` : "",
    detailUrl: `https://www.encar.com/dc/dc_carcheckedview.do?method=view&carid=${id}`,
  }
}

export async function GET() {
  if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
    return NextResponse.json({
      cars: cache.cars,
      cachedAt: cache.timestamp,
      source: "cache",
    })
  }

  try {
    const res = await fetch(ENCAR_API, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Referer: "https://www.encar.com/",
        Accept: "application/json, text/plain, */*",
        "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
        Origin: "https://www.encar.com",
      },
      // Next.js 캐시 비활성화 — 서버사이드 인메모리 캐시로 직접 관리
      cache: "no-store",
    })

    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const data = await res.json()
    const cars: CarListing[] = (data.SearchResults ?? [])
      .slice(0, 6)
      .map(mapCar)

    cache = { cars, timestamp: Date.now() }
    return NextResponse.json({ cars, cachedAt: cache.timestamp, source: "live" })
  } catch {
    if (cache) {
      return NextResponse.json({
        cars: cache.cars,
        cachedAt: cache.timestamp,
        source: "stale",
      })
    }
    // API 불가 시 목업 데이터 반환
    return NextResponse.json({
      cars: MOCK_CARS,
      cachedAt: Date.now(),
      source: "mock",
    })
  }
}
