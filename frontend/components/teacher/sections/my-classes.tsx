"use client"

import { useState } from "react"
import { Users, Search, Filter, MoreHorizontal, UserPlus, Mail, Phone } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const teacherSubject = "Mathematics" // Hardcoded for demonstration

const classesData = [
  {
    id: "10A",
    name: "Grade 10A - Mathematics",
    subject: "Mathematics",
    students: 28,
    schedule: "Mon, Wed, Fri - 9:00 AM",
    room: "Room 201",
    performance: 85,
  },
  {
    id: "9B",
    name: "Grade 9B - Physics",
    subject: "Physics",
    students: 25,
    schedule: "Tue, Thu - 10:30 AM",
    room: "Lab 102",
    performance: 78,
  },
  {
    id: "11B",
    name: "Grade 11B - Chemistry",
    subject: "Chemistry",
    students: 22,
    schedule: "Mon, Wed - 2:00 PM",
    room: "Lab 201",
    performance: 92,
  },
  {
    id: "10B",
    name: "Grade 10B - Mathematics",
    subject: "Mathematics",
    students: 30,
    schedule: "Tue, Thu, Fri - 11:00 AM",
    room: "Room 203",
    performance: 81,
  },
  {
    id: "12A",
    name: "Grade 12A - Advanced Physics",
    subject: "Physics",
    students: 18,
    schedule: "Daily - 1:00 PM",
    room: "Lab 301",
    performance: 88,
  },
].filter((cls) => cls.subject === teacherSubject) // Filter classes by teacher's subject

const studentsData = {
  "10A": [
    { id: 1, name: "Alice Johnson", email: "alice.j@student.edu", phone: "555-0101", attendance: 95, grade: "A" },
    { id: 2, name: "Bob Smith", email: "bob.s@student.edu", phone: "555-0102", attendance: 88, grade: "B+" },
    { id: 3, name: "Carol Davis", email: "carol.d@student.edu", phone: "555-0103", attendance: 92, grade: "A-" },
    { id: 4, name: "David Wilson", email: "david.w@student.edu", phone: "555-0104", attendance: 85, grade: "B" },
    { id: 5, name: "Emma Brown", email: "emma.b@student.edu", phone: "555-0105", attendance: 98, grade: "A+" },
    { id: 6, name: "Frank Miller", email: "frank.m@student.edu", phone: "555-0106", attendance: 90, grade: "A-" },
    { id: 7, name: "Grace Lee", email: "grace.l@student.edu", phone: "555-0107", attendance: 87, grade: "B+" },
    { id: 8, name: "Henry Taylor", email: "henry.t@student.edu", phone: "555-0108", attendance: 93, grade: "A" },
  ],
  "10B": [
    // Added students for 10B Math
    { id: 9, name: "Ivy Chen", email: "ivy.c@student.edu", phone: "555-0109", attendance: 89, grade: "B" },
    { id: 10, name: "Jack Brown", email: "jack.b@student.edu", phone: "555-0110", attendance: 91, grade: "A-" },
    { id: 11, name: "Kelly Green", email: "kelly.g@student.edu", phone: "555-0111", attendance: 86, grade: "B+" },
    { id: 12, name: "Leo White", email: "leo.w@student.edu", phone: "555-0112", attendance: 94, grade: "A" },
  ],
}

export function MyClasses() {
  const [selectedClass, setSelectedClass] = useState<string | null>(classesData[0]?.id || null) // Default to first math class
  const [searchTerm, setSearchTerm] = useState("")

  const filteredStudents =
    selectedClass && studentsData[selectedClass as keyof typeof studentsData]
      ? studentsData[selectedClass as keyof typeof studentsData].filter((student) =>
          student.name.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      : []

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <Users className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">My Classes</h2>
          <p className="text-muted-foreground">Manage your assigned classes and students</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Class Overview</TabsTrigger>
          <TabsTrigger value="students">Student Management</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classesData.map((classItem) => (
              <Card key={classItem.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{classItem.name}</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Edit Class</DropdownMenuItem>
                        <DropdownMenuItem>Export List</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardDescription>{classItem.schedule}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Students:</span>
                    <Badge variant="secondary">{classItem.students}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Room:</span>
                    <span>{classItem.room}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Performance:</span>
                    <Badge variant={classItem.performance >= 85 ? "default" : "secondary"}>
                      {classItem.performance}%
                    </Badge>
                  </div>
                  <Button
                    className="w-full bg-transparent"
                    variant="outline"
                    onClick={() => setSelectedClass(classItem.id)}
                  >
                    Manage Students
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Student Management</CardTitle>
                  <CardDescription>
                    {selectedClass ? `Managing students in ${selectedClass}` : "Select a class to manage students"}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button size="sm">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Student
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Class Selection */}
              <div className="flex gap-2 flex-wrap">
                {classesData.map((classItem) => (
                  <Button
                    key={classItem.id}
                    variant={selectedClass === classItem.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedClass(classItem.id)}
                  >
                    {classItem.id}
                  </Button>
                ))}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Students Table */}
              {selectedClass && filteredStudents.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Attendance</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={`/placeholder.svg?height=32&width=32`} />
                              <AvatarFallback>
                                {student.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{student.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Mail className="h-3 w-3" />
                              {student.email}
                            </div>
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="h-3 w-3" />
                              {student.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={student.attendance >= 90 ? "default" : "secondary"}>
                            {student.attendance}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{student.grade}</Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem>View Profile</DropdownMenuItem>
                              <DropdownMenuItem>Send Message</DropdownMenuItem>
                              <DropdownMenuItem>View Grades</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {selectedClass ? "No students found" : "Select a class to view students"}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
