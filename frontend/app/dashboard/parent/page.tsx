"use client"

import ParentDashboard from "@/components/parent/parent-dashboard"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function Page() {
  return (
    <ProtectedRoute allowedRoles={['parent']}>
      <ParentDashboard />
    </ProtectedRoute>
  )
}
