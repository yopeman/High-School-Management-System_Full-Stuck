"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api"
import {
  GraduationCap,
  TrendingUp,
  TrendingDown,
  Award,
  BookOpen,
  BarChart3,
  Star,
  Target,
  Download,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const studentGrades = [
  {
    id: 1,
    student: "Sarah Johnson",
    class: "Grade 10A",
    subjects: {
      Mathematics: { grade: "A", score: 92, trend: "up" },
      Physics: { grade: "B+", score: 87, trend: "stable" },
      Chemistry: { grade: "A-", score: 89, trend: "up" },
      English: { grade: "B", score: 84, trend: "down" },
    },
    gpa: 3.8,
    rank: 2,
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 2,
    student: "Michael Brown",
    class: "Grade 10A",
    subjects: {
      Mathematics: { grade: "A+", score: 96, trend: "up" },
      Physics: { grade: "A", score: 94, trend: "up" },
      Chemistry: { grade: "A", score: 91, trend: "stable" },
      English: { grade: "A-", score: 88, trend: "up" },
    },
    gpa: 4.0,
    rank: 1,
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 3,
    student: "Emily Davis",
    class: "Grade 10A",
    subjects: {
      Mathematics: { grade: "B", score: 82, trend: "stable" },
      Physics: { grade: "B-", score: 78, trend: "down" },
      Chemistry: { grade: "B+", score: 85, trend: "up" },
      English: { grade: "A-", score: 89, trend: "up" },
    },
    gpa: 3.4,
    rank: 5,
    avatar: "/placeholder.svg?height=32&width=32",
  },
]

const classPerformance = [
  { subject: "Mathematics", average: 85.2, highest: 96, lowest: 65, passRate: 92 },
  { subject: "Physics", average: 82.7, highest: 94, lowest: 58, passRate: 88 },
  { subject: "Chemistry", average: 87.1, highest: 95, lowest: 72, passRate: 95 },
  { subject: "English", average: 84.5, highest: 92, lowest: 68, passRate: 90 },
]

// Mock data for students at risk
const studentsAtRisk = [
  {
    id: 1,
    name: "Alex Thompson",
    class: "Grade 9B",
    gpa: 2.1,
    subjects: {
      Mathematics: { grade: "D", score: 62, trend: "down" },
      Physics: { grade: "D+", score: 68, trend: "down" },
      Chemistry: { grade: "C-", score: 72, trend: "stable" },
      English: { grade: "C", score: 75, trend: "up" },
    },
    attendance: 78,
    riskLevel: "High",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 2,
    name: "Maria Rodriguez",
    class: "Grade 10A",
    gpa: 2.3,
    subjects: {
      Mathematics: { grade: "C-", score: 72, trend: "down" },
      Physics: { grade: "D", score: 65, trend: "down" },
      Chemistry: { grade: "C", score: 75, trend: "stable" },
      English: { grade: "C+", score: 78, trend: "up" },
    },
    attendance: 82,
    riskLevel: "Medium",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 3,
    name: "David Chen",
    class: "Grade 11C",
    gpa: 2.0,
    subjects: {
      Mathematics: { grade: "D", score: 60, trend: "down" },
      Physics: { grade: "D-", score: 58, trend: "down" },
      Chemistry: { grade: "D+", score: 68, trend: "down" },
      English: { grade: "C-", score: 72, trend: "stable" },
    },
    attendance: 75,
    riskLevel: "High",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 4,
    name: "Sophie Williams",
    class: "Grade 9B",
    gpa: 2.4,
    subjects: {
      Mathematics: { grade: "C", score: 75, trend: "stable" },
      Physics: { grade: "C-", score: 72, trend: "down" },
      Chemistry: { grade: "C+", score: 78, trend: "up" },
      English: { grade: "C", score: 75, trend: "stable" },
    },
    attendance: 85,
    riskLevel: "Medium",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 5,
    name: "James Wilson",
    class: "Grade 10A",
    gpa: 2.2,
    subjects: {
      Mathematics: { grade: "D+", score: 68, trend: "down" },
      Physics: { grade: "C-", score: 72, trend: "stable" },
      Chemistry: { grade: "C", score: 75, trend: "up" },
      English: { grade: "D", score: 65, trend: "down" },
    },
    attendance: 80,
    riskLevel: "High",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 6,
    name: "Emma Davis",
    class: "Grade 11C",
    gpa: 2.1,
    subjects: {
      Mathematics: { grade: "C-", score: 72, trend: "down" },
      Physics: { grade: "D", score: 65, trend: "down" },
      Chemistry: { grade: "C", score: 75, trend: "stable" },
      English: { grade: "C+", score: 78, trend: "up" },
    },
    attendance: 78,
    riskLevel: "High",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 7,
    name: "Lucas Anderson",
    class: "Grade 9B",
    gpa: 2.3,
    subjects: {
      Mathematics: { grade: "C", score: 75, trend: "stable" },
      Physics: { grade: "C-", score: 72, trend: "down" },
      Chemistry: { grade: "C+", score: 78, trend: "up" },
      English: { grade: "C", score: 75, trend: "stable" },
    },
    attendance: 82,
    riskLevel: "Medium",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 8,
    name: "Olivia Taylor",
    class: "Grade 10A",
    gpa: 2.0,
    subjects: {
      Mathematics: { grade: "D", score: 62, trend: "down" },
      Physics: { grade: "D+", score: 68, trend: "down" },
      Chemistry: { grade: "C-", score: 72, trend: "stable" },
      English: { grade: "C", score: 75, trend: "up" },
    },
    attendance: 76,
    riskLevel: "High",
    avatar: "/placeholder.svg?height=32&width=32",
  },
]

export function AcademicContent() {
  const { toast } = useToast()
  const [selectedClass, setSelectedClass] = useState("grade10a")
  const [selectedTerm, setSelectedTerm] = useState("current")
  const [isExportingGrades, setIsExportingGrades] = useState(false)
  const [showStudentsAtRiskDialog, setShowStudentsAtRiskDialog] = useState(false)
  const [loading, setLoading] = useState(true)
  const [academicData, setAcademicData] = useState<any>(null)
  const [chartData, setChartData] = useState<any[]>([])

  // Fetch academic overview data
  useEffect(() => {
    const fetchAcademicData = async () => {
      try {
        setLoading(true)
        const [overviewRes, chartRes] = await Promise.all([
          apiClient.getAcademicOverview(),
          apiClient.getSubjectPerformanceChart()
        ])

        if (overviewRes.success && chartRes.success) {
          setAcademicData(overviewRes.data)
          setChartData(chartRes.data || [])
        } else {
          throw new Error('Failed to fetch academic data')
        }
      } catch (error) {
        console.error('Error fetching academic data:', error)
        toast({
          title: "Error",
          description: "Failed to load academic data. Please try again.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchAcademicData()
  }, [])

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-3 w-3 text-green-600" />
      case "down":
        return <TrendingDown className="h-3 w-3 text-red-600" />
      default:
        return <div className="h-3 w-3" />
    }
  }

  const getGradeBadgeVariant = (grade: string) => {
    if (grade.startsWith("A")) return "default"
    if (grade.startsWith("B")) return "secondary"
    return "outline"
  }

  // Subject Performance Chart Component
  const SubjectPerformanceChart = () => {

    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="subject" />
          <YAxis />
          <Tooltip 
            formatter={(value, name) => {
              if (name === 'average') return [`${value}%`, 'Average Score']
              if (name === 'highest') return [`${value}%`, 'Highest Score']
              if (name === 'lowest') return [`${value}%`, 'Lowest Score']
              if (name === 'passRate') return [`${value}%`, 'Pass Rate']
              return [value, name]
            }}
          />
          <Bar dataKey="average" fill="#3b82f6" name="Average Score" />
          <Bar dataKey="highest" fill="#10b981" name="Highest Score" />
          <Bar dataKey="lowest" fill="#ef4444" name="Lowest Score" />
          <Bar dataKey="passRate" fill="#f59e0b" name="Pass Rate" />
        </BarChart>
      </ResponsiveContainer>
    )
  }

  // Export functions

  const handleViewStudentsAtRisk = () => {
    setShowStudentsAtRiskDialog(true)
  }

  const exportGrades = async () => {
    setIsExportingGrades(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Generate CSV data for grades export
      const headers = [
        "Student Name",
        "Class",
        "Rank",
        "Mathematics Grade",
        "Mathematics Score",
        "Mathematics Trend",
        "Physics Grade",
        "Physics Score", 
        "Physics Trend",
        "Chemistry Grade",
        "Chemistry Score",
        "Chemistry Trend",
        "English Grade",
        "English Score",
        "English Trend",
        "GPA"
      ]

      const rows = studentGrades.map(student => [
        student.student,
        student.class,
        student.rank.toString(),
        student.subjects.Mathematics.grade,
        student.subjects.Mathematics.score.toString(),
        student.subjects.Mathematics.trend,
        student.subjects.Physics.grade,
        student.subjects.Physics.score.toString(),
        student.subjects.Physics.trend,
        student.subjects.Chemistry.grade,
        student.subjects.Chemistry.score.toString(),
        student.subjects.Chemistry.trend,
        student.subjects.English.grade,
        student.subjects.English.score.toString(),
        student.subjects.English.trend,
        student.gpa.toString()
      ])

      const csvData = [headers, ...rows]
      const csvContent = csvData.map(row => row.join(',')).join('\n')
      
      // Download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `grades_${selectedClass}_${selectedTerm}_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast({
        title: "Grades Exported Successfully",
        description: `Grade data for ${selectedClass} (${selectedTerm} term) has been downloaded.`,
      })
      
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export grades. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsExportingGrades(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading academic data...</p>
        </div>
      </div>
    )
  }

  if (!academicData) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No academic data available</p>
      </div>
    )
  }

  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average GPA</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(academicData.overview.overallAverage * 4.0 / 100 * 10) / 10}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              Based on {academicData.overview.totalStudents} students
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assessments</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{academicData.overview.totalAssessments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total assessments given</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performers</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{academicData.overview.excellentStudents}</div>
            <p className="text-xs text-muted-foreground">Students with GPA ≥ 3.5</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Improvement Needed</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{academicData.overview.atRiskStudents}</div>
            <p className="text-xs text-muted-foreground">Students below 2.5 GPA</p>
          </CardContent>
        </Card>
      </div>

      {/* Subject Performance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Subject Performance Overview
          </CardTitle>
          <CardDescription>Academic performance by subject with detailed metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <SubjectPerformanceChart />
        </CardContent>
      </Card>

      {/* Student Academic Performance */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Student Academic Performance
              </CardTitle>
              <CardDescription>Detailed grade analysis and rankings</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={exportGrades}
                disabled={isExportingGrades}
              >
                <Download className="mr-2 h-4 w-4" />
                {isExportingGrades ? "Exporting..." : "Export Grades"}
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
                <SelectItem value="grade10a">Grade 10A</SelectItem>
                <SelectItem value="grade9b">Grade 9B</SelectItem>
                <SelectItem value="grade11c">Grade 11C</SelectItem>
                <SelectItem value="grade8a">Grade 8A</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedTerm} onValueChange={setSelectedTerm}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select term" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Term</SelectItem>
                <SelectItem value="previous">Previous Term</SelectItem>
                <SelectItem value="year">Full Year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Grades Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Rank</TableHead>
                  <TableHead>Mathematics</TableHead>
                  <TableHead>Physics</TableHead>
                  <TableHead>Chemistry</TableHead>
                  <TableHead>English</TableHead>
                  <TableHead>GPA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentGrades.map((student) => (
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
                        <div>
                          <div className="font-medium">{student.student}</div>
                          <div className="text-sm text-muted-foreground">{student.class}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={student.rank <= 3 ? "default" : "secondary"}
                        className="flex items-center gap-1 w-fit"
                      >
                        {student.rank <= 3 && <Award className="h-3 w-3" />}#{student.rank}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getGradeBadgeVariant(student.subjects.Mathematics.grade)}>
                          {student.subjects.Mathematics.grade}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{student.subjects.Mathematics.score}%</span>
                        {getTrendIcon(student.subjects.Mathematics.trend)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getGradeBadgeVariant(student.subjects.Physics.grade)}>
                          {student.subjects.Physics.grade}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{student.subjects.Physics.score}%</span>
                        {getTrendIcon(student.subjects.Physics.trend)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getGradeBadgeVariant(student.subjects.Chemistry.grade)}>
                          {student.subjects.Chemistry.grade}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{student.subjects.Chemistry.score}%</span>
                        {getTrendIcon(student.subjects.Chemistry.trend)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getGradeBadgeVariant(student.subjects.English.grade)}>
                          {student.subjects.English.grade}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{student.subjects.English.score}%</span>
                        {getTrendIcon(student.subjects.English.trend)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-lg">{student.gpa}</span>
                        <Progress value={(student.gpa / 4) * 100} className="w-16" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Academic Insights */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Top Performers
            </CardTitle>
            <CardDescription>Students excelling academically</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {studentGrades.slice(0, 3).map((student, index) => (
                <div key={student.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="default" className="flex items-center gap-1">
                      <Award className="h-3 w-3" />#{index + 1}
                    </Badge>
                    <span className="font-medium">{student.student}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{student.gpa} GPA</div>
                    <div className="text-sm text-muted-foreground">{student.class}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Improvement Opportunities
            </CardTitle>
            <CardDescription>Areas requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                <div>
                  <p className="font-medium">Physics Performance</p>
                  <p className="text-sm text-muted-foreground">Below average in 3 classes</p>
                </div>
                <Badge variant="secondary">82.7% avg</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                <div>
                  <p className="font-medium">8 Students at Risk</p>
                  <p className="text-sm text-muted-foreground">GPA below 2.5</p>
                </div>
                <Button size="sm" variant="outline" onClick={handleViewStudentsAtRisk}>
                  View Details
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Students at Risk Dialog */}
      <Dialog open={showStudentsAtRiskDialog} onOpenChange={setShowStudentsAtRiskDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-red-600" />
              Students at Risk - Academic Intervention Required
            </DialogTitle>
            <DialogDescription>
              Students with GPA below 2.5 requiring immediate academic support and intervention.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {studentsAtRisk.map((student) => (
                <Card key={student.id} className="border-red-200 dark:border-red-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={student.avatar} alt={student.name} />
                        <AvatarFallback>
                          {student.name.split(" ").map((n) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-semibold">{student.name}</div>
                        <div className="text-sm text-muted-foreground">{student.class}</div>
                      </div>
                      <Badge 
                        variant={student.riskLevel === "High" ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {student.riskLevel} Risk
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">GPA:</span>
                      <span className="text-lg font-bold text-red-600">{student.gpa}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Attendance:</span>
                      <span className="text-sm">{student.attendance}%</span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-muted-foreground">Subject Performance:</div>
                      {Object.entries(student.subjects).map(([subject, data]) => (
                        <div key={subject} className="flex items-center justify-between text-sm">
                          <span>{subject}:</span>
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={data.grade.startsWith("D") ? "destructive" : "secondary"}
                              className="text-xs"
                            >
                              {data.grade} ({data.score}%)
                            </Badge>
                            {getTrendIcon(data.trend)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                Recommended Actions:
              </h4>
              <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                <li>• Schedule individual academic counseling sessions</li>
                <li>• Implement targeted tutoring programs</li>
                <li>• Regular parent-teacher communication</li>
                <li>• Monitor attendance and participation</li>
                <li>• Provide additional learning resources</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
