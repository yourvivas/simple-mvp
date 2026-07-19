"use client"

import { useEffect, useRef, useState } from "react"
import { MessageCircle, Send, X, Bot, Loader2 } from "lucide-react"

interface Message {
  role: "user" | "assistant"
  content: string
}

const GREETING: Message = {
  role: "assistant",
  content: "안녕하세요! 무엇이든 물어보세요 😊\nSK엔카 차량, 서비스, 결제 등 도움이 필요하신가요?",
}

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([GREETING])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [hasNew, setHasNew] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // 새 메시지 올 때마다 스크롤 아래로
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // 창 열릴 때 입력 포커스 + 알림 뱃지 초기화
  useEffect(() => {
    if (open) {
      setHasNew(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    const newMessages: Message[] = [...messages, { role: "user", content: text }]
    setMessages(newMessages)
    setInput("")
    setLoading(true)

    // 스트리밍용 빈 어시스턴트 메시지 추가
    setMessages((prev) => [...prev, { role: "assistant", content: "" }])

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "응답 오류")
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let accumulated = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          accumulated += decoder.decode(value, { stream: true })
          setMessages((prev) => [
            ...prev.slice(0, -1),
            { role: "assistant", content: accumulated },
          ])
        }
      }

      // 창이 닫혀 있으면 새 메시지 뱃지 표시
      if (!open) setHasNew(true)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "오류가 발생했습니다."
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: `죄송합니다. ${msg}` },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* 채팅 창 */}
      {open && (
        <div className="flex h-[500px] w-[360px] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-2xl">
          {/* 헤더 */}
          <div className="flex items-center gap-3 bg-primary px-4 py-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-white/20">
              <Bot className="size-4 text-white" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">AI 상담원</p>
              <p className="text-xs text-white/70">Gemini 3.5 Flash · 온라인</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-white/70 hover:bg-white/20 hover:text-white"
              aria-label="닫기"
            >
              <X className="size-4" strokeWidth={2} />
            </button>
          </div>

          {/* 메시지 목록 */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <div className="mr-2 mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="size-3.5 text-primary" strokeWidth={1.5} />
                  </div>
                )}
                <div
                  className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "rounded-tr-sm bg-primary text-white"
                      : "rounded-tl-sm bg-[#f1f3f5] text-foreground"
                  }`}
                >
                  {m.content || (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Loader2 className="size-3 animate-spin" />
                      <span className="text-xs">생각 중...</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* 입력창 */}
          <div className="border-t border-border p-3">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-[#f8f9fa] px-3 py-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="메시지를 입력하세요..."
                disabled={loading}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
              />
              <button
                type="button"
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-opacity disabled:opacity-40 hover:bg-primary/90"
                aria-label="전송"
              >
                {loading ? (
                  <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                ) : (
                  <Send className="size-3.5" strokeWidth={2} />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-center text-[10px] text-muted-foreground">
              AI 답변은 참고용입니다 · Powered by Gemini
            </p>
          </div>
        </div>
      )}

      {/* 토글 버튼 */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative flex size-14 items-center justify-center rounded-full bg-primary shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
        aria-label={open ? "채팅 닫기" : "AI 상담원 열기"}
      >
        {open ? (
          <X className="size-6 text-white" strokeWidth={2} />
        ) : (
          <MessageCircle className="size-6 text-white" strokeWidth={1.5} />
        )}
        {/* 새 메시지 뱃지 */}
        {hasNew && !open && (
          <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            N
          </span>
        )}
      </button>
    </div>
  )
}
