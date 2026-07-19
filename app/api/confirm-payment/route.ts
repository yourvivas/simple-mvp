import { NextRequest, NextResponse } from "next/server"

const TOSS_CONFIRM_URL = "https://api.tosspayments.com/v1/payments/confirm"

export async function POST(req: NextRequest) {
  const { paymentKey, orderId, amount } = await req.json()

  if (!paymentKey || !orderId || !amount) {
    return NextResponse.json({ message: "필수 파라미터가 누락됐습니다." }, { status: 400 })
  }

  const secretKey = process.env.TOSS_SECRET_KEY
  if (!secretKey) {
    return NextResponse.json({ message: "결제 서버 설정 오류" }, { status: 500 })
  }

  // TossPayments Basic 인증: base64(secretKey + ":")
  const encoded = Buffer.from(`${secretKey}:`).toString("base64")

  const response = await fetch(TOSS_CONFIRM_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${encoded}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  })

  const data = await response.json()

  if (!response.ok) {
    return NextResponse.json(
      { message: data.message ?? "결제 승인에 실패했습니다.", code: data.code },
      { status: response.status }
    )
  }

  return NextResponse.json({ success: true, payment: data })
}
