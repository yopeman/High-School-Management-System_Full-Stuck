"use client"

import { GraduationCap, TrendingUp, TrendingDown, Minus, Download } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface GradesProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

const gradesData = {
  currentTerm: "Term 2, 2024",
  overallGPA: 3.7,
  subjects: [
    {
      name: "Mathematics",
      teacher: "Mr. Smith",
      currentGrade: "A",
      percentage: 92,
      tests: [
        { name: "Unit Test 1", score: 95, maxScore: 100, date: "2024-01-10" },
        { name: "Mid-term Exam", score: 88, maxScore: 100, date: "2024-01-15" },
        { name: "Assignment 1", score: 94, maxScore: 100, date: "2024-01-20" },
      ],
      trend: "up",
    },
    {
      name: "English",
      teacher: "Ms. Johnson",
      currentGrade: "B+",
      percentage: 87,
      tests: [
        { name: "Essay Writing", score: 85, maxScore: 100, date: "2024-01-12" },
        { name: "Literature Test", score: 90, maxScore: 100, date: "2024-01-18" },
        { name: "Grammar Quiz", score: 86, maxScore: 100, date: "2024-01-22" },
      ],
      trend: "up",
    },
    {
      name: "Science",
      teacher: "Dr. Brown",
      currentGrade: "A-",
      percentage: 89,
      tests: [
        { name: "Lab Report 1", score: 92, maxScore: 100, date: "2024-01-08" },
        { name: "Theory Test", score: 85, maxScore: 100, date: "2024-01-16" },
        { name: "Project Work", score: 91, maxScore: 100, date: "2024-01-24" },
      ],
      trend: "stable",
    },
    {
      name: "History",
      teacher: "Mrs. Davis",
      currentGrade: "B",
      percentage: 82,
      tests: [
        { name: "Chapter Test 1", score: 78, maxScore: 100, date: "2024-01-11" },
        { name: "Research Project", score: 85, maxScore: 100, date: "2024-01-19" },
        { name: "Quiz", score: 84, maxScore: 100, date: "2024-01-25" },
      ],
      trend: "down",
    },
    {
      name: "Physical Education",
      teacher: "Coach Wilson",
      currentGrade: "A",
      percentage: 95,
      tests: [
        { name: "Fitness Test", score: 98, maxScore: 100, date: "2024-01-09" },
        { name: "Sports Skills", score: 92, maxScore: 100, date: "2024-01-17" },
        { name: "Team Participation", score: 96, maxScore: 100, date: "2024-01-23" },
      ],
      trend: "up",
    },
  ],
}

export function Grades({ selectedStudent }: GradesProps) {
  const [isDownloading, setIsDownloading] = useState(false)

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-gray-500" />
    }
  }

  const getGradeColor = (grade: string) => {
    if (grade.startsWith("A")) return "default"
    if (grade.startsWith("B")) return "secondary"
    return "outline"
  }

  const getTrendText = (trend: string) => {
    switch (trend) {
      case "up":
        return "Improving"
      case "down":
        return "Declining"
      default:
        return "Stable"
    }
  }

  const downloadDetailedReport = async () => {
    setIsDownloading(true)
    
    try {
      // Generate detailed report content
      const reportContent = generateDetailedReport()
      
      // Create a blob with the report content
      const blob = new Blob([reportContent], { type: 'text/plain' })
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${selectedStudent.name}_Detailed_Grades_Report_${gradesData.currentTerm.replace(/\s+/g, '_')}.txt`
      
      // Trigger download
      document.body.appendChild(link)
      link.click()
      
      // Cleanup
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Error downloading report:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  const generateDetailedReport = () => {
    const currentDate = new Date().toLocaleDateString()
    const currentTime = new Date().toLocaleTimeString()
    
    let report = `DETAILED ACADEMIC REPORT
=====================================
Student: ${selectedStudent.name}
Grade: ${selectedStudent.grade}
Class: ${selectedStudent.class}
Term: ${gradesData.currentTerm}
Report Generated: ${currentDate} at ${currentTime}

OVERALL PERFORMANCE
==================
Overall GPA: ${gradesData.overallGPA}
Average Score: 89.2%
Total Subjects: ${gradesData.subjects.length}

SUBJECT DETAILS
===============

`

    gradesData.subjects.forEach((subject, index) => {
      report += `${index + 1}. ${subject.name}
   Teacher: ${subject.teacher}
   Current Grade: ${subject.currentGrade}
   Percentage: ${subject.percentage}%
   Performance Trend: ${getTrendText(subject.trend)}
   
   Recent Assessments:
`
      
      subject.tests.forEach((test, testIndex) => {
        const percentage = Math.round((test.score / test.maxScore) * 100)
        report += `   ${testIndex + 1}. ${test.name}
      Date: ${test.date}
      Score: ${test.score}/${test.maxScore} (${percentage}%)
`
      })
      
      report += '\n'
    })

    report += `SUMMARY
=======
• Total Assessments: ${gradesData.subjects.reduce((total, subject) => total + subject.tests.length, 0)}
• Average Performance: 89.2%
• Strongest Subject: Physical Education (95%)
• Areas for Improvement: History (82%)

This report provides a comprehensive overview of ${selectedStudent.name}'s academic performance for ${gradesData.currentTerm}. 
For any questions or concerns, please contact the school administration.

Generated by Parent Dashboard System
`

    return report
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Academic Grades</h2>
        <p className="text-muted-foreground">
          {selectedStudent.name}'s academic performance for {gradesData.currentTerm}
        </p>
      </div>

      {/* Overall Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Overall Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{gradesData.overallGPA}</div>
              <p className="text-sm text-muted-foreground">Overall GPA</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">89.2%</div>
              <p className="text-sm text-muted-foreground">Average Score</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">5</div>
              <p className="text-sm text-muted-foreground">Subjects</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subject-wise Grades */}
      <div className="grid gap-6">
        {gradesData.subjects.map((subject, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {subject.name}
                    {getTrendIcon(subject.trend)}
                  </CardTitle>
                  <CardDescription>Teacher: {subject.teacher}</CardDescription>
                </div>
                <div className="text-right">
                  <Badge variant={getGradeColor(subject.currentGrade)} className="text-lg px-3 py-1">
                    {subject.currentGrade}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-1">{subject.percentage}%</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress</span>
                  <span>{subject.percentage}%</span>
                </div>
                <Progress value={subject.percentage} className="h-2" />
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-sm">Recent Assessments</h4>
                {subject.tests.map((test, testIndex) => (
                  <div key={testIndex} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{test.name}</p>
                      <p className="text-xs text-muted-foreground">{test.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {test.score}/{test.maxScore}
                      </p>
                      <p className="text-xs text-muted-foreground">{Math.round((test.score / test.maxScore) * 100)}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-center">
        <Button 
          variant="outline" 
          onClick={downloadDetailedReport}
          disabled={isDownloading}
        >
          <Download className="h-4 w-4 mr-2" />
          {isDownloading ? "Generating Report..." : "Download Detailed Report"}
        </Button>
      </div>
    </div>
  )
}
