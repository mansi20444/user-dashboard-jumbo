"use client"

import { useEffect } from "react"
import { useThemeStore } from "@/store/theme"

export function ThemeWatcher() {
  const dark = useThemeStore((s) => s.dark)
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", dark)
  }, [dark])
  return null
}
