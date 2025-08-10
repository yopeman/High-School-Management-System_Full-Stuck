"use client"

import { useState, useEffect } from "react"
import { GraduationCap, Save } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/hooks/use-toast"

const teacherSubject = "Mathematics"

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics" },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics" },
].filter((cls) => cls.subject === teacherSubject)

const assignmentsAndExams = [
  { id: "midterm-math-10a", name: "Midterm Exam", classId: "10A", type: "Exam" },
  { id: "quiz-algebra-10a", name: "Algebra Quiz 1", classId: "10A", type: "Quiz" },
  { id: "hw-ch5-10a", name: "Homework Chapter 5", classId: "10A", type: "Homework" },
  { id: "midterm-math-10b", name: "Midterm Exam", classId: "10B", type: "Exam" },
  { id: "quiz-geometry-10b", name: "Geometry Quiz 1", classId: "10B", type: "Quiz" },
]

const studentsData = {
  "10A": [
    {
      id: 1,
      name: "Alice Johnson",
      rollNo: "10A001",
      grades: { "midterm-math-10a": 88, "quiz-algebra-10a": 92, "hw-ch5-10a": 95 } as Record<string, number>,
    },
    {
      id: 2,
      name: "Bob Smith",
      rollNo: "10A002",
      grades: { "midterm-math-10a": 75, "quiz-algebra-10a": 80, "hw-ch5-10a": 88 } as Record<string, number>,
    },
    {
      id: 3,
      name: "Carol Davis",
      rollNo: "10A003",
      grades: { "midterm-math-10a": 95, "quiz-algebra-10a": 90, "hw-ch5-10a": 98 } as Record<string, number>,
    },
  ],
  "10B": [
    { id: 4, name: "Ivy Chen", rollNo: "10B001", grades: { "midterm-math-10b": 82, "quiz-geometry-10b": 78 } as Record<string, number> },
    { id: 5, name: "Jack Brown", rollNo: "10B002", grades: { "midterm-math-10b": 90, "quiz-geometry-10b": 85 } as Record<string, number> },
  ],
}

export function EnterStudentGrades() {
  const [selectedClass, setSelectedClass] = useState(classesData[0]?.id || "")
  const [selectedAssessment, setSelectedAssessment] = useState("")
  const [studentGrades, setStudentGrades] = useState<Record<number, string>>({}) // studentId: grade

  useEffect(() => {
    if (selectedClass && selectedAssessment) {
      const currentStudents = studentsData[selectedClass as keyof typeof studentsData] || []
      const initialGrades: Record<number, string> = {}
      currentStudents.forEach((student) => {
        const grade = student.grades[selectedAssessment]
        initialGrades[student.id] = grade ? grade.toString() : ""
      })
      setStudentGrades(initialGrades)
    } else {
      setStudentGrades({})
    }
  }, [selectedClass, selectedAssessment])

  const handleGradeChange = (studentId: number, grade: string) => {
    setStudentGrades((prev) => ({
      ...prev,
      [studentId]: grade,
    }))
  }

  const handleSubmitGrades = () => {
    const gradesToSave: { studentId: number; grade: number | null }[] = []
    let isValid = true

    const currentStudents = studentsData[selectedClass as keyof typeof studentsData] || []
    currentStudents.forEach((student) => {
      const gradeValue = studentGrades[student.id]
      if (gradeValue === "") {
        gradesToSave.push({ studentId: student.id, grade: null })
      } else {
        const parsedGrade = Number.parseInt(gradeValue)
        if (isNaN(parsedGrade) || parsedGrade < 0 || parsedGrade > 100) {
          isValid = false
          toast({
            title: "Invalid Grade",
            description: `Grade for ${student.name} is invalid. Please enter a number between 0-100 or leave blank.`,
            variant: "destructive",
          })
          return
        }
        gradesToSave.push({ studentId: student.id, grade: parsedGrade })
      }
    })

    if (!isValid) return

    // In a real application, you would send gradesToSave to your backend
    console.log("Saving grades:", gradesToSave)

    // Update mock data
    currentStudents.forEach((student) => {
      const savedGrade = gradesToSave.find((g) => g.studentId === student.id)?.grade
      if (selectedAssessment && savedGrade !== undefined) {
        student.grades[selectedAssessment] = savedGrade || 0
      }
    })

    toast({
      title: "Grades Saved",
      description: `Grades for ${assignmentsAndExams.find((a) => a.id === selectedAssessment)?.name} in ${classesData.find((c) => c.id === selectedClass)?.name} have been updated.`,
    })
  }

  const currentStudentsForClass = selectedClass ? studentsData[selectedClass as keyof typeof studentsData] || [] : []
  const availableAssessments = assignmentsAndExams.filter((a) => a.classId === selectedClass)

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <GraduationCap className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Enter Student Grades</h2>
          <p className="text-muted-foreground">Manually enter test scores, quizzes, and exam results</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Class and Assessment</CardTitle>
          <CardDescription>Choose the class and the assessment for which you want to enter grades.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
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
          </div>
          <div className="space-y-2">
            <Label htmlFor="assessmentSelect">Assessment</Label>
            <Select value={selectedAssessment} onValueChange={setSelectedAssessment} disabled={!selectedClass}>
              <SelectTrigger id="assessmentSelect">
                <SelectValue placeholder="Select an assessment" />
              </SelectTrigger>
              <SelectContent>
                {availableAssessments.map((assessment) => (
                  <SelectItem key={assessment.id} value={assessment.id}>
                    {assessment.name} ({assessment.type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {selectedClass && selectedAssessment && (
        <Card>
          <CardHeader>
            <CardTitle>
              Enter Grades for "{assignmentsAndExams.find((a) => a.id === selectedAssessment)?.name}"
            </CardTitle>
            <CardDescription>Class: {classesData.find((c) => c.id === selectedClass)?.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Roll No.</TableHead>
                  <TableHead className="w-[120px] text-right">Grade (0-100)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentStudentsForClass.length > 0 ? (
                  currentStudentsForClass.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>{student.rollNo}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={studentGrades[student.id] || ""}
                          onChange={(e) => handleGradeChange(student.id, e.target.value)}
                          className="w-24 text-right"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No students found for this class.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <div className="flex justify-end gap-2 mt-4">
              <Button onClick={handleSubmitGrades}>
                <Save className="h-4 w-4 mr-2" />
                Save All Grades
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
