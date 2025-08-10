"use client"

import { User, Phone, MapPin, Calendar, GraduationCap, Users, Award } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface ChildProfileProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

export function ChildProfile({ selectedStudent }: ChildProfileProps) {
  const studentDetails = {
    rollNumber: "2024001",
    dateOfBirth: "2008-05-15",
    bloodGroup: "O+",
    address: "123 Main Street, City, State 12345",
    parentContact: "+1 (555) 123-4567",
    emergencyContact: "+1 (555) 987-6543",
    admissionDate: "2020-04-01",
    house: "Blue House",
    achievements: [
      "Science Fair Winner 2023",
      "Math Olympiad Participant",
      "School Debate Team Captain",
      "Perfect Attendance Award",
    ],
    subjects: [
      { name: "Mathematics", teacher: "Mr. Smith", grade: "A" },
      { name: "English", teacher: "Ms. Johnson", grade: "B+" },
      { name: "Science", teacher: "Dr. Brown", grade: "A-" },
      { name: "History", teacher: "Mrs. Davis", grade: "B" },
      { name: "Physical Education", teacher: "Coach Wilson", grade: "A" },
    ],
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Student Profile</h2>
        <p className="text-muted-foreground">Complete information about {selectedStudent.name}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Basic Information */}
        <Card className="md:col-span-1">
          <CardHeader className="text-center">
            <Avatar className="h-24 w-24 mx-auto">
              <AvatarImage src={selectedStudent.avatar || "/placeholder.svg"} />
              <AvatarFallback className="text-2xl">
                {selectedStudent.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <CardTitle>{selectedStudent.name}</CardTitle>
            <CardDescription>
              {selectedStudent.grade} - {selectedStudent.class}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>Roll No: {studentDetails.rollNumber}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>DOB: {studentDetails.dateOfBirth}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>Blood Group: {studentDetails.bloodGroup}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
                <span>House: {studentDetails.house}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Information */}
        <div className="md:col-span-2 space-y-6">
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Address</label>
                  <div className="flex items-start gap-2 mt-1">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-sm">{studentDetails.address}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Parent Contact</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{studentDetails.parentContact}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Emergency Contact</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{studentDetails.emergencyContact}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Admission Date</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{studentDetails.admissionDate}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Subjects */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Current Subjects
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {studentDetails.subjects.map((subject, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{subject.name}</p>
                      <p className="text-sm text-muted-foreground">Teacher: {subject.teacher}</p>
                    </div>
                    <Badge variant={subject.grade.startsWith("A") ? "default" : "secondary"}>{subject.grade}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Achievements & Awards
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:grid-cols-2">
                {studentDetails.achievements.map((achievement, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 border rounded-lg">
                    <Award className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">{achievement}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
