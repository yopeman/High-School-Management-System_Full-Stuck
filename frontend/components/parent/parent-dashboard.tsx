"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Bell,
  BookOpen,
  Calendar,
  CreditCard,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  LogOut,
  MessageSquare,
  Settings as SettingsIcon,
  User,
  Users,
  Moon,
  Sun,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/hooks/useAuth"
import { useTheme } from "next-themes"
import { apiClient } from "@/lib/api"

// Import page components
import { DashboardOverview } from "./pages/dashboard-overview"
import { ChildProfile } from "./pages/child-profile"
import { Timetable } from "./pages/timetable"
import { Grades } from "./pages/grades"
import { Attendance } from "./pages/attendance"
import { Announcements } from "./pages/announcements"
import { FeeManagement } from "./pages/fee-management"
import { Notifications } from "./pages/notifications"
import { HelpSupport } from "./pages/help-support"
import { ManageProfile } from "./pages/manage-profile"
import { SettingsPage } from "./pages/settings"

// Sample data
const students = [
  { id: 1, name: "Abraham Demsew", grade: "Grade 10", class: "10-A", avatar: "/placeholder.svg?height=32&width=32" },
  { id: 2, name: "Eyob Demsew", grade: "Grade 8", class: "8-B", avatar: "/placeholder.svg?height=32&width=32" },
]

// Fallback mock data for development/testing
const mockNotificationsData = [
  {
    id: 1,
    title: "New Grade Posted",
    message: "Mathematics test score has been updated: A (92%)",
    type: "grade",
    date: "2024-01-28",
    time: "10:30 AM",
    read: false,
    priority: "medium",
  },
  {
    id: 2,
    title: "Parent-Teacher Conference",
    message: "Your slot has been confirmed for February 15th at 2:00 PM",
    type: "meeting",
    date: "2024-01-28",
    time: "09:15 AM",
    read: false,
    priority: "high",
  },
  {
    id: 3,
    title: "Fee Payment Reminder",
    message: "Term 2 fees are due by February 15th. Amount: ₹10,000",
    type: "fee",
    date: "2024-01-27",
    time: "11:45 AM",
    read: true,
    priority: "high",
  },
  {
    id: 4,
    title: "Attendance Alert",
    message: "Emma was marked absent today. Please contact school if this is incorrect.",
    type: "attendance",
    date: "2024-01-26",
    time: "03:30 PM",
    read: true,
    priority: "medium",
  },
  {
    id: 5,
    title: "Science Fair Registration",
    message: "Registration is now open for the Annual Science Fair 2024",
    type: "event",
    date: "2024-01-25",
    time: "02:15 PM",
    read: true,
    priority: "low",
  },
  {
    id: 6,
    title: "Library Book Due",
    message: "The book 'Advanced Mathematics' is due for return by January 30th",
    type: "library",
    date: "2024-01-24",
    time: "01:20 PM",
    read: true,
    priority: "low",
  },
  {
    id: 7,
    title: "Timetable Update",
    message: "Physics class on Tuesday has been moved to Room 205",
    type: "schedule",
    date: "2024-01-23",
    time: "04:45 PM",
    read: true,
    priority: "medium",
  },
]

const menuItems = [
  { title: "Dashboard", icon: Home, key: "dashboard" },
  { title: "Child Profile", icon: User, key: "profile" },
  { title: "Timetable", icon: Calendar, key: "timetable" },
  { title: "Grades", icon: GraduationCap, key: "grades" },
  { title: "Attendance", icon: Users, key: "attendance" },
  { title: "Announcements", icon: MessageSquare, key: "announcements" },
  { title: "Fee Management", icon: CreditCard, key: "fees" },
  { title: "Reports", icon: FileText, key: "reports" },
  { title: "Notifications", icon: Bell, key: "notifications" },
  { title: "Help & Support", icon: HelpCircle, key: "help" },
]

const bottomMenuItems = [
  { title: "Manage Profile", icon: User, key: "manage-profile" },
  { title: "Settings", icon: SettingsIcon, key: "settings" },
]

export default function ParentDashboard() {
  const [selectedStudent, setSelectedStudent] = useState(students[0])
  const [activePage, setActivePage] = useState("dashboard")
  const [notifications, setNotifications] = useState(mockNotificationsData)
  const [profilePicture, setProfilePicture] = useState("/placeholder-user.jpg")
  const [parentProfile, setParentProfile] = useState<{ name: string; email: string } | null>(null)
  const { logout, user, token: authToken } = useAuth()
  const { theme, setTheme } = useTheme()

  const unreadCount = notifications.filter((n) => !n.read).length

  // Debug authentication state
  useEffect(() => {
    console.log('🔍 ParentDashboard Auth State:', {
      user: user ? { id: user.id, name: user.name, role: user.role } : null,
      hasToken: !!authToken,
      tokenLength: authToken ? authToken.length : 0,
      tokenPreview: authToken ? authToken.substring(0, 20) + '...' : 'none'
    })
  }, [user, authToken])

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    if (!authToken) {
      console.log('❌ No auth token, using mock data')
      setNotifications(mockNotificationsData)
      return
    }

    console.log('🔑 Fetching notifications with auth token:', authToken.substring(0, 20) + '...')

    try {
      // Set the token in the API client
      apiClient.setToken(authToken)
      
      const response: any = await apiClient.getNotifications()
      console.log('📡 API Response:', response)
      
      if (response && response.success) {
        // Transform backend notifications to match frontend format
        const transformedNotifications = (response.data || []).map((notification: any) => ({
          id: notification.id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          date: new Date(notification.created_at).toISOString().split('T')[0],
          time: new Date(notification.created_at).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          read: notification.read_status,
          priority: notification.type === 'announcement' ? 'high' : 'medium',
        }))
        
        setNotifications(transformedNotifications)
        console.log('✅ Fetched notifications from backend:', transformedNotifications)
      } else {
        console.error('❌ API response indicates failure:', response)
        throw new Error(response?.error || 'Failed to fetch notifications')
      }
    } catch (error) {
      console.error('❌ Error fetching notifications:', error)
      console.warn('⚠️ Backend fetch failed, using mock data')
      setNotifications(mockNotificationsData)
    }
  }

  // Load parent profile data
  const loadParentProfile = useCallback(async () => {
    if (!authToken || !user) return
    
    try {
      apiClient.setToken(authToken)
      const response = await apiClient.getProfile()
      
      if (response.success && response.data) {
        setParentProfile({
          name: response.data.name || 'Parent',
          email: response.data.email || ''
        })
      }
    } catch (error) {
      console.error('Failed to load parent profile:', error)
      // Set default name if loading fails
      setParentProfile({ name: 'Parent', email: '' })
    }
  }, [authToken, user])

  // Load parent profile on component mount
  useEffect(() => {
    loadParentProfile()
  }, [loadParentProfile])

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications()
  }, [authToken])

  // Auto-refresh notifications every 30 seconds
  useEffect(() => {
    if (!authToken) return
    
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [authToken])

  const renderPageContent = () => {
    switch (activePage) {
      case "dashboard":
        return <DashboardOverview 
          selectedStudent={selectedStudent} 
          onNavigate={setActivePage}
          parentProfile={parentProfile}
        />
      case "profile":
        return <ChildProfile selectedStudent={selectedStudent} />
      case "timetable":
        return <Timetable selectedStudent={selectedStudent} />
      case "grades":
        return <Grades selectedStudent={selectedStudent} />
      case "attendance":
        return <Attendance selectedStudent={selectedStudent} />
      case "announcements":
        return <Announcements selectedStudent={selectedStudent} />
      case "fees":
        return <FeeManagement selectedStudent={selectedStudent} />
      case "notifications":
        return <Notifications 
          selectedStudent={selectedStudent} 
          notifications={notifications}
          onNotificationUpdate={setNotifications}
        />
      case "help":
        return <HelpSupport selectedStudent={selectedStudent} />
      case "manage-profile":
        return <ManageProfile 
          selectedStudent={selectedStudent} 
          profilePicture={profilePicture}
          onProfilePictureChange={setProfilePicture}
          onProfileUpdate={loadParentProfile}
        />
      case "settings":
        return <SettingsPage selectedStudent={selectedStudent} />
      case "reports":
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Reports</h2>
              <p className="text-muted-foreground">
                Download and view detailed academic reports for {selectedStudent.name}
              </p>
            </div>
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Reports section coming soon...</p>
            </div>
          </div>
        )
      default:
        return <DashboardOverview selectedStudent={selectedStudent} />
    }
  }

  const getPageTitle = () => {
    const menuItem = menuItems.find(item => item.key === activePage)
    const bottomMenuItem = bottomMenuItems.find(item => item.key === activePage)
    return menuItem?.title || bottomMenuItem?.title || "Dashboard"
  }

  const handleNotificationClick = async (notificationId: number) => {
    // Update local state immediately for better UX
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    )

    // Try to mark as read in backend
    if (authToken) {
      try {
        await apiClient.markNotificationAsRead(notificationId)
        console.log('✅ Notification marked as read in backend')
      } catch (error) {
        console.warn('Could not mark notification as read in backend:', error)
        // Keep the local update even if backend fails
      }
    }
  }

  const markAllNotificationsAsRead = async () => {
    // Update local state immediately
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    )

    // Try to mark all as read in backend
    if (authToken) {
      try {
        const unreadNotifications = notifications.filter(n => !n.read)
        await Promise.allSettled(
          unreadNotifications.map(n => apiClient.markNotificationAsRead(n.id))
        )
        console.log('✅ All notifications marked as read in backend')
      } catch (error) {
        console.warn('Could not mark all notifications as read in backend:', error)
        // Keep the local update even if backend fails
      }
    }
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">Parent Portal</span>
              <span className="truncate text-xs">School Management</span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Student Selection</SidebarGroupLabel>
            <SidebarGroupContent>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="w-full justify-start">
                    <Avatar className="h-6 w-6 mr-2">
                      <AvatarImage src={selectedStudent.avatar} />
                      <AvatarFallback>{selectedStudent.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">{selectedStudent.name}</span>
                      <span className="truncate text-xs">{selectedStudent.grade} - {selectedStudent.class}</span>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="start" forceMount>
                  {students.map((student) => (
                    <DropdownMenuItem
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                      className="flex items-center gap-2"
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={student.avatar} />
                        <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">{student.name}</span>
                        <span className="truncate text-xs">{student.grade} - {student.class}</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <Separator />
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      onClick={() => setActivePage(item.key)}
                      isActive={activePage === item.key}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.key === "notifications" && unreadCount > 0 && (
                        <Badge variant="destructive" className="ml-auto h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center">
                          {unreadCount}
                        </Badge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Account</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {bottomMenuItems.map((item) => (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      onClick={() => setActivePage(item.key)}
                      isActive={activePage === item.key}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2 px-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <span className="text-lg font-semibold">{getPageTitle()}</span>
          </div>
          <div className="flex items-center gap-2 px-4 ml-auto">
            {/* Dark Mode Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            
            {/* Notifications Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 text-xs flex items-center justify-center">
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-80" align="end" forceMount>
                <div className="flex items-center justify-between p-4">
                  <h4 className="font-semibold">Notifications</h4>
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllNotificationsAsRead}
                      className="text-xs"
                    >
                      Mark all as read
                    </Button>
                  )}
                </div>
                <Separator />
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      No notifications
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((notification) => (
                      <DropdownMenuItem
                        key={notification.id}
                        className="flex flex-col items-start gap-1 p-4 cursor-pointer"
                        onClick={() => handleNotificationClick(notification.id)}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-medium text-sm">{notification.title}</span>
                          {!notification.read && (
                            <div className="h-2 w-2 rounded-full bg-blue-500" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{notification.date}</span>
                          <span>•</span>
                          <span>{notification.time}</span>
                        </div>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
                {notifications.length > 5 && (
                  <>
                    <Separator />
                    <div className="p-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        onClick={() => setActivePage("notifications")}
                      >
                        View all notifications
                      </Button>
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profilePicture} />
                    <AvatarFallback>{user?.name?.charAt(0) || "P"}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profilePicture} />
                    <AvatarFallback>{user?.name?.charAt(0) || "P"}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user?.name || "Parent User"}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email || "parent@school.com"}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setActivePage("manage-profile")}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Manage Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setActivePage("settings")}>
                  <SettingsIcon className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {renderPageContent()}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
