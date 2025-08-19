"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts"
import {
  Bell,
  BookOpen,
  Calendar,
  CreditCard,
  DollarSign,
  FileText,
  GraduationCap,
  Home,
  LogOut,
  MessageSquare,
  Settings,
  TrendingUp,
  User,
  Users,
  UserCheck,
  ClipboardList,
  School,
  BarChart3,
  CalendarDays,
  Megaphone,
  UserPlus,
  BookMarked,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"


const navigationItems = [
  {
    title: "Dashboard",
    url: "#",
    icon: Home,
  },
  {
    title: "User Management",
    url: "#",
    icon: Users,
  },
  {
    title: "Classes & Subjects",
    url: "#",
    icon: BookOpen,
  },
  {
    title: "Attendance",
    url: "#",
    icon: UserCheck,
  },
  {
    title: "Academic Overview",
    url: "#",
    icon: GraduationCap,
  },
  {
    title: "Fee Management",
    url: "#",
    icon: CreditCard,
  },
  {
    title: "Communication",
    url: "#",
    icon: MessageSquare,
  },
  {
    title: "Analytics",
    url: "#",
    icon: TrendingUp,
  },
  {
    title: "Calendar & Events",
    url: "#",
    icon: Calendar,
  },
  {
    title: "Settings",
    url: "#",
    icon: Settings,
  },
]

function AppSidebar() {
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="#">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <School className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">SchoolAdmin</span>
                  <span className="truncate text-xs">Management System</span>
                </div>
              </a>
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
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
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
                    <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Admin" />
                    <AvatarFallback className="rounded-lg">AD</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Admin User</span>
                    <span className="truncate text-xs">admin@school.edu</span>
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
                      <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Admin" />
                      <AvatarFallback className="rounded-lg">AD</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">Admin User</span>
                      <span className="truncate text-xs">admin@school.edu</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <LogOut />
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

export function AdminDashboard() {
  // Pie chart data and colors
  const studentStatusData = [
    { name: "Active", value: 900 },
    { name: "Pending", value: 156 },
    { name: "Graduated", value: 178 },
  ]
  const COLORS = ["#4ade80", "#fbbf24", "#818cf8"]
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [registrationOpen, setRegistrationOpen] = useState(true)
  const [registrationStartDate, setRegistrationStartDate] = useState("")
  const [registrationEndDate, setRegistrationEndDate] = useState("")
  const { logout, token } = useAuth()
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)
  const lastSavedRef = useRef<{ isOpen: boolean; startDate: string | null; endDate: string | null } | null>(null)

  const currentSettings = useMemo(() => {
    const settings = {
      isOpen: registrationOpen,
      startDate: registrationStartDate || null,
      endDate: registrationEndDate || null,
    }
    console.log('🔄 Current settings state:', settings)
    return settings
  }, [registrationOpen, registrationStartDate, registrationEndDate])

  const isDirty = useMemo(() => {
    const last = lastSavedRef.current
    if (!last) {
      console.log('🔄 isDirty: true (no last saved state)')
      return true
    }
    const dirty = (
      last.isOpen !== currentSettings.isOpen ||
      (last.startDate || null) !== (currentSettings.startDate || null) ||
      (last.endDate || null) !== (currentSettings.endDate || null)
    )
    console.log('🔄 isDirty calculation:', {
      last: last,
      current: currentSettings,
      isDirty: dirty
    })
    return dirty
  }, [currentSettings])

  useEffect(() => {
    // Load registration settings on mount
    const loadSettings = async () => {
      try {
        console.log('🔄 Loading registration settings from database...')
        const res = await apiClient.getRegistrationSettings()
        console.log('📡 API Response:', res)
        
        if (res.success && res.data) {
          console.log('✅ Successfully loaded settings:', res.data)
          setRegistrationOpen(res.data.isOpen)
          setRegistrationStartDate(res.data.startDate || "")
          setRegistrationEndDate(res.data.endDate || "")
          lastSavedRef.current = { ...res.data }
          console.log('✅ State updated - registrationOpen:', res.data.isOpen)
          return
        } else {
          console.error('❌ Failed to load registration settings:', res.error)
          toast({
            title: "Error",
            description: "Failed to load registration settings from database",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error('❌ Error loading registration settings:', error)
        toast({
          title: "Error",
          description: "Failed to load registration settings from database",
          variant: "destructive",
        })
      }
    }
    loadSettings()
  }, [])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="#">Admin</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Dashboard</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto px-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <Bell className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Admin" />
                      <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="grid auto-rows-min gap-4 md:grid-cols-3">
            <div className="aspect-video rounded-xl bg-muted/50" />
            <div className="aspect-video rounded-xl bg-muted/50" />
            <div className="aspect-video rounded-xl bg-muted/50" />
          </div>

          {/* Dashboard Stats */}
          {/* Dashboard Status Diagram (Pie Chart) */}
          <Card className="flex flex-col items-center justify-center py-6">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Student Status Overview</CardTitle>
              <CardDescription>Distribution of active, pending, and graduated students</CardDescription>
            </CardHeader>
            <CardContent>
              <PieChart width={340} height={220}>
                <Pie
                  data={studentStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  label
                >
                  {studentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </CardContent>
          </Card>

          {/* Seasonal Registration Controller */}
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5" />
                    Seasonal Registration Controller
                  </CardTitle>
                  <CardDescription>Control when students can register for the new academic year</CardDescription>
                </div>
                <Badge variant={registrationOpen ? "default" : "secondary"} className="flex items-center gap-1">
                  {registrationOpen ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  {registrationOpen ? "Open" : "Closed"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="registration-toggle" className="text-sm font-medium">
                  Registration Status
                </Label>
                <Switch 
                  id="registration-toggle" 
                  checked={registrationOpen} 
                  onCheckedChange={(checked) => {
                    console.log('🔄 Toggle changed from', registrationOpen, 'to', checked)
                    setRegistrationOpen(checked)
                  }} 
                />
              </div>
              <div className="flex items-center gap-3">
                <Button
                  disabled={!isDirty || isSaving}
                  onClick={async () => {
                    setIsSaving(true)
                    const payload = { ...currentSettings }
                    try {
                      console.log('💾 Saving registration settings to database:', payload)
                      console.log('🔑 Current token:', token ? 'Present' : 'Missing')
                      
                      const res = await apiClient.updateRegistrationSettings(payload)
                      console.log('📡 Save API Response:', res)
                      
                      if (res.success && res.data) {
                        console.log('✅ Registration settings saved to database:', res.data)
                        lastSavedRef.current = { ...res.data }
                        
                        // Update localStorage for landing page
                        if (typeof window !== 'undefined') {
                          const toStore = { ...res.data, updatedAt: (res.data as any).updatedAt || new Date().toISOString() }
                          localStorage.setItem('registrationSettings', JSON.stringify(toStore))
                          // Notify other listeners in the same tab
                          window.dispatchEvent(new CustomEvent('registrationSettingsUpdated', { detail: toStore }))
                        }
                        
                        toast({ 
                          title: 'Settings Saved!', 
                          description: 'Registration settings have been saved to the database and will persist after refresh.' 
                        })
                      } else {
                        console.error('❌ Failed to save registration settings:', res.error)
                        toast({
                          title: "Error",
                          description: res.error || "Failed to save registration settings to database",
                          variant: "destructive",
                        })
                      }
                    } catch (error) {
                      console.error('❌ Error saving registration settings:', error)
                      toast({
                        title: "Error",
                        description: "Failed to save registration settings to database",
                        variant: "destructive",
                      })
                    } finally {
                      setIsSaving(false)
                    }
                  }}
                >
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </Button>
                {!isDirty && <span className="text-xs text-muted-foreground">All changes saved</span>}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Registration Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={registrationStartDate}
                    onChange={(e) => setRegistrationStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">Registration End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={registrationEndDate}
                    onChange={(e) => setRegistrationEndDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>Current registrations: 156 pending approval</span>
              </div>
            </CardContent>
          </Card>

          {/* Main Dashboard Sections */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* User Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Management
                </CardTitle>
                <CardDescription>Manage students, teachers, parents, and staff</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add/Edit Users
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <User className="mr-2 h-4 w-4" />
                  Assign Roles
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <ClipboardList className="mr-2 h-4 w-4" />
                  View User List
                </Button>
              </CardContent>
            </Card>

            {/* Class & Subject Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Classes & Subjects
                </CardTitle>
                <CardDescription>Manage academic structure and timetables</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <BookMarked className="mr-2 h-4 w-4" />
                  Manage Classes
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Manage Subjects
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Clock className="mr-2 h-4 w-4" />
                  Timetable Management
                </Button>
              </CardContent>
            </Card>

            {/* Attendance Monitoring */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Attendance Monitoring
                </CardTitle>
                <CardDescription>Track and manage student attendance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Reports
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Bell className="mr-2 h-4 w-4" />
                  Send Notifications
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <FileText className="mr-2 h-4 w-4" />
                  Export Data
                </Button>
              </CardContent>
            </Card>

            {/* Academic Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Academic Overview
                </CardTitle>
                <CardDescription>Monitor grades and academic performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Grades
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <FileText className="mr-2 h-4 w-4" />
                  Generate Reports
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <DollarSign className="mr-2 h-4 w-4" />
                  Track Payments
                </Button>
              </CardContent>
            </Card>

            {/* Fee Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Fee Management
                </CardTitle>
                <CardDescription>Handle invoices and payment tracking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <FileText className="mr-2 h-4 w-4" />
                  Generate Invoices
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Payment Status
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Financial Reports
                </Button>
              </CardContent>
            </Card>

            {/* Communication */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Communication
                </CardTitle>
                <CardDescription>Send announcements and manage notices</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Megaphone className="mr-2 h-4 w-4" />
                  Send Announcements
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <FileText className="mr-2 h-4 w-4" />
                  Notice Board
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Messages
                </Button>
              </CardContent>
            </Card>

            {/* System Analytics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  System Analytics
                </CardTitle>
                <CardDescription>View statistics and export reports</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Dashboard Stats
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <FileText className="mr-2 h-4 w-4" />
                  Export Reports
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Performance Metrics
                </Button>
              </CardContent>
            </Card>

            {/* Calendar & Events */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Calendar & Events
                </CardTitle>
                <CardDescription>Manage school events and holidays</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <CalendarDays className="mr-2 h-4 w-4" />
                  Add Events
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Calendar className="mr-2 h-4 w-4" />
                  Set Holidays
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Clock className="mr-2 h-4 w-4" />
                  Exam Schedule
                </Button>
              </CardContent>
            </Card>

            {/* Settings & Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Settings & Preferences
                </CardTitle>
                <CardDescription>Configure system settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="dark-mode" className="text-sm font-medium">
                    Dark Mode
                  </Label>
                  <Switch id="dark-mode" checked={isDarkMode} onCheckedChange={setIsDarkMode} />
                </div>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Bell className="mr-2 h-4 w-4" />
                  Notification Settings
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Settings className="mr-2 h-4 w-4" />
                  System Config
                </Button>
              </CardContent>
            </Card>


          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
