"use client"

import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  UserCheck,
  Calendar,
  TrendingUp,
  TrendingDown,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  Download,
  Send,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const attendanceData = [
  {
    id: 1,
    student: "John Smith",
    class: "Grade 10A",
    present: 18,
    absent: 2,
    late: 1,
    percentage: 90,
    lastAbsent: "2024-01-15",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 2,
    student: "Sarah Johnson",
    class: "Grade 9B",
    present: 20,
    absent: 0,
    late: 0,
    percentage: 100,
    lastAbsent: null,
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 3,
    student: "Michael Brown",
    class: "Grade 11C",
    present: 15,
    absent: 5,
    late: 2,
    percentage: 75,
    lastAbsent: "2024-01-20",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 4,
    student: "Emily Davis",
    class: "Grade 8A",
    present: 19,
    absent: 1,
    late: 0,
    percentage: 95,
    lastAbsent: "2024-01-10",
    avatar: "/placeholder.svg?height=32&width=32",
  },
]

const classAttendance = [
  { class: "Grade 10A", present: 25, absent: 3, percentage: 89.3 },
  { class: "Grade 9B", present: 22, absent: 3, percentage: 88.0 },
  { class: "Grade 11C", present: 28, absent: 2, percentage: 93.3 },
  { class: "Grade 8A", present: 20, absent: 2, percentage: 90.9 },
]

// Alert data
const attendanceAlerts = [
  {
    id: 1,
    student: "Michael Brown",
    class: "Grade 11C",
    parent: "Robert Brown",
    parentEmail: "robert.brown@email.com",
    parentPhone: "+1 (555) 123-4567",
    attendanceRate: 75,
    consecutiveAbsences: 3,
    lastAbsent: "2024-01-20",
    reason: "No reason provided",
    status: "critical",
    details: {
      absences: [
        { date: "2024-01-18", reason: "No reason provided" },
        { date: "2024-01-19", reason: "No reason provided" },
        { date: "2024-01-20", reason: "No reason provided" },
      ],
      lates: [
        { date: "2024-01-15", time: "08:15" },
        { date: "2024-01-16", time: "08:20" },
      ],
      totalAbsences: 5,
      totalLates: 2,
      totalPresent: 15,
    }
  },
  {
    id: 2,
    student: "Emily Davis",
    class: "Grade 8A",
    parent: "Jennifer Davis",
    parentEmail: "jennifer.davis@email.com",
    parentPhone: "+1 (555) 234-5678",
    attendanceRate: 82,
    consecutiveAbsences: 2,
    lastAbsent: "2024-01-19",
    reason: "Illness",
    status: "warning",
    details: {
      absences: [
        { date: "2024-01-18", reason: "Illness" },
        { date: "2024-01-19", reason: "Illness" },
      ],
      lates: [
        { date: "2024-01-15", time: "08:10" },
      ],
      totalAbsences: 3,
      totalLates: 1,
      totalPresent: 17,
    }
  },
  {
    id: 3,
    student: "David Wilson",
    class: "Grade 9B",
    parent: "Sarah Wilson",
    parentEmail: "sarah.wilson@email.com",
    parentPhone: "+1 (555) 345-6789",
    attendanceRate: 78,
    consecutiveAbsences: 4,
    lastAbsent: "2024-01-21",
    reason: "No reason provided",
    status: "critical",
    details: {
      absences: [
        { date: "2024-01-18", reason: "No reason provided" },
        { date: "2024-01-19", reason: "No reason provided" },
        { date: "2024-01-20", reason: "No reason provided" },
        { date: "2024-01-21", reason: "No reason provided" },
      ],
      lates: [
        { date: "2024-01-15", time: "08:25" },
        { date: "2024-01-16", time: "08:30" },
      ],
      totalAbsences: 6,
      totalLates: 2,
      totalPresent: 14,
    }
  },
]

export function AttendanceContent() {
  const { toast } = useToast()
  const [selectedClass, setSelectedClass] = useState("all")
  const [selectedDate, setSelectedDate] = useState("today")
  const [isExporting, setIsExporting] = useState(false)
  const [isSendingNotice, setIsSendingNotice] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState<any>(null)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)
  const [successData, setSuccessData] = useState<any>(null)

  const getAttendanceColor = (percentage: number) => {
    if (percentage >= 95) return "text-green-600"
    if (percentage >= 85) return "text-yellow-600"
    return "text-red-600"
  }

  const getAttendanceBadge = (percentage: number) => {
    if (percentage >= 95) return "default"
    if (percentage >= 85) return "secondary"
    return "destructive"
  }

  // Export functionality
  const generateCSVData = () => {
    const headers = [
      "Student Name",
      "Class",
      "Present Days",
      "Absent Days", 
      "Late Days",
      "Attendance Rate (%)",
      "Last Absent Date",
      "Status"
    ]

    const rows = attendanceData.map(student => [
      student.student,
      student.class,
      student.present.toString(),
      student.absent.toString(),
      student.late.toString(),
      student.percentage.toString(),
      student.lastAbsent ? new Date(student.lastAbsent).toLocaleDateString() : "Never",
      student.percentage >= 95 ? "Excellent" : student.percentage >= 85 ? "Good" : "Needs Attention"
    ])

    return [headers, ...rows]
  }

  const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleExportReport = async () => {
    setIsExporting(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const csvData = generateCSVData()
      const csvContent = csvData.map(row => row.join(',')).join('\n')
      
      const currentDate = new Date().toISOString().split('T')[0]
      const filename = `attendance_report_${selectedClass}_${selectedDate}_${currentDate}.csv`
      
      downloadCSV(csvContent, filename)
      
      toast({
        title: "Report Exported Successfully",
        description: `Attendance report has been downloaded as ${filename}`,
      })
      
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export attendance report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  // Alert functions
  const handleSendNotice = async (alert: any) => {
    setIsSendingNotice(true)
    
    try {
      // Simulate API call to send notice to parent dashboard
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulate sending to parent dashboard
      const noticeData = {
        student: alert.student,
        parent: alert.parent,
        parentEmail: alert.parentEmail,
        parentPhone: alert.parentPhone,
        attendanceRate: alert.attendanceRate,
        consecutiveAbsences: alert.consecutiveAbsences,
        lastAbsent: alert.lastAbsent,
        message: `Dear ${alert.parent}, we would like to inform you that ${alert.student} has been absent for ${alert.consecutiveAbsences} consecutive days. Current attendance rate is ${alert.attendanceRate}%. Please contact the school if you have any questions.`,
        timestamp: new Date().toISOString(),
        status: "sent"
      }
      
      // In a real app, this would send to the parent dashboard
      console.log("Notice sent to parent dashboard:", noticeData)
      
      // Set success data for popup
      setSuccessData({
        student: alert.student,
        parent: alert.parent,
        parentEmail: alert.parentEmail,
        parentPhone: alert.parentPhone,
        attendanceRate: alert.attendanceRate,
        consecutiveAbsences: alert.consecutiveAbsences,
        timestamp: new Date().toLocaleString(),
      })
      
      // Show success popup
      setShowSuccessDialog(true)
      
      // Close details dialog if it's open
      setShowDetailsDialog(false)
      
      toast({
        title: "Notice Sent Successfully",
        description: `Attendance notice has been sent to ${alert.parent} (${alert.parentEmail})`,
      })
      
    } catch (error) {
      toast({
        title: "Failed to Send Notice",
        description: "Unable to send notice. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSendingNotice(false)
    }
  }

  const handleViewDetails = (alert: any) => {
    setSelectedAlert(alert)
    setShowDetailsDialog(true)
  }

  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Attendance</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">92.4%</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              +2.1% from last week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">95</div>
            <p className="text-xs text-muted-foreground">Out of 105 students</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">10</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingDown className="h-3 w-3 text-red-600" />3 more than yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Late Arrivals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Students arrived late</p>
          </CardContent>
        </Card>
      </div>

      {/* Class Attendance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Class Attendance Overview
          </CardTitle>
          <CardDescription>Attendance rates by class</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {classAttendance.map((cls, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="font-medium">{cls.class}</div>
                  <Badge variant="outline">
                    {cls.present} present, {cls.absent} absent
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={cls.percentage} className="w-24" />
                  <span className={`font-medium ${getAttendanceColor(cls.percentage)}`}>
                    {cls.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Attendance Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Attendance Management
              </CardTitle>
              <CardDescription>Monitor and manage student attendance</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleExportReport}
                disabled={isExporting}
              >
                <Download className="mr-2 h-4 w-4" />
                {isExporting ? "Exporting..." : "Export Report"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                <SelectItem value="grade10a">Grade 10A</SelectItem>
                <SelectItem value="grade9b">Grade 9B</SelectItem>
                <SelectItem value="grade11c">Grade 11C</SelectItem>
                <SelectItem value="grade8a">Grade 8A</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedDate} onValueChange={setSelectedDate}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="term">This Term</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>

          {/* Attendance Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Present</TableHead>
                  <TableHead>Absent</TableHead>
                  <TableHead>Late</TableHead>
                  <TableHead>Attendance Rate</TableHead>
                  <TableHead>Last Absent</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendanceData.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={student.avatar || "/placeholder.svg"} alt={student.student} />
                          <AvatarFallback>
                            {student.student
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{student.student}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{student.class}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        {student.present}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <XCircle className="h-4 w-4 text-red-600" />
                        {student.absent}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-yellow-600" />
                        {student.late}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={student.percentage} className="w-16" />
                        <span className={`font-medium ${getAttendanceColor(student.percentage)}`}>
                          {student.percentage}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {student.lastAbsent ? (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {new Date(student.lastAbsent).toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Never</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getAttendanceBadge(student.percentage)}>
                        {student.percentage >= 95 ? "Excellent" : student.percentage >= 85 ? "Good" : "Needs Attention"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
            <AlertTriangle className="h-5 w-5" />
            Attendance Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {attendanceAlerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="font-medium">{alert.student} - {alert.class}</p>
                  <p className="text-sm text-muted-foreground">
                    Attendance below 85% ({alert.attendanceRate}%) - {alert.consecutiveAbsences} consecutive absences
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Parent: {alert.parent} • Last absent: {new Date(alert.lastAbsent).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleViewDetails(alert)}
                  >
                    View Details
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleSendNotice(alert)}
                    disabled={isSendingNotice}
                  >
                    {isSendingNotice ? "Sending..." : "Send Notice"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Attendance Details - {selectedAlert?.student}
            </DialogTitle>
            <DialogDescription>
              Detailed attendance information and parent contact details
            </DialogDescription>
          </DialogHeader>
          {selectedAlert && (
            <div className="space-y-6">
              {/* Student Information */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-semibold">Student Information</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Name:</span> {selectedAlert.student}</p>
                    <p><span className="font-medium">Class:</span> {selectedAlert.class}</p>
                    <p><span className="font-medium">Attendance Rate:</span> {selectedAlert.attendanceRate}%</p>
                    <p><span className="font-medium">Consecutive Absences:</span> {selectedAlert.consecutiveAbsences}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold">Parent Information</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Name:</span> {selectedAlert.parent}</p>
                    <p><span className="font-medium">Email:</span> {selectedAlert.parentEmail}</p>
                    <p><span className="font-medium">Phone:</span> {selectedAlert.parentPhone}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Summary */}
              <div className="space-y-2">
                <h4 className="font-semibold">Attendance Summary</h4>
                <div className="grid gap-2 md:grid-cols-3">
                  <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                    <p className="text-sm font-medium text-red-700 dark:text-red-300">Total Absences</p>
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">{selectedAlert.details.totalAbsences}</p>
                  </div>
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                    <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Late Arrivals</p>
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{selectedAlert.details.totalLates}</p>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                    <p className="text-sm font-medium text-green-700 dark:text-green-300">Present Days</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{selectedAlert.details.totalPresent}</p>
                  </div>
                </div>
              </div>

              {/* Recent Absences */}
              <div className="space-y-2">
                <h4 className="font-semibold">Recent Absences</h4>
                <div className="space-y-2">
                  {selectedAlert.details.absences.map((absence: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                      <div className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-red-500" />
                        <span className="text-sm">{new Date(absence.date).toLocaleDateString()}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{absence.reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Lates */}
              {selectedAlert.details.lates.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Recent Late Arrivals</h4>
                  <div className="space-y-2">
                    {selectedAlert.details.lates.map((late: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-yellow-500" />
                          <span className="text-sm">{new Date(late.date).toLocaleDateString()}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">Arrived at {late.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  onClick={() => handleSendNotice(selectedAlert)}
                  disabled={isSendingNotice}
                  className="flex-1"
                >
                  {isSendingNotice ? "Sending Notice..." : "Send Notice to Parent"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowDetailsDialog(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              Notice Sent Successfully!
            </DialogTitle>
            <DialogDescription>
              The attendance notice has been delivered to the parent dashboard
            </DialogDescription>
          </DialogHeader>
          {successData && (
            <div className="space-y-4">
              {/* Success Message */}
              <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="font-medium text-green-800 dark:text-green-200">
                    Notice Delivered Successfully
                  </span>
                </div>
                <p className="text-sm text-green-700 dark:text-green-300">
                  The attendance notice has been sent to the parent dashboard and will be visible to {successData.parent} immediately.
                </p>
              </div>

              {/* Notice Details */}
              <div className="space-y-3">
                <h4 className="font-semibold">Notice Details</h4>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Student</p>
                    <p className="font-medium">{successData.student}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Parent</p>
                    <p className="font-medium">{successData.parent}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{successData.parentEmail}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{successData.parentPhone}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Summary */}
              <div className="space-y-2">
                <h4 className="font-semibold">Attendance Summary</h4>
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                    <p className="text-sm font-medium text-red-700 dark:text-red-300">Attendance Rate</p>
                    <p className="text-xl font-bold text-red-600 dark:text-red-400">{successData.attendanceRate}%</p>
                  </div>
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                    <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Consecutive Absences</p>
                    <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{successData.consecutiveAbsences}</p>
                  </div>
                </div>
              </div>

              {/* Timestamp */}
              <div className="text-xs text-muted-foreground">
                Sent on: {successData.timestamp}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={() => setShowSuccessDialog(false)}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    setShowSuccessDialog(false)
                    // You could add functionality to view the notice in parent dashboard
                    toast({
                      title: "Parent Dashboard",
                      description: "This would open the parent dashboard to view the sent notice",
                    })
                  }}
                >
                  View in Parent Dashboard
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
