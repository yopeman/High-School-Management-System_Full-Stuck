"use client"

import { useState, useEffect } from "react"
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
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"

const teacherSubject = "Mathematics"

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics" },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics" },
].filter((cls) => cls.subject === teacherSubject)

interface Announcement {
  id: number;
  title: string;
  content: string;
  type: 'general' | 'class' | 'exam' | 'event';
  target_audience: 'all' | 'students' | 'parents' | 'teachers' | 'admins';
  class_id?: number;
  class_name?: string;
  grade?: string;
  created_by: number;
  created_by_name?: string;
  created_at: string;
}

export function PostAnnouncements() {
  const { user } = useAuth()
  const [announcementTitle, setAnnouncementTitle] = useState("")
  const [announcementMessage, setAnnouncementMessage] = useState("")
  const [targetClass, setTargetClass] = useState("")
  const [announcementType, setAnnouncementType] = useState<'general' | 'class' | 'exam' | 'event'>('general')
  const [targetAudience, setTargetAudience] = useState<'all' | 'students' | 'parents' | 'teachers' | 'admins'>('all')
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Edit state management
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editMessage, setEditMessage] = useState("")
  const [editTargetClass, setEditTargetClass] = useState("")
  const [editType, setEditType] = useState<'general' | 'class' | 'exam' | 'event'>('general')
  const [editTargetAudience, setEditTargetAudience] = useState<'all' | 'students' | 'parents' | 'teachers' | 'admins'>('all')

  // Fetch announcements on component mount and when user changes
  useEffect(() => {
    if (user) {
      fetchAnnouncements()
    }
  }, [user])

  const fetchAnnouncements = async () => {
    if (!user) {
      console.log('❌ No user found, cannot fetch announcements')
      return
    }
    
    try {
      setIsLoading(true)
      console.log('🔄 Fetching announcements for teacher ID:', user.id)
      
      // Fetch announcements filtered by the current teacher
      const response = await apiClient.getAnnouncements({ created_by: user.id })
      console.log('🔍 API response:', response)
      
      if (response.success && response.data) {
        const announcements = response.data as Announcement[]
        console.log('📋 Fetched announcements:', announcements)
        console.log('📊 Announcement count:', announcements.length)
        
        setAnnouncements(announcements)
      } else {
        console.error('❌ Failed to get announcements:', response.error)
        toast({
          title: "Error",
          description: response.error || "Failed to fetch announcements",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('❌ Error fetching announcements:', error)
      toast({
        title: "Error",
        description: "Failed to fetch announcements.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitAnnouncement = async () => {
    if (!announcementTitle || !announcementMessage) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    if (!user) {
      toast({
        title: "Authentication Error",
        description: "Please log in to post announcements.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsLoading(true)
      
      const announcementData = {
        title: announcementTitle,
        content: announcementMessage,
        type: announcementType,
        target_audience: targetAudience,
        class_id: targetClass === 'all' ? null : parseInt(targetClass)
      }

      const response = await apiClient.createAnnouncement(announcementData)
      
      if (response.success && response.data) {
        toast({
          title: "Success",
          description: `"${announcementTitle}" posted successfully.`,
        })
        
        // Add the new announcement to the list immediately
        const newAnnouncement = response.data as Announcement
        setAnnouncements(prev => [newAnnouncement, ...prev])
        
        // Reset form
        setAnnouncementTitle("")
        setAnnouncementMessage("")
        setTargetClass("")
        setAnnouncementType('general')
        setTargetAudience('all')
      } else {
        throw new Error(response.error || 'Failed to create announcement')
      }
    } catch (error) {
      console.error('Error creating announcement:', error)
      toast({
        title: "Error",
        description: "Failed to post announcement. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteAnnouncement = async (id: number) => {
    try {
      setIsLoading(true)
      const response = await apiClient.deleteAnnouncement(id)
      
      if (response.success) {
        toast({
          title: "Success",
          description: "The announcement has been removed.",
        })
        
        // Remove the announcement from the list immediately
        setAnnouncements(prev => prev.filter(ann => ann.id !== id))
      } else {
        throw new Error(response.error || 'Failed to delete announcement')
      }
    } catch (error) {
      console.error('Error deleting announcement:', error)
      toast({
        title: "Error",
        description: "Failed to delete announcement. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditAnnouncement = (announcement: Announcement) => {
    setEditingId(announcement.id)
    setEditTitle(announcement.title)
    setEditMessage(announcement.content)
    setEditTargetClass(announcement.class_id?.toString() || 'all')
    setEditType(announcement.type)
    setEditTargetAudience(announcement.target_audience)
  }

  const handleSaveEdit = async () => {
    if (!editTitle || !editMessage || !editingId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsLoading(true)
      
      const updateData = {
        title: editTitle,
        content: editMessage,
        type: editType,
        target_audience: editTargetAudience,
        class_id: editTargetClass === 'all' ? null : parseInt(editTargetClass)
      }

      const response = await apiClient.updateAnnouncement(editingId, updateData)
      
      if (response.success && response.data) {
        toast({
          title: "Success",
          description: `"${editTitle}" has been updated successfully.`,
        })

        // Update the announcement in the list immediately
        const updatedAnnouncement = response.data as Announcement
        setAnnouncements(prev => prev.map(ann => 
          ann.id === editingId ? updatedAnnouncement : ann
        ))

        // Reset edit state
        setEditingId(null)
        setEditTitle("")
        setEditMessage("")
        setEditTargetClass("")
        setEditType('general')
        setEditTargetAudience('all')
      } else {
        throw new Error(response.error || 'Failed to update announcement')
      }
    } catch (error) {
      console.error('Error updating announcement:', error)
      toast({
        title: "Error",
        description: "Failed to update announcement. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle("")
    setEditMessage("")
    setEditTargetClass("")
    setEditType('general')
    setEditTargetAudience('all')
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
            <div className="space-y-2">
              <Label htmlFor="announcementType">Type</Label>
              <Select value={announcementType} onValueChange={(value: any) => setAnnouncementType(value)}>
                <SelectTrigger id="announcementType">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="class">Class</SelectItem>
                  <SelectItem value="exam">Exam</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="targetAudience">Target Audience</Label>
            <Select value={targetAudience} onValueChange={(value: any) => setTargetAudience(value)}>
              <SelectTrigger id="targetAudience">
                <SelectValue placeholder="Select audience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="students">Students</SelectItem>
                <SelectItem value="parents">Parents</SelectItem>
                <SelectItem value="teachers">Teachers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={handleSubmitAnnouncement} 
            className="w-full md:w-auto"
            disabled={isLoading}
          >
            <Plus className="h-4 w-4 mr-2" />
            {isLoading ? "Posting..." : "Post Announcement"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Past Announcements</CardTitle>
              <CardDescription>Review your previously posted announcements.</CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchAnnouncements}
              disabled={isLoading}
            >
              <Megaphone className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading announcements...</div>
          ) : announcements.length > 0 ? (
            announcements.map((ann) => (
              <div key={ann.id} className="border rounded-lg p-4 space-y-2 relative">
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className="px-2 py-1 text-xs bg-primary text-primary-foreground rounded">
                    {ann.type}
                  </span>
                  <span className="px-2 py-1 text-xs bg-secondary text-secondary-foreground rounded">
                    {ann.target_audience}
                  </span>
                </div>
                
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
                      <div className="space-y-2">
                        <Label htmlFor="editType">Type</Label>
                        <Select value={editType} onValueChange={(value: any) => setEditType(value)}>
                          <SelectTrigger id="editType">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="general">General</SelectItem>
                            <SelectItem value="class">Class</SelectItem>
                            <SelectItem value="exam">Exam</SelectItem>
                            <SelectItem value="event">Event</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                                              <Label htmlFor="editTargetAudience">Target Audience</Label>
                        <Select value={editTargetAudience} onValueChange={(value: any) => setEditTargetAudience(value)}>
                          <SelectTrigger id="editTargetAudience">
                            <SelectValue placeholder="Select audience" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            <SelectItem value="students">Students</SelectItem>
                            <SelectItem value="parents">Parents</SelectItem>
                            <SelectItem value="teachers">Teachers</SelectItem>
                          </SelectContent>
                        </Select>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button onClick={handleSaveEdit} size="sm" disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? "Saving..." : "Save Changes"}
                      </Button>
                      <Button variant="outline" onClick={handleCancelEdit} size="sm" disabled={isLoading}>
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
                      For: {ann.class_name || 'All Classes'} • Posted: {format(new Date(ann.created_at), "PPP")}
                    </p>
                    <p className="text-base">{ann.content}</p>
                    <div className="flex gap-2 mt-3">
                      <Button variant="outline" size="sm" onClick={() => handleEditAnnouncement(ann)} disabled={isLoading}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteAnnouncement(ann.id)} disabled={isLoading}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Megaphone className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-lg font-medium">No announcements yet</p>
              <p className="text-sm">Create your first announcement to get started!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
