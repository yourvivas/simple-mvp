import { NextRequest, NextResponse } from "next/server"

// Encar CDN 이미지를 서버사이드 프록싱 (Referer 우회)
export async function GET(request: NextRequest) {
  const photo = request.nextUrl.searchParams.get("p")
  if (!photo || !photo.startsWith("/carpicture")) {
    return new NextResponse(null, { status: 400 })
  }

  // photo 는 Photos[].location 에서 오는 전체 경로 (파일명 포함)
  const cdnUrl = `https://ci.encar.com${photo}`

  try {
    const res = await fetch(cdnUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Referer: "https://www.encar.com/",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
    })

    if (!res.ok) {
      return new NextResponse(null, { status: res.status })
    }

    const contentType = res.headers.get("content-type") ?? "image/jpeg"
    const buffer = await res.arrayBuffer()

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch {
    return new NextResponse(null, { status: 502 })
  }
}
