import type { MetadataRoute } from "next"

const BASE_URL = "https://simple-mvp-omega.vercel.app"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/", "/mypage/", "/checkout/"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
