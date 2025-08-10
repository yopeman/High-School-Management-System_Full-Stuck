"use client"

import { Calendar, Users, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface AttendanceProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

const attendanceData = {
  currentMonth: "January 2024",
  totalDays: 24,
  presentDays: 23,
  absentDays: 1,
  lateDays: 0,
  percentage: 96,
  monthlyRecord: [
    { date: "2024-01-01", status: "holiday", subject: "New Year" },
    { date: "2024-01-02", status: "present", timeIn: "08:00", timeOut: "15:30" },
    { date: "2024-01-03", status: "present", timeIn: "08:05", timeOut: "15:30" },
    { date: "2024-01-04", status: "present", timeIn: "07:58", timeOut: "15:30" },
    { date: "2024-01-05", status: "present", timeIn: "08:02", timeOut: "15:30" },
    { date: "2024-01-08", status: "present", timeIn: "08:00", timeOut: "15:30" },
    { date: "2024-01-09", status: "present", timeIn: "08:03", timeOut: "15:30" },
    { date: "2024-01-10", status: "absent", reason: "Sick leave" },
    { date: "2024-01-11", status: "present", timeIn: "08:01", timeOut: "15:30" },
    { date: "2024-01-12", status: "present", timeIn: "07:59", timeOut: "15:30" },
    { date: "2024-01-15", status: "present", timeIn: "08:04", timeOut: "15:30" },
    { date: "2024-01-16", status: "present", timeIn: "08:00", timeOut: "15:30" },
    { date: "2024-01-17", status: "present", timeIn: "08:02", timeOut: "15:30" },
    { date: "2024-01-18", status: "present", timeIn: "08:01", timeOut: "15:30" },
    { date: "2024-01-19", status: "present", timeIn: "08:03", timeOut: "15:30" },
    { date: "2024-01-22", status: "present", timeIn: "08:00", timeOut: "15:30" },
    { date: "2024-01-23", status: "present", timeIn: "08:02", timeOut: "15:30" },
    { date: "2024-01-24", status: "present", timeIn: "07:58", timeOut: "15:30" },
    { date: "2024-01-25", status: "present", timeIn: "08:01", timeOut: "15:30" },
    { date: "2024-01-26", status: "holiday", subject: "Republic Day" },
  ],
  yearlyStats: {
    totalSchoolDays: 180,
    presentDays: 172,
    absentDays: 8,
    percentage: 95.6,
  },
}

export function Attendance({ selectedStudent }: AttendanceProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "absent":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "late":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      default:
        return <Calendar className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return (
          <Badge variant="default" className="bg-green-500">
            Present
          </Badge>
        )
      case "absent":
        return <Badge variant="destructive">Absent</Badge>
      case "late":
        return (
          <Badge variant="secondary" className="bg-yellow-500">
            Late
          </Badge>
        )
      case "holiday":
        return <Badge variant="outline">Holiday</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Attendance Tracking</h2>
        <p className="text-muted-foreground">
          {selectedStudent.name}'s attendance record for {attendanceData.currentMonth}
        </p>
      </div>

      {/* Monthly Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{attendanceData.percentage}%</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Days</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceData.presentDays}</div>
            <p className="text-xs text-muted-foreground">Out of {attendanceData.totalDays} days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent Days</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{attendanceData.absentDays}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Late Arrivals</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{attendanceData.lateDays}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Yearly Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Yearly Progress
          </CardTitle>
          <CardDescription>Academic year 2023-2024 attendance summary</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Overall Attendance</span>
              <span>{attendanceData.yearlyStats.percentage}%</span>
            </div>
            <Progress value={attendanceData.yearlyStats.percentage} className="h-3" />
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">{attendanceData.yearlyStats.presentDays}</p>
              <p className="text-sm text-muted-foreground">Present</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{attendanceData.yearlyStats.absentDays}</p>
              <p className="text-sm text-muted-foreground">Absent</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{attendanceData.yearlyStats.totalSchoolDays}</p>
              <p className="text-sm text-muted-foreground">Total Days</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily Attendance Record */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Daily Attendance Record
          </CardTitle>
          <CardDescription>Detailed daily attendance for {attendanceData.currentMonth}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {attendanceData.monthlyRecord.map((record, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(record.status)}
                  <div>
                    <p className="font-medium">
                      {new Date(record.date).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    {record.status === "present" && record.timeIn && (
                      <p className="text-sm text-muted-foreground">
                        In: {record.timeIn} | Out: {record.timeOut}
                      </p>
                    )}
                    {record.status === "absent" && record.reason && (
                      <p className="text-sm text-muted-foreground">Reason: {record.reason}</p>
                    )}
                    {record.status === "holiday" && record.subject && (
                      <p className="text-sm text-muted-foreground">{record.subject}</p>
                    )}
                  </div>
                </div>
                {getStatusBadge(record.status)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
