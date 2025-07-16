import type React from "react"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Don't check auth for login page - it has its own layout
  return <>{children}</>
}
