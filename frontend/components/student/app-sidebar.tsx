"use client"

import type * as React from "react"
import {
  Calendar,
  CheckSquare,
  FileText,
  GraduationCap,
  HelpCircle,
  BookOpen,
  Users,
  BarChart3,
  User,
  Award,
  Bell,
  Home,
  Settings,
  LogOut,
  Clock,
  Mail,
  Download,
  Upload,
  PieChart,
  Megaphone,
  ChevronDown,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"

// Navigation data for student dashboard - matching the original
const menuItems = [
  {
    title: "Dashboard",
    icon: Home,
    id: "dashboard",
  },
  {
    title: "View Profile",
    icon: User,
    id: "profile",
  },
  {
    title: "View Timetable",
    icon: Calendar,
    id: "timetable",
  },
  {
    title: "View Grades",
    icon: PieChart,
    id: "grades",
  },
  {
    title: "Download Report Card",
    icon: Download,
    id: "report-card",
  },
  {
    title: "View Attendance",
    icon: Clock,
    id: "attendance",
  },
  {
    title: "View Assignments",
    icon: BookOpen,
    id: "assignments",
  },
  {
    title: "Submit Assignments",
    icon: Upload,
    id: "submit-assignments",
  },
  {
    title: "Download Resources",
    icon: FileText,
    id: "resources",
  },
  {
    title: "View Announcements",
    icon: Megaphone,
    id: "announcements",
  },
  {
    title: "Notifications",
    icon: Bell,
    id: "notifications",
  },
  {
    title: "Help & Support",
    icon: HelpCircle,
    id: "help",
  },
  {
    title: "Settings",
    icon: Settings,
    id: "settings",
  },
]

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  onNavigate: (section: string) => void
  activeSection: string
  profileImage?: string
  profileData?: {
    name: string
    email: string
    grade?: string
    class?: string
  }
}

export function AppSidebar({ onNavigate, activeSection, profileImage = "/placeholder-user.jpg", profileData, ...props }: AppSidebarProps) {
  const { logout } = useAuth()
  
  const handleLogout = () => {
    logout()
  }

  return (
    <Sidebar {...props}>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Student Portal</h2>
            <p className="text-sm text-muted-foreground">High School Management</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => onNavigate(item.id)}
                    isActive={activeSection === item.id}
                    className="w-full justify-start"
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

      <SidebarFooter className="border-t p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start h-auto p-2">
              <div className="flex items-center gap-3 w-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={profileImage} alt="Student" />
                  <AvatarFallback>{profileData?.name ? profileData.name.substring(0, 2).toUpperCase() : "ST"}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-medium truncate">{profileData?.name || "Loading..."}</p>
                  <p className="text-xs text-muted-foreground truncate">{profileData?.grade && profileData?.class ? `${profileData.grade}-${profileData.class}` : "Student"}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => onNavigate("profile")}>
              <User className="h-4 w-4 mr-2" />
              View Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate("settings")}>
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
