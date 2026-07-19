import type { Metadata } from "next";
import "./globals.css";
import { MainLayout } from "@/components/layout/main-layout";
import { AuthProvider } from "@/contexts/auth-context";
import { CartProvider } from "@/contexts/cart-context";
import { ChatWidget } from "@/components/chat/chat-widget";

const BASE_URL = "https://simple-mvp-omega.vercel.app"

export const metadata: Metadata = {
  title: "Simple MVP",
  description: "신뢰할 수 있는 비즈니스 솔루션을 제공합니다.",
  metadataBase: new URL(BASE_URL),
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: "Simple MVP",
    title: "Simple MVP",
    description: "신뢰할 수 있는 비즈니스 솔루션을 제공합니다.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Simple MVP",
    description: "신뢰할 수 있는 비즈니스 솔루션을 제공합니다.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <CartProvider>
            <MainLayout>{children}</MainLayout>
            <ChatWidget />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
