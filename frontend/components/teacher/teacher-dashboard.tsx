"use client"

import { useState } from "react"
import { useTheme } from "next-themes"
import { Moon, Sun, Bell, Check, X, LogOut, Mail, Shield, UserCircle, FileText, Clock, BookOpen, Users } from "lucide-react"

import { DashboardContent } from "./dashboard-content"
import { AppSidebar } from "./app-sidebar"
import { MarkAttendance } from "./sections/mark-attendance"
import { MyClasses } from "./sections/my-classes"
import { EnterStudentGrades } from "./sections/enter-student-grades"
import { GradeSubmissions } from "./sections/grade-submissions"
import { UploadAssignments } from "./sections/upload-assignments"
import { UploadResources } from "./sections/upload-resources"
import { PostAnnouncements } from "./sections/post-announcements"
import { ViewClassReports } from "./sections/view-class-reports"
import { Timetable } from "./sections/timetable"
import { ManageProfile } from "./sections/manage-profile"
import { Settings } from "./sections/settings"
import { HelpSupport } from "./sections/help-support"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAuth } from "@/hooks/useAuth"

function ThemeToggle() {
  const { setTheme, theme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function TeacherDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard")
  const [profileImage, setProfileImage] = useState("/placeholder-user.jpg")
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const { logout } = useAuth()
  
  // Notification state management
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "New Assignment Submission",
      message: "John Doe submitted assignment for Math 101",
      time: "2 minutes ago",
      read: false,
      type: "submission"
    },
    {
      id: 2,
      title: "Attendance Reminder",
      message: "Don't forget to mark attendance for Class 10A",
      time: "15 minutes ago",
      read: false,
      type: "reminder"
    },
    {
      id: 3,
      title: "Grade Due Soon",
      message: "Grades for Quiz 3 are due tomorrow",
      time: "1 hour ago",
      read: false,
      type: "deadline"
    },
    {
      id: 4,
      title: "New Resource Available",
      message: "Study materials for Chapter 5 uploaded",
      time: "2 hours ago",
      read: true,
      type: "resource"
    },
    {
      id: 5,
      title: "Parent Meeting Scheduled",
      message: "Meeting with Sarah's parents tomorrow at 3 PM",
      time: "3 hours ago",
      read: true,
      type: "meeting"
    }
  ])

  const unreadCount = notifications.filter(n => !n.read).length

  const markAsRead = (id: number) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    )
  }

  const deleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id))
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "submission":
        return <FileText className="h-4 w-4" />
      case "reminder":
        return <Bell className="h-4 w-4" />
      case "deadline":
        return <Clock className="h-4 w-4" />
      case "resource":
        return <BookOpen className="h-4 w-4" />
      case "meeting":
        return <Users className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "submission":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "reminder":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "deadline":
        return "bg-red-100 text-red-800 border-red-200"
      case "resource":
        return "bg-green-100 text-green-800 border-green-200"
      case "meeting":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const teacherProfile = {
    name: "John Doe",
    email: "john.doe@school.edu",
    role: "Mathematics Teacher",
    department: "Science & Mathematics",
    avatar: profileImage
  }

  const handleProfileAction = (action: string) => {
    switch (action) {
      case "profile":
        setActiveSection("profile")
        break
      case "settings":
        setActiveSection("settings")
        break
      case "logout":
        logout()
        break
      default:
        break
    }
    setProfileMenuOpen(false)
  }

  // Shared assignments state management
  const [assignments, setAssignments] = useState([
    {
      id: "assign-001",
      title: "Algebra Review Worksheet",
      classId: "10A",
      className: "Grade 10A - Mathematics",
      dueDate: "2025-08-15",
      instructions: "Complete all problems on the worksheet. Show your work.",
      files: [{ name: "Algebra_Worksheet.pdf", size: "1.2 MB" }],
      status: "Active",
    },
    {
      id: "assign-002",
      title: "Geometry Chapter 3 Quiz",
      classId: "10B",
      className: "Grade 10B - Mathematics",
      dueDate: "2025-08-20",
      instructions: "Answer all questions. No calculators allowed.",
      files: [],
      status: "Active",
    },
    {
      id: "assign-003",
      title: "Calculus Problem Set 1",
      classId: "10A",
      className: "Grade 10A - Mathematics",
      dueDate: "2025-08-10",
      instructions: "Submit solutions for problems 1-5.",
      files: [{ name: "Calculus_PS1.docx", size: "0.5 MB" }],
      status: "Graded",
    },
  ])

  const addAssignment = (newAssignment: any) => {
    const assignmentWithId = {
      ...newAssignment,
      id: `assign-${Date.now()}`,
      status: "Active",
    }
    setAssignments(prev => [assignmentWithId, ...prev])
  }

  const sectionConfig = {
    dashboard: {
      title: "Dashboard",
      breadcrumb: "Overview",
      description: "Overview of your teaching activities and recent updates",
      features: ["Recent Activity", "Quick Actions", "Statistics", "Notifications"],
    },
    profile: {
      title: "Manage Profile",
      breadcrumb: "Profile",
      description: "Update your personal information and settings",
      features: ["Personal Information", "Contact Details", "Profile Picture", "Password Change"],
    },
    timetable: {
      title: "Timetable",
      breadcrumb: "Schedule",
      description: "View your teaching schedule and manage time slots",
      features: ["Weekly Schedule", "Subject Breakdown", "Room Assignments", "Time Management"],
    },
    attendance: {
      title: "Mark Attendance",
      breadcrumb: "Attendance",
      description: "Track daily student attendance",
      features: ["Daily Attendance", "Weekly Reports", "Absence Notes", "Attendance Analytics"],
    },
    assignments: {
      title: "Upload Assignments",
      breadcrumb: "Assignments",
      description: "Create and assign homework to your classes",
      features: ["Assignment Creation", "Due Date Management", "File Uploads", "Instructions"],
    },
    resources: {
      title: "Upload Resources",
      breadcrumb: "Resources",
      description: "Share learning materials with students",
      features: ["Document Upload", "Video Resources", "Study Materials", "Organization"],
    },
    "grade-submissions": {
      title: "Grade Submissions",
      breadcrumb: "Grade Submissions",
      description: "Review and grade student submissions",
      features: ["Submission Review", "Grading Tools", "Feedback", "Grade Recording"],
    },
    "student-grades": {
      title: "Enter Student Grades",
      breadcrumb: "Student Grades",
      description: "Enter and manage student grades",
      features: ["Grade Entry", "Grade Calculation", "Grade History", "Grade Reports"],
    },
    reports: {
      title: "View Class Reports",
      breadcrumb: "Reports",
      description: "View comprehensive class reports and analytics",
      features: ["Class Performance", "Attendance Reports", "Grade Analytics", "Progress Tracking"],
    },
    announcements: {
      title: "Post Announcements",
      breadcrumb: "Announcements",
      description: "Post announcements to your classes",
      features: ["Announcement Creation", "Class Targeting", "Scheduling", "History"],
    },
    help: {
      title: "Help & Support",
      breadcrumb: "Help",
      description: "Get help and support when you need it",
      features: ["FAQs", "Contact Support", "Documentation", "Tutorials"],
    },
    settings: {
      title: "Settings",
      breadcrumb: "Settings",
      description: "Manage your account settings and preferences",
      features: ["Account Settings", "Notifications", "Privacy", "Security"],
    },
  }

  const currentSection = sectionConfig[activeSection as keyof typeof sectionConfig]

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardContent onNavigate={setActiveSection} />
      case "profile":
        return <ManageProfile profileImage={profileImage} setProfileImage={setProfileImage} />
      case "timetable":
        return <Timetable />
      case "attendance":
        return <MarkAttendance />
      case "assignments":
        return <UploadAssignments onAddAssignment={addAssignment} assignments={assignments} />
      case "resources":
        return <UploadResources />
      case "grade-submissions":
        return <GradeSubmissions assignments={assignments} />
      case "student-grades":
        return <EnterStudentGrades />
      case "reports":
        return <ViewClassReports />
      case "announcements":
        return <PostAnnouncements />
      case "help":
        return <HelpSupport />
      case "settings":
        return <Settings />
      default:
        return <DashboardContent onNavigate={setActiveSection} />
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar onNavigate={setActiveSection} activeSection={activeSection} profileImage={profileImage} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">Teacher Portal</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>{currentSection?.breadcrumb || "Dashboard"}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center space-x-4">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-red-500 text-white">
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="flex items-center justify-between p-4 pb-2">
                  <DropdownMenuLabel className="text-base font-semibold">Notifications</DropdownMenuLabel>
                  {unreadCount > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={markAllAsRead}
                      className="h-6 px-2 text-xs"
                    >
                      Mark all read
                    </Button>
                  )}
                </div>
                <DropdownMenuSeparator />
                <ScrollArea className="max-h-60">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <div key={notification.id} className="p-2">
                        <div className={`flex items-start space-x-3 p-2 rounded-lg hover:bg-muted/50 transition-colors ${notification.read ? "opacity-60" : ""}`}>
                          <span className="text-lg mt-0.5">
                            {getNotificationIcon(notification.type)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className={`text-sm font-medium ${getNotificationColor(notification.type)}`}>
                                  {notification.title}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {notification.time}
                                </p>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                {!notification.read && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      markAsRead(notification.id);
                                    }}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Check className="h-3 w-3" />
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteNotification(notification.id);
                                  }}
                                  className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-muted-foreground">
                      <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No notifications</p>
                    </div>
                  )}
                </ScrollArea>
                {notifications.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="p-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setNotifications([])}
                        className="w-full text-xs text-muted-foreground hover:text-destructive"
                      >
                        Clear all notifications
                      </Button>
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu open={profileMenuOpen} onOpenChange={setProfileMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={teacherProfile.avatar} alt={teacherProfile.name} />
                    <AvatarFallback>{teacherProfile.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{teacherProfile.name}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {teacherProfile.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleProfileAction("profile")}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleProfileAction("settings")}>
                  <Shield className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleProfileAction("logout")}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min p-6">{renderContent()}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
