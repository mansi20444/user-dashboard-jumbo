"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ActivityEntry = {
  id: string
  action: "add" | "edit" | "delete"
  userName: string
  timestamp: number
}

type ActivityState = {
  log: ActivityEntry[]
  addEntry: (e: ActivityEntry) => void
  clear: () => void
}

export const useActivityLog = create<ActivityState>()(
  persist(
    (set) => ({
      log: [],
      addEntry: (e) => set((s) => ({ log: [e, ...s.log].slice(0, 200) })),
      clear: () => set({ log: [] }),
    }),
    { name: "activity-log" },
  ),
)
