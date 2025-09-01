import { api } from "./api"
import type { User } from "@/types/user"

export async function fetchUsers(): Promise<User[]> {
  const res = await api.get<User[]>("/users")
  return res.data
}

export async function fetchUser(id: number): Promise<User> {
  const res = await api.get<User>(`/users/${id}`)
  return res.data
}

export async function createUser(user: Omit<User, "id" | "address"> & { address?: User["address"] }): Promise<User> {
  const payload: User = {
    id: Math.floor(Math.random() * 1000000),
    address: user.address ?? { street: "", city: "", zipcode: "" },
    ...user,
  } as User
  await api.post("/users", payload) // fake call
  return payload
}

export async function updateUser(user: User): Promise<User> {
  await api.put(`/users/${user.id}`, user) // fake call
  return user
}

export async function deleteUser(id: number): Promise<number> {
  await api.delete(`/users/${id}`) // fake call
  return id
}
