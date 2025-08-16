"use client"

import { useState, useEffect } from "react"
import { CheckSquare, Users, Search, Check, X, Clock, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"

// Types for real data
interface Student {
  id: number;
  name: string;
  rollNumber: string;
  email: string;
}

interface ClassData {
  classId: number;
  className: string;
  classGrade: string;
  students: Student[];
}

type AttendanceStatus = "present" | "absent" | "late" | null

export function MarkAttendance() {
  const { user, token } = useAuth()
  const [classesData, setClassesData] = useState<ClassData[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [searchTerm, setSearchTerm] = useState("")
  const [attendance, setAttendance] = useState<Record<number, AttendanceStatus>>({})
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch teacher's classes and students
  useEffect(() => {
    const fetchTeacherData = async () => {
      if (!token || !user) return
      
      try {
        setLoading(true)
        apiClient.setToken(token)
        
        // Use Teacher ID 8 which has actual classes and students
        const teacherId = 8
        const response = await apiClient.getTeacherStudents(teacherId)
        
        if (response.success && response.data) {
          setClassesData(response.data)
          // Set default selected class to first available class
          if (response.data.length > 0) {
            setSelectedClass(response.data[0].classId.toString())
          }
        } else {
          setError(response.error || 'Failed to fetch teacher data')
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

  const currentStudents = selectedClass && classesData.length > 0
    ? classesData
        .find(cls => cls.classId.toString() === selectedClass)
        ?.students.filter(
          (student) =>
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()),
        ) || []
    : []

  const handleAttendanceChange = (studentId: number, status: AttendanceStatus) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: status,
    }))
  }

  const handleNoteChange = (studentId: number, note: string) => {
    setNotes((prev) => ({
      ...prev,
      [studentId]: note,
    }))
  }

  const handleSubmitAttendance = async () => {
    if (stats.marked === 0) {
      toast({
        title: "No Attendance Marked",
        description: "Please mark attendance for at least one student before submitting.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      // Prepare attendance data for submission
      const attendanceData = Object.entries(attendance).map(([studentId, status]) => ({
        studentId: parseInt(studentId),
        classId: parseInt(selectedClass),
        date: selectedDate,
        status: status!,
        notes: notes[parseInt(studentId)] || undefined
      }))

      // Submit each attendance record
      console.log('📤 Submitting attendance data:', attendanceData);
      
      const promises = attendanceData.map(record => 
        apiClient.createAttendance(record)
      )

      const results = await Promise.all(promises);
      console.log('📥 Attendance submission results:', results);
      
      const presentCount = Object.values(attendance).filter((status) => status === "present").length
      const absentCount = Object.values(attendance).filter((status) => status === "absent").length
      const lateCount = Object.values(attendance).filter((status) => status === "late").length

      // Show success notification
      toast({
        title: "✅ Attendance Submitted Successfully!",
        description: `Present: ${presentCount}, Absent: ${absentCount}, Late: ${lateCount}`,
        duration: 4000,
        className: "bg-green-50 border-green-200 text-green-800",
      })

      // Clear attendance data after successful submission
      setAttendance({})
      setNotes({})
      
    } catch (error: any) {
      console.error('Attendance submission error:', error)
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      })
      
      let errorMessage = "Failed to submit attendance. Please try again.";
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "❌ Submission Failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const markAllPresent = () => {
    const allPresent = currentStudents.reduce(
      (acc, student) => ({
        ...acc,
        [student.id]: "present" as AttendanceStatus,
      }),
      {},
    )
    setAttendance(allPresent)
  }

  const getAttendanceStats = () => {
    const total = currentStudents.length
    const marked = Object.keys(attendance).length
    const present = Object.values(attendance).filter((status) => status === "present").length
    const absent = Object.values(attendance).filter((status) => status === "absent").length
    const late = Object.values(attendance).filter((status) => status === "late").length

    return { total, marked, present, absent, late }
  }

  const stats = getAttendanceStats()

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
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Classes Available</h3>
          <p className="text-muted-foreground">You don't have any classes assigned yet.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <CheckSquare className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Mark Attendance</h2>
          <p className="text-muted-foreground">Track daily student attendance for your classes</p>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="class-select">Select Class</Label>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a class" />
            </SelectTrigger>
            <SelectContent>
              {classesData.map((classItem) => (
                <SelectItem key={classItem.classId} value={classItem.classId.toString()}>
                  {classItem.classGrade}{classItem.className}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="date-select">Date</Label>
          <Input id="date-select" type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="search">Search Students</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by name or roll number"
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      {selectedClass && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.present}</div>
              <div className="text-sm text-muted-foreground">Present</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.absent}</div>
              <div className="text-sm text-muted-foreground">Absent</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.late}</div>
              <div className="text-sm text-muted-foreground">Late</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">
                {stats.marked}/{stats.total}
              </div>
              <div className="text-sm text-muted-foreground">Marked</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Attendance List */}
      {selectedClass ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Attendance for {classesData.find((c) => c.classId.toString() === selectedClass)?.classGrade}{classesData.find((c) => c.classId.toString() === selectedClass)?.className}</CardTitle>
                <CardDescription>
                  {new Date(selectedDate).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={markAllPresent}>
                  Mark All Present
                </Button>
                <Button onClick={handleSubmitAttendance} disabled={stats.marked === 0 || isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Attendance"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {currentStudents.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={`/placeholder.svg?height=40&width=40`} />
                      <AvatarFallback>
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{student.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {student.rollNumber} • Student
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={attendance[student.id] === "present" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleAttendanceChange(student.id, "present")}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Present
                    </Button>
                    <Button
                      variant={attendance[student.id] === "late" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleAttendanceChange(student.id, "late")}
                    >
                      <Clock className="h-4 w-4 mr-1" />
                      Late
                    </Button>
                    <Button
                      variant={attendance[student.id] === "absent" ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => handleAttendanceChange(student.id, "absent")}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Absent
                    </Button>
                  </div>
                </div>
              ))}

              {currentStudents.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">No students found</div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Select a Class</h3>
            <p className="text-muted-foreground">Choose a class from the dropdown above to start marking attendance</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
