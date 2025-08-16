"use client"
import { useState, useEffect, Suspense } from "react"
import { useTheme } from "next-themes"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"
import {
  Bell,
  BookOpen,
  Calendar,
  CreditCard,
  Home,
  LogOut,
  MessageSquare,
  Settings,
  TrendingUp,
  User,
  Users,
  UserCheck,
  GraduationCap,
  School,
  Moon,
  Sun,
  CheckCircle,
  AlertCircle,
  Info,
  X,
  ClipboardList,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import { ThemeToggle } from "@/components/theme-toggle"
import { ErrorBoundary } from "./error-boundary"
import { PageLoading } from "./page-loading"

// Helper function to get profile image source with localStorage priority
function getProfileImageSrc(imagePath?: string | null, userId?: number) {
  // First priority: localStorage image
  if (userId) {
    const localImage = localStorage.getItem(`admin_profile_image_${userId}`);
    if (localImage) return localImage;
  }
  
  // Second priority: server image
  if (imagePath) {
    if (imagePath.startsWith('http') || imagePath.startsWith('blob:')) return imagePath;
    if (imagePath.startsWith('/uploads/')) {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL.slice(0, -4) : API_BASE_URL;
      return `${baseUrl}${imagePath}`;
    }
    return imagePath;
  }
  
  // Fallback to placeholder
  return '/placeholder-user.jpg';
}

// Import all page components
import { DashboardContent } from "./pages/dashboard-page"
import { UsersContent } from "./pages/users-page"
import { ClassesContent } from "./pages/classes-page"
import { AttendanceContent } from "./pages/attendance-page"
import { AcademicContent } from "./pages/academic-page"
import { FeesContent } from "./pages/fees-page"
import { CommunicationContent } from "./pages/communication-page"
import { AnalyticsContent } from "./pages/analytics-page"
import { CalendarContent } from "./pages/calendar-page"
import { SettingsContent } from "./pages/settings-page"
import { RegistrationsContent } from "./pages/registrations-page"

const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
    id: "dashboard",
  },
  {
    title: "User Management",
    url: "/users",
    icon: Users,
    id: "users",
  },
  {
    title: "Classes & Subjects",
    url: "/classes",
    icon: BookOpen,
    id: "classes",
  },
  {
    title: "Attendance",
    url: "/attendance",
    icon: UserCheck,
    id: "attendance",
  },
  {
    title: "Academic Overview",
    url: "/academic",
    icon: GraduationCap,
    id: "academic",
  },
  {
    title: "Fee Management",
    url: "/fees",
    icon: CreditCard,
    id: "fees",
  },
  {
    title: "Communication",
    url: "/communication",
    icon: MessageSquare,
    id: "communication",
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: TrendingUp,
    id: "analytics",
  },
  {
    title: "Calendar & Events",
    url: "/calendar",
    icon: Calendar,
    id: "calendar",
  },
  {
    title: "Registrations",
    url: "/registrations",
    icon: ClipboardList,
    id: "registrations",
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
    id: "settings",
  },
]

function AppSidebar({ currentPage, onPageChange, onLogout }: { currentPage: string; onPageChange: (page: string) => void; onLogout: () => void }) {
  const { theme, setTheme } = useTheme()
  const { user } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <div className="cursor-pointer" onClick={() => onPageChange("dashboard")}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <School className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">SchoolAdmin</span>
                  <span className="truncate text-xs">Management System</span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={currentPage === item.id}>
                    <div
                      className="cursor-pointer flex items-center gap-2 w-full"
                      onClick={() => onPageChange(item.id)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src={getProfileImageSrc(user?.profile_image, user?.id)} alt={user?.name || "Admin"} />
                    <AvatarFallback className="rounded-lg">{user?.name?.substring(0, 2).toUpperCase() || "AD"}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{user?.name || "Admin User"}</span>
                    <span className="truncate text-xs">{user?.email || "admin@school.edu"}</span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage src={getProfileImageSrc(user?.profile_image, user?.id)} alt={user?.name || "Admin"} />
                      <AvatarFallback className="rounded-lg">{user?.name?.substring(0, 2).toUpperCase() || "AD"}</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">{user?.name || "Admin User"}</span>
                      <span className="truncate text-xs">{user?.email || "admin@school.edu"}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onPageChange("settings")}>
                  <User className="h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPageChange("settings")}>
                  <Settings className="h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout}>
                  <LogOut className="h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

export function AdminLayout() {
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [mounted, setMounted] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const [showNotificationPopup, setShowNotificationPopup] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState<any>(null)
  const { theme, setTheme } = useTheme()
  const { logout, user, setUser } = useAuth()

  // Load profile image from localStorage when user changes
  useEffect(() => {
    if (user?.id && setUser) {
      const savedImage = localStorage.getItem(`admin_profile_image_${user.id}`);
      if (savedImage && user.profile_image !== savedImage) {
        // Update the user context with the localStorage image
        setUser({ ...user, profile_image: savedImage });
      }
    }
  }, [user?.id, user, setUser]);

  // Function to update profile image from localStorage
  const updateProfileImageFromStorage = (imageUrl: string) => {
    if (user?.id && setUser) {
      localStorage.setItem(`admin_profile_image_${user.id}`, imageUrl);
      setUser({ ...user, profile_image: imageUrl });
    }
  };

  // Notification state management
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "New User Registration",
      message: "A new teacher has registered and requires approval",
      time: "2 minutes ago",
      read: false,
      type: "registration"
    },
    {
      id: 2,
      title: "System Update",
      message: "Database backup completed successfully",
      time: "15 minutes ago",
      read: false,
      type: "system"
    },
    {
      id: 3,
      title: "Attendance Alert",
      message: "High absence rate detected in Class 10A",
      time: "1 hour ago",
      read: false,
      type: "alert"
    },
    {
      id: 4,
      title: "Fee Payment",
      message: "Bulk fee payments processed successfully",
      time: "2 hours ago",
      read: true,
      type: "payment"
    },
    {
      id: 5,
      title: "Maintenance",
      message: "Scheduled maintenance completed",
      time: "3 hours ago",
      read: true,
      type: "maintenance"
    }
  ])

  useEffect(() => {
    setMounted(true)
  }, [])

  const getCurrentPageTitle = () => {
    const page = navigationItems.find(item => item.id === currentPage)
    return page ? page.title : "Dashboard"
  }

  const handlePageChange = (pageId: string) => {
    setCurrentPage(pageId)
  }

  const handleLogout = () => {
    logout()
  }

  const markNotificationAsRead = (id: number) => {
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

  const unreadCount = notifications.filter(n => !n.read).length

  const handleNotificationClick = (notification: any) => {
    setSelectedNotification(notification)
    setShowNotificationPopup(true)
    markNotificationAsRead(notification.id)
  }

  const renderCurrentPage = () => {
    try {
      switch (currentPage) {
        case "dashboard":
          return <DashboardContent />
        case "users":
          return <UsersContent />
        case "classes":
          return <ClassesContent />
        case "attendance":
          return <AttendanceContent />
        case "academic":
          return <AcademicContent />
        case "fees":
          return <FeesContent />
        case "communication":
          return <CommunicationContent />
        case "analytics":
          return <AnalyticsContent />
        case "calendar":
          return <CalendarContent />
        case "registrations":
          return <RegistrationsContent />
        case "settings":
          return <SettingsContent />
        default:
          return <DashboardContent />
      }
    } catch (error) {
      console.error("Error rendering page:", error)
      return <DashboardContent />
    }
  }

  if (!mounted) {
    return <PageLoading />
  }

  return (
    <ErrorBoundary>
      <SidebarProvider>
        <AppSidebar currentPage={currentPage} onPageChange={handlePageChange} onLogout={handleLogout} />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="#" onClick={() => handlePageChange("dashboard")} className="cursor-pointer">
                      Admin
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{getCurrentPageTitle()}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <div className="ml-auto px-4">
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-xs text-white flex items-center justify-center">
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                      )}
                      <span className="sr-only">Notifications</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80">
                    <DropdownMenuLabel className="flex items-center justify-between">
                      <span>Notifications</span>
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={markAllAsRead}
                          className="h-auto p-0 text-xs"
                        >
                          Mark all as read
                        </Button>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No notifications
                      </div>
                    ) : (
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`flex items-start gap-3 p-3 hover:bg-muted/50 cursor-pointer ${
                              !notification.read ? "bg-muted/30" : ""
                            }`}
                            onClick={() => handleNotificationClick(notification)}
                          >
                            <div className="mt-1">
                              {notification.type === "success" && (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              )}
                              {notification.type === "warning" && (
                                <AlertCircle className="h-4 w-4 text-yellow-500" />
                              )}
                              {notification.type === "info" && (
                                <Info className="h-4 w-4 text-blue-500" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className={`text-sm font-medium ${
                                    !notification.read ? "font-semibold" : ""
                                  }`}>
                                    {notification.title}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {notification.time}
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteNotification(notification.id)}
                                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={getProfileImageSrc(user?.profile_image, user?.id)} alt={user?.name || "Admin"} />
                        <AvatarFallback>{user?.name?.substring(0, 2).toUpperCase() || "AD"}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handlePageChange("settings")}>Profile</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handlePageChange("settings")}>Settings</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>Log out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <Suspense fallback={<PageLoading />}>
              <ErrorBoundary>{renderCurrentPage()}</ErrorBoundary>
            </Suspense>
          </div>
        </SidebarInset>
      </SidebarProvider>

      {/* Notification Popup Dialog */}
      <Dialog open={showNotificationPopup} onOpenChange={setShowNotificationPopup}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedNotification?.type === "success" && (
                <CheckCircle className="h-5 w-5 text-green-500" />
              )}
              {selectedNotification?.type === "warning" && (
                <AlertCircle className="h-5 w-5 text-yellow-500" />
              )}
              {selectedNotification?.type === "info" && (
                <Info className="h-5 w-5 text-blue-500" />
              )}
              {selectedNotification?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedNotification?.time}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">
              {selectedNotification?.message}
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Logout Confirmation Dialog */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure you want to log out?</DialogTitle>
            <DialogDescription>
              This action will log you out of your current session.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowLogoutDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </ErrorBoundary>
  )
}
