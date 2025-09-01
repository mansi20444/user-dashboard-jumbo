"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { fetchUsers } from "@/lib/users"
import type { User } from "@/types/user"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserFormDialog } from "./user-form"
import { DeleteUserDialog } from "./delete-user-dialog"
import { getInitials } from "@/lib/text"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ChevronLeft, ChevronRight, Pencil, Plus } from "lucide-react"

const PAGE_SIZE = 5

export function UsersTable() {
  const { data, isLoading, isError } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: fetchUsers,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  })

  const [search, setSearch] = useState("")
  const [company, setCompany] = useState<string>("all")
  const [sort, setSort] = useState<"asc" | "desc">("asc")
  const [page, setPage] = useState(1)

  const companies = useMemo(() => {
    const set = new Set<string>()
    ;(data || []).forEach((u) => u.company?.name && set.add(u.company.name))
    return ["all", ...Array.from(set)]
  }, [data])

  const filtered = useMemo(() => {
    const list = (data || []).filter((u) => {
      const matchesName = u.name.toLowerCase().includes(search.toLowerCase())
      const matchesCompany = company === "all" ? true : (u.company?.name || "") === company
      return matchesName && matchesCompany
    })
    list.sort((a, b) => (sort === "asc" ? a.email.localeCompare(b.email) : b.email.localeCompare(a.email)))
    return list
  }, [data, search, company, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  const resetToFirstPage = () => setPage(1)

  if (isLoading) return <div className="p-4 text-sm text-muted-foreground">Loading users…</div>
  if (isError) return <div className="p-4 text-sm text-red-600">Failed to load users.</div>

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-4 flex flex-col gap-4 rounded-md border bg-secondary p-4 shadow-sm md:flex-row md:items-end md:justify-between">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="grid gap-2">
            <Label htmlFor="search">Search by name</Label>
            <Input
              id="search"
              placeholder="Type a name…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                resetToFirstPage()
              }}
              className="w-full"
            />
          </div>
          <div className="grid gap-2">
            <Label>Filter by company</Label>
            <Select
              value={company}
              onValueChange={(v) => {
                setCompany(v)
                resetToFirstPage()
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c === "all" ? "All companies" : c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Sort by email</Label>
            <Select value={sort} onValueChange={(v: any) => setSort(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Email A–Z</SelectItem>
                <SelectItem value="desc">Email Z–A</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <UserFormDialog
          mode="add"
          trigger={
            <Button size="sm" className="w-full gap-1.5 md:w-auto">
              <Plus className="h-4 w-4" />
              <span>Add User</span>
            </Button>
          }
        />
      </div>

      <div className="overflow-x-auto md:overflow-x-visible rounded-lg border bg-card shadow-sm ring-1 ring-border">
        <table className="min-w-[900px] md:min-w-0 w-full table-fixed text-xs md:text-sm">
          <colgroup>
            {[
              <col key="avatar" className="w-[60px]" />,
              <col key="name" className="w-[22%]" />,
              <col key="email" className="w-[24%]" />,
              <col key="phone" className="w-[20%]" />,
              <col key="company" className="w-[18%]" />,
              <col key="actions" className="w-[200px]" />,
            ]}
          </colgroup>
          <thead className="sticky top-0 z-10 border-b border-border bg-muted/60 text-left backdrop-blur supports-[backdrop-filter]:bg-muted/40">
            <tr>
              <th className="px-3 py-2 font-medium md:px-4 md:py-3">Avatar</th>
              <th className="px-3 py-2 font-medium md:px-4 md:py-3">Name</th>
              <th className="px-3 py-2 font-medium md:px-4 md:py-3">Email</th>
              <th className="px-3 py-2 font-medium md:px-4 md:py-3">Phone</th>
              <th className="px-3 py-2 font-medium md:px-4 md:py-3">Company</th>
              <th className="px-3 py-2 font-medium md:px-4 md:py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((u) => (
              <tr key={u.id} className="border-t odd:bg-muted/[0.06] transition-colors hover:bg-muted/50">
                <td className="px-3 py-2 md:px-4 md:py-3">
                  <Avatar className="h-8 w-8 ring-1 ring-border">
                    <AvatarFallback className="bg-primary/10 text-primary">{getInitials(u.name)}</AvatarFallback>
                  </Avatar>
                </td>
                <td className="px-3 py-2 md:px-4 md:py-3">
                  <Link
                    href={`/users/${u.id}`}
                    className="block truncate md:whitespace-normal md:break-words md:overflow-visible font-medium text-foreground hover:text-primary hover:underline"
                    title={u.name}
                  >
                    {u.name}
                  </Link>
                </td>
                <td className="px-3 py-2 md:px-4 md:py-3">
                  <span
                    className="block truncate md:whitespace-normal md:break-words md:overflow-visible"
                    title={u.email}
                  >
                    {u.email}
                  </span>
                </td>
                <td className="px-3 py-2 md:px-4 md:py-3">
                  <span
                    className="block truncate md:whitespace-normal md:break-words md:overflow-visible"
                    title={u.phone}
                  >
                    {u.phone}
                  </span>
                </td>
                <td className="px-3 py-2 md:px-4 md:py-3">
                  <span
                    className="block truncate md:whitespace-normal md:break-words md:overflow-visible text-foreground"
                    title={u.company?.name}
                  >
                    {u.company?.name}
                  </span>
                </td>
                <td className="px-3 py-2 md:px-4 md:py-3 whitespace-nowrap md:w-[200px]">
                  <div className="flex items-center justify-end gap-2">
                    <UserFormDialog
                      mode="edit"
                      user={u}
                      trigger={
                        <Button size="sm" variant="outline" className="gap-1.5 shrink-0 bg-transparent">
                          <Pencil className="h-4 w-4" />
                          <span>Edit</span>
                        </Button>
                      }
                    />
                    <div className="shrink-0">
                      <DeleteUserDialog user={u} />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
            {pageItems.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-muted-foreground" colSpan={6}>
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="gap-1.5"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="gap-1.5"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
