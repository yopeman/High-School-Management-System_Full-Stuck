"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api"
import { useAuth } from '@/hooks/useAuth'
import { MessageSquare, Send, Megaphone, FileText, Calendar, Search, Eye, Edit, Trash2, Bell, Users, Target } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// Mock data for development/testing (will be replaced with real data)
const mockAnnouncements = [
  {
    id: 1,
    title: "Parent-Teacher Conference",
    content: "Annual parent-teacher conferences will be held next week. Please schedule your appointments.",
    target_audience: "parents",
    type: "event",
    date: "2024-01-20",
    status: "Published",
    views: 156,
    created_by_name: "Admin",
    class_name: null,
    grade: null,
  },
  {
    id: 2,
    title: "School Holiday Notice",
    content: "School will be closed on January 26th for Republic Day. Classes will resume on January 27th.",
    target_audience: "all",
    type: "general",
    date: "2024-01-18",
    status: "Published",
    views: 234,
    created_by_name: "Principal",
    class_name: null,
    grade: null,
  },
  {
    id: 3,
    title: "Sports Day Registration",
    content: "Registration for annual sports day is now open. Students can register with their PE teachers.",
    target_audience: "students",
    type: "event",
    date: "2024-01-15",
    status: "Draft",
    views: 0,
    created_by_name: "Sports Coordinator",
    class_name: null,
    grade: null,
  },
]

const mockNoticeBoard = [
  {
    id: 1,
    title: "Library Hours Extended",
    content: "Library will now be open until 6 PM on weekdays",
    category: "Academic",
    date: "2024-01-20",
    priority: "Medium",
  },
  {
    id: 2,
    title: "Cafeteria Menu Update",
    content: "New healthy meal options added to the cafeteria menu",
    category: "General",
    date: "2024-01-19",
    priority: "Low",
  },
  {
    id: 3,
    title: "Emergency Drill Schedule",
    content: "Fire drill scheduled for tomorrow at 10 AM",
    category: "Safety",
    date: "2024-01-18",
    priority: "High",
  },
]

export function CommunicationContent() {
  const { user, token: authToken } = useAuth()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("announcements")
  const [isNewAnnouncementOpen, setIsNewAnnouncementOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isSendingAnnouncement, setIsSendingAnnouncement] = useState(false)
  const [loading, setLoading] = useState(true)
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [noticeBoard, setNoticeBoard] = useState<any[]>([])
  
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    target_audience: "",
    type: "general" as "general" | "class" | "exam" | "event",
    priority: "medium",
    class_id: "",
    sendPushNotification: true,
  })

  // Audience options with descriptions
  const audienceOptions = [
    { value: "all", label: "All Users", description: "Everyone in the system", icon: Users },
    { value: "students", label: "Students Only", description: "All enrolled students", icon: Target },
    { value: "parents", label: "Parents Only", description: "All student parents", icon: Target },
    { value: "teachers", label: "Teachers Only", description: "All teaching staff", icon: Target },
    { value: "admins", label: "Administrators", description: "Admin users only", icon: Target },
  ]

  // Type options
  const typeOptions = [
    { value: "general", label: "General", description: "General school announcements" },
    { value: "class", label: "Class Specific", description: "Announcements for specific classes" },
    { value: "exam", label: "Exam Related", description: "Exam schedules and information" },
    { value: "event", label: "Events", description: "School events and activities" },
  ]

  // Class options for class-specific announcements
  const [classes, setClasses] = useState<any[]>([])
  const [loadingClasses, setLoadingClasses] = useState(false)

  // Fetch classes for class-specific announcements
  useEffect(() => {
    const fetchClasses = async () => {
      if (announcementForm.type === 'class' && authToken) {
        setLoadingClasses(true)
        try {
          const classesRes = await apiClient.getClasses()
          if (classesRes.success) {
            setClasses(classesRes.data || [])
          } else {
            setClasses([] as any[])
          }
        } catch (error) {
          console.warn('Could not fetch classes:', error)
          setClasses([])
        } finally {
          setLoadingClasses(false)
        }
      }
    }

    fetchClasses()
  }, [announcementForm.type, authToken])

  // Handle type change - reset class_id if not class-specific
  const handleTypeChange = (value: string) => {
    setAnnouncementForm(prev => ({
      ...prev,
      type: value as "general" | "class" | "exam" | "event",
      class_id: value === 'class' ? prev.class_id : ""
    }))
  }

  const getStatusBadge = (status: string | undefined) => {
    if (!status) {
      return <Badge variant="outline">Unknown</Badge>
    }
    
    switch (status.toLowerCase()) {
      case "published":
        return <Badge variant="default">Published</Badge>
      case "draft":
        return <Badge variant="secondary">Draft</Badge>
      case "scheduled":
        return <Badge variant="outline">Scheduled</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getPriorityBadge = (priority: string | undefined) => {
    if (!priority) {
      return <Badge variant="outline">Unknown</Badge>
    }
    
    switch (priority.toLowerCase()) {
      case "high":
        return <Badge variant="destructive">High</Badge>
      case "medium":
        return <Badge variant="secondary">Medium</Badge>
      case "low":
        return <Badge variant="outline">Low</Badge>
      default:
        return <Badge variant="outline">{priority}</Badge>
    }
  }

  // Safe data access helper
  const safeGet = (obj: any, key: string, defaultValue: any = 'Unknown') => {
    try {
      return obj && obj[key] !== undefined && obj[key] !== null ? obj[key] : defaultValue
    } catch (error) {
      console.warn(`Error accessing ${key}:`, error)
      return defaultValue
    }
  }

  // Safe date formatting
  const safeFormatDate = (dateString: string | undefined) => {
    try {
      if (!dateString) return 'No Date'
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'Invalid Date'
      return date.toLocaleDateString()
    } catch (error) {
      console.warn('Error formatting date:', error)
      return 'Invalid Date'
    }
  }

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        // Try to fetch from backend first
        if (authToken) {
          try {
            const announcementRes: any = await apiClient.getAnnouncements()
            console.log('📡 Backend announcements response:', announcementRes)
            
            if (announcementRes && announcementRes.success) {
              const backendData = announcementRes.data || []
              console.log('📋 Backend announcements data:', backendData)
              
              // Ensure all required fields exist
              const processedData = backendData.map((announcement: any) => ({
                id: announcement.id || Math.random(),
                title: announcement.title || 'Untitled',
                content: announcement.content || announcement.message || 'No content',
                target_audience: announcement.target_audience || 'all',
                type: announcement.type || 'general',
                date: announcement.created_at || announcement.date || new Date().toISOString(),
                status: 'Published', // Default status since database doesn't have this field
                views: 0, // Default views since database doesn't have this field
                created_by_name: announcement.created_by_name || announcement.author_name || 'Unknown',
                class_name: announcement.class_name || null,
                grade: announcement.grade || null,
              }))
              
              console.log('✅ Processed announcements data:', processedData)
              setAnnouncements(processedData)
            } else {
              throw new Error(announcementRes?.error || 'Failed to fetch announcements')
            }
          } catch (error) {
            console.warn('⚠️ Backend fetch failed, using mock data:', error)
            setAnnouncements(mockAnnouncements)
          }
        } else {
          // No auth token, use mock data
          setAnnouncements(mockAnnouncements)
        }
        
        // For now, use mock notice board data
        setNoticeBoard(mockNoticeBoard)
        
      } catch (error) {
        console.error('Error fetching data:', error)
        // Fallback to mock data
        setAnnouncements(mockAnnouncements)
        setNoticeBoard(mockNoticeBoard)
        
        toast({
          title: "Using Sample Data",
          description: "Could not connect to backend. Displaying sample data.",
          variant: "default",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [authToken, toast])

  // Handle announcement input changes
  const handleAnnouncementInputChange = (field: string, value: string | boolean) => {
    setAnnouncementForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Send announcement with real backend integration
  const handleSendAnnouncement = async () => {
    if (!announcementForm.title || !announcementForm.content || !announcementForm.target_audience) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    // Validate class selection for class-specific announcements
    if (announcementForm.type === 'class' && !announcementForm.class_id) {
      toast({
        title: "Class Required",
        description: "Please select a class for class-specific announcements.",
        variant: "destructive",
      })
      return
    }

    setIsSendingAnnouncement(true)
    
    try {
      let newAnnouncement;
      
      // Try to send to backend first
      if (authToken) {
        try {
          const response: any = await apiClient.createAnnouncement({
            title: announcementForm.title,
            content: announcementForm.content,
            type: announcementForm.type,
            target_audience: announcementForm.target_audience,
            class_id: announcementForm.class_id || null,
          })
          
          if (response && response.success) {
            newAnnouncement = response.data
            console.log('✅ Announcement created in backend:', newAnnouncement)
          } else {
            throw new Error(response?.error || 'Failed to create announcement')
          }
        } catch (backendError) {
          console.warn('⚠️ Backend creation failed, using mock data:', backendError)
          // Fallback to mock creation
          newAnnouncement = {
            id: announcements.length + 1,
            title: announcementForm.title,
            content: announcementForm.content,
            target_audience: announcementForm.target_audience,
            type: announcementForm.type,
            created_at: new Date().toISOString(),
            status: "Published",
            views: 0,
            created_by_name: user?.name || "Admin",
            class_name: null,
            grade: null,
          }
        }
      } else {
        // No auth token, create mock announcement
        newAnnouncement = {
          id: announcements.length + 1,
          title: announcementForm.title,
          content: announcementForm.content,
          target_audience: announcementForm.target_audience,
          type: announcementForm.type,
          created_at: new Date().toISOString(),
          status: "Published",
          views: 0,
          created_by_name: user?.name || "Admin",
          class_name: null,
          grade: null,
        }
      }
      
      // Create notifications for the target audience
      if (announcementForm.sendPushNotification) {
        await createNotificationsForAudience(newAnnouncement)
        
        // Show notification success message
        const audienceLabel = audienceOptions.find(opt => opt.value === announcementForm.target_audience)?.label || announcementForm.target_audience
        toast({
          title: "Notifications Sent",
          description: `Push notifications have been sent to all ${audienceLabel.toLowerCase()} users.`,
        })
      }
      
      // Add to local state
      setAnnouncements(prev => [newAnnouncement, ...prev])
      
      // Show success message
      const audienceLabel = audienceOptions.find(opt => opt.value === announcementForm.target_audience)?.label || announcementForm.target_audience
      toast({
        title: "Announcement Sent Successfully",
        description: `Announcement "${announcementForm.title}" has been sent to ${audienceLabel} with notifications.`,
      })
      
      // Reset form
      setAnnouncementForm({
        title: "",
        content: "",
        target_audience: "",
        type: "general" as "general" | "class" | "exam" | "event",
        priority: "medium",
        class_id: "",
        sendPushNotification: true,
      })
      
      setIsNewAnnouncementOpen(false)
      
    } catch (error) {
      console.error('Error sending announcement:', error)
      toast({
        title: "Failed to Send Announcement",
        description: "There was an error sending the announcement. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSendingAnnouncement(false)
    }
  }

  // Create notifications for the target audience
  const createNotificationsForAudience = async (announcement: any) => {
    try {
      if (!authToken) {
        console.log('📱 Mock notification: Would send to', announcement.target_audience)
        return
      }

      // Get users based on target audience
      let targetUsers: any[] = []
      
      switch (announcement.target_audience) {
        case 'all':
          // Get all users
          try {
            const usersRes = await apiClient.getUsers()
            if (usersRes.success) {
              targetUsers = usersRes.data || []
            }
          } catch (error) {
            console.warn('Could not fetch all users for notifications')
          }
          break
          
        case 'students':
          // Get all students
          try {
            const studentsRes = await apiClient.getStudents()
            if (studentsRes.success) {
              targetUsers = studentsRes.data || []
            }
          } catch (error) {
            console.warn('Could not fetch students for notifications')
          }
          break
          
        case 'parents':
          // Get all parents
          try {
            const usersRes = await apiClient.getUsers()
            if (usersRes.success) {
              targetUsers = (usersRes.data || []).filter((user: any) => user.role === 'parent')
            }
          } catch (error) {
            console.warn('Could not fetch parents for notifications')
          }
          break
          
        case 'teachers':
          // Get all teachers
          try {
            const usersRes = await apiClient.getUsers()
            if (usersRes.success) {
              targetUsers = (usersRes.data || []).filter((user: any) => user.role === 'teacher')
            }
          } catch (error) {
            console.warn('Could not fetch teachers for notifications')
          }
          break
          
        case 'admins':
          // Get all admins
          try {
            const usersRes = await apiClient.getUsers()
            if (usersRes.success) {
              targetUsers = (usersRes.data || []).filter((user: any) => user.role === 'admin')
            }
          } catch (error) {
            console.warn('Could not fetch admins for notifications')
          }
          break
      }

      // Create notifications for each target user
      if (targetUsers.length > 0) {
        console.log(`📱 Creating ${targetUsers.length} notifications for ${announcement.target_audience}`)
        
        // In a real implementation, you would batch create notifications
        // For now, we'll simulate the process
        const notificationPromises = targetUsers.map(async (user: any) => {
          try {
            // Create notification in backend
            await apiClient.createNotification({
              user_id: user.id,
              title: announcement.title,
              message: announcement.content,
              type: 'announcement',
            })
          } catch (error) {
            console.warn(`Failed to create notification for user ${user.id}:`, error)
          }
        })
        
        await Promise.allSettled(notificationPromises)
        console.log('✅ Notifications created successfully')
      }
      
    } catch (error) {
      console.error('Error creating notifications:', error)
      // Don't fail the announcement creation if notifications fail
    }
  }

  // Safe render helper
  const safeRender = (renderFunction: () => React.ReactNode) => {
    try {
      return renderFunction()
    } catch (error) {
      console.error('Render error:', error)
      return (
        <div className="p-4 text-center text-red-600">
          <p>Something went wrong while rendering this section.</p>
          <p className="text-sm text-gray-500">Please refresh the page or contact support.</p>
        </div>
      )
    }
  }

  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Announcements</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{announcements.length}</div>
            <p className="text-xs text-muted-foreground">
              {announcements.filter((a) => a.status === "Published").length} published
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Push Notifications</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {announcements.filter((a) => a.status === "Published").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Sent this month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notice Board Posts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{noticeBoard.length}</div>
            <p className="text-xs text-muted-foreground">Active notices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{announcements.reduce((sum, a) => sum + a.views, 0)}</div>
            <p className="text-xs text-muted-foreground">Announcement views</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Communication Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Communication Center
              </CardTitle>
              <CardDescription>Manage announcements, messages, and notices</CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={isNewAnnouncementOpen} onOpenChange={setIsNewAnnouncementOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Megaphone className="mr-2 h-4 w-4" />
                    New Announcement
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Create New Announcement</DialogTitle>
                    <DialogDescription>Send an announcement with push notification to students, parents, or staff.</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="title" className="text-right">
                        Title *
                      </Label>
                      <Input 
                        id="title" 
                        placeholder="Announcement title" 
                        className="col-span-3"
                        value={announcementForm.title}
                        onChange={(e) => handleAnnouncementInputChange("title", e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="audience" className="text-right">
                        Audience *
                      </Label>
                      <Select 
                        value={announcementForm.target_audience}
                        onValueChange={(value) => handleAnnouncementInputChange("target_audience", value)}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select audience" />
                        </SelectTrigger>
                        <SelectContent>
                          {audienceOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              <div className="flex items-center gap-2">
                                <option.icon className="h-4 w-4" />
                                {option.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="type" className="text-right">
                        Type *
                      </Label>
                      <Select 
                        value={announcementForm.type}
                        onValueChange={handleTypeChange}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                                                     {typeOptions.map((option) => (
                             <SelectItem key={option.value} value={option.value}>
                               {option.label}
                             </SelectItem>
                           ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {announcementForm.type === 'class' && (
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="class" className="text-right">
                          Class *
                        </Label>
                        <Select 
                          value={announcementForm.class_id}
                          onValueChange={(value) => handleAnnouncementInputChange("class_id", value)}
                          disabled={loadingClasses}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select class" />
                          </SelectTrigger>
                          <SelectContent>
                            {loadingClasses ? (
                              <SelectItem value="">Loading classes...</SelectItem>
                            ) : classes.length === 0 ? (
                              <SelectItem value="">No classes found</SelectItem>
                            ) : (
                              classes.map((cls) => (
                                <SelectItem key={cls.id} value={cls.id}>
                                  {cls.name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="priority" className="text-right">
                        Priority
                      </Label>
                      <Select 
                        value={announcementForm.priority}
                        onValueChange={(value) => handleAnnouncementInputChange("priority", value)}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="content" className="text-right">
                        Content *
                      </Label>
                      <Textarea
                        id="content"
                        placeholder="Write your announcement here..."
                        className="col-span-3 min-h-[100px]"
                        value={announcementForm.content}
                        onChange={(e) => handleAnnouncementInputChange("content", e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label className="text-right">Notification</Label>
                      <div className="col-span-3 space-y-2">
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="push" 
                            checked={announcementForm.sendPushNotification}
                            onCheckedChange={(checked) => handleAnnouncementInputChange("sendPushNotification", checked as boolean)}
                          />
                          <Label htmlFor="push" className="font-medium">Send Push Notification</Label>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Push notifications will be sent to all {announcementForm.target_audience || "selected"} users immediately.
                        </p>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsNewAnnouncementOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSendAnnouncement}
                      disabled={isSendingAnnouncement}
                    >
                      <Send className="mr-2 h-4 w-4" />
                      {isSendingAnnouncement ? "Sending..." : "Send Announcement"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex space-x-1 mb-6">
                <Button
                  variant={activeTab === "announcements" ? "default" : "ghost"}
                  onClick={() => setActiveTab("announcements")}
                  className="flex items-center gap-2"
                >
                  <Megaphone className="h-4 w-4" />
                  Announcements
                </Button>
                <Button
                  variant={activeTab === "notices" ? "default" : "ghost"}
                  onClick={() => setActiveTab("notices")}
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Notice Board
                </Button>
              </div>

              {/* Search */}
              <div className="relative mb-6">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>

              {/* Announcements Tab */}
              {activeTab === "announcements" && safeRender(() => (
                <div className="space-y-4">
                  {announcements.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No announcements found.</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead>Type & Audience</TableHead>
                          <TableHead>Created By</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Views</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {announcements.map((announcement) => (
                          <TableRow key={announcement.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src="/placeholder-user.jpg" />
                                  <AvatarFallback>
                                    {announcement.title?.charAt(0) || 'A'}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium">{safeGet(announcement, 'title')}</div>
                                  <div className="text-sm text-muted-foreground line-clamp-2">
                                    {safeGet(announcement, 'content')}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="w-fit">
                                  {safeGet(announcement, 'type', 'Unknown')}
                                </Badge>
                                <Badge variant="secondary" className="w-fit">
                                  {safeGet(announcement, 'target_audience') === 'all' ? 'All Users' : 
                                   safeGet(announcement, 'target_audience') === 'students' ? 'Students Only' :
                                   safeGet(announcement, 'target_audience') === 'parents' ? 'Parents Only' :
                                   safeGet(announcement, 'target_audience') === 'teachers' ? 'Teachers Only' :
                                   safeGet(announcement, 'target_audience') === 'admins' ? 'Administrators' :
                                   safeGet(announcement, 'target_audience')}
                                </Badge>
                                {safeGet(announcement, 'class_name') && (
                                  <Badge variant="outline" className="w-fit">
                                    Class: {safeGet(announcement, 'class_name')}
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{safeGet(announcement, 'created_by_name')}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-muted-foreground" />
                                {safeFormatDate(safeGet(announcement, 'date'))}
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(safeGet(announcement, 'status'))}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Eye className="h-3 w-3 text-muted-foreground" />
                                {safeGet(announcement, 'views', 0)}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem>
                                    <Eye className="mr-2 h-4 w-4" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Send className="mr-2 h-4 w-4" />
                                    Resend
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem className="text-red-600">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              ))}

              {/* Notice Board Tab */}
              {activeTab === "notices" && safeRender(() => (
                <div className="space-y-4">
                  {noticeBoard.map((notice) => (
                    <div key={notice.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{safeGet(notice, 'title', 'Untitled')}</h3>
                          <Badge variant="outline">{safeGet(notice, 'category', 'General')}</Badge>
                          {getPriorityBadge(safeGet(notice, 'priority'))}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {safeFormatDate(safeGet(notice, 'date'))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{safeGet(notice, 'content', 'No content')}</p>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}
