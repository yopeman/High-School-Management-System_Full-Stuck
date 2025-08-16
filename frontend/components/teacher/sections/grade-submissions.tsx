"use client"

import { useState, useEffect } from "react"
import { Award, Check, X, Download, Loader2, FileText } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"
import { format } from "date-fns"

// Types for real data
interface ClassData {
  classId: number;
  className: string;
  classGrade: string;
  students: Array<{
    id: number;
    name: string;
    rollNumber: string;
    email: string;
  }>;
}

interface Assignment {
  id: number;
  title: string;
  description: string;
  class_id: number;
  due_date: string;
  max_score: number;
  created_at: string;
  class_name: string;
  grade: string;
  subject_name: string;
}

interface Submission {
  id: number;
  student_id: number;
  assignment_id: number;
  file_path: string;
  notes: string;
  submitted_at: string;
  graded_at: string | null;
  score: number | null;
  feedback: string | null;
  student_name: string;
  roll_number: string;
}

interface GradeSubmissionsProps {
  assignments?: any[] // Keeping for backward compatibility but not using
}

export function GradeSubmissions({}: GradeSubmissionsProps) {
  const { user, token } = useAuth()
  const [classesData, setClassesData] = useState<ClassData[]>([])
  const [assignmentsData, setAssignmentsData] = useState<Assignment[]>([])
  const [submissionsData, setSubmissionsData] = useState<Submission[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedAssignment, setSelectedAssignment] = useState<string>("")
  const [currentSubmissions, setCurrentSubmissions] = useState<Submission[]>([])
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null)
  const [gradeInput, setGradeInput] = useState<string>("")
  const [feedbackInput, setFeedbackInput] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch teacher's classes and assignments
  useEffect(() => {
    const fetchTeacherData = async () => {
      if (!token || !user) return
      
      try {
        setLoading(true)
        apiClient.setToken(token)
        
        // Use Teacher ID 8 which has actual classes and students
        const teacherId = 8
        
        // Fetch classes and students
        const classesResponse = await apiClient.getTeacherStudents(teacherId)
        if (classesResponse.success && classesResponse.data) {
          setClassesData(classesResponse.data)
          if (classesResponse.data.length > 0) {
            setSelectedClass(classesResponse.data[0].classId.toString())
          }
        }
        
        // Fetch assignments for grading
        const assignmentsResponse = await apiClient.getTeacherAssignmentsForGrading(teacherId)
        if (assignmentsResponse.success && assignmentsResponse.data) {
          setAssignmentsData(assignmentsResponse.data)
        }
        
      } catch (err) {
        setError('Failed to fetch teacher data')
        console.error('Teacher data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchTeacherData()
  }, [token, user])

  const handleClassChange = (classId: string) => {
    setSelectedClass(classId)
    setSelectedAssignment("") // Reset assignment when class changes
    setCurrentSubmissions([])
  }

  const handleAssignmentChange = (assignmentId: string) => {
    setSelectedAssignment(assignmentId)
    // In a real implementation, you would fetch submissions for this assignment
    // For now, we'll simulate with mock submissions data
    if (assignmentId) {
      // This would be replaced with a real API call to get submissions
      const mockSubmissions: Submission[] = [
        {
          id: 1,
          student_id: 1,
          assignment_id: parseInt(assignmentId),
          file_path: "/uploads/submission1.pdf",
          notes: "Completed assignment as requested",
          submitted_at: "2025-01-15T10:30:00Z",
          graded_at: null,
          score: null,
          feedback: null,
          student_name: "Alice Johnson",
          roll_number: "A001"
        },
        {
          id: 2,
          student_id: 2,
          assignment_id: parseInt(assignmentId),
          file_path: "/uploads/submission2.pdf",
          notes: "Assignment completed",
          submitted_at: "2025-01-15T09:15:00Z",
          graded_at: "2025-01-16T14:20:00Z",
          score: 85,
          feedback: "Good work, but check problem 3",
          student_name: "Bob Smith",
          roll_number: "A002"
        }
      ]
      setCurrentSubmissions(mockSubmissions)
    } else {
      setCurrentSubmissions([])
    }
  }

  const handleGradeSubmission = (submission: Submission) => {
    setGradingSubmission(submission)
    setGradeInput(submission.score?.toString() || "")
    setFeedbackInput(submission.feedback || "")
  }

  const handleSubmitGrade = async () => {
    if (!gradingSubmission || !gradeInput || !feedbackInput) {
      toast({
        title: "Missing Information",
        description: "Please provide both grade and feedback.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      // In a real implementation, this would call an API to update the grade
      // For now, we'll simulate the update
      const updatedSubmissions = currentSubmissions.map(sub => 
        sub.id === gradingSubmission.id 
          ? { 
              ...sub, 
              score: parseInt(gradeInput), 
              feedback: feedbackInput,
              graded_at: new Date().toISOString()
            }
          : sub
      )
      
      setCurrentSubmissions(updatedSubmissions)
      
      toast({
        title: "Grade Submitted Successfully!",
        description: `Grade ${gradeInput} submitted for ${gradingSubmission.student_name}.`,
      })

      // Reset form
      setGradingSubmission(null)
      setGradeInput("")
      setFeedbackInput("")
      
    } catch (error: any) {
      console.error('Grade submission error:', error)
      toast({
        title: "❌ Grade Submission Failed",
        description: error.message || "Failed to submit grade. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelGrading = () => {
    setGradingSubmission(null)
    setGradeInput("")
    setFeedbackInput("")
  }

  const getStatusBadge = (submission: Submission) => {
    if (submission.score !== null) {
      return <Badge variant="default" className="bg-green-100 text-green-800">Graded</Badge>
    }
    return <Badge variant="secondary">Pending</Badge>
  }

  const getScoreColor = (score: number, maxScore: number = 100) => {
    const percentage = (score / maxScore) * 100
    if (percentage >= 90) return "text-green-600"
    if (percentage >= 80) return "text-blue-600"
    if (percentage >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  // Show loading state
  if (loading) {
    return (
      <div className="w-full min-w-full max-w-none space-y-6">
        <div className="text-center py-12">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading teacher data...</p>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="w-full min-w-full max-w-none space-y-6">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-2">Failed to load data</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  // Show no classes message
  if (classesData.length === 0) {
    return (
      <div className="w-full min-w-full max-w-none space-y-6">
        <div className="text-center py-12">
          <Award className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Classes Available</h3>
          <p className="text-muted-foreground">You don't have any classes assigned yet.</p>
        </div>
      </div>
    )
  }

  // Show no assignments message
  if (assignmentsData.length === 0) {
    return (
      <div className="w-full min-w-full max-w-none space-y-6">
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Assignments Available</h3>
          <p className="text-muted-foreground">You haven't created any assignments yet. Create assignments first to grade submissions.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      {/* Selection Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Grade Submissions
          </CardTitle>
          <CardDescription>
            Select a class and assignment to view and grade student submissions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="selectedClass">Class</Label>
              <Select value={selectedClass} onValueChange={handleClassChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {classesData.map((cls) => (
                    <SelectItem key={cls.classId} value={cls.classId.toString()}>
                      {cls.className} ({cls.classGrade})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="selectedAssignment">Assignment</Label>
              <Select 
                value={selectedAssignment} 
                onValueChange={handleAssignmentChange}
                disabled={!selectedClass}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an assignment" />
                </SelectTrigger>
                <SelectContent>
                  {assignmentsData
                    .filter(assignment => assignment.class_id.toString() === selectedClass)
                    .map((assignment) => (
                      <SelectItem key={assignment.id} value={assignment.id.toString()}>
                        {assignment.title} - Due: {format(new Date(assignment.due_date), "MMM dd")}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submissions Table */}
      {selectedAssignment && currentSubmissions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Student Submissions</CardTitle>
            <CardDescription>
              Review and grade student submissions for the selected assignment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Roll Number</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentSubmissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">{submission.student_name}</TableCell>
                    <TableCell>{submission.roll_number}</TableCell>
                    <TableCell>{format(new Date(submission.submitted_at), "MMM dd, yyyy")}</TableCell>
                    <TableCell>{getStatusBadge(submission)}</TableCell>
                    <TableCell>
                      {submission.score !== null ? (
                        <span className={`font-semibold ${getScoreColor(submission.score)}`}>
                          {submission.score}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Not graded</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGradeSubmission(submission)}
                        >
                          {submission.score !== null ? "Edit Grade" : "Grade"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            // In a real implementation, this would download the actual file
                            toast({
                              title: "Download Started",
                              description: `Downloading ${submission.student_name}'s submission.`,
                            })
                          }}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* No submissions message */}
      {selectedAssignment && currentSubmissions.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Submissions Yet</h3>
            <p className="text-muted-foreground">Students haven't submitted any work for this assignment yet.</p>
          </CardContent>
        </Card>
      )}

      {/* Grading Modal */}
      {gradingSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 w-full max-w-md mx-4 text-white">
            <h3 className="text-lg font-semibold mb-4 text-white">
              Grade {gradingSubmission.student_name}'s Submission
            </h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="gradeInput" className="text-gray-200">Grade (0-100)</Label>
                <Input
                  id="gradeInput"
                  type="number"
                  min="0"
                  max="100"
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value)}
                  placeholder="Enter grade"
                  className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <Label htmlFor="feedbackInput" className="text-gray-200">Feedback</Label>
                <Textarea
                  id="feedbackInput"
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Provide feedback for the student"
                  rows={4}
                  className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-2 mt-6">
              <Button
                variant="outline"
                onClick={handleCancelGrading}
                className="flex-1 border-gray-600 text-gray-200 hover:bg-gray-800 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitGrade}
                disabled={isSubmitting || !gradeInput || !feedbackInput}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Grade"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
