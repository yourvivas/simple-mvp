import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "Simple MVP"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ffffff",
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            color: "#111111",
            letterSpacing: "-2px",
          }}
        >
          Simple MVP
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 28,
            color: "#666666",
            letterSpacing: "0px",
          }}
        >
          신뢰할 수 있는 비즈니스 솔루션
        </div>
      </div>
    ),
    { ...size }
  )
}
