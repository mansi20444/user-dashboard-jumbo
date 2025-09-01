"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { deleteUser } from "@/lib/users"
import type { User } from "@/types/user"
import { useActivityLog } from "@/store/activity-log"

export function DeleteUserDialog({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const qc = useQueryClient()
  const addLog = useActivityLog((s) => s.addEntry)

  const delMut = useMutation({
    mutationFn: () => deleteUser(user.id),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["users"] })
      const prev = qc.getQueryData<User[]>(["users"]) || []
      qc.setQueryData<User[]>(
        ["users"],
        prev.filter((u) => u.id !== user.id),
      )
      addLog({ id: crypto.randomUUID(), action: "delete", userName: user.name, timestamp: Date.now() })
      return { prev }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["users"], ctx.prev)
    },
    onSuccess: () => {
      // remove detail cache for this user so navigating back doesn't show stale data
      try {
        qc.removeQueries({ queryKey: ["user", user.id], exact: true })
      } catch {}
      setOpen(false)
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-1.5">
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete user?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. The user will be removed from the table.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-8 px-3">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => delMut.mutate()}
            className="h-8 px-3 bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
