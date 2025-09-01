import { UsersTable } from "@/components/users/users-table"
import { ActivityLog } from "@/components/activity-log"

export default function Page() {
  return (
    <div className="space-y-8 px-4 md:px-6 lg:px-8">
      <section className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-balance">Users</h1>
        <p className="mb-4 text-sm text-muted-foreground">
          Manage users: search, filter by company, sort by email, add, edit, delete.
        </p>
        <UsersTable />
      </section>
      <ActivityLog />
    </div>
  )
}
