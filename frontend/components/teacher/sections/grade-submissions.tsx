"use client"

import { useState } from "react"
import { Award, Check, X, Download } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"

const teacherSubject = "Mathematics"

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics" },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics" },
].filter((cls) => cls.subject === teacherSubject)

interface GradeSubmissionsProps {
  assignments?: any[]
}

const submissionsData = {
  "assign-001": [
    {
      id: "sub-001",
      studentName: "Alice Johnson",
      submissionDate: "2025-08-14",
      status: "pending",
      grade: null,
      feedback: null,
      file: "alice_algebra.pdf",
    },
    {
      id: "sub-002",
      studentName: "Bob Smith",
      submissionDate: "2025-08-13",
      status: "graded",
      grade: 85,
      feedback: "Good effort, check problem 3.",
      file: "bob_algebra.pdf",
    },
    {
      id: "sub-003",
      studentName: "Carol Davis",
      submissionDate: "2025-08-14",
      status: "pending",
      grade: null,
      feedback: null,
      file: "carol_algebra.pdf",
    },
  ],
  "assign-002": [
    {
      id: "sub-004",
      studentName: "Ivy Chen",
      submissionDate: "2025-08-19",
      status: "pending",
      grade: null,
      feedback: null,
      file: "ivy_geometry.pdf",
    },
    {
      id: "sub-005",
      studentName: "Jack Brown",
      submissionDate: "2025-08-18",
      status: "pending",
      grade: null,
      feedback: null,
      file: "jack_geometry.pdf",
    },
  ],
  "assign-003": [
    {
      id: "sub-006",
      studentName: "David Wilson",
      submissionDate: "2025-08-09",
      status: "graded",
      grade: 92,
      feedback: "Excellent work!",
      file: "david_calculus.pdf",
    },
  ],
}

export function GradeSubmissions({ assignments = [] }: GradeSubmissionsProps) {
  const [selectedClass, setSelectedClass] = useState(classesData[0]?.id || "")
  const [selectedAssignment, setSelectedAssignment] = useState("")
  const [currentSubmissions, setCurrentSubmissions] = useState<any[]>([])
  const [gradingSubmission, setGradingSubmission] = useState<any | null>(null)
  const [gradeInput, setGradeInput] = useState<string>("")
  const [feedbackInput, setFeedbackInput] = useState<string>("")

  const handleClassChange = (classId: string) => {
    setSelectedClass(classId)
    setSelectedAssignment("") // Reset assignment when class changes
    setCurrentSubmissions([])
    setGradingSubmission(null)
  }

  const handleAssignmentChange = (assignmentId: string) => {
    setSelectedAssignment(assignmentId)
    setCurrentSubmissions(submissionsData[assignmentId as keyof typeof submissionsData] || [])
    setGradingSubmission(null)
  }

  const handleGradeSubmission = (submission: any) => {
    setGradingSubmission(submission)
    setGradeInput(submission.grade ? String(submission.grade) : "")
    setFeedbackInput(submission.feedback || "")
  }

  const handleSaveGrade = () => {
    if (!gradingSubmission) return

    const newGrade = Number.parseInt(gradeInput)
    if (isNaN(newGrade) || newGrade < 0 || newGrade > 100) {
      toast({
        title: "Invalid Grade",
        description: "Please enter a valid grade between 0 and 100.",
        variant: "destructive",
      })
      return
    }

    const updatedSubmissions = currentSubmissions.map((sub) =>
      sub.id === gradingSubmission.id ? { ...sub, grade: newGrade, feedback: feedbackInput, status: "graded" } : sub,
    )
    setCurrentSubmissions(updatedSubmissions)

    // Update mock data (in a real app, this would be an API call)
    if (submissionsData[selectedAssignment as keyof typeof submissionsData]) {
      submissionsData[selectedAssignment as keyof typeof submissionsData] = updatedSubmissions
    }

    toast({
      title: "Grade Saved",
      description: `Grade ${newGrade} for ${gradingSubmission.studentName} saved.`,
    })
    setGradingSubmission(null)
    setGradeInput("")
    setFeedbackInput("")
  }

  // Filter assignments for the selected class
  const classAssignments = assignments.filter(assignment => assignment.classId === selectedClass)

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <Award className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Grade Submissions</h2>
          <p className="text-muted-foreground">Review and grade submitted assignments, leave feedback for students</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Assignment to Grade</CardTitle>
          <CardDescription>Choose a class and assignment to view submissions.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="classSelect">Class</Label>
            <Select value={selectedClass} onValueChange={handleClassChange}>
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
            <Label htmlFor="assignmentSelect">Assignment</Label>
            <Select value={selectedAssignment} onValueChange={handleAssignmentChange} disabled={!selectedClass}>
              <SelectTrigger id="assignmentSelect">
                <SelectValue placeholder="Select an assignment" />
              </SelectTrigger>
              <SelectContent>
                {classAssignments.map((assign) => (
                  <SelectItem key={assign.id} value={assign.id}>
                    {assign.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {selectedAssignment && (
        <Card>
          <CardHeader>
            <CardTitle>Submissions for "{classAssignments.find((a) => a.id === selectedAssignment)?.title}"</CardTitle>
            <CardDescription>
              {currentSubmissions.filter((s) => s.status === "pending").length} pending submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentSubmissions.length > 0 ? (
                  currentSubmissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="font-medium">{submission.studentName}</TableCell>
                      <TableCell>{submission.submissionDate}</TableCell>
                      <TableCell>
                        <Badge variant={submission.status === "pending" ? "destructive" : "secondary"}>
                          {submission.status === "pending" ? "Pending" : "Graded"}
                        </Badge>
                      </TableCell>
                      <TableCell>{submission.grade !== null ? submission.grade : "-"}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="mr-1">
                          <Download className="h-4 w-4" />
                          <span className="sr-only">Download Submission</span>
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleGradeSubmission(submission)}>
                          {submission.status === "pending" ? "Grade" : "Edit Grade"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No submissions for this assignment yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {gradingSubmission && (
        <Card>
          <CardHeader>
            <CardTitle>Grade Submission: {gradingSubmission.studentName}</CardTitle>
            <CardDescription>
              Assignment: {classAssignments.find((a) => a.id === selectedAssignment)?.title}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gradeInput">Grade (0-100)</Label>
              <Input
                id="gradeInput"
                type="number"
                min="0"
                max="100"
                value={gradeInput}
                onChange={(e) => setGradeInput(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedbackInput">Feedback (Optional)</Label>
              <Textarea
                id="feedbackInput"
                rows={4}
                value={feedbackInput}
                onChange={(e) => setFeedbackInput(e.target.value)}
                placeholder="Provide constructive feedback..."
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSaveGrade}>
                <Check className="h-4 w-4 mr-2" />
                Save Grade
              </Button>
              <Button variant="outline" onClick={() => setGradingSubmission(null)}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
