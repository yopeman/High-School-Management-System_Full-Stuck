"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  BookOpen, 
  Calendar, 
  GraduationCap, 
  Users, 
  Bell, 
  FileText, 
  Clock,
  Award,
  CheckSquare,
  User,
  Settings as SettingsIcon,
  LogOut,
  BarChart3,
  HelpCircle,
  Mail,
  Download,
  Upload,
  PieChart,
  Megaphone,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Moon,
  Sun,
  Edit,
  Phone,
  MapPin,
  Save,
  Eye,
  FileDown,
  Search,
  Send,
  MessageSquare,
  ChevronDown,
  Shield,
  Smartphone,
  Key,
  Camera,
  Loader2,
  EyeOff,
  X,
} from "lucide-react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AppSidebar } from "./app-sidebar"
import { useAuth } from "@/hooks/useAuth"
import { useTheme } from "next-themes"

export default function StudentDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard")
  const [profileImage, setProfileImage] = useState("/placeholder-user.jpg")
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState(3)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const { theme, setTheme } = useTheme()
  const { logout } = useAuth()
  
  // New state for functionality
  const [selectedAssignmentToSubmit, setSelectedAssignmentToSubmit] = useState("")
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [submissionNotes, setSubmissionNotes] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const assignmentFileInputRef = useRef<HTMLInputElement>(null)

  const studentData = {
    name: "John Smith",
    grade: "Grade 11",
    class: "11-A",
    studentId: "STU2024001",
    email: "john.smith@school.edu",
    phone: "+1 (555) 123-4567",
    address: "123 Main Street, City, State 12345",
    parentName: "Robert Smith",
    parentPhone: "+1 (555) 987-6543",
    dateOfBirth: "2007-05-15",
    bloodGroup: "O+",
  }

  // Notification data with read status
  const [notificationsData, setNotificationsData] = useState([
    {
      id: 1,
      title: "New Assignment Posted",
      message: "Mathematics: Calculus Problem Set due in 3 days",
      time: "2 minutes ago",
      type: "assignment",
      read: false,
    },
    {
      id: 2,
      title: "Grade Updated",
      message: "Your Physics lab report grade has been posted",
      time: "1 hour ago",
      type: "grade",
      read: false,
    },
    {
      id: 3,
      title: "Class Announcement",
      message: "Chemistry class will be held in Lab 3 today",
      time: "3 hours ago",
      type: "announcement",
      read: true,
    },
    {
      id: 4,
      title: "Assignment Reminder",
      message: "English essay is due tomorrow",
      time: "5 hours ago",
      type: "reminder",
      read: false,
    },
    {
      id: 5,
      title: "System Update",
      message: "New features have been added to your dashboard",
      time: "1 day ago",
      type: "system",
      read: true,
    },
  ])

  const getCurrentPageTitle = () => {
    const sectionTitles: Record<string, string> = {
      dashboard: "Dashboard",
      profile: "View Profile",
      timetable: "View Timetable",
      grades: "View Grades",
      "report-card": "Download Report Card",
      attendance: "View Attendance",
      assignments: "View Assignments",
      "submit-assignments": "Submit Assignments",
      resources: "Download Resources",
      announcements: "View Announcements",
      notifications: "Notifications",
      help: "Help & Support",
      settings: "Settings"
    }
    return sectionTitles[activeSection] || "Dashboard"
  }

  const handleLogout = () => {
    logout()
  }

  // Handle notification click to mark as read
  const handleNotificationClick = (notificationId: number) => {
    setNotificationsData(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    )
    // Update notification count
    setNotifications(prev => Math.max(0, prev - 1))
  }

  // Handle profile image upload
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file")
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB")
      return
    }

    setUploadingImage(true)

    try {
      // Simulate upload
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Create preview URL
      const imageUrl = URL.createObjectURL(file)
      setProfileImage(imageUrl)

      alert("Profile picture updated successfully!")
    } catch (error) {
      alert("Failed to upload image. Please try again.")
    } finally {
      setUploadingImage(false)
    }
  }

  // Handle report card download
  const handleReportCardDownload = async () => {
    setIsLoading(true)
    try {
      // Simulate download delay
      await new Promise((resolve) => setTimeout(resolve, 1500))
      
      // Create a mock PDF download
      const reportData = {
        studentName: "John Smith",
        studentId: "STU2024001",
        class: "11-A",
        term: "Second Term",
        year: "2023-2024",
        gpa: "3.7",
        subjects: [
          { name: "Mathematics", grade: "A", score: "92/100" },
          { name: "Physics", grade: "B+", score: "87/100" },
          { name: "Chemistry", grade: "B+", score: "86/100" },
          { name: "English", grade: "A", score: "90/100" },
          { name: "Biology", grade: "B+", score: "87/100" },
          { name: "History", grade: "B+", score: "85/100" }
        ],
        attendance: "94%",
        classRank: "5/45",
        generatedDate: new Date().toLocaleDateString()
      }

      // Create a downloadable blob (simulating PDF generation)
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { 
        type: 'application/pdf' 
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Report_Card_Second_Term_2023-2024_${studentData.name.replace(' ', '_')}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      alert(`Report card downloaded successfully!`)
    } catch (error) {
      alert("Download failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle file upload for assignments
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setUploadedFiles(prev => [...prev, ...files])
  }

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  // Handle assignment submission
  const handleSubmitAssignment = async () => {
    if (!selectedAssignmentToSubmit) {
      alert("Please select an assignment to submit")
      return
    }
    if (uploadedFiles.length === 0) {
      alert("Please upload at least one file")
      return
    }

    setIsLoading(true)
    try {
      // Simulate upload delay
      await new Promise((resolve) => setTimeout(resolve, 2000))
      
      // Get assignment details
      const assignment = assignmentsData.find(a => a.id.toString() === selectedAssignmentToSubmit)
      
      alert(`Assignment "${assignment?.title}" submitted successfully!`)
      
      // Reset form
      setSelectedAssignmentToSubmit("")
      setUploadedFiles([])
      setSubmissionNotes("")
      
    } catch (error) {
      alert("Failed to submit assignment. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle resource download
  const handleResourceDownload = async (resourceId: number, title: string) => {
    setIsLoading(true)
    try {
      // Simulate download
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Create a dummy download
      const link = document.createElement("a")
      link.href = "#"
      link.download = `${title}.pdf`
      link.click()

      alert(`Downloaded: ${title}`)
    } catch (error) {
      alert("Failed to download resource. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle resource preview
  const handleResourcePreview = (resourceId: number, title: string) => {
    // Simulate preview - in real app this would open a modal or new tab
    alert(`Previewing: ${title}`)
  }

  // Sample data from original
  const upcomingAssignments = [
    { title: "Mathematics Assignment", subject: "Mathematics", dueDate: "2024-02-15", status: "Pending" },
    { title: "Physics Lab Report", subject: "Physics", dueDate: "2024-02-18", status: "In Progress" },
    { title: "English Essay", subject: "English", dueDate: "2024-02-20", status: "Pending" },
  ]

  const recentGrades = [
    { subject: "Mathematics", score: "92%", grade: "A" },
    { subject: "Physics", score: "88%", grade: "A-" },
    { subject: "English", score: "85%", grade: "B+" },
  ]

  const timetableData = [
    {
      time: "08:00 - 08:45",
      monday: "Mathematics",
      tuesday: "Physics",
      wednesday: "Chemistry",
      thursday: "English",
      friday: "Biology",
    },
    {
      time: "08:45 - 09:30",
      monday: "Physics",
      tuesday: "Mathematics",
      wednesday: "English",
      thursday: "Chemistry",
      friday: "Mathematics",
    },
    {
      time: "09:30 - 10:15",
      monday: "English",
      tuesday: "Biology",
      wednesday: "Physics",
      thursday: "Mathematics",
      friday: "Chemistry",
    },
  ]

  // Mock data for Report Card
  const reportCardData = {
    studentName: "John Smith",
    studentId: "STU2024001",
    class: "11-A",
    academicYear: "2023-2024",
    term: "Second Term",
    gpa: "3.7",
    subjects: [
      { name: "Mathematics", grade: "A", score: 92, credit: 4 },
      { name: "Physics", grade: "A-", score: 88, credit: 4 },
      { name: "Chemistry", grade: "B+", score: 85, credit: 4 },
      { name: "English", grade: "A", score: 90, credit: 3 },
      { name: "Biology", grade: "B+", score: 87, credit: 4 },
      { name: "History", grade: "A-", score: 89, credit: 3 },
    ]
  }

  // Mock data for Attendance
  const attendanceData = {
    overallPercentage: 94,
    totalDays: 180,
    presentDays: 169,
    absentDays: 8,
    lateDays: 3,
    monthlyData: [
      { month: "January", present: 22, absent: 1, late: 0 },
      { month: "February", present: 20, absent: 2, late: 1 },
      { month: "March", present: 21, absent: 1, late: 0 },
      { month: "April", present: 19, absent: 2, late: 1 },
      { month: "May", present: 22, absent: 1, late: 0 },
      { month: "June", present: 18, absent: 1, late: 1 },
    ]
  }

  // Mock data for Assignments
  const assignmentsData = [
    {
      id: "1",
      title: "Mathematics Assignment - Calculus",
      subject: "Mathematics",
      dueDate: "2024-02-15",
      status: "Pending",
      description: "Complete problems 1-20 from Chapter 5",
      points: 100,
      submitted: false,
    },
    {
      id: "2",
      title: "Physics Lab Report - Mechanics",
      subject: "Physics",
      dueDate: "2024-02-18",
      status: "In Progress",
      description: "Write a lab report on Newton's Laws experiment",
      points: 150,
      submitted: false,
    },
    {
      id: "3",
      title: "English Essay - Shakespeare",
      subject: "English",
      dueDate: "2024-02-20",
      status: "Pending",
      description: "Write a 1000-word essay on Hamlet",
      points: 200,
      submitted: false,
    },
    {
      id: "4",
      title: "Chemistry Quiz - Organic Chemistry",
      subject: "Chemistry",
      dueDate: "2024-02-10",
      status: "Completed",
      description: "Online quiz on organic compounds",
      points: 50,
      submitted: true,
      score: 45,
    },
  ]

  // Mock data for Resources
  const resourcesData = [
    {
      id: 1,
      title: "Mathematics Textbook - Calculus",
      subject: "Mathematics",
      type: "PDF",
      size: "15.2 MB",
      uploadDate: "2024-01-15",
      downloads: 45,
    },
    {
      id: 2,
      title: "Physics Lab Manual",
      subject: "Physics",
      type: "PDF",
      size: "8.7 MB",
      uploadDate: "2024-01-20",
      downloads: 32,
    },
    {
      id: 3,
      title: "Chemistry Study Guide",
      subject: "Chemistry",
      type: "DOCX",
      size: "5.1 MB",
      uploadDate: "2024-01-25",
      downloads: 28,
    },
    {
      id: 4,
      title: "English Literature Notes",
      subject: "English",
      type: "PDF",
      size: "12.3 MB",
      uploadDate: "2024-02-01",
      downloads: 38,
    },
  ]

  // Mock data for Announcements
  const announcementsData = [
    {
      id: 1,
      title: "Parent-Teacher Conference",
      content: "Parent-teacher conferences will be held on February 25th, 2024. Please schedule your appointment through the school portal.",
      date: "2024-02-05",
      priority: "High",
      category: "General",
    },
    {
      id: 2,
      title: "Sports Day Announcement",
      content: "Annual sports day will be held on March 15th, 2024. All students are encouraged to participate in various events.",
      date: "2024-02-03",
      priority: "Medium",
      category: "Events",
    },
    {
      id: 3,
      title: "Library Hours Update",
      content: "School library will now be open until 6:00 PM on weekdays for students who need to study after school hours.",
      date: "2024-02-01",
      priority: "Low",
      category: "Academic",
    },
  ]

  // Mock data for Help & Support
  const helpSupportData = {
    faqs: [
      {
        question: "How do I submit an assignment?",
        answer: "Go to the Submit Assignments section, select your assignment, upload your file, and click submit."
      },
      {
        question: "How can I check my grades?",
        answer: "Navigate to the View Grades section to see all your academic performance and grades."
      },
      {
        question: "What if I can't access my account?",
        answer: "Contact the IT support team at support@school.edu or call +1 (555) 123-4567."
      },
    ],
    contactInfo: {
      email: "support@school.edu",
      phone: "+1 (555) 123-4567",
      officeHours: "Monday - Friday, 8:00 AM - 4:00 PM",
    }
  }

  // Mock data for Settings
  const settingsData = {
    profile: {
      email: "john.smith@school.edu",
      phone: "+1 (555) 123-4567",
      notifications: {
        email: true,
        sms: false,
        push: true,
      },
      privacy: {
        profileVisibility: "public",
        gradeVisibility: "private",
      }
    },
    preferences: {
      theme: "light",
      language: "English",
      timezone: "UTC-5",
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800"
      case "In Progress":
        return "bg-yellow-100 text-yellow-800"
      case "Pending":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return renderDashboard()
      case "profile":
        return renderProfile()
      case "timetable":
        return renderTimetable()
      case "grades":
        return renderGrades()
      case "report-card":
        return renderReportCard()
      case "attendance":
        return renderAttendance()
      case "assignments":
        return renderAssignments()
      case "submit-assignments":
        return renderSubmitAssignments()
      case "resources":
        return renderResources()
      case "announcements":
        return renderAnnouncements()
      case "notifications":
        return renderNotifications()
      case "help":
        return renderHelp()
      case "settings":
        return renderSettings()
      default:
        return renderDashboard()
    }
  }

  const renderDashboard = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, John!</h1>
        <p className="text-muted-foreground">Here's what's happening with your academics today.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall GPA</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.7</div>
            <p className="text-xs text-muted-foreground">+0.2 from last term</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <Progress value={94} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Assignments</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">2 due this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Class</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Physics</div>
            <p className="text-xs text-muted-foreground">in 45 minutes</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Upcoming Assignments */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Assignments</CardTitle>
            <CardDescription>Your pending and upcoming work</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingAssignments.map((assignment, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="space-y-1">
                  <p className="font-medium">{assignment.title}</p>
                  <p className="text-sm text-muted-foreground">{assignment.subject}</p>
                  <p className="text-xs text-muted-foreground">Due: {assignment.dueDate}</p>
                </div>
                <Badge className={getStatusColor(assignment.status)}>{assignment.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Grades */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Grades</CardTitle>
            <CardDescription>Your latest test and exam results</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentGrades.map((grade, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="space-y-1">
                  <p className="font-medium">{grade.subject}</p>
                  <p className="text-sm text-muted-foreground">{grade.score}</p>
                </div>
                <Badge variant="secondary" className="text-lg font-bold">
                  {grade.grade}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Frequently used features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button
              className="h-20 flex-col gap-2 bg-transparent"
              variant="outline"
              onClick={() => setActiveSection("submit-assignments")}
            >
              <Upload className="h-6 w-6" />
              <span>Submit Assignment</span>
            </Button>
            <Button
              className="h-20 flex-col gap-2 bg-transparent"
              variant="outline"
              onClick={() => setActiveSection("timetable")}
            >
              <Calendar className="h-6 w-6" />
              <span>View Timetable</span>
            </Button>
            <Button
              className="h-20 flex-col gap-2 bg-transparent"
              variant="outline"
              onClick={() => setActiveSection("grades")}
            >
              <PieChart className="h-6 w-6" />
              <span>Check Grades</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderProfile = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Student Profile</h1>
        <p className="text-muted-foreground">View and manage your personal information</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profileImage} alt="Student" />
                  <AvatarFallback>JS</AvatarFallback>
                </Avatar>
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                >
                  {uploadingImage ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
              <div>
                <h3 className="text-lg font-semibold">{studentData.name}</h3>
                <p className="text-muted-foreground">Student ID: {studentData.studentId}</p>
                <p className="text-muted-foreground">{studentData.grade} - {studentData.class}</p>
              </div>
            </div>
            <div className="grid gap-4">
              <div>
                <Label>Email</Label>
                <p className="text-sm">{studentData.email}</p>
              </div>
              <div>
                <Label>Phone</Label>
                <p className="text-sm">{studentData.phone}</p>
              </div>
              <div>
                <Label>Address</Label>
                <p className="text-sm">{studentData.address}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Academic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div>
                <Label>Class</Label>
                <p className="text-sm">{studentData.class}</p>
              </div>
              <div>
                <Label>Section</Label>
                <p className="text-sm">Science</p>
              </div>
              <div>
                <Label>Date of Birth</Label>
                <p className="text-sm">{studentData.dateOfBirth}</p>
              </div>
              <div>
                <Label>Blood Group</Label>
                <p className="text-sm">{studentData.bloodGroup}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderTimetable = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Class Timetable</h1>
        <p className="text-muted-foreground">View your weekly class schedule</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
          <CardDescription>Your class schedule for this week</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Monday</TableHead>
                  <TableHead>Tuesday</TableHead>
                  <TableHead>Wednesday</TableHead>
                  <TableHead>Thursday</TableHead>
                  <TableHead>Friday</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {timetableData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{row.time}</TableCell>
                    <TableCell>{row.monday}</TableCell>
                    <TableCell>{row.tuesday}</TableCell>
                    <TableCell>{row.wednesday}</TableCell>
                    <TableCell>{row.thursday}</TableCell>
                    <TableCell>{row.friday}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderGrades = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Academic Grades</h1>
        <p className="text-muted-foreground">View your academic performance and grades</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Grade Summary</CardTitle>
          <CardDescription>Your academic performance overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentGrades.map((grade, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <h3 className="font-semibold">{grade.subject}</h3>
                  <p className="text-sm text-muted-foreground">Score: {grade.score}</p>
                </div>
                <Badge variant="secondary" className="text-lg font-bold">
                  {grade.grade}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderReportCard = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Report Card</h1>
        <p className="text-muted-foreground">Download your academic report card</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Academic Report Card</CardTitle>
          <CardDescription>Second Term - Academic Year 2023-2024</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Student Information */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Student Name</p>
                <p className="font-semibold">{reportCardData.studentName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Student ID</p>
                <p className="font-semibold">{reportCardData.studentId}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Class</p>
                <p className="font-semibold">{reportCardData.class}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">GPA</p>
                <p className="font-semibold text-lg">{reportCardData.gpa}</p>
              </div>
            </div>

            {/* Subjects and Grades */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Subject Grades</h3>
              <div className="space-y-3">
                {reportCardData.subjects.map((subject, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{subject.name}</p>
                      <p className="text-sm text-muted-foreground">Credit: {subject.credit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{subject.grade}</p>
                      <p className="text-sm text-muted-foreground">{subject.score}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Download Button */}
            <div className="flex justify-center pt-4">
              <Button className="gap-2" onClick={handleReportCardDownload} disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isLoading ? "Downloading..." : "Download Report Card (PDF)"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderAttendance = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Attendance Records</h1>
        <p className="text-muted-foreground">View your attendance history and statistics</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Overall Attendance */}
        <Card>
          <CardHeader>
            <CardTitle>Overall Attendance</CardTitle>
            <CardDescription>Current academic year statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Percentage</span>
                <span className="text-2xl font-bold text-green-600">{attendanceData.overallPercentage}%</span>
              </div>
              <Progress value={attendanceData.overallPercentage} className="h-2" />
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-green-600">{attendanceData.presentDays}</p>
                  <p className="text-xs text-muted-foreground">Present</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">{attendanceData.absentDays}</p>
                  <p className="text-xs text-muted-foreground">Absent</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-yellow-600">{attendanceData.lateDays}</p>
                  <p className="text-xs text-muted-foreground">Late</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Breakdown</CardTitle>
            <CardDescription>Attendance by month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attendanceData.monthlyData.map((month, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{month.month}</p>
                    <p className="text-sm text-muted-foreground">
                      {month.present} present, {month.absent} absent, {month.late} late
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">
                      {Math.round((month.present / (month.present + month.absent + month.late)) * 100)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderAssignments = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Assignments</h1>
        <p className="text-muted-foreground">View and manage your assignments</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Assignments</CardTitle>
          <CardDescription>View and manage your assignments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {assignmentsData.map((assignment) => (
              <div key={assignment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold">{assignment.title}</h3>
                    <Badge className={getStatusColor(assignment.status)}>{assignment.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{assignment.subject}</p>
                  <p className="text-sm text-muted-foreground">{assignment.description}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-xs text-muted-foreground">Due: {assignment.dueDate}</span>
                    <span className="text-xs text-muted-foreground">Points: {assignment.points}</span>
                    {assignment.submitted && (
                      <span className="text-xs text-green-600">Score: {assignment.score}/{assignment.points}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!assignment.submitted && (
                    <Button size="sm" variant="outline" onClick={() => setActiveSection("submit-assignments")}>
                      Submit
                    </Button>
                  )}
                  <Button size="sm" variant="ghost">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderSubmitAssignments = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Submit Assignments</h1>
        <p className="text-muted-foreground">Submit your completed assignments</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Assignment Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Assignment</CardTitle>
            <CardDescription>Choose an assignment to submit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {assignmentsData.filter(a => !a.submitted).map((assignment) => (
                <div key={assignment.id} className={`flex items-center justify-between p-3 border rounded-lg ${
                  selectedAssignmentToSubmit === assignment.id ? 'border-primary bg-primary/5' : ''
                }`}>
                  <div>
                    <h3 className="font-medium">{assignment.title}</h3>
                    <p className="text-sm text-muted-foreground">{assignment.subject}</p>
                    <p className="text-xs text-muted-foreground">Due: {assignment.dueDate}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant={selectedAssignmentToSubmit === assignment.id ? "default" : "outline"}
                    onClick={() => setSelectedAssignmentToSubmit(assignment.id)}
                  >
                    {selectedAssignmentToSubmit === assignment.id ? "Selected" : "Select"}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Submission Form */}
        <Card>
          <CardHeader>
            <CardTitle>Submit Assignment</CardTitle>
            <CardDescription>Upload and submit your completed work</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="assignment-title">Assignment Title</Label>
                <Input 
                  id="assignment-title" 
                  placeholder="Enter assignment title" 
                  value={selectedAssignmentToSubmit ? assignmentsData.find(a => a.id === selectedAssignmentToSubmit)?.title || "" : ""}
                  disabled
                />
              </div>
              <div>
                <Label htmlFor="assignment-file">Upload File</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">Drag and drop your file here, or click to browse</p>
                  <input
                    ref={assignmentFileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="assignment-file"
                  />
                  <label htmlFor="assignment-file">
                    <Button variant="outline" className="mt-2" asChild>
                      <span>Choose Files</span>
                    </Button>
                  </label>
                </div>
                
                {/* File List */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2 mt-4">
                    <Label>Selected Files ({uploadedFiles.length})</Label>
                    <div className="space-y-2">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-blue-500" />
                            <div>
                              <p className="font-medium text-sm">{file.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="assignment-notes">Additional Notes</Label>
                <Textarea 
                  id="assignment-notes" 
                  placeholder="Any additional notes or comments..." 
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                />
              </div>
              <Button 
                className="w-full" 
                onClick={handleSubmitAssignment} 
                disabled={isLoading || !selectedAssignmentToSubmit || uploadedFiles.length === 0}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 mr-2" />
                )}
                {isLoading ? "Submitting..." : "Submit Assignment"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderResources = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Study Resources</h1>
        <p className="text-muted-foreground">Download study materials and resources</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Resources</CardTitle>
          <CardDescription>Download study materials and resources</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {resourcesData.map((resource) => (
              <div key={resource.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{resource.title}</h3>
                    <p className="text-sm text-muted-foreground">{resource.subject}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-muted-foreground">{resource.type}</span>
                      <span className="text-xs text-muted-foreground">{resource.size}</span>
                      <span className="text-xs text-muted-foreground">{resource.downloads} downloads</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleResourcePreview(resource.id, resource.title)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Preview
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => handleResourceDownload(resource.id, resource.title)} 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4 mr-1" />
                    )}
                    {isLoading ? "Downloading..." : "Download"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderAnnouncements = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Announcements</h1>
        <p className="text-muted-foreground">View school announcements and updates</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>School Announcements</CardTitle>
          <CardDescription>Latest announcements from your school</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {announcementsData.map((announcement) => (
              <div key={announcement.id} className="p-4 border rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{announcement.title}</h3>
                      <Badge 
                        variant={announcement.priority === "High" ? "destructive" : announcement.priority === "Medium" ? "default" : "secondary"}
                      >
                        {announcement.priority}
                      </Badge>
                      <Badge variant="outline">{announcement.category}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{announcement.content}</p>
                    <p className="text-xs text-muted-foreground">Posted on {announcement.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderNotifications = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Notifications</h1>
        <p className="text-muted-foreground">View your notifications and updates</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Notifications</CardTitle>
          <CardDescription>View your notifications and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notificationsData.map((notification) => (
              <div 
                key={notification.id} 
                className={`flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${
                  !notification.read 
                    ? 'bg-blue-900 border-blue-700 text-white hover:bg-blue-800' 
                    : 'bg-gray-900 border-gray-700 text-gray-100 hover:bg-gray-800'
                }`}
                onClick={() => handleNotificationClick(notification.id)}
              >
                <div className={`p-2 rounded-full ${
                  notification.type === 'assignment' ? 'bg-orange-500/20' : 
                  notification.type === 'grade' ? 'bg-green-500/20' : 
                  notification.type === 'announcement' ? 'bg-blue-500/20' :
                  notification.type === 'reminder' ? 'bg-purple-500/20' :
                  'bg-gray-500/20'
                }`}>
                  {notification.type === 'assignment' && <FileText className="h-4 w-4 text-orange-400" />}
                  {notification.type === 'grade' && <GraduationCap className="h-4 w-4 text-green-400" />}
                  {notification.type === 'announcement' && <Megaphone className="h-4 w-4 text-blue-400" />}
                  {notification.type === 'reminder' && <Clock className="h-4 w-4 text-purple-400" />}
                  {notification.type === 'system' && <Shield className="h-4 w-4 text-gray-400" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className={`font-semibold ${!notification.read ? 'text-white' : 'text-gray-200'}`}>
                      {notification.title}
                    </h3>
                    {!notification.read && (
                      <Badge variant="secondary" className="text-xs bg-blue-500 text-white">
                        New
                      </Badge>
                    )}
                  </div>
                  <p className={`text-sm mt-1 ${!notification.read ? 'text-gray-200' : 'text-gray-400'}`}>
                    {notification.message}
                  </p>
                  <p className={`text-xs mt-2 ${!notification.read ? 'text-gray-300' : 'text-gray-500'}`}>
                    {notification.time}
                  </p>
                </div>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className={`hover:bg-white/10 ${!notification.read ? 'text-white' : 'text-gray-400'}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleNotificationClick(notification.id)
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderHelp = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Help & Support</h1>
        <p className="text-muted-foreground">Get help and support when you need it</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* FAQs */}
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
            <CardDescription>Common questions and answers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {helpSupportData.faqs.map((faq, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">{faq.question}</h3>
                  <p className="text-sm text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Support</CardTitle>
            <CardDescription>Get in touch with our support team</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Email Support</p>
                  <p className="text-sm text-muted-foreground">{helpSupportData.contactInfo.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Phone Support</p>
                  <p className="text-sm text-muted-foreground">{helpSupportData.contactInfo.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Office Hours</p>
                  <p className="text-sm text-muted-foreground">{helpSupportData.contactInfo.officeHours}</p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <Button className="w-full">
                <MessageSquare className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderSettings = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>Manage your personal information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" value={settingsData.profile.email} />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={settingsData.profile.phone} />
              </div>
              <div className="space-y-2">
                <Label>Notification Preferences</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Email Notifications</span>
                    <Switch checked={settingsData.profile.notifications.email} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">SMS Notifications</span>
                    <Switch checked={settingsData.profile.notifications.sms} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Push Notifications</span>
                    <Switch checked={settingsData.profile.notifications.push} />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Customize your experience</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="theme">Theme</Label>
                <Select value={settingsData.preferences.theme}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="language">Language</Label>
                <Select value={settingsData.preferences.language}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Spanish">Spanish</SelectItem>
                    <SelectItem value="French">French</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={settingsData.preferences.timezone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UTC-5">Eastern Time (UTC-5)</SelectItem>
                    <SelectItem value="UTC-6">Central Time (UTC-6)</SelectItem>
                    <SelectItem value="UTC-7">Mountain Time (UTC-7)</SelectItem>
                    <SelectItem value="UTC-8">Pacific Time (UTC-8)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  )

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar activeSection={activeSection} onNavigate={setActiveSection} profileImage={profileImage} />
        <div className="flex-1 flex flex-col">
          <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center gap-4 px-6">
              <SidebarTrigger />
              <div className="flex-1" />
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                  <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
                
                {/* Notification Dropdown */}
                <DropdownMenu open={showNotifications} onOpenChange={setShowNotifications}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="h-5 w-5" />
                      {notifications > 0 && (
                        <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs bg-red-500 text-white flex items-center justify-center">
                          {notifications}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80">
                    <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <div className="max-h-60 overflow-y-auto">
                      {notificationsData.length > 0 ? (
                        notificationsData.slice(0, 5).map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-3 cursor-pointer transition-colors ${
                              notification.read
                                ? "hover:bg-muted/50"
                                : "bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/30"
                            }`}
                            onClick={() => handleNotificationClick(notification.id)}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-1">
                                {notification.type === "assignment" && (
                                  <BookOpen className="h-4 w-4 text-blue-500" />
                                )}
                                {notification.type === "grade" && (
                                  <TrendingUp className="h-4 w-4 text-green-500" />
                                )}
                                {notification.type === "announcement" && (
                                  <Megaphone className="h-4 w-4 text-orange-500" />
                                )}
                                {notification.type === "reminder" && (
                                  <Clock className="h-4 w-4 text-yellow-500" />
                                )}
                                {notification.type === "system" && (
                                  <Shield className="h-4 w-4 text-gray-500" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className={`font-medium text-sm ${
                                    notification.read ? "text-muted-foreground" : "text-foreground"
                                  }`}>
                                    {notification.title}
                                  </h4>
                                  {!notification.read && (
                                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mb-1">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {notification.time}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-center text-muted-foreground">
                          <p className="text-sm">No notifications</p>
                        </div>
                      )}
                    </div>
                    {notificationsData.length > 0 && (
                      <div className="p-2 border-t">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full text-xs"
                          onClick={() => setActiveSection("notifications")}
                        >
                          View all notifications
                        </Button>
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={profileImage} alt="Student" />
                        <AvatarFallback>JS</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setActiveSection("profile")}>
                      <User className="h-4 w-4 mr-2" />
                      View Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveSection("settings")}>
                      <SettingsIcon className="h-4 w-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={handleLogout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>
          <main className="flex-1 p-6">
            {renderContent()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}

