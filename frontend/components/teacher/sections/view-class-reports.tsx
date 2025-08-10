"use client"

import { useState } from "react"
import { BarChart3, Users, Download, Printer, TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts"

const teacherSubject = "Mathematics"

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics" },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics" },
].filter((cls) => cls.subject === teacherSubject)

const classReportsData = {
  "10A": {
    averageGrade: 88,
    attendanceRate: 92,
    gradeDistribution: { A: 10, B: 12, C: 5, D: 1, F: 0 },
    topStudents: [
      { name: "Emma Brown", grade: 98 },
      { name: "Carol Davis", grade: 95 },
    ],
    lowPerformingStudents: [
      { name: "David Wilson", grade: 65 },
      { name: "Frank Miller", grade: 70 },
    ],
    recentPerformanceTrend: "up", // 'up', 'down', 'stable'
  },
  "10B": {
    averageGrade: 81,
    attendanceRate: 89,
    gradeDistribution: { A: 5, B: 10, C: 10, D: 3, F: 2 },
    topStudents: [
      { name: "Jack Brown", grade: 90 },
      { name: "Leo White", grade: 88 },
    ],
    lowPerformingStudents: [
      { name: "Kelly Green", grade: 55 },
      { name: "Olivia King", grade: 60 },
    ],
    recentPerformanceTrend: "down",
  },
}

const gradeColors = {
  A: "#10b981", // green-500
  B: "#3b82f6", // blue-500
  C: "#f59e0b", // amber-500
  D: "#f97316", // orange-500
  F: "#ef4444", // red-500
}

export function ViewClassReports() {
  const [selectedClass, setSelectedClass] = useState(classesData[0]?.id || "")
  const report = selectedClass ? classReportsData[selectedClass as keyof typeof classReportsData] : null

  const getGradeDistributionPercentage = (gradeCount: number, totalStudents: number) => {
    return totalStudents > 0 ? ((gradeCount / totalStudents) * 100).toFixed(0) : "0"
  }

  const totalStudentsInSelectedClass = selectedClass
    ? selectedClass === "10A"
      ? 28
      : 30 // Mock total students for each class
    : 0

  // Prepare data for charts
  const getBarChartData = () => {
    if (!report) return []
    return Object.entries(report.gradeDistribution).map(([grade, count]) => ({
      grade,
      students: count,
      percentage: Number.parseFloat(getGradeDistributionPercentage(count, totalStudentsInSelectedClass))
    }))
  }

  const getPieChartData = () => {
    if (!report) return []
    return Object.entries(report.gradeDistribution).map(([grade, count]) => ({
      name: `Grade ${grade}`,
      value: count,
      color: gradeColors[grade as keyof typeof gradeColors]
    }))
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <BarChart3 className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">View Class Reports</h2>
          <p className="text-muted-foreground">Analyze class performance and generate detailed reports</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Class for Report</CardTitle>
          <CardDescription>Choose a class to view its performance report.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="classSelect">Class</Label>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger id="classSelect">
              <SelectValue placeholder="Select a class" />
            </SelectTrigger>
            <SelectContent>
              {classesData.map((cls) => (
                <SelectItem key={cls.id} value={cls.id}>
                  {cls.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-4xl font-bold text-primary">{report.averageGrade}%</div>
                <div className="text-sm text-muted-foreground">Average Grade</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-4xl font-bold text-green-600">{report.attendanceRate}%</div>
                <div className="text-sm text-muted-foreground">Attendance Rate</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-4xl font-bold flex items-center justify-center gap-2">
                  {report.recentPerformanceTrend === "up" && <TrendingUp className="h-8 w-8 text-green-500" />}
                  {report.recentPerformanceTrend === "down" && <TrendingDown className="h-8 w-8 text-red-500" />}
                  {report.recentPerformanceTrend === "stable" && <span className="text-2xl">=</span>}
                  <span className="text-2xl capitalize">{report.recentPerformanceTrend}</span>
                </div>
                <div className="text-sm text-muted-foreground">Performance Trend</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Grade Distribution</CardTitle>
              <CardDescription>
                Breakdown of student grades in {classesData.find((c) => c.id === selectedClass)?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="charts" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="charts">Charts</TabsTrigger>
                  <TabsTrigger value="progress">Progress Bars</TabsTrigger>
                </TabsList>

                <TabsContent value="charts" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Bar Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Grade Distribution - Bar Chart</CardTitle>
                        <CardDescription>Number of students by grade level</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={getBarChartData()}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="grade" />
                            <YAxis />
                            <Tooltip 
                              formatter={(value, name) => [value, name === 'students' ? 'Students' : 'Percentage']}
                              labelFormatter={(label) => `Grade ${label}`}
                            />
                            <Bar dataKey="students" fill="#3b82f6" />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {/* Pie Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Grade Distribution - Pie Chart</CardTitle>
                        <CardDescription>Percentage breakdown by grade</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={getPieChartData()}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {getPieChartData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value, name) => [value, 'Students']} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="progress" className="space-y-4">
                  {Object.entries(report.gradeDistribution).map(([grade, count]) => (
                    <div key={grade}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>
                          Grade {grade} ({count} students)
                        </span>
                        <span>{getGradeDistributionPercentage(count, totalStudentsInSelectedClass)}%</span>
                      </div>
                      <Progress
                        value={Number.parseFloat(getGradeDistributionPercentage(count, totalStudentsInSelectedClass))}
                        className="h-2"
                      />
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Students</CardTitle>
                <CardDescription>Students with the highest average grades.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead className="text-right">Avg. Grade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.topStudents.map((student, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="default">{student.grade}%</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Low Performing Students</CardTitle>
                <CardDescription>Students who may need additional support.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead className="text-right">Avg. Grade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.lowPerformingStudents.map((student, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="destructive">{student.grade}%</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download Report
            </Button>
            <Button>
              <Printer className="h-4 w-4 mr-2" />
              Print Report
            </Button>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Select a Class</h3>
            <p className="text-muted-foreground">Choose a class from the dropdown above to view its report.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
