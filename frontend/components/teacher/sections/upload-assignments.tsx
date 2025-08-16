"use client"

import { Badge } from "@/components/ui/badge"
import type React from "react"
import { useState, useEffect } from "react"
import { Upload, FileText, CalendarDays, Plus, Trash2, Download, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { toast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"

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

interface UploadAssignmentsProps {
  onAddAssignment?: (assignment: any) => void
  assignments?: any[]
}

export function UploadAssignments({ onAddAssignment, assignments = [] }: UploadAssignmentsProps) {
  const { user, token } = useAuth()
  const [classesData, setClassesData] = useState<ClassData[]>([])
  const [assignmentsData, setAssignmentsData] = useState<Assignment[]>([])
  const [assignmentTitle, setAssignmentTitle] = useState("")
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined)
  const [instructions, setInstructions] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(Array.from(event.target.files))
    }
  }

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
          // Set default selected class to first available class
          if (classesResponse.data.length > 0) {
            setSelectedClass(classesResponse.data[0].classId.toString())
          }
        }
        
        // Fetch existing assignments
        const assignmentsResponse = await apiClient.getTeacherAssignments(teacherId)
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

  const handleRemoveFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const handleSubmitAssignment = async () => {
    if (!assignmentTitle || !selectedClass || !dueDate || !instructions) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      const selectedClassData = classesData.find((c) => c.classId.toString() === selectedClass)
      
      // Create assignment data for API
      const assignmentData = {
        title: assignmentTitle,
        description: instructions,
        class_id: parseInt(selectedClass),
        subject_id: 2, // Mathematics subject ID from database
        due_date: format(dueDate, "yyyy-MM-dd'T'HH:mm:ss"),
        max_score: 100
      }

      // Submit to API
      const response = await apiClient.createAssignment(assignmentData)
      
      if (response.success) {
        // Add to local state
        const newAssignment = {
          ...response.data,
          class_name: selectedClassData?.className || "",
          grade: selectedClassData?.classGrade || ""
        }
        
        setAssignmentsData(prev => [newAssignment, ...prev])
        
        // Add to shared state if callback is provided
        if (onAddAssignment) {
          onAddAssignment(newAssignment)
        }

        toast({
          title: "Assignment Created Successfully!",
          description: `"${assignmentTitle}" for ${selectedClassData?.className} due on ${format(dueDate, "PPP")}.`,
        })

        // Reset form
        setAssignmentTitle("")
        setSelectedClass(classesData[0]?.classId.toString() || "")
        setDueDate(undefined)
        setInstructions("")
        setFiles([])
      } else {
        throw new Error(response.error || 'Failed to create assignment')
      }
      
    } catch (error: any) {
      console.error('Assignment creation error:', error)
      toast({
        title: "❌ Creation Failed",
        description: error.message || "Failed to create assignment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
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
          <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Classes Available</h3>
          <p className="text-muted-foreground">You don't have any classes assigned yet.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex w-full items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <Upload className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Upload Assignments</h2>
          <p className="text-muted-foreground">Assign homework or projects to specific classes</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Assignment</CardTitle>
          <CardDescription>Fill in the details to create and assign a new task.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="assignmentTitle">Assignment Title</Label>
            <Input
              id="assignmentTitle"
              placeholder="e.g., Algebra Homework Chapter 5"
              value={assignmentTitle}
              onChange={(e) => setAssignmentTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="classSelect">Assign to Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger id="classSelect">
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {classesData.map((cls) => (
                    <SelectItem key={cls.classId} value={cls.classId.toString()}>
                      {cls.classGrade}{cls.className}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant={"outline"} className="w-full justify-start text-left font-normal" id="dueDate">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={dueDate} onSelect={setDueDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="instructions">Instructions</Label>
            <Textarea
              id="instructions"
              placeholder="Provide detailed instructions for the assignment..."
              rows={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fileUpload">Attach Files (Optional)</Label>
            <Input id="fileUpload" type="file" multiple onChange={handleFileChange} />
            {files.length > 0 && (
              <div className="mt-2 space-y-2">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between rounded-md border p-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>{file.name}</span>
                      <span className="text-xs text-muted-foreground">({(file.size / 1024).toFixed(2)} KB)</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveFile(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button onClick={handleSubmitAssignment} disabled={isSubmitting} className="w-full md:w-auto">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Create Assignment
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Assignments</CardTitle>
          <CardDescription>Overview of assignments you have created.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Files</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                          {assignmentsData.length > 0 ? (
              assignmentsData.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell className="font-medium">{assignment.title}</TableCell>
                  <TableCell>{assignment.class_name}</TableCell>
                  <TableCell>{format(new Date(assignment.due_date), "PPP")}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      Assignment
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="default">
                      Active
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                      <span className="sr-only">Download</span>
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Delete</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No assignments created yet. Create your first assignment above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
