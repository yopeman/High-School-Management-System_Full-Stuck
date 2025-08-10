"use client"

import type * as React from "react"
import {
  Calendar,
  CheckSquare,
  FileText,
  GraduationCap,
  HelpCircle,
  Upload,
  Users,
  BarChart3,
  User,
  BookOpen,
  Award,
  Megaphone,
  Home,
  Settings,
  LogOut,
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
  SidebarRail,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"

// Navigation data based on the sitemap
const navigationData = {
  main: [
    {
      title: "Dashboard",
      url: "#dashboard",
      icon: Home,
      isActive: true,
      badge: undefined,
    },
    {
      title: "Timetable",
      url: "#timetable",
      icon: Calendar,
      badge: undefined,
    },
  ],
  classroom: [
    {
      title: "Mark Attendance",
      url: "#attendance",
      icon: CheckSquare,
      badge: "Today",
    },
    {
      title: "Upload Assignments",
      url: "#assignments",
      icon: Upload,
      badge: undefined,
    },
    {
      title: "Upload Resources",
      url: "#resources",
      icon: FileText,
      badge: undefined,
    },
  ],
  grading: [
    {
      title: "Grade Submissions",
      url: "#grade-submissions",
      icon: Award,
      badge: "8",
    },
    {
      title: "Enter Student Grades",
      url: "#student-grades",
      icon: GraduationCap,
      badge: undefined,
    },
    {
      title: "View Class Reports",
      url: "#reports",
      icon: BarChart3,
      badge: undefined,
    },
  ],
  communication: [
    {
      title: "Post Announcements",
      url: "#announcements",
      icon: Megaphone,
      badge: undefined,
    },
    // Removed "Join Online Classes"
  ],
  support: [
    {
      title: "Help & Support",
      url: "#help",
      icon: HelpCircle,
      badge: undefined,
    },
    {
      title: "Manage Profile",
      url: "#profile",
      icon: User,
      badge: undefined,
    },
    {
      title: "Settings",
      url: "#settings",
      icon: Settings,
      badge: undefined,
    },
  ],
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  onNavigate: (section: string) => void
  activeSection: string
  profileImage?: string
}

export function AppSidebar({ onNavigate, activeSection, profileImage = "/placeholder-user.jpg", ...props }: AppSidebarProps) {
  const handleProfileAction = (action: string) => {
    switch (action) {
      case "profile":
        onNavigate("profile")
        break
      case "settings":
        onNavigate("settings")
        break
      case "logout":
        toast({
          title: "Logout",
          description: "You have been successfully logged out.",
        })
        // In a real app, you would handle actual logout logic here
        break
      default:
        break
    }
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <div className="flex items-center justify-start gap-2">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <BookOpen className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Teacher Portal</span>
                  <span className="truncate text-xs">High School Management</span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="justify-start">Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationData.main.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeSection === item.url.replace("#", "")}
                    onClick={() => onNavigate(item.url.replace("#", ""))}
                  >
                    <button className="flex items-center justify-start gap-2 w-full relative">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="absolute right-2">
                          {item.badge}
                        </Badge>
                      )}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Classroom Management */}
        <SidebarGroup>
          <SidebarGroupLabel className="justify-start">Classroom</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationData.classroom.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeSection === item.url.replace("#", "")}
                    onClick={() => onNavigate(item.url.replace("#", ""))}
                  >
                    <button className="flex items-center justify-start gap-2 w-full relative">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="absolute right-2">
                          {item.badge}
                        </Badge>
                      )}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Grading */}
        <SidebarGroup>
          <SidebarGroupLabel className="justify-start">Grading</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationData.grading.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeSection === item.url.replace("#", "")}
                    onClick={() => onNavigate(item.url.replace("#", ""))}
                  >
                    <button className="flex items-center justify-start gap-2 w-full relative">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="absolute right-2">
                          {item.badge}
                        </Badge>
                      )}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Communication */}
        <SidebarGroup>
          <SidebarGroupLabel className="justify-start">Communication</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationData.communication.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeSection === item.url.replace("#", "")}
                    onClick={() => onNavigate(item.url.replace("#", ""))}
                  >
                    <button className="flex items-center justify-start gap-2 w-full relative">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="absolute right-2">
                          {item.badge}
                        </Badge>
                      )}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Support */}
        <SidebarGroup>
          <SidebarGroupLabel className="justify-start">Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationData.support.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeSection === item.url.replace("#", "")}
                    onClick={() => onNavigate(item.url.replace("#", ""))}
                  >
                    <button className="flex items-center justify-start gap-2 w-full">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="ml-auto">
                          {item.badge}
                        </Badge>
                      )}
                    </button>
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
                <SidebarMenuButton size="lg" className="w-full">
                  <div className="flex items-center justify-start gap-2 w-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={profileImage} alt="Teacher" />
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">John Doe</span>
                      <span className="truncate text-xs">Mathematics Teacher</span>
                    </div>
                    <ChevronDown className="size-4" />
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">John Doe</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      john.doe@school.edu
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleProfileAction("profile")}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleProfileAction("settings")}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleProfileAction("logout")}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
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
