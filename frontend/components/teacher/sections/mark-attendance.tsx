"use client"

import { useState } from "react"
import { CheckSquare, Users, Search, Check, X, Clock } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"

const teacherSubject = "Mathematics" // Hardcoded for demonstration

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics", students: 28 },
  { id: "9B", name: "Grade 9B - Physics", subject: "Physics", students: 25 },
  { id: "11B", name: "Grade 11B - Chemistry", subject: "Chemistry", students: 22 },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics", students: 30 },
  { id: "12A", name: "Grade 12A - Advanced Physics", subject: "Physics", students: 18 },
].filter((cls) => cls.subject === teacherSubject) // Filter classes by teacher's subject

const studentsData = {
  "10A": [
    { id: 1, name: "Alice Johnson", rollNo: "10A001", attendance: 95 },
    { id: 2, name: "Bob Smith", rollNo: "10A002", attendance: 88 },
    { id: 3, name: "Carol Davis", rollNo: "10A003", attendance: 92 },
    { id: 4, name: "David Wilson", rollNo: "10A004", attendance: 85 },
    { id: 5, name: "Emma Brown", rollNo: "10A005", attendance: 98 },
    { id: 6, name: "Frank Miller", rollNo: "10A006", attendance: 90 },
    { id: 7, name: "Grace Lee", rollNo: "10A007", attendance: 87 },
    { id: 8, name: "Henry Taylor", rollNo: "10A008", attendance: 93 },
  ],
  "10B": [
    // Added students for 10B Math
    { id: 9, name: "Ivy Chen", rollNo: "10B001", attendance: 89 },
    { id: 10, name: "Jack Brown", rollNo: "10B002", attendance: 91 },
    { id: 11, name: "Kelly Green", rollNo: "10B003", attendance: 86 },
    { id: 12, name: "Leo White", rollNo: "10B004", attendance: 94 },
  ],
}

type AttendanceStatus = "present" | "absent" | "late" | null

export function MarkAttendance() {
  const [selectedClass, setSelectedClass] = useState<string>(classesData[0]?.id || "") // Default to first math class
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [searchTerm, setSearchTerm] = useState("")
  const [attendance, setAttendance] = useState<Record<number, AttendanceStatus>>({})
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const currentStudents =
    selectedClass && studentsData[selectedClass as keyof typeof studentsData]
      ? studentsData[selectedClass as keyof typeof studentsData].filter(
          (student) =>
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.rollNo.toLowerCase().includes(searchTerm.toLowerCase()),
        )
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
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500))
      
      const presentCount = Object.values(attendance).filter((status) => status === "present").length
      const absentCount = Object.values(attendance).filter((status) => status === "absent").length
      const lateCount = Object.values(attendance).filter((status) => status === "late").length

      // Show success notification in bottom-left corner
      toast({
        title: "✅ Attendance Submitted Successfully!",
        description: `Present: ${presentCount}, Absent: ${absentCount}, Late: ${lateCount}`,
        duration: 4000,
        className: "bg-green-50 border-green-200 text-green-800",
      })

      // Clear attendance data after successful submission
      setAttendance({})
      setNotes({})
      
    } catch (error) {
      toast({
        title: "❌ Submission Failed",
        description: "Failed to submit attendance. Please try again.",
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
                <SelectItem key={classItem.id} value={classItem.id}>
                  {classItem.name}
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
                <CardTitle>Attendance for {classesData.find((c) => c.id === selectedClass)?.name}</CardTitle>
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
                        {student.rollNo} • {student.attendance}% attendance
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
