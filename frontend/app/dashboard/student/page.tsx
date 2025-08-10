"use client"

import StudentDashboard from "@/components/student/student-dashboard"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function Page() {
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <StudentDashboard />
    </ProtectedRoute>
  )
}
