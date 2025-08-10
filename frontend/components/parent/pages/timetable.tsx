"use client"

import { Clock, Calendar, MapPin } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface TimetableProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

const timetableData = {
  Monday: [
    { time: "08:00 - 08:45", subject: "Mathematics", teacher: "Mr. Smith", room: "Room 101" },
    { time: "08:45 - 09:30", subject: "English", teacher: "Ms. Johnson", room: "Room 205" },
    { time: "09:30 - 10:15", subject: "Science", teacher: "Dr. Brown", room: "Lab 1" },
    { time: "10:15 - 10:30", subject: "Break", teacher: "", room: "" },
    { time: "10:30 - 11:15", subject: "History", teacher: "Mrs. Davis", room: "Room 301" },
    { time: "11:15 - 12:00", subject: "Physical Education", teacher: "Coach Wilson", room: "Gym" },
  ],
  Tuesday: [
    { time: "08:00 - 08:45", subject: "Science", teacher: "Dr. Brown", room: "Lab 1" },
    { time: "08:45 - 09:30", subject: "Mathematics", teacher: "Mr. Smith", room: "Room 101" },
    { time: "09:30 - 10:15", subject: "Art", teacher: "Ms. Garcia", room: "Art Room" },
    { time: "10:15 - 10:30", subject: "Break", teacher: "", room: "" },
    { time: "10:30 - 11:15", subject: "English", teacher: "Ms. Johnson", room: "Room 205" },
    { time: "11:15 - 12:00", subject: "Music", teacher: "Mr. Taylor", room: "Music Room" },
  ],
  Wednesday: [
    { time: "08:00 - 08:45", subject: "History", teacher: "Mrs. Davis", room: "Room 301" },
    { time: "08:45 - 09:30", subject: "Mathematics", teacher: "Mr. Smith", room: "Room 101" },
    { time: "09:30 - 10:15", subject: "English", teacher: "Ms. Johnson", room: "Room 205" },
    { time: "10:15 - 10:30", subject: "Break", teacher: "", room: "" },
    { time: "10:30 - 11:15", subject: "Science", teacher: "Dr. Brown", room: "Lab 1" },
    { time: "11:15 - 12:00", subject: "Computer Science", teacher: "Mr. Lee", room: "Computer Lab" },
  ],
  Thursday: [
    { time: "08:00 - 08:45", subject: "English", teacher: "Ms. Johnson", room: "Room 205" },
    { time: "08:45 - 09:30", subject: "Science", teacher: "Dr. Brown", room: "Lab 1" },
    { time: "09:30 - 10:15", subject: "Mathematics", teacher: "Mr. Smith", room: "Room 101" },
    { time: "10:15 - 10:30", subject: "Break", teacher: "", room: "" },
    { time: "10:30 - 11:15", subject: "Physical Education", teacher: "Coach Wilson", room: "Gym" },
    { time: "11:15 - 12:00", subject: "History", teacher: "Mrs. Davis", room: "Room 301" },
  ],
  Friday: [
    { time: "08:00 - 08:45", subject: "Mathematics", teacher: "Mr. Smith", room: "Room 101" },
    { time: "08:45 - 09:30", subject: "Art", teacher: "Ms. Garcia", room: "Art Room" },
    { time: "09:30 - 10:15", subject: "English", teacher: "Ms. Johnson", room: "Room 205" },
    { time: "10:15 - 10:30", subject: "Break", teacher: "", room: "" },
    { time: "10:30 - 11:15", subject: "Science", teacher: "Dr. Brown", room: "Lab 1" },
    { time: "11:15 - 12:00", subject: "Library Period", teacher: "Ms. White", room: "Library" },
  ],
}

export function Timetable({ selectedStudent }: TimetableProps) {
  const days = Object.keys(timetableData) as Array<keyof typeof timetableData>
  const currentDay = new Date().toLocaleDateString("en-US", { weekday: "long" })

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Class Timetable</h2>
        <p className="text-muted-foreground">
          Weekly schedule for {selectedStudent.name} - {selectedStudent.grade}
        </p>
      </div>

      <div className="grid gap-6">
        {days.map((day) => (
          <Card key={day} className={currentDay === day ? "border-primary" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {day}
                {currentDay === day && <Badge>Today</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {timetableData[day].map((period, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      period.subject === "Break" ? "bg-muted/50" : "bg-background"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm font-medium min-w-[120px]">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {period.time}
                      </div>
                      <div>
                        <p className="font-medium">{period.subject}</p>
                        {period.teacher && <p className="text-sm text-muted-foreground">Teacher: {period.teacher}</p>}
                      </div>
                    </div>
                    {period.room && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {period.room}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
