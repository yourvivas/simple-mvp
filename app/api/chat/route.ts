import { NextRequest, NextResponse } from "next/server"

const GEMINI_MODEL = "gemini-3.5-flash"
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`

const SYSTEM_PROMPT = `당신은 이 웹사이트의 친절한 AI 상담원입니다.
주요 역할:
- SK엔카 진단차량 관련 질문에 답변
- 서비스, 상품, 결제 관련 안내
- 회원가입·로그인·마이페이지 이용 방법 안내
- 일반적인 질문에도 친절하게 응대

답변 스타일:
- 한국어로 간결하고 친절하게 답변
- 불필요한 반복이나 장황한 설명 지양
- 모르는 내용은 솔직하게 모른다고 안내`

interface Message {
  role: "user" | "assistant"
  content: string
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || apiKey === "여기에_Gemini_API_키_입력") {
    return NextResponse.json({ error: "GEMINI_API_KEY가 설정되지 않았습니다." }, { status: 503 })
  }

  const { messages }: { messages: Message[] } = await req.json()
  if (!messages?.length) {
    return NextResponse.json({ error: "messages 필드가 없습니다." }, { status: 400 })
  }

  // Gemini REST API 형식으로 변환
  const contents = messages.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }))

  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
    },
  }

  try {
    const res = await fetch(`${GEMINI_URL}&key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const errText = await res.text()
      return NextResponse.json({ error: errText }, { status: res.status })
    }

    // SSE 스트림을 클라이언트에 텍스트 스트림으로 전달
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()
        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        let buf = ""

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buf += decoder.decode(value, { stream: true })
          const lines = buf.split("\n")
          buf = lines.pop() ?? ""

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue
            const data = line.slice(6).trim()
            if (data === "[DONE]") continue
            try {
              const json = JSON.parse(data)
              const text: string =
                json?.candidates?.[0]?.content?.parts?.[0]?.text ?? ""
              if (text) controller.enqueue(encoder.encode(text))
            } catch {
              // JSON 파싱 실패 무시
            }
          }
        }
        controller.close()
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    })
  } catch {
    return NextResponse.json({ error: "AI 응답 생성 중 오류가 발생했습니다." }, { status: 500 })
  }
}
