"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Star } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"
import { fetchReviews, type Review } from "@/lib/firestore-data"

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`size-4 ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-border"}`}
          strokeWidth={1.5}
        />
      ))}
    </div>
  )
}

export default function ReviewsPage() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReviews()
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setLoading(false))
  }, [])

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : null

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground">고객 리뷰</h1>
          {avgRating && (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="size-4 fill-yellow-400 text-yellow-400" strokeWidth={1.5} />
              평균 {avgRating}점 · 총 {reviews.length}건
            </p>
          )}
        </div>
        {user && (
          <Link href="/reviews/new" className={cn(buttonVariants())}>
            리뷰 작성
          </Link>
        )}
      </div>

      <div className="mt-10">
        {loading ? (
          <p className="text-sm text-muted-foreground">리뷰를 불러오는 중...</p>
        ) : reviews.length === 0 ? (
          <div className="rounded-lg border border-border bg-[#f8f9fa] p-12 text-center">
            <p className="text-sm text-muted-foreground">아직 등록된 리뷰가 없습니다.</p>
            {user && (
              <Link href="/reviews/new" className={cn(buttonVariants({ variant: "outline" }), "mt-4 inline-flex")}>
                첫 번째 리뷰 작성하기
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-lg border border-border bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <StarDisplay rating={review.rating} />
                      <span className="text-sm font-semibold text-foreground">
                        {review.title}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-foreground">
                      {review.content}
                    </p>

                    {review.imageUrls.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {review.imageUrls.map((url, i) => (
                          <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`review-img-${i}`}
                              className="size-20 rounded-lg border border-border object-cover hover:opacity-80"
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                  <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {review.userName.slice(0, 1)}
                  </div>
                  <span className="text-sm text-muted-foreground">{review.userName}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground">
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleDateString("ko-KR")
                      : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
