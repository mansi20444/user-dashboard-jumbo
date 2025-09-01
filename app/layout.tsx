import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { ReactQueryProvider } from "@/components/providers/react-query-provider"
import { Navbar } from "@/components/navbar"
import { ThemeWatcher } from "@/components/theme-watcher"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "v0 App",
  description: "Created with v0",
  generator: "v0.app",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ReactQueryProvider>
          <Suspense fallback={<div>Loading...</div>}>
            <ThemeWatcher />
            <Navbar />
            <main className="px-4 py-6 md:px-8">{children}</main>
          </Suspense>
        </ReactQueryProvider>
        <Analytics />
      </body>
    </html>
  )
}
