"use client"

import { useQuery } from "@tanstack/react-query"
import { fetchUser } from "@/lib/users"
import type { User } from "@/types/user"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function UserDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const id = Number(params.id)

  const { data, isLoading, isError } = useQuery<User>({
    queryKey: ["user", id],
    queryFn: () => fetchUser(id),
    enabled: Number.isFinite(id),
  })

  if (!Number.isFinite(id)) return <div className="p-4">Invalid user id.</div>
  if (isLoading) return <div className="p-4 text-sm text-muted-foreground">Loading user…</div>
  if (isError || !data) return <div className="p-4 text-sm text-red-600">Failed to load user.</div>

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
        <Button variant="outline" onClick={() => router.back()}>
          Back
        </Button>
      </div>
      <div className="grid gap-3 rounded-md border p-4">
        <div>
          <span className="text-muted-foreground">Email:</span> {data.email}
        </div>
        <div>
          <span className="text-muted-foreground">Phone:</span> {data.phone}
        </div>
        <div>
          <span className="text-muted-foreground">Company:</span> {data.company?.name}
        </div>
        <div>
          <div className="text-muted-foreground">Address</div>
          <div>
            {data.address?.street}, {data.address?.city} {data.address?.zipcode}
          </div>
        </div>
      </div>
    </div>
  )
}
