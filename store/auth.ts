"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

type AuthUser = {
  id: number
  name: string
  email: string
}

type AuthState = {
  user: AuthUser
  setUser: (u: AuthUser) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: { id: 0, name: "User", email: "" },
      setUser: (u) => set({ user: u }),
    }),
    { name: "auth-user" },
  ),
)
