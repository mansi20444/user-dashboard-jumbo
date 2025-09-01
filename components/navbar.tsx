"use client"
import { useThemeStore } from "@/store/theme"
import { useAuthStore } from "@/store/auth"
import { getInitials } from "@/lib/text"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function Navbar() {
  const dark = useThemeStore((s) => s.dark)
  const toggle = useThemeStore((s) => s.toggle)
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)

  // useEffect(() => {
  //   if (!user) {
  //     setUser({
  //       id: 1,
  //       name: "Leanne Graham",
  //       email: "Sincere@april.biz",
  //     })
  //   }
  // }, [user, setUser])

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-primary" aria-hidden />
          <span className="truncate text-balance font-semibold tracking-tight">User Management</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-sm text-foreground">Dark mode</span>
            <Switch checked={dark} onCheckedChange={toggle} aria-label="Toggle dark mode" />
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <Avatar className="h-8 w-8 ring-2 ring-border">
              <AvatarFallback>{getInitials(user?.name || "User")}</AvatarFallback>
            </Avatar>
            <div className="hidden min-w-0 md:block">
              <div className="truncate font-medium leading-5">{user?.name || "User"}</div>
              <div className="truncate text-xs text-muted-foreground">{user?.email || ""}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
