"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Users, Calendar, Award, FileText, Clock, CheckSquare, Upload } from "lucide-react"

interface DashboardContentProps {
  onNavigate?: (section: string) => void
}

export function DashboardContent({ onNavigate }: DashboardContentProps) {
  const teacherSubject = "Mathematics" // Hardcoded for demonstration

  const quickActions = [
    {
      title: "Mark Attendance",
      description: "Daily student attendance tracking",
      icon: CheckSquare,
      color: "bg-green-500",
      badge: null,
      section: "attendance"
    },
    {
      title: "Upload Assignments",
      description: "Assign homework to classes",
      icon: Upload,
      color: "bg-blue-500",
      badge: null,
      section: "assignments"
    },
    {
      title: "Grade Submissions",
      description: "Review submitted work",
      icon: Award,
      color: "bg-orange-500",
      badge: 8,
      section: "grade-submissions"
    },
  ]

  const handleQuickActionClick = (section: string) => {
    if (onNavigate) {
      onNavigate(section)
    }
  }

  const recentActivity = [
    { action: "Graded Math Assignment #3", time: "2 hours ago", class: "Grade 10A" },
    { action: "Posted announcement about exam", time: "4 hours ago", class: "Grade 9B" },
    { action: "Uploaded Science notes", time: "1 day ago", class: "Grade 10A" },
    { action: "Marked attendance", time: "1 day ago", class: "Grade 9B" },
  ].filter(
    (activity) =>
      activity.action.includes(teacherSubject.slice(0, 4)) ||
      activity.class.includes("10A") ||
      activity.class.includes("10B"),
  ) // Filter for relevant activities

  const upcomingClasses = [
    { subject: "Mathematics", class: "Grade 10A", time: "09:00 AM", duration: "45 min" },
    { subject: "Mathematics", class: "Grade 10B", time: "11:00 AM", duration: "45 min" },
  ].filter((cls) => cls.subject === teacherSubject) // Filter by teacher's subject

  const classPerformanceData = [
    {
      className: "Grade 10A - Mathematics",
      subject: "Mathematics",
      performance: 85,
    },
    {
      className: "Grade 10B - Mathematics",
      subject: "Mathematics",
      performance: 78,
    },
  ].filter((cls) => cls.subject === teacherSubject) // Filter by teacher's subject

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      {/* Welcome Section */}
      <div>
        <h2 className="text-3xl font-bold mb-2">Good morning, John! 👋</h2>
        <p className="text-muted-foreground">Here's what's happening in your classes today.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">58</p> {/* Adjusted for Math classes */}
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Classes Today</p>
                <p className="text-2xl font-bold">{upcomingClasses.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Grades</p>
                <p className="text-2xl font-bold">8</p>
              </div>
              <Award className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">New Submissions</p>
                <p className="text-2xl font-bold">5</p>
              </div>
              <FileText className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <Card
              key={index}
              className="group hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-105 hover:bg-muted/50"
              onClick={() => handleQuickActionClick(action.section)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${action.color}`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center gap-2">
                    {action.badge && <Badge variant="destructive">{action.badge}</Badge>}
                    <div className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                      →
                    </div>
                  </div>
                </div>
                <h4 className="font-semibold mb-2">{action.title}</h4>
                <p className="text-sm text-muted-foreground">{action.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Classes */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Today's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingClasses.map((cls, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">{cls.subject}</p>
                    <p className="text-sm text-muted-foreground">{cls.class}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{cls.time}</p>
                    <p className="text-xs text-muted-foreground">{cls.duration}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-950"
                >
                  <div>
                    <p className="font-medium">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">{activity.class}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{activity.time}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Class Performance Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Class Performance Overview</CardTitle>
          <CardDescription>Average performance across your classes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {classPerformanceData.map((cls, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-2">
                  <span>{cls.className}</span>
                  <span>{cls.performance}%</span>
                </div>
                <Progress value={cls.performance} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
