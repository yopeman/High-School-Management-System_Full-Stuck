"use client"

import { useState } from "react"
import { Megaphone, Plus, Pin, Trash2, Edit, Save, X } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "@/hooks/use-toast"
import { format } from "date-fns"

const teacherSubject = "Mathematics"

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics" },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics" },
].filter((cls) => cls.subject === teacherSubject)

const mockAnnouncements = [
  {
    id: "ann-001",
    title: "Midterm Exam Schedule Update",
    message:
      "Please note the revised schedule for the Mathematics midterm exam. It will now be held on August 25th at 9:00 AM in Room 201.",
    classId: "10A",
    className: "Grade 10A - Mathematics",
    date: "2025-08-10",
    isPinned: true,
  },
  {
    id: "ann-002",
    title: "Homework Submission Reminder",
    message: "Remember to submit your Chapter 5 homework by end of day today.",
    classId: "10B",
    className: "Grade 10B - Mathematics",
    date: "2025-08-12",
    isPinned: false,
  },
  {
    id: "ann-003",
    title: "Extra Credit Opportunity",
    message: "An optional extra credit assignment on advanced algebra will be posted tomorrow.",
    classId: "10A",
    className: "Grade 10A - Mathematics",
    date: "2025-08-08",
    isPinned: false,
  },
]

export function PostAnnouncements() {
  const [announcementTitle, setAnnouncementTitle] = useState("")
  const [announcementMessage, setAnnouncementMessage] = useState("")
  const [targetClass, setTargetClass] = useState("")
  const [isPinned, setIsPinned] = useState(false)
  const [announcements, setAnnouncements] = useState(mockAnnouncements)
  
  // Edit state management
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editMessage, setEditMessage] = useState("")
  const [editTargetClass, setEditTargetClass] = useState("")
  const [editIsPinned, setEditIsPinned] = useState(false)

  const handleSubmitAnnouncement = () => {
    if (!announcementTitle || !announcementMessage || !targetClass) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    const newAnnouncement = {
      id: `ann-${Date.now()}`,
      title: announcementTitle,
      message: announcementMessage,
      classId: targetClass,
      className: classesData.find((c) => c.id === targetClass)?.name || "All Classes",
      date: format(new Date(), "yyyy-MM-dd"),
      isPinned: isPinned,
    }

    setAnnouncements((prev) => [newAnnouncement, ...prev])
    toast({
      title: "Announcement Posted",
      description: `"${announcementTitle}" posted successfully.`,
    })

    // Reset form
    setAnnouncementTitle("")
    setAnnouncementMessage("")
    setTargetClass("")
    setIsPinned(false)
  }

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements(announcements.filter((ann) => ann.id !== id))
    toast({
      title: "Announcement Deleted",
      description: "The announcement has been removed.",
    })
  }

  const handleTogglePin = (id: string) => {
    setAnnouncements(announcements.map((ann) => (ann.id === id ? { ...ann, isPinned: !ann.isPinned } : ann)))
    toast({
      title: "Announcement Pinned",
      description: "The announcement pin status has been updated.",
    })
  }

  const handleEditAnnouncement = (announcement: any) => {
    setEditingId(announcement.id)
    setEditTitle(announcement.title)
    setEditMessage(announcement.message)
    setEditTargetClass(announcement.classId)
    setEditIsPinned(announcement.isPinned)
  }

  const handleSaveEdit = () => {
    if (!editTitle || !editMessage || !editTargetClass) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    setAnnouncements(announcements.map((ann) => 
      ann.id === editingId 
        ? {
            ...ann,
            title: editTitle,
            message: editMessage,
            classId: editTargetClass,
            className: classesData.find((c) => c.id === editTargetClass)?.name || "All Classes",
            isPinned: editIsPinned,
          }
        : ann
    ))

    toast({
      title: "Announcement Updated",
      description: `"${editTitle}" has been updated successfully.`,
    })

    // Reset edit state
    setEditingId(null)
    setEditTitle("")
    setEditMessage("")
    setEditTargetClass("")
    setEditIsPinned(false)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle("")
    setEditMessage("")
    setEditTargetClass("")
    setEditIsPinned(false)
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <Megaphone className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Post Announcements</h2>
          <p className="text-muted-foreground">Notify students about exams, changes, or school events</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Announcement</CardTitle>
          <CardDescription>Compose a message to broadcast to your classes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="announcementTitle">Title</Label>
            <Input
              id="announcementTitle"
              placeholder="e.g., Important Exam Update"
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="announcementMessage">Message</Label>
            <Textarea
              id="announcementMessage"
              placeholder="Write your announcement here..."
              rows={5}
              value={announcementMessage}
              onChange={(e) => setAnnouncementMessage(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetClass">Target Class</Label>
              <Select value={targetClass} onValueChange={setTargetClass}>
                <SelectTrigger id="targetClass">
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All My Classes</SelectItem>
                  {classesData.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end pb-2">
              <Checkbox
                id="isPinned"
                checked={isPinned}
                onCheckedChange={(checked) => setIsPinned(checked as boolean)}
              />
              <Label
                htmlFor="isPinned"
                className="ml-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Pin to Dashboard
              </Label>
            </div>
          </div>

          <Button onClick={handleSubmitAnnouncement} className="w-full md:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Post Announcement
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Past Announcements</CardTitle>
          <CardDescription>Review your previously posted announcements.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {announcements.length > 0 ? (
            announcements.map((ann) => (
              <div key={ann.id} className="border rounded-lg p-4 space-y-2 relative">
                {ann.isPinned && <Pin className="absolute top-3 right-3 h-5 w-5 text-primary" />}
                
                {editingId === ann.id ? (
                  // Edit Mode
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="editTitle">Title</Label>
                      <Input
                        id="editTitle"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="editMessage">Message</Label>
                      <Textarea
                        id="editMessage"
                        rows={4}
                        value={editMessage}
                        onChange={(e) => setEditMessage(e.target.value)}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="editTargetClass">Target Class</Label>
                        <Select value={editTargetClass} onValueChange={setEditTargetClass}>
                          <SelectTrigger id="editTargetClass">
                            <SelectValue placeholder="Select a class" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All My Classes</SelectItem>
                            {classesData.map((cls) => (
                              <SelectItem key={cls.id} value={cls.id}>
                                {cls.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-end pb-2">
                        <Checkbox
                          id="editIsPinned"
                          checked={editIsPinned}
                          onCheckedChange={(checked) => setEditIsPinned(checked as boolean)}
                        />
                        <Label
                          htmlFor="editIsPinned"
                          className="ml-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Pin to Dashboard
                        </Label>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button onClick={handleSaveEdit} size="sm">
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                      <Button variant="outline" onClick={handleCancelEdit} size="sm">
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <h3 className="font-semibold text-lg">{ann.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      For: {ann.className} • Posted: {format(new Date(ann.date), "PPP")}
                    </p>
                    <p className="text-base">{ann.message}</p>
                    <div className="flex gap-2 mt-3">
                      <Button variant="outline" size="sm" onClick={() => handleTogglePin(ann.id)}>
                        {ann.isPinned ? "Unpin" : "Pin"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleEditAnnouncement(ann)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteAnnouncement(ann.id)}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">No announcements posted yet.</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
