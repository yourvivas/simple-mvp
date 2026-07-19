"use client"

import { useState, type FormEvent } from "react"
import { addDoc, collection, serverTimestamp } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { db } from "@/lib/firebase"

interface FormState {
  name: string
  email: string
  message: string
}

const EMPTY_FORM: FormState = { name: "", email: "", message: "" }

export function ContactForm() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      await addDoc(collection(db, "inquiries"), {
        ...form,
        status: "new",
        createdAt: serverTimestamp(),
      })
      setSubmitted(true)
      setForm(EMPTY_FORM)
    } catch {
      setError("문의 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-lg border border-border bg-white p-6 text-center">
        <p className="text-base font-medium text-foreground">
          문의가 접수되었습니다.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          담당자가 확인 후 순차적으로 답변드리겠습니다.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => setSubmitted(false)}
        >
          새 문의 작성
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-border bg-white p-6">
      <div className="space-y-2">
        <Label htmlFor="name">이름</Label>
        <Input
          id="name"
          required
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="홍길동"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">이메일</Label>
        <Input
          id="email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          placeholder="example@company.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">메시지</Label>
        <Textarea
          id="message"
          required
          rows={5}
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="문의 내용을 입력해 주세요."
        />
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "접수 중..." : "문의 보내기"}
      </Button>
    </form>
  )
}
