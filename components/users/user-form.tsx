"use client"

import type React from "react"
import { useState, useEffect } from "react"
import type { User } from "@/types/user"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createUser, updateUser } from "@/lib/users"
import { useActivityLog } from "@/store/activity-log"

type Props = {
  mode: "add" | "edit"
  user?: User
  trigger?: React.ReactNode
}

export function UserFormDialog({ mode, user, trigger }: Props) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(user?.name || "")
  const [email, setEmail] = useState(user?.email || "")
  const [phone, setPhone] = useState(user?.phone || "")
  const [company, setCompany] = useState(user?.company?.name || "")
  const qc = useQueryClient()
  const addLog = useActivityLog((s) => s.addEntry)

  useEffect(() => {
    if (open && user && mode === "edit") {
      setName(user.name)
      setEmail(user.email)
      setPhone(user.phone)
      setCompany(user.company?.name || "")
    }
    if (open && mode === "add") {
      setName("")
      setEmail("")
      setPhone("")
      setCompany("")
    }
  }, [open, mode, user])

  const createMut = useMutation({
    mutationFn: () =>
      createUser({
        name,
        email,
        phone,
        company: { name: company },
      } as any),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["users"] })
      const prev = qc.getQueryData<User[]>(["users"]) || []
      const temp: User = {
        id: Date.now(),
        name,
        email,
        phone,
        company: { name: company },
        address: { street: "", city: "", zipcode: "" },
      }
      qc.setQueryData<User[]>(["users"], [temp, ...prev])
      addLog({ id: crypto.randomUUID(), action: "add", userName: name, timestamp: Date.now() })
      return { prev }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["users"], ctx.prev)
    },
    onSuccess: (created) => {
      qc.setQueryData<User[]>(["users"], (curr = []) => {
        return [created, ...curr.filter((u) => u.id !== created.id && u.name !== name)]
      })
      qc.setQueryData<User>(["user", created.id], created)
      setOpen(false)
    },
  })

  const updateMut = useMutation({
    mutationFn: () =>
      updateUser({
        ...(user as User),
        name,
        email,
        phone,
        company: { name: company },
      }),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["users"] })
      const prev = qc.getQueryData<User[]>(["users"]) || []
      qc.setQueryData<User[]>(
        ["users"],
        prev.map((u) => (u.id === user!.id ? { ...u, name, email, phone, company: { name: company } } : u)),
      )
      qc.setQueryData<User>(["user", user!.id], (curr) => ({
        ...(curr || (user as User)),
        name,
        email,
        phone,
        company: { name: company },
      }))
      addLog({ id: crypto.randomUUID(), action: "edit", userName: name, timestamp: Date.now() })
      return { prev }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["users"], ctx.prev)
    },
    onSuccess: () => {
      setOpen(false)
    },
  })

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === "add") createMut.mutate()
    else updateMut.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="sm:max-w-md border">
        <DialogHeader>
          <DialogTitle>{mode === "add" ? "Add User" : "Edit User"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="company">Company</Label>
            <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} required />
          </div>
          <DialogFooter className="mt-2 gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={createMut.isPending || updateMut.isPending}>
              {mode === "add" ? "Create" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
