"use client"

import { useState, useRef, useEffect } from "react"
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
  Activity,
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
import { apiClient } from "@/lib/api"

export default function StudentDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard")
  const [profileImage, setProfileImage] = useState("/placeholder-user.jpg")
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState(3)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const { theme, setTheme } = useTheme()
  const { user, token, logout, isLoading: authLoading } = useAuth()
  
  // Show loading while auth is initializing
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }
  
  // New state for functionality
  const [selectedAssignmentToSubmit, setSelectedAssignmentToSubmit] = useState("")
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [submissionNotes, setSubmissionNotes] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const assignmentFileInputRef = useRef<HTMLInputElement>(null)

  // Real data state
  const [assignmentsData, setAssignmentsData] = useState<any[]>([])
  const [resourcesData, setResourcesData] = useState<any[]>([])
  const [announcementsData, setAnnouncementsData] = useState<any[]>([])
  const [submissionsData, setSubmissionsData] = useState<any[]>([])
  const [dataLoading, setDataLoading] = useState({
    assignments: false,
    resources: false,
    announcements: false,
    submissions: false
  })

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

  // Profile state
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    profile_image: "",
    updated_at: ""
  })
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)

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

  // Data fetching functions
  const loadAssignments = async () => {
    if (!user || !token) return
    
    setDataLoading(prev => ({ ...prev, assignments: true }))
    try {
      apiClient.setToken(token)
      const response = await apiClient.getMyAssignments()
      if (response.success && response.data) {
        setAssignmentsData(response.data)
      }
    } catch (error) {
      console.error('Error loading assignments:', error)
    } finally {
      setDataLoading(prev => ({ ...prev, assignments: false }))
    }
  }

  const loadResources = async () => {
    if (!user || !token) return
    
    setDataLoading(prev => ({ ...prev, resources: true }))
    try {
      apiClient.setToken(token)
      const response = await apiClient.getMyResources()
      if (response.success && response.data) {
        setResourcesData(response.data)
      }
    } catch (error) {
      console.error('Error loading resources:', error)
    } finally {
      setDataLoading(prev => ({ ...prev, resources: false }))
    }
  }

  const loadAnnouncements = async () => {
    if (!user || !token) return
    
    setDataLoading(prev => ({ ...prev, announcements: true }))
    try {
      apiClient.setToken(token)
      const response = await apiClient.getMyAnnouncements()
      if (response.success && response.data) {
        setAnnouncementsData(response.data)
      }
    } catch (error) {
      console.error('Error loading announcements:', error)
    } finally {
      setDataLoading(prev => ({ ...prev, announcements: false }))
    }
  }

  const loadSubmissions = async () => {
    if (!user || !token) return
    
    setDataLoading(prev => ({ ...prev, submissions: true }))
    try {
      apiClient.setToken(token)
      const response = await apiClient.getMySubmissions()
      if (response.success && response.data) {
        setSubmissionsData(response.data)
      }
    } catch (error) {
      console.error('Error loading submissions:', error)
    } finally {
      setDataLoading(prev => ({ ...prev, submissions: false }))
    }
  }

  // Load profile data from backend
  const loadProfileData = async () => {
    if (!user || !token) {
      console.log('🔐 Cannot load profile: missing auth data', { user: !!user, token: !!token })
      return
    }
    
    setProfileLoading(true)
    try {
      // Ensure API client has the token
      apiClient.setToken(token)
      const response = await apiClient.getProfile()
      if (response.success && response.data) {
        const data = response.data
        setProfileData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          profile_image: data.profile_image || "",
          updated_at: data.updatedAt || ""
        })
        // Update profile image if available
        if (data.profile_image) {
          // Construct the full URL for the profile image
          // Remove /api from the base URL since images are served from root
          const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace('/api', '');
          const imageUrl = data.profile_image.startsWith('http') 
            ? data.profile_image 
            : `${baseUrl}${data.profile_image}`;
          console.log('🖼️ Setting profile image URL:', { 
            original: data.profile_image, 
            constructed: imageUrl 
          });
          setProfileImage(imageUrl)
        }
      }
    } catch (error) {
      console.error("Error loading profile:", error)
    } finally {
      setProfileLoading(false)
    }
  }

  // Save profile changes to backend
  const saveProfileChanges = async () => {
    if (!user || !token) {
      console.log('🔐 Cannot save profile: missing auth data', { user: !!user, token: !!token })
      return
    }
    
    // Validate required fields
    if (!profileData.name || profileData.name.trim().length < 2) {
      alert("Name must be at least 2 characters long")
      return
    }
    
    if (profileData.name.trim().length > 100) {
      alert("Name must be less than 100 characters long")
      return
    }
    
    if (!/^[a-zA-Z\s]+$/.test(profileData.name.trim())) {
      alert("Name can only contain letters and spaces")
      return
    }
    
    setIsSavingProfile(true)
    try {
      // Ensure API client has the token
      apiClient.setToken(token)
      const response = await apiClient.updateProfile({
        name: profileData.name.trim(),
        phone: profileData.phone,
        address: profileData.address
      })
      
      if (response.success && response.data) {
        const data = response.data
        // Update local state with response data
        setProfileData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          profile_image: data.profile_image || "",
          updated_at: data.updatedAt || ""
        })
        
        // Update profile image if it changed
        if (data.profile_image) {
          // Remove /api from the base URL since images are served from root
          const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace('/api', '');
          const imageUrl = data.profile_image.startsWith('http') 
            ? data.profile_image 
            : `${baseUrl}${data.profile_image}`;
          console.log('🖼️ Profile save - updating profile image URL:', { 
            original: data.profile_image, 
            constructed: imageUrl 
          });
          setProfileImage(imageUrl)
        }
        
        setIsEditingProfile(false)
        // Show success message
        alert(`Profile updated successfully! Your name is now "${data.name}"`)
      } else {
        alert("Failed to update profile: " + (response.error || "Unknown error"))
      }
    } catch (error) {
      console.error("Error saving profile:", error)
      alert("Failed to update profile")
    } finally {
      setIsSavingProfile(false)
    }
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
      console.log('📤 Uploading profile image:', { 
        fileName: file.name, 
        fileSize: file.size, 
        fileType: file.type 
      })
      
      // Ensure API client has the token
      if (token) {
        apiClient.setToken(token)
      }
      
      // Upload to backend
      const response = await apiClient.uploadProfileAvatar(file)
      console.log('📤 Upload response:', response)
      
      if (response.success && response.data) {
        const data = response.data
        console.log('✅ Upload successful, updating UI with:', data.profile_image)
        
        // Construct the full URL for the profile image
        // Remove /api from the base URL since images are served from root
        const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace('/api', '');
        const imageUrl = data.profile_image?.startsWith('http') 
          ? data.profile_image 
          : `${baseUrl}${data.profile_image || ""}`;
        
        console.log('🖼️ Upload success - setting profile image URL:', { 
          original: data.profile_image, 
          constructed: imageUrl 
        });
        
        setProfileImage(imageUrl || "")
        setProfileData(prev => ({
          ...prev,
          profile_image: data.profile_image || ""
        }))
        alert("Profile picture updated successfully!")
      } else {
        console.error('❌ Upload failed:', response.error)
        alert("Failed to upload image: " + (response.error || "Unknown error"))
      }
    } catch (error) {
      console.error('❌ Upload error:', error)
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

  // Load profile data when component mounts
  useEffect(() => {
    console.log('🔐 Auth state:', { user, token, authLoading })
    if (user && token && !authLoading) {
      console.log('🔐 Loading profile data...')
      loadProfileData()
    } else {
      console.log('🔐 Waiting for auth to be ready...')
    }
  }, [user, token, authLoading])

  // Load data based on active section
  useEffect(() => {
    if (user && token && !authLoading) {
      switch (activeSection) {
        case 'assignments':
          loadAssignments()
          break
        case 'resources':
          loadResources()
          break
        case 'announcements':
          loadAnnouncements()
          break
        case 'submit-assignments':
          loadAssignments()
          break
        default:
          break
      }
    }
  }, [activeSection, user, token, authLoading])

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  // Handle assignment submission
  const handleSubmitAssignment = async () => {
    if (!selectedAssignmentToSubmit || !user || !token) {
      alert("Please select an assignment to submit")
      return
    }
    if (uploadedFiles.length === 0) {
      alert("Please upload at least one file")
      return
    }

    setIsLoading(true)
    try {
      // Create FormData for file upload
      const formData = new FormData()
      formData.append('file', uploadedFiles[0]) // For now, just send the first file
      if (submissionNotes) {
        formData.append('notes', submissionNotes)
      }

      // Submit to backend
      apiClient.setToken(token)
      const response = await apiClient.submitAssignment(parseInt(selectedAssignmentToSubmit), formData)
      
      if (response.success) {
        alert(`Assignment submitted successfully!`)
        
        // Reset form
        setSelectedAssignmentToSubmit("")
        setUploadedFiles([])
        setSubmissionNotes("")
        
        // Reload assignments to show updated status
        loadAssignments()
      } else {
        alert("Failed to submit assignment: " + (response.error || "Unknown error"))
      }
      
    } catch (error) {
      console.error("Error submitting assignment:", error)
      alert("Failed to submit assignment. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle resource download
  const handleResourceDownload = async (resourceId: number, title: string) => {
    if (!user || !token) {
      alert("Please log in to download resources")
      return
    }

    setIsLoading(true)
    try {
      // Download from backend
      apiClient.setToken(token)
      const blob = await apiClient.downloadResource(resourceId)
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${title}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      alert(`Downloaded: ${title}`)
    } catch (error) {
      console.error("Error downloading resource:", error)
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
    security: {
      twoFactorAuth: false,
      loginNotifications: true,
      sessionTimeout: 30,
      passwordLastChanged: "2024-01-15",
      loginHistory: [
        { date: "2024-01-20", time: "08:30 AM", location: "School Computer Lab", device: "Windows PC" },
        { date: "2024-01-19", time: "07:45 PM", location: "Home", device: "iPhone" },
        { date: "2024-01-18", time: "09:15 AM", location: "School Computer Lab", device: "Windows PC" }
      ]
    },
    notifications: {
      email: true,
      sms: false,
      push: true,
      academic: true,
      attendance: true,
      grades: true,
      assignments: true,
      announcements: true
    },
    privacy: {
      profileVisibility: "public",
      gradeVisibility: "private",
      attendanceVisibility: "private",
      allowContactByTeachers: true,
      allowContactByStudents: false
    },
    preferences: {
      theme: "light",
      language: "English",
      timezone: "UTC-5",
      dateFormat: "MM/DD/YYYY",
      timeFormat: "12-hour"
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
        <h1 className="text-3xl font-bold">
          Welcome back, {profileData.name || user?.name || "Student"}!
        </h1>
        {profileData.name && (
          <p className="text-sm text-muted-foreground mt-1">
            Great to see you, {profileData.name.split(' ')[0]}! 👋
          </p>
        )}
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Student Profile</h1>
          <p className="text-muted-foreground">View and manage your personal information</p>
        </div>
        {!isEditingProfile ? (
          <Button onClick={() => setIsEditingProfile(true)} disabled={profileLoading}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditingProfile(false)}>
              Cancel
            </Button>
            <Button onClick={saveProfileChanges} disabled={isSavingProfile}>
              {isSavingProfile ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            {profileData.updated_at && (
              <CardDescription>
                Last updated: {new Date(profileData.updated_at).toLocaleDateString()} at {new Date(profileData.updated_at).toLocaleTimeString()}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-20 w-20">
                  <AvatarImage 
                    src={profileImage} 
                    alt="Student" 
                    onError={(e) => {
                      console.error('❌ Avatar image failed to load:', profileImage, e);
                      // Test if the image URL is accessible
                      if (profileImage && !profileImage.startsWith('data:')) {
                        fetch(profileImage)
                          .then(response => {
                            console.log('🔍 Image fetch response:', response.status, response.statusText);
                          })
                          .catch(error => {
                            console.error('🔍 Image fetch error:', error);
                          });
                      }
                    }}
                    onLoad={() => {
                      console.log('✅ Avatar image loaded successfully:', profileImage);
                    }}
                  />
                  <AvatarFallback>{profileData.name ? profileData.name.substring(0, 2).toUpperCase() : "ST"}</AvatarFallback>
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
                <h3 className="text-lg font-semibold">{profileData.name || "Loading..."}</h3>
                <p className="text-muted-foreground">Student ID: {studentData.studentId}</p>
                <p className="text-muted-foreground">{studentData.grade} - {studentData.class}</p>
              </div>
            </div>
            <div className="grid gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  <span>Full Name</span>
                  <Badge variant="secondary" className="text-xs">Editable</Badge>
                </Label>
                {isEditingProfile ? (
                  <Input 
                    value={profileData.name} 
                    onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your full name (e.g., John Smith)"
                    className="font-medium"
                  />
                ) : (
                  <p className="text-sm font-medium">{profileData.name || "Loading..."}</p>
                )}
              </div>
              <div>
                <Label>Email</Label>
                {isEditingProfile ? (
                  <Input 
                    value={profileData.email} 
                    disabled 
                    className="text-sm"
                  />
                ) : (
                  <p className="text-sm">{profileData.email || "Loading..."}</p>
                )}
              </div>
              <div>
                <Label>Phone</Label>
                {isEditingProfile ? (
                  <Input 
                    value={profileData.phone} 
                    onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="Enter phone number"
                  />
                ) : (
                  <p className="text-sm">{profileData.phone || "Not set"}</p>
                )}
              </div>
              <div>
                <Label>Address</Label>
                {isEditingProfile ? (
                  <Textarea 
                    value={profileData.address} 
                    onChange={(e) => setProfileData(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Enter address"
                    rows={3}
                  />
                ) : (
                  <p className="text-sm">{profileData.address || "Not set"}</p>
                )}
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
          {dataLoading.assignments ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading assignments...</span>
            </div>
          ) : assignmentsData.length > 0 ? (
            <div className="space-y-4">
              {assignmentsData.map((assignment) => {
                const isSubmitted = submissionsData.some(sub => sub.assignment_id === assignment.id)
                const submission = submissionsData.find(sub => sub.assignment_id === assignment.id)
                const dueDate = new Date(assignment.due_date)
                const now = new Date()
                const isOverdue = dueDate < now && !isSubmitted
                
                return (
                  <div key={assignment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{assignment.title}</h3>
                        <Badge className={isSubmitted ? "bg-green-500" : isOverdue ? "bg-red-500" : "bg-yellow-500"}>
                          {isSubmitted ? "Submitted" : isOverdue ? "Overdue" : "Pending"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{assignment.subject_name || "General"}</p>
                      <p className="text-sm text-muted-foreground">{assignment.description}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-muted-foreground">
                          Due: {dueDate.toLocaleDateString()}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Max Score: {assignment.max_score}
                        </span>
                        {isSubmitted && submission && (
                          <span className="text-xs text-green-600">
                            Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!isSubmitted && !isOverdue && (
                        <Button size="sm" variant="outline" onClick={() => setActiveSection("submit-assignments")}>
                          Submit
                        </Button>
                      )}
                      <Button size="sm" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No assignments found</p>
              <p className="text-sm">Check back later for new assignments</p>
            </div>
          )}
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
              {assignmentsData.filter(a => {
                const isSubmitted = submissionsData.some(sub => sub.assignment_id === a.id)
                const dueDate = new Date(a.due_date)
                const now = new Date()
                const isOverdue = dueDate < now
                return !isSubmitted && !isOverdue
              }).map((assignment) => (
                <div key={assignment.id} className={`flex items-center justify-between p-3 border rounded-lg ${
                  selectedAssignmentToSubmit === assignment.id ? 'border-primary bg-primary/5' : ''
                }`}>
                  <div>
                    <h3 className="font-medium">{assignment.title}</h3>
                    <p className="text-sm text-muted-foreground">{assignment.subject_name || "General"}</p>
                    <p className="text-xs text-muted-foreground">Due: {new Date(assignment.due_date).toLocaleDateString()}</p>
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
                    <p className="text-sm text-muted-foreground">{resource.subject_name || "General"}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-muted-foreground">{resource.file_type}</span>
                      <span className="text-xs text-muted-foreground">
                        {(resource.file_size / 1024 / 1024).toFixed(2)} MB
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {resource.uploaded_by_name || "Teacher"}
                      </span>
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
          {dataLoading.announcements ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading announcements...</span>
            </div>
          ) : announcementsData.length > 0 ? (
            <div className="space-y-4">
              {announcementsData.map((announcement) => (
                <div key={announcement.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{announcement.title}</h3>
                        <Badge 
                          variant={announcement.type === "exam" ? "destructive" : announcement.type === "event" ? "default" : "secondary"}
                        >
                          {announcement.type}
                        </Badge>
                        <Badge variant="outline">{announcement.target_audience}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{announcement.content}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Posted on {new Date(announcement.created_at).toLocaleDateString()}</span>
                        <span>by {announcement.created_by_name}</span>
                        {announcement.class_name && <span>for {announcement.class_name}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Megaphone className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No announcements available</p>
              <p className="text-sm">Check back later for new updates</p>
            </div>
          )}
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
        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Security Settings
            </CardTitle>
            <CardDescription>Manage your account security and privacy</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Two-Factor Authentication</Label>
                  <p className="text-xs text-muted-foreground">Add an extra layer of security</p>
                </div>
                <Switch checked={settingsData.security.twoFactorAuth} />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Login Notifications</Label>
                  <p className="text-xs text-muted-foreground">Get notified of new logins</p>
                </div>
                <Switch checked={settingsData.security.loginNotifications} />
              </div>
              
              <div>
                <Label className="text-sm font-medium">Session Timeout</Label>
                <Select value={settingsData.security.sessionTimeout.toString()}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="pt-2 border-t">
                <Label className="text-sm font-medium">Password Last Changed</Label>
                <p className="text-sm text-muted-foreground">
                  {new Date(settingsData.security.passwordLastChanged).toLocaleDateString()}
                </p>
                <Button variant="outline" size="sm" className="mt-2">
                  <Key className="h-4 w-4 mr-2" />
                  Change Password
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notification Settings
            </CardTitle>
            <CardDescription>Manage how you receive notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Notification Channels</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Email Notifications</span>
                    <Switch checked={settingsData.notifications.email} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">SMS Notifications</span>
                    <Switch checked={settingsData.notifications.sms} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Push Notifications</span>
                    <Switch checked={settingsData.notifications.push} />
                  </div>
                </div>
              </div>
              
              <div className="pt-2 border-t">
                <Label className="text-sm font-medium">Notification Types</Label>
                <div className="space-y-2 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Academic Updates</span>
                    <Switch checked={settingsData.notifications.academic} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Attendance Alerts</span>
                    <Switch checked={settingsData.notifications.attendance} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Grade Notifications</span>
                    <Switch checked={settingsData.notifications.grades} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Assignment Reminders</span>
                    <Switch checked={settingsData.notifications.assignments} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Announcements</span>
                    <Switch checked={settingsData.notifications.announcements} />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Settings Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Privacy Settings
            </CardTitle>
            <CardDescription>Control who can see your information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Profile Visibility</Label>
                <Select value={settingsData.privacy.profileVisibility}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="friends">Friends Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Grade Visibility</Label>
                <Select value={settingsData.privacy.gradeVisibility}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="teachers">Teachers Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Attendance Visibility</Label>
                <Select value={settingsData.privacy.attendanceVisibility}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="teachers">Teachers Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm font-medium">Contact Permissions</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Allow teachers to contact me</span>
                    <Switch checked={settingsData.privacy.allowContactByTeachers} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Allow students to contact me</span>
                    <Switch checked={settingsData.privacy.allowContactByStudents} />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5 text-primary" />
              Display Preferences
            </CardTitle>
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
              <div>
                <Label htmlFor="dateFormat">Date Format</Label>
                <Select value={settingsData.preferences.dateFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="timeFormat">Time Format</Label>
                <Select value={settingsData.preferences.timeFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12-hour">12-hour</SelectItem>
                    <SelectItem value="24-hour">24-hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Security Activity
          </CardTitle>
          <CardDescription>Recent login activity and security events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-3">
              {settingsData.security.loginHistory.map((login, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-full">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Successful Login</p>
                      <p className="text-xs text-muted-foreground">
                        {login.date} at {login.time} • {login.location}
                      </p>
                      <p className="text-xs text-muted-foreground">Device: {login.device}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-600">
                    Verified
                  </Badge>
                </div>
              ))}
            </div>
            
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Account Security Score</Label>
                  <p className="text-xs text-muted-foreground">Based on your security settings</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">85%</div>
                  <p className="text-xs text-muted-foreground">Good</p>
                </div>
              </div>
              <Progress value={85} className="mt-2" />
            </div>
          </div>
        </CardContent>
      </Card>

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
        <AppSidebar 
          activeSection={activeSection} 
          onNavigate={setActiveSection} 
          profileImage={profileImage}
          profileData={{
            name: profileData.name,
            email: profileData.email,
            grade: studentData.grade,
            class: studentData.class
          }}
        />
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
                        <AvatarFallback>{profileData.name ? profileData.name.substring(0, 2).toUpperCase() : "ST"}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{profileData.name || "Loading..."}</p>
                        <p className="text-xs leading-none text-muted-foreground">{profileData.email || "Loading..."}</p>
                      </div>
                    </DropdownMenuLabel>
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

