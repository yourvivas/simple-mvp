"use client"

import { useRouter } from "next/navigation"
import { type ChangeEvent, type FormEvent, useRef, useState } from "react"
import { ImagePlus, Loader2, Star, X } from "lucide-react"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"

import { AuthGuard } from "@/components/auth/auth-guard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/auth-context"
import { storage } from "@/lib/firebase"
import { saveReview } from "@/lib/firestore-data"

const MAX_IMAGES = 3

function NewReviewContent() {
  const { user } = useAuth()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [rating, setRating] = useState(5)
  const [hovered, setHovered] = useState(0)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    const remaining = MAX_IMAGES - previews.length
    const selected = files.slice(0, remaining)
    const newPreviews = selected.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }))
    setPreviews((prev) => [...prev, ...newPreviews])
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const removeImage = (index: number) => {
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index].url)
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      setError("제목과 내용을 입력해 주세요.")
      return
    }
    setError("")
    setSubmitting(true)

    try {
      // 이미지 Firebase Storage 업로드
      const imageUrls: string[] = []
      for (const { file } of previews) {
        const path = `reviews/${user!.id}/${Date.now()}_${file.name}`
        const storageRef = ref(storage, path)
        const snap = await uploadBytes(storageRef, file)
        const url = await getDownloadURL(snap.ref)
        imageUrls.push(url)
      }

      // Firestore reviews 컬렉션에 저장
      await saveReview({
        userId: user!.id,
        userName: user!.name,
        userEmail: user!.email,
        rating,
        title: title.trim(),
        content: content.trim(),
        imageUrls,
        createdAt: new Date().toISOString(),
      })

      router.push("/reviews")
    } catch {
      setError("리뷰 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground">리뷰 작성</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {/* 별점 */}
        <div className="space-y-2">
          <Label>별점</Label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(0)}
                onClick={() => setRating(star)}
              >
                <Star
                  className={`size-8 transition-colors ${
                    star <= (hovered || rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-border"
                  }`}
                  strokeWidth={1.5}
                />
              </button>
            ))}
            <span className="ml-2 self-center text-sm text-muted-foreground">
              {rating}점
            </span>
          </div>
        </div>

        {/* 제목 */}
        <div className="space-y-2">
          <Label htmlFor="title">제목</Label>
          <Input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="리뷰 제목을 입력하세요"
            maxLength={100}
          />
        </div>

        {/* 내용 */}
        <div className="space-y-2">
          <Label htmlFor="content">내용</Label>
          <Textarea
            id="content"
            required
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="서비스 이용 경험을 자세히 작성해 주세요."
            maxLength={2000}
          />
          <p className="text-right text-xs text-muted-foreground">{content.length}/2000</p>
        </div>

        {/* 이미지 업로드 */}
        <div className="space-y-2">
          <Label>이미지 (최대 {MAX_IMAGES}장)</Label>
          <div className="flex flex-wrap gap-3">
            {previews.map((p, i) => (
              <div key={p.url} className="relative size-24">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.url}
                  alt={`preview-${i}`}
                  className="size-24 rounded-lg border border-border object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-foreground text-background"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}

            {previews.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary"
              >
                <ImagePlus className="size-6" strokeWidth={1.5} />
                <span className="text-xs">사진 추가</span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFiles}
          />
        </div>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
        )}

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">
            취소
          </Button>
          <Button type="submit" className="flex-1" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                등록 중...
              </>
            ) : (
              "리뷰 등록"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default function NewReviewPage() {
  return (
    <AuthGuard>
      <NewReviewContent />
    </AuthGuard>
  )
}
