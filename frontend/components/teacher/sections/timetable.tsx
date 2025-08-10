"use client"

import { useState, useEffect, useRef } from "react"
import { Calendar, Clock, MapPin, ChevronLeft, ChevronRight, List, CalendarDays, Calendar as CalendarIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format } from "date-fns"

const teacherSubject = "Mathematics" // Hardcoded for demonstration

const allTimetableData = {
  Monday: [
    { time: "08:00-08:45", subject: "Mathematics", class: "Grade 10A", room: "Room 201", color: "bg-blue-500" },
    { time: "09:00-09:45", subject: "Physics", class: "Grade 11B", room: "Lab 102", color: "bg-green-500" },
    { time: "10:00-10:45", subject: "Free Period", class: "", room: "", color: "bg-gray-300" },
    { time: "11:00-11:45", subject: "Mathematics", class: "Grade 10B", room: "Room 203", color: "bg-blue-500" },
    { time: "14:00-14:45", subject: "Chemistry", class: "Grade 11B", room: "Lab 201", color: "bg-purple-500" },
  ],
  Tuesday: [
    { time: "08:00-08:45", subject: "Physics", class: "Grade 9B", room: "Lab 102", color: "bg-green-500" },
    { time: "09:00-09:45", subject: "Mathematics", class: "Grade 10A", room: "Room 201", color: "bg-blue-500" },
    { time: "10:30-11:15", subject: "Physics", class: "Grade 9B", room: "Lab 102", color: "bg-green-500" },
    { time: "11:00-11:45", subject: "Mathematics", class: "Grade 10B", room: "Room 203", color: "bg-blue-500" },
    { time: "13:00-13:45", subject: "Advanced Physics", class: "Grade 12A", room: "Lab 301", color: "bg-green-600" },
  ],
  Wednesday: [
    { time: "09:00-09:45", subject: "Mathematics", class: "Grade 10A", room: "Room 201", color: "bg-blue-500" },
    { time: "10:00-10:45", subject: "Free Period", class: "", room: "", color: "bg-gray-300" },
    { time: "11:00-11:45", subject: "Chemistry", class: "Grade 11B", room: "Lab 201", color: "bg-purple-500" },
    { time: "14:00-14:45", subject: "Mathematics", class: "Grade 10B", room: "Room 203", color: "bg-blue-500" },
  ],
  Thursday: [
    { time: "08:00-08:45", subject: "Physics", class: "Grade 9B", room: "Lab 102", color: "bg-green-500" },
    { time: "10:30-11:15", subject: "Physics", class: "Grade 9B", room: "Lab 102", color: "bg-green-500" },
    { time: "11:00-11:45", subject: "Mathematics", class: "Grade 10B", room: "Room 203", color: "bg-blue-500" },
    { time: "13:00-13:45", subject: "Advanced Physics", class: "Grade 12A", room: "Lab 301", color: "bg-green-600" },
  ],
  Friday: [
    { time: "08:00-08:45", subject: "Mathematics", class: "Grade 10A", room: "Room 201", color: "bg-blue-500" },
    { time: "09:00-09:45", subject: "Free Period", class: "", room: "", color: "bg-gray-300" },
    { time: "11:00-11:45", subject: "Mathematics", class: "Grade 10B", room: "Room 203", color: "bg-blue-500" },
    { time: "13:00-13:45", subject: "Advanced Physics", class: "Grade 12A", room: "Lab 301", color: "bg-green-600" },
  ],
}

// Filter timetable data based on teacher's subject
const timetableData = Object.fromEntries(
  Object.entries(allTimetableData).map(([day, periods]) => [
    day,
    periods.filter((period) => period.subject === teacherSubject || period.subject === "Free Period"),
  ]),
) as typeof allTimetableData // Cast back to original type for type safety

const subjectStats = [
  { subject: "Mathematics", classes: 2, hours: 10, color: "bg-blue-500" }, // Adjusted for Math only
].filter((s) => s.subject === teacherSubject)

export function Timetable() {
  const [currentWeek, setCurrentWeek] = useState(0)
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar")
  const [today] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  // Calculate the current week offset on component mount
  useEffect(() => {
    const today = new Date()
    const startOfYear = new Date(today.getFullYear(), 0, 1)
    const days = Math.floor((today.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
    const currentWeekOfYear = Math.ceil((days + startOfYear.getDay() + 1) / 7)
    setCurrentWeek(currentWeekOfYear - 1)
  }, [])

  const days = Object.keys(timetableData)
  const currentDate = new Date()
  const weekStart = new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay() + 1 + currentWeek * 7))

  const getDateForDay = (dayIndex: number) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + dayIndex)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const isToday = (dayIndex: number) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + dayIndex)
    return date.toDateString() === today.toDateString()
  }

  const goToToday = () => {
    const today = new Date()
    const startOfYear = new Date(today.getFullYear(), 0, 1)
    const days = Math.floor((today.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
    const currentWeekOfYear = Math.ceil((days + startOfYear.getDay() + 1) / 7)
    setCurrentWeek(currentWeekOfYear - 1)
    setSelectedDate(today)
  }

  const goToSelectedDate = (date: Date | undefined) => {
    if (!date) return
    
    setSelectedDate(date)
    const startOfYear = new Date(date.getFullYear(), 0, 1)
    const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
    const weekOfYear = Math.ceil((days + startOfYear.getDay() + 1) / 7)
    setCurrentWeek(weekOfYear - 1)
    setIsDatePickerOpen(false)
  }

  const getWeekLabel = () => {
    const isCurrentWeek = currentWeek === Math.ceil((new Date().getTime() - new Date(new Date().getFullYear(), 0, 1).getTime()) / (24 * 60 * 60 * 1000 * 7))
    return isCurrentWeek ? "This Week" : `Week ${currentWeek + 1}`
  }

  const totalHours = subjectStats.reduce((sum, s) => sum + s.hours, 0)
  const totalClasses = subjectStats.reduce((sum, s) => sum + s.classes, 0)
  const totalSubjects = subjectStats.length

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <Calendar className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Timetable</h2>
          <p className="text-muted-foreground">View your teaching schedule and manage time slots</p>
        </div>
      </div>

      {/* Enhanced Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setCurrentWeek(currentWeek - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <div className="text-lg font-semibold">
              {weekStart.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
            <div className="text-sm text-muted-foreground">{getWeekLabel()}</div>
          </div>
          <Button variant="outline" size="icon" onClick={() => setCurrentWeek(currentWeek + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          
          {/* Date Picker Button */}
          <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="ml-2">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {selectedDate ? format(selectedDate, "MMM dd, yyyy") : "Select Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={goToSelectedDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "calendar" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("calendar")}
          >
            <CalendarDays className="h-4 w-4 mr-2" />
            Calendar View
          </Button>
          <Button variant={viewMode === "list" ? "default" : "outline"} size="sm" onClick={() => setViewMode("list")}>
            <List className="h-4 w-4 mr-2" />
            List View
          </Button>
        </div>
      </div>

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schedule">Weekly Schedule</TabsTrigger>
          <TabsTrigger value="subjects">Subject Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          {viewMode === "calendar" ? (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              {days.map((day, dayIndex) => (
                <Card key={day} className={`min-h-[500px] ${isToday(dayIndex) ? 'ring-2 ring-primary' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{day}</CardTitle>
                        <CardDescription>{getDateForDay(dayIndex)}</CardDescription>
                      </div>
                      {isToday(dayIndex) && (
                        <Badge variant="default" className="text-xs">
                          Today
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {timetableData[day as keyof typeof timetableData].map((period, index) => (
                      <div key={index} className={`p-3 rounded-lg text-white text-sm ${period.color}`}>
                        <div className="font-semibold flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {period.time}
                        </div>
                        {period.subject !== "Free Period" ? (
                          <>
                            <div className="font-medium">{period.subject}</div>
                            <div className="text-xs opacity-90">{period.class}</div>
                            <div className="flex items-center gap-1 text-xs opacity-90">
                              <MapPin className="h-3 w-3" />
                              {period.room}
                            </div>
                          </>
                        ) : (
                          <div className="font-medium text-gray-600">Free Period</div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Schedule List View</CardTitle>
                <CardDescription>All classes for the week in chronological order</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {days.map((day, dayIndex) => (
                    <div key={day} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-lg border-b pb-2">{day}</h4>
                        {isToday(dayIndex) && (
                          <Badge variant="default" className="text-xs">
                            Today
                          </Badge>
                        )}
                      </div>
                      <div className="grid gap-2">
                        {timetableData[day as keyof typeof timetableData].map((period, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-4">
                              <div className={`w-4 h-4 rounded ${period.color}`}></div>
                              <div>
                                <div className="font-medium">{period.subject}</div>
                                <div className="text-sm text-muted-foreground">{period.class}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">{period.time}</div>
                              <div className="text-sm text-muted-foreground">{period.room}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="subjects">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {subjectStats.map((subject, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded ${subject.color}`}></div>
                    <CardTitle className="text-lg">{subject.subject}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Classes:</span>
                    <Badge variant="secondary">{subject.classes}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Hours/Week:</span>
                    <Badge variant="outline">{subject.hours}h</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Teaching Load Summary</CardTitle>
              <CardDescription>Overview of your weekly teaching commitment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">{totalHours}</div>
                  <div className="text-sm text-muted-foreground">Total Hours/Week</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">{totalClasses}</div>
                  <div className="text-sm text-muted-foreground">Total Classes</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">{totalSubjects}</div>
                  <div className="text-sm text-muted-foreground">Subjects</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
