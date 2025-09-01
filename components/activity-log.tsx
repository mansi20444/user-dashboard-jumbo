"use client"

import { useActivityLog } from "@/store/activity-log"
import { Button } from "@/components/ui/button"

export function ActivityLog() {
  const { log, clear } = useActivityLog()
  return (
    <aside className="mx-auto mt-8 max-w-6xl rounded-md border p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Activity Log</h2>
        <Button variant="outline" size="sm" onClick={clear}>
          Clear
        </Button>
      </div>
      <ul className="space-y-2">
        {log.length === 0 && <li className="text-sm text-muted-foreground">No activity yet.</li>}
        {log.map((e) => (
          <li key={e.id} className="text-sm">
            <span className="font-medium capitalize">{e.action}</span> user{" "}
            <span className="font-medium">{e.userName}</span>{" "}
            <span className="text-muted-foreground">{new Date(e.timestamp).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
