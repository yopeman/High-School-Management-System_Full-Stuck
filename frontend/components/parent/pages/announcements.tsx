"use client"

import { MessageSquare, Pin, Calendar, Users, AlertTriangle, Info, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

interface AnnouncementsProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

const announcementsData = [
  {
    id: 1,
    title: "Parent-Teacher Conference Scheduled",
    content:
      "Dear parents, we are pleased to announce that the Parent-Teacher Conference for Term 2 has been scheduled for February 15-16, 2024. Please book your slots through the school portal by February 10th. Individual meetings will be 15 minutes each.",
    date: "2024-01-28",
    time: "10:30 AM",
    priority: "high",
    category: "Meeting",
    author: "Principal's Office",
    pinned: true,
    read: false,
    targetAudience: "All Parents",
  },
  {
    id: 2,
    title: "School Holiday - Republic Day",
    content:
      "The school will remain closed on January 26th, 2024, in observance of Republic Day. Regular classes will resume on January 27th. We encourage students to participate in local Republic Day celebrations.",
    date: "2024-01-25",
    time: "09:00 AM",
    priority: "medium",
    category: "Holiday",
    author: "Administration",
    pinned: true,
    read: true,
    targetAudience: "All Students & Parents",
  },
  {
    id: 3,
    title: "Science Fair 2024 - Registration Open",
    content:
      "We are excited to announce the Annual Science Fair 2024! Students from grades 6-12 can participate. Registration deadline is February 5th. Projects should be submitted by February 20th. Prizes will be awarded in different categories.",
    date: "2024-01-24",
    time: "02:15 PM",
    priority: "medium",
    category: "Event",
    author: "Science Department",
    pinned: false,
    read: true,
    targetAudience: "Grades 6-12",
  },
  {
    id: 4,
    title: "New Library Books Available",
    content:
      "The school library has received a new collection of 200+ books covering various subjects including fiction, non-fiction, and academic references. Students can now borrow these books. Library hours: 8:00 AM - 4:00 PM.",
    date: "2024-01-22",
    time: "11:45 AM",
    priority: "low",
    category: "Library",
    author: "Library Department",
    pinned: false,
    read: true,
    targetAudience: "All Students",
  },
  {
    id: 5,
    title: "Mid-term Examination Schedule",
    content:
      "The mid-term examinations for all grades will be conducted from February 5-12, 2024. Detailed timetables have been shared with students. Please ensure students are well-prepared and arrive 30 minutes before each exam.",
    date: "2024-01-20",
    time: "03:30 PM",
    priority: "high",
    category: "Examination",
    author: "Academic Office",
    pinned: false,
    read: true,
    targetAudience: "All Students & Parents",
  },
  {
    id: 6,
    title: "Sports Day Registration",
    content:
      "Annual Sports Day will be held on March 15, 2024. Registration for various events is now open. Students can register for multiple events. Practice sessions will begin from February 1st. Contact the sports department for more details.",
    date: "2024-01-18",
    time: "01:20 PM",
    priority: "medium",
    category: "Sports",
    author: "Sports Department",
    pinned: false,
    read: true,
    targetAudience: "All Students",
  },
  {
    id: 7,
    title: "Fee Payment Reminder",
    content:
      "This is a gentle reminder that the Term 2 fees are due by February 15, 2024. Please make payments through the online portal or visit the accounts office. Late payment charges will apply after the due date.",
    date: "2024-01-16",
    time: "09:15 AM",
    priority: "high",
    category: "Finance",
    author: "Accounts Department",
    pinned: false,
    read: true,
    targetAudience: "All Parents",
  },
]

export function Announcements({ selectedStudent }: AnnouncementsProps) {
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "medium":
        return <Info className="h-4 w-4 text-yellow-500" />
      default:
        return <CheckCircle className="h-4 w-4 text-green-500" />
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">High Priority</Badge>
      case "medium":
        return <Badge variant="default">Medium Priority</Badge>
      default:
        return <Badge variant="secondary">Low Priority</Badge>
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Meeting":
        return <Users className="h-4 w-4" />
      case "Holiday":
        return <Calendar className="h-4 w-4" />
      case "Event":
        return <Calendar className="h-4 w-4" />
      case "Examination":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <MessageSquare className="h-4 w-4" />
    }
  }

  const pinnedAnnouncements = announcementsData.filter((announcement) => announcement.pinned)
  const regularAnnouncements = announcementsData.filter((announcement) => !announcement.pinned)
  const unreadCount = announcementsData.filter((announcement) => !announcement.read).length

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">School Announcements</h2>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="px-3 py-1">
              {unreadCount} Unread
            </Badge>
          )}
        </div>
        <p className="text-muted-foreground">Stay updated with the latest school news and important information</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Pin className="h-4 w-4 text-primary" />
              <div>
                <p className="text-2xl font-bold">{pinnedAnnouncements.length}</p>
                <p className="text-sm text-muted-foreground">Pinned</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{announcementsData.filter((a) => a.priority === "high").length}</p>
                <p className="text-sm text-muted-foreground">High Priority</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{announcementsData.length}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{announcementsData.length - unreadCount}</p>
                <p className="text-sm text-muted-foreground">Read</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pinned Announcements */}
      {pinnedAnnouncements.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Pin className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Pinned Announcements</h3>
          </div>
          {pinnedAnnouncements.map((announcement) => (
            <Card key={announcement.id} className="border-l-4 border-l-primary">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {!announcement.read && <div className="h-2 w-2 bg-blue-500 rounded-full"></div>}
                      <CardTitle className="text-lg">{announcement.title}</CardTitle>
                      <Pin className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(announcement.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        {getCategoryIcon(announcement.category)}
                        {announcement.category}
                      </div>
                      <span>By: {announcement.author}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">{getPriorityBadge(announcement.priority)}</div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed mb-4">{announcement.content}</p>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{announcement.targetAudience}</Badge>
                  <span className="text-xs text-muted-foreground">{announcement.time}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pinnedAnnouncements.length > 0 && <Separator />}

      {/* Regular Announcements */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Recent Announcements</h3>
        {regularAnnouncements.map((announcement) => (
          <Card key={announcement.id} className={!announcement.read ? "border-l-4 border-l-blue-500" : ""}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {!announcement.read && <div className="h-2 w-2 bg-blue-500 rounded-full"></div>}
                    <CardTitle className="text-lg">{announcement.title}</CardTitle>
                    {getPriorityIcon(announcement.priority)}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(announcement.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      {getCategoryIcon(announcement.category)}
                      {announcement.category}
                    </div>
                    <span>By: {announcement.author}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">{getPriorityBadge(announcement.priority)}</div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed mb-4">{announcement.content}</p>
              <div className="flex items-center justify-between">
                <Badge variant="outline">{announcement.targetAudience}</Badge>
                <span className="text-xs text-muted-foreground">{announcement.time}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-center">
        <Button variant="outline">Load More Announcements</Button>
      </div>
    </div>
  )
}
