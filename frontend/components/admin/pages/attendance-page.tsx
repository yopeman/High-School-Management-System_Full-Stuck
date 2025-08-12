"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"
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
  Loader2,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// Types for attendance data
interface AttendanceData {
  today: {
    total: number;
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };
  yesterday: {
    total: number;
    present: number;
    absent: number;
    late: number;
  };
  classAttendance: Array<{
    class: string;
    present: number;
    absent: number;
    late: number;
    total: number;
    percentage: number;
  }>;
  studentAttendance: Array<{
    id: string;
    student: string;
    class: string;
    present: number;
    absent: number;
    late: number;
    total: number;
    percentage: number;
    lastAbsent: string | null;
  }>;
  alerts: Array<{
    id: string;
    student: string;
    class: string;
    attendanceRate: number;
    consecutiveAbsences: number;
    lastAbsent: string;
    totalAbsences: number;
    totalLates: number;
    totalPresent: number;
  }>;
}

export function AttendanceContent() {
  const { toast } = useToast()
  const { token } = useAuth()
  const [selectedClass, setSelectedClass] = useState("all")
  const [selectedDate, setSelectedDate] = useState("today")
  const [isExporting, setIsExporting] = useState(false)
  const [isSendingNotice, setIsSendingNotice] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState<any>(null)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)
  const [successData, setSuccessData] = useState<any>(null)
  const [showFilters, setShowFilters] = useState(false)
  
  // New state for real data
  const [attendanceData, setAttendanceData] = useState<AttendanceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [minAttendance, setMinAttendance] = useState("")
  const [maxAttendance, setMaxAttendance] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Fetch attendance data on component mount
  useEffect(() => {
    if (token) {
      fetchAttendanceData()
    }
  }, [token])

  const fetchAttendanceData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await apiClient.getAttendanceAnalytics()
      
      if (response.success && response.data) {
        setAttendanceData(response.data)
      } else {
        setError(response.error || 'Failed to fetch attendance data')
      }
    } catch (err) {
      console.error('Error fetching attendance data:', err)
      setError('Failed to fetch attendance data')
    } finally {
      setLoading(false)
    }
  }

  // Get available classes for filter dropdown
  const getAvailableClasses = () => {
    if (!attendanceData) return []
    const classes = attendanceData.classAttendance.map(cls => cls.class)
    // Remove duplicates and ensure unique class names
    const uniqueClasses = [...new Set(classes)]
    return ['all', ...uniqueClasses]
  }

  // Filter students based on current filters
  const getFilteredStudents = () => {
    if (!attendanceData) return []
    
    let filtered = attendanceData.studentAttendance

    // Filter by class
    if (selectedClass !== 'all') {
      filtered = filtered.filter(student => student.class === selectedClass)
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.student.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.class.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by attendance percentage range
    if (minAttendance) {
      filtered = filtered.filter(student => student.percentage >= parseFloat(minAttendance))
    }
    if (maxAttendance) {
      filtered = filtered.filter(student => student.percentage <= parseFloat(maxAttendance))
    }

    // Filter by status
    if (statusFilter !== 'all') {
      switch (statusFilter) {
        case 'excellent':
          filtered = filtered.filter(student => student.percentage >= 95)
          break
        case 'good':
          filtered = filtered.filter(student => student.percentage >= 85 && student.percentage < 95)
          break
        case 'needs-attention':
          filtered = filtered.filter(student => student.percentage < 85)
          break
      }
    }

    return filtered
  }

  // Get filtered class attendance
  const getFilteredClassAttendance = () => {
    if (!attendanceData) return []
    
    if (selectedClass === 'all') {
      return attendanceData.classAttendance
    }
    
    return attendanceData.classAttendance.filter(cls => cls.class === selectedClass)
  }

  // Clear all filters
  const clearFilters = () => {
    setSelectedClass("all")
    setSelectedDate("today")
    setSearchTerm("")
    setMinAttendance("")
    setMaxAttendance("")
    setStatusFilter("all")
    setShowFilters(false)
  }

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

    const rows = getFilteredStudents().map(student => [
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-full text-red-500">
        <p>{error}</p>
      </div>
    )
  }

  if (!attendanceData) {
    return (
      <div className="flex justify-center items-center h-full text-muted-foreground">
        No attendance data available.
      </div>
    )
  }

  const filteredStudents = getFilteredStudents()
  const filteredClassAttendance = getFilteredClassAttendance()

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
            <div className="text-2xl font-bold">{attendanceData.today.percentage}%</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              Today's rate
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceData.today.present}</div>
            <p className="text-xs text-muted-foreground">Out of {attendanceData.today.total} students</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceData.today.absent}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              {attendanceData.yesterday.absent > 0 && (
                <>
                  <TrendingDown className="h-3 w-3 text-red-600" />
                  {attendanceData.today.absent > attendanceData.yesterday.absent 
                    ? `${attendanceData.today.absent - attendanceData.yesterday.absent} more than yesterday`
                    : attendanceData.today.absent < attendanceData.yesterday.absent
                    ? `${attendanceData.yesterday.absent - attendanceData.today.absent} fewer than yesterday`
                    : 'Same as yesterday'
                  }
                </>
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Late Arrivals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceData.today.late}</div>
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
            {selectedClass !== 'all' && (
              <Badge variant="outline" className="ml-2">
                Filtered: {selectedClass}
              </Badge>
            )}
          </CardTitle>
          <CardDescription>Attendance rates by class</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredClassAttendance.map((cls, index) => (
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
            {filteredClassAttendance.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                No class data available for the selected filters.
              </div>
            )}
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
                variant={showFilters ? "default" : "outline"}
                onClick={() => setShowFilters(!showFilters)}
                className="min-w-[140px] relative"
              >
                <Filter className="mr-2 h-4 w-4" />
                {showFilters ? "Hide Filters" : "Show Filters"}
                {[searchTerm, minAttendance, maxAttendance, statusFilter !== 'all'].filter(Boolean).length > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 text-xs rounded-full">
                    {[searchTerm, minAttendance, maxAttendance, statusFilter !== 'all'].filter(Boolean).length}
                  </Badge>
                )}
              </Button>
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
          {/* Basic Filters */}
          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-4">
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {getAvailableClasses().slice(1).map((cls, index) => (
                    <SelectItem key={`${cls}-${index}`} value={cls}>{cls}</SelectItem>
                  ))}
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
              {showFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  <X className="mr-2 h-4 w-4" />
                  Clear Filters
                </Button>
              )}
            </div>
            
            {/* Quick Filter Chips */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={statusFilter === 'excellent' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter(statusFilter === 'excellent' ? 'all' : 'excellent')}
                className="h-8 px-3"
              >
                <CheckCircle className="mr-1 h-3 w-3" />
                Excellent (≥95%)
              </Button>
              <Button
                variant={statusFilter === 'good' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter(statusFilter === 'good' ? 'all' : 'good')}
                className="h-8 px-3"
              >
                <TrendingUp className="mr-1 h-3 w-3" />
                Good (85-94%)
              </Button>
              <Button
                variant={statusFilter === 'needs-attention' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter(statusFilter === 'needs-attention' ? 'all' : 'needs-attention')}
                className="h-8 px-3"
              >
                <AlertTriangle className="mr-1 h-3 w-3" />
                Needs Attention (&lt;85%)
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6 p-4 bg-muted/50 rounded-lg border border-muted-foreground/20">
              <div className="col-span-full mb-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">Advanced Filters</h4>
                  <Badge variant="secondary" className="text-xs">
                    {[searchTerm, minAttendance, maxAttendance, statusFilter !== 'all'].filter(Boolean).length} active
                  </Badge>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="search">Search Students</Label>
                <Input
                  id="search"
                  placeholder="Search by name or class..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minAttendance">Min Attendance %</Label>
                <Input
                  id="minAttendance"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={minAttendance}
                  onChange={(e) => setMinAttendance(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxAttendance">Max Attendance %</Label>
                <Input
                  id="maxAttendance"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="100"
                  value={maxAttendance}
                  onChange={(e) => setMaxAttendance(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="statusFilter">Status Filter</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="excellent">Excellent (≥95%)</SelectItem>
                    <SelectItem value="good">Good (85-94%)</SelectItem>
                    <SelectItem value="needs-attention">Needs Attention (&lt;85%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Results Summary */}
          <div className="mb-4 p-3 bg-muted/30 rounded-lg border border-muted-foreground/10">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <span className="font-medium">
                  Showing {filteredStudents.length} of {attendanceData.studentAttendance.length} students
                  {selectedClass !== 'all' && ` in ${selectedClass}`}
                </span>
                {filteredStudents.length !== attendanceData.studentAttendance.length && (
                  <Badge variant="outline" className="text-xs">
                    {Math.round((filteredStudents.length / attendanceData.studentAttendance.length) * 100)}% of total
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {showFilters && (searchTerm || minAttendance || maxAttendance || statusFilter !== 'all') && (
                  <Badge variant="secondary" className="text-xs">
                    {[searchTerm, minAttendance, maxAttendance, statusFilter !== 'all'].filter(Boolean).length} filters active
                  </Badge>
                )}
                {selectedClass !== 'all' && (
                  <Badge variant="outline" className="text-xs">
                    Class: {selectedClass}
                  </Badge>
                )}
              </div>
            </div>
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
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={`/placeholder.svg?height=32&width=32`} alt={student.student} />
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
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No students found matching the current filters.
                    </TableCell>
                  </TableRow>
                )}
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
            {attendanceData.alerts.length > 0 ? (
              attendanceData.alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">{alert.student} - {alert.class}</p>
                    <p className="text-sm text-muted-foreground">
                      Attendance below 85% ({alert.attendanceRate}%) - {alert.consecutiveAbsences} consecutive absences
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Last absent: {new Date(alert.lastAbsent).toLocaleDateString()}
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
              ))
            ) : (
              <div className="text-center text-muted-foreground py-4">
                No attendance alerts at this time. All students are maintaining good attendance.
              </div>
            )}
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
                  <h4 className="font-semibold">Attendance Summary</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Total Days:</span> {selectedAlert.totalAbsences + selectedAlert.totalLates + selectedAlert.totalPresent}</p>
                    <p><span className="font-medium">Attendance Rate:</span> {selectedAlert.attendanceRate}%</p>
                    <p><span className="font-medium">Last Absent:</span> {new Date(selectedAlert.lastAbsent).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Summary */}
              <div className="space-y-2">
                <h4 className="font-semibold">Attendance Summary</h4>
                <div className="grid gap-2 md:grid-cols-3">
                  <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                    <p className="text-sm font-medium text-red-700 dark:text-red-300">Total Absences</p>
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">{selectedAlert.totalAbsences}</p>
                  </div>
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                    <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Late Arrivals</p>
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{selectedAlert.totalLates}</p>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                    <p className="text-sm font-medium text-green-700 dark:text-green-300">Present Days</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{selectedAlert.totalPresent}</p>
                  </div>
                </div>
              </div>

              {/* Recent Absences */}
              <div className="space-y-2">
                <h4 className="font-semibold">Recent Absences</h4>
                <div className="space-y-2">
                  {/* This part needs to be populated with actual data from the API */}
                  {/* For now, it's a placeholder */}
                  <p>No recent absences data available.</p>
                </div>
              </div>

              {/* Recent Lates */}
              {/* This part needs to be populated with actual data from the API */}
              {/* For now, it's a placeholder */}
              <div className="space-y-2">
                <h4 className="font-semibold">Recent Late Arrivals</h4>
                <div className="space-y-2">
                  <p>No recent late arrivals data available.</p>
                </div>
              </div>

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
                  <span className="font-medium text-green-800 dark:text-yellow-200">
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
