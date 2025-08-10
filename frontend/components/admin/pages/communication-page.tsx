"use client"

import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { MessageSquare, Send, Megaphone, FileText, Calendar, Search, Eye, Edit, Trash2 } from "lucide-react"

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

const announcements = [
  {
    id: 1,
    title: "Parent-Teacher Conference",
    content: "Annual parent-teacher conferences will be held next week. Please schedule your appointments.",
    audience: "Parents",
    date: "2024-01-20",
    status: "Published",
    views: 156,
    author: "Admin",
  },
  {
    id: 2,
    title: "School Holiday Notice",
    content: "School will be closed on January 26th for Republic Day. Classes will resume on January 27th.",
    audience: "All",
    date: "2024-01-18",
    status: "Published",
    views: 234,
    author: "Principal",
  },
  {
    id: 3,
    title: "Sports Day Registration",
    content: "Registration for annual sports day is now open. Students can register with their PE teachers.",
    audience: "Students",
    date: "2024-01-15",
    status: "Draft",
    views: 0,
    author: "Sports Coordinator",
  },
]



const noticeBoard = [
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
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("announcements")
  const [isNewAnnouncementOpen, setIsNewAnnouncementOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isSendingAnnouncement, setIsSendingAnnouncement] = useState(false)
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    audience: "",
    priority: "medium",
    sendPushNotification: true,
  })

  const getStatusBadge = (status: string) => {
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

  const getPriorityBadge = (priority: string) => {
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

  // Announcement functions
  const handleAnnouncementInputChange = (field: string, value: string | boolean) => {
    setAnnouncementForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSendAnnouncement = async () => {
    if (!announcementForm.title || !announcementForm.content || !announcementForm.audience) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    setIsSendingAnnouncement(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Create new announcement
      const newAnnouncement = {
        id: announcements.length + 1,
        title: announcementForm.title,
        content: announcementForm.content,
        audience: announcementForm.audience,
        date: new Date().toISOString().split('T')[0],
        status: "Published",
        views: 0,
        author: "Admin",
        priority: announcementForm.priority,
      }
      
      // In a real app, this would send push notifications
      if (announcementForm.sendPushNotification) {
        console.log("Sending push notification to:", announcementForm.audience)
        console.log("Notification content:", announcementForm.title)
      }
      
      // Add to announcements list (in real app, this would be saved to backend)
      announcements.unshift(newAnnouncement)
      
      toast({
        title: "Announcement Sent Successfully",
        description: `Announcement "${announcementForm.title}" has been sent to ${announcementForm.audience} with push notification.`,
      })
      
      // Reset form
      setAnnouncementForm({
        title: "",
        content: "",
        audience: "",
        priority: "medium",
        sendPushNotification: true,
      })
      
      setIsNewAnnouncementOpen(false)
      
    } catch (error) {
      toast({
        title: "Failed to Send Announcement",
        description: "There was an error sending the announcement. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSendingAnnouncement(false)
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
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{announcements.filter((a) => a.status === "Published").length}</div>
            <p className="text-xs text-muted-foreground">Sent this month</p>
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
                        value={announcementForm.audience}
                        onValueChange={(value) => handleAnnouncementInputChange("audience", value)}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select audience" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="All">All Users</SelectItem>
                          <SelectItem value="Students">Students Only</SelectItem>
                          <SelectItem value="Parents">Parents Only</SelectItem>
                          <SelectItem value="Teachers">Teachers Only</SelectItem>
                          <SelectItem value="Staff">Staff Only</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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
                          Push notifications will be sent to all {announcementForm.audience || "selected"} users immediately.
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
        <CardContent>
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
          {activeTab === "announcements" && (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Audience</TableHead>
                    <TableHead>Author</TableHead>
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
                        <div>
                          <div className="font-medium">{announcement.title}</div>
                          <div className="text-sm text-muted-foreground line-clamp-1">{announcement.content}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{announcement.audience}</Badge>
                      </TableCell>
                      <TableCell>{announcement.author}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {new Date(announcement.date).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(announcement.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Eye className="h-3 w-3 text-muted-foreground" />
                          {announcement.views}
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
            </div>
          )}



          {/* Notice Board Tab */}
          {activeTab === "notices" && (
            <div className="space-y-4">
              {noticeBoard.map((notice) => (
                <div key={notice.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{notice.title}</h3>
                      <Badge variant="outline">{notice.category}</Badge>
                      {getPriorityBadge(notice.priority)}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(notice.date).toLocaleDateString()}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{notice.content}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
