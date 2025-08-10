"use client"

import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { TrendingUp, BarChart3, PieChart, Users, GraduationCap, DollarSign, Download, RefreshCw } from "lucide-react"
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"

const analyticsData = {
  enrollment: [
    { month: "Jan", students: 1200, teachers: 85 },
    { month: "Feb", students: 1250, teachers: 87 },
    { month: "Mar", students: 1280, teachers: 89 },
    { month: "Apr", students: 1300, teachers: 90 },
    { month: "May", students: 1320, teachers: 92 },
    { month: "Jun", students: 1350, teachers: 94 },
  ],
  performance: {
    excellent: 25,
    good: 45,
    average: 20,
    needsImprovement: 10,
  },
  attendance: {
    present: 92,
    absent: 5,
    late: 3,
  },
  revenue: [
    { month: "Jan", amount: 45000 },
    { month: "Feb", amount: 48000 },
    { month: "Mar", amount: 52000 },
    { month: "Apr", amount: 49000 },
    { month: "May", amount: 55000 },
    { month: "Jun", amount: 58000 },
  ],
}

export function AnalyticsContent() {
  const { toast } = useToast()
  const [selectedPeriod, setSelectedPeriod] = useState("6months")
  const [selectedMetric, setSelectedMetric] = useState("all")
  const [isExportingPerformance, setIsExportingPerformance] = useState(false)
  const [isExportingAttendance, setIsExportingAttendance] = useState(false)
  const [isExportingFinancial, setIsExportingFinancial] = useState(false)

  // Chart Components
  const EnrollmentTrendsChart = () => {
    const chartData = analyticsData.enrollment.map(item => ({
      month: item.month,
      students: item.students,
      teachers: item.teachers,
    }))

    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip 
            formatter={(value, name) => {
              if (name === 'students') return [value, 'Students']
              if (name === 'teachers') return [value, 'Teachers']
              return [value, name]
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="students" 
            stroke="#3b82f6" 
            strokeWidth={3}
            name="Students"
            dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
          />
          <Line 
            type="monotone" 
            dataKey="teachers" 
            stroke="#10b981" 
            strokeWidth={3}
            name="Teachers"
            dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    )
  }

  const PerformanceDistributionChart = () => {
    const chartData = [
      { name: "Excellent (A)", value: analyticsData.performance.excellent, color: "#10b981" },
      { name: "Good (B)", value: analyticsData.performance.good, color: "#3b82f6" },
      { name: "Average (C)", value: analyticsData.performance.average, color: "#f59e0b" },
      { name: "Needs Improvement", value: analyticsData.performance.needsImprovement, color: "#ef4444" },
    ]

    return (
      <ResponsiveContainer width="100%" height={300}>
        <RechartsPieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value, name) => [`${value}%`, name]}
          />
        </RechartsPieChart>
      </ResponsiveContainer>
    )
  }

  const AttendanceAnalyticsChart = () => {
    const chartData = [
      { name: "Present", value: analyticsData.attendance.present, color: "#10b981" },
      { name: "Absent", value: analyticsData.attendance.absent, color: "#ef4444" },
      { name: "Late", value: analyticsData.attendance.late, color: "#f59e0b" },
    ]

    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip 
            formatter={(value, name) => [`${value}%`, name]}
          />
          <Bar dataKey="value" fill="#8884d8">
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    )
  }

  const RevenueAnalyticsChart = () => {
    const chartData = analyticsData.revenue.map(item => ({
      month: item.month,
      revenue: item.amount,
    }))

    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip 
            formatter={(value, name) => [`$${value.toLocaleString()}`, 'Revenue']}
          />
          <Bar dataKey="revenue" fill="#10b981" />
        </BarChart>
      </ResponsiveContainer>
    )
  }

  const SystemUsageChart = () => {
    const chartData = [
      { name: "Daily Active Users", value: 1245, color: "#3b82f6" },
      { name: "Weekly Active Users", value: 1320, color: "#10b981" },
      { name: "Monthly Active Users", value: 1350, color: "#f59e0b" },
    ]

    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} layout="horizontal">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={120} />
          <Tooltip 
            formatter={(value, name) => [value.toLocaleString(), name]}
          />
          <Bar dataKey="value" fill="#8884d8">
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    )
  }

  // Export functions
  const exportPerformanceReport = async () => {
    setIsExportingPerformance(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Generate comprehensive performance report
      const reportData = {
        exportDate: new Date().toISOString(),
        period: selectedPeriod,
        summary: {
          totalStudents: 1350,
          averagePerformance: 85.2,
          excellentStudents: analyticsData.performance.excellent,
          goodStudents: analyticsData.performance.good,
          averageStudents: analyticsData.performance.average,
          needsImprovement: analyticsData.performance.needsImprovement,
        },
        performanceBreakdown: analyticsData.performance,
        enrollmentTrends: analyticsData.enrollment,
        recommendations: [
          "Implement additional tutoring for students needing improvement",
          "Recognize and reward excellent performers",
          "Provide targeted support for average students",
          "Monitor progress of students in the 'needs improvement' category"
        ]
      }
      
      // Generate CSV data for performance report
      const headers = [
        "Performance Category",
        "Percentage",
        "Student Count",
        "Recommendations"
      ]

      const rows = [
        ["Excellent (A)", `${analyticsData.performance.excellent}%`, Math.round(1350 * analyticsData.performance.excellent / 100), "Maintain high standards"],
        ["Good (B)", `${analyticsData.performance.good}%`, Math.round(1350 * analyticsData.performance.good / 100), "Encourage improvement"],
        ["Average (C)", `${analyticsData.performance.average}%`, Math.round(1350 * analyticsData.performance.average / 100), "Provide additional support"],
        ["Needs Improvement", `${analyticsData.performance.needsImprovement}%`, Math.round(1350 * analyticsData.performance.needsImprovement / 100), "Immediate intervention required"]
      ]

      const csvData = [headers, ...rows]
      const csvContent = csvData.map(row => row.join(',')).join('\n')
      
      // Download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `performance_report_${selectedPeriod}_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log("Performance report generated:", reportData)
      
      toast({
        title: "Performance Report Exported",
        description: `Comprehensive performance report for ${selectedPeriod} has been downloaded.`,
      })
      
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export performance report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsExportingPerformance(false)
    }
  }

  const exportAttendanceReport = async () => {
    setIsExportingAttendance(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Generate comprehensive attendance report
      const reportData = {
        exportDate: new Date().toISOString(),
        period: selectedPeriod,
        summary: {
          totalStudents: 1350,
          attendanceRate: analyticsData.attendance.present,
          absentRate: analyticsData.attendance.absent,
          lateRate: analyticsData.attendance.late,
          presentStudents: Math.round(1350 * analyticsData.attendance.present / 100),
          absentStudents: Math.round(1350 * analyticsData.attendance.absent / 100),
          lateStudents: Math.round(1350 * analyticsData.attendance.late / 100),
        },
        attendanceBreakdown: analyticsData.attendance,
        recommendations: [
          "Implement attendance tracking system improvements",
          "Address causes of absenteeism",
          "Develop strategies to reduce late arrivals",
          "Recognize students with perfect attendance"
        ]
      }
      
      // Generate CSV data for attendance report
      const headers = [
        "Attendance Status",
        "Percentage",
        "Student Count",
        "Impact Level"
      ]

      const rows = [
        ["Present", `${analyticsData.attendance.present}%`, Math.round(1350 * analyticsData.attendance.present / 100), "Excellent"],
        ["Absent", `${analyticsData.attendance.absent}%`, Math.round(1350 * analyticsData.attendance.absent / 100), "Concerning"],
        ["Late", `${analyticsData.attendance.late}%`, Math.round(1350 * analyticsData.attendance.late / 100), "Needs Attention"]
      ]

      const csvData = [headers, ...rows]
      const csvContent = csvData.map(row => row.join(',')).join('\n')
      
      // Download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `attendance_report_${selectedPeriod}_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log("Attendance report generated:", reportData)
      
      toast({
        title: "Attendance Report Exported",
        description: `Comprehensive attendance report for ${selectedPeriod} has been downloaded.`,
      })
      
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export attendance report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsExportingAttendance(false)
    }
  }

  const exportFinancialReport = async () => {
    setIsExportingFinancial(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1800))
      
      // Generate comprehensive financial report
      const totalRevenue = analyticsData.revenue.reduce((sum, item) => sum + item.amount, 0)
      const averageRevenue = totalRevenue / analyticsData.revenue.length
      const growthRate = ((analyticsData.revenue[analyticsData.revenue.length - 1].amount - analyticsData.revenue[0].amount) / analyticsData.revenue[0].amount) * 100
      
      const reportData = {
        exportDate: new Date().toISOString(),
        period: selectedPeriod,
        summary: {
          totalRevenue: totalRevenue,
          averageMonthlyRevenue: averageRevenue,
          growthRate: growthRate,
          highestMonth: analyticsData.revenue.reduce((max, item) => item.amount > max.amount ? item : max),
          lowestMonth: analyticsData.revenue.reduce((min, item) => item.amount < min.amount ? item : min),
        },
        monthlyRevenue: analyticsData.revenue,
        projections: [
          { month: "Jul", projected: Math.round(averageRevenue * 1.05) },
          { month: "Aug", projected: Math.round(averageRevenue * 1.08) },
          { month: "Sep", projected: Math.round(averageRevenue * 1.12) }
        ]
      }
      
      // Generate CSV data for financial report
      const headers = [
        "Month",
        "Revenue",
        "Growth Rate",
        "Projection"
      ]

      const rows = analyticsData.revenue.map((item, index) => {
        const previousAmount = index > 0 ? analyticsData.revenue[index - 1].amount : item.amount
        const growthRate = ((item.amount - previousAmount) / previousAmount) * 100
        return [
          item.month,
          `$${item.amount.toLocaleString()}`,
          `${growthRate.toFixed(1)}%`,
          index === analyticsData.revenue.length - 1 ? `$${Math.round(averageRevenue * 1.05).toLocaleString()}` : ""
        ]
      })

      const csvData = [headers, ...rows]
      const csvContent = csvData.map(row => row.join(',')).join('\n')
      
      // Download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `financial_report_${selectedPeriod}_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log("Financial report generated:", reportData)
      
      toast({
        title: "Financial Report Exported",
        description: `Comprehensive financial report for ${selectedPeriod} has been downloaded.`,
      })
      
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export financial report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsExportingFinancial(false)
    }
  }

  return (
    <>
      {/* Analytics Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">System Analytics</h2>
          <p className="text-muted-foreground">Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">Last Month</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,350</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              +12.5% from last period
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Performance</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">85.2%</div>
            <p className="text-xs text-muted-foreground">Above target of 80%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$58,000</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              +5.4% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">92.0%</div>
            <p className="text-xs text-muted-foreground">Consistent performance</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2 mb-6">
        {/* Enrollment Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Enrollment Trends
            </CardTitle>
            <CardDescription>Student and teacher enrollment over time</CardDescription>
          </CardHeader>
          <CardContent>
            <EnrollmentTrendsChart />
          </CardContent>
        </Card>

        {/* Performance Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Performance Distribution
            </CardTitle>
            <CardDescription>Student academic performance breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <PerformanceDistributionChart />
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Attendance Analytics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Attendance Analytics
            </CardTitle>
            <CardDescription>Daily attendance breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceAnalyticsChart />
          </CardContent>
        </Card>

        {/* Revenue Analytics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Revenue Analytics
            </CardTitle>
            <CardDescription>Monthly revenue trends</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueAnalyticsChart />
          </CardContent>
        </Card>

        {/* System Usage */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              System Usage
            </CardTitle>
            <CardDescription>Platform engagement metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <SystemUsageChart />
          </CardContent>
        </Card>
      </div>

      {/* Export Options */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Reports
          </CardTitle>
          <CardDescription>Generate detailed reports for analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button 
              variant="outline" 
              className="justify-start bg-transparent"
              onClick={exportPerformanceReport}
              disabled={isExportingPerformance}
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              {isExportingPerformance ? "Exporting..." : "Performance Report"}
            </Button>
            <Button 
              variant="outline" 
              className="justify-start bg-transparent"
              onClick={exportAttendanceReport}
              disabled={isExportingAttendance}
            >
              <Users className="mr-2 h-4 w-4" />
              {isExportingAttendance ? "Exporting..." : "Attendance Report"}
            </Button>
            <Button 
              variant="outline" 
              className="justify-start bg-transparent"
              onClick={exportFinancialReport}
              disabled={isExportingFinancial}
            >
              <DollarSign className="mr-2 h-4 w-4" />
              {isExportingFinancial ? "Exporting..." : "Financial Report"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
