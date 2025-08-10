"use client"

import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Plus, Clock, MapPin, Users, Edit, Trash2, CalendarDays, BookOpen, AlertCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"


export function CalendarContent() {
  const { toast } = useToast()
  const [isAddEventOpen, setIsAddEventOpen] = useState(false)
  const [isAddHolidayOpen, setIsAddHolidayOpen] = useState(false)
  const [isEditEventOpen, setIsEditEventOpen] = useState(false)
  const [isDeleteEventOpen, setIsDeleteEventOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [selectedView, setSelectedView] = useState("month")
  const [isSubmittingEvent, setIsSubmittingEvent] = useState(false)
  const [isSubmittingHoliday, setIsSubmittingHoliday] = useState(false)
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false)
  const [isDeletingEvent, setIsDeletingEvent] = useState(false)
  const [eventForm, setEventForm] = useState({
    title: "",
    type: "",
    date: "",
    time: "",
    location: "",
    attendees: "",
    priority: "medium",
    description: "",
  })
  const [editEventForm, setEditEventForm] = useState({
    title: "",
    type: "",
    date: "",
    time: "",
    location: "",
    attendees: "",
    priority: "medium",
    description: "",
  })
  const [holidayForm, setHolidayForm] = useState({
    name: "",
    date: "",
    type: "",
  })

  // State for events and holidays
  const [events, setEvents] = useState([
    {
      id: 1,
      title: "Parent-Teacher Conference",
      type: "Meeting",
      date: "2024-01-25",
      time: "09:00 - 17:00",
      location: "Main Hall",
      attendees: "All Parents & Teachers",
      description: "Annual parent-teacher conference for all grades",
      priority: "High",
    },
    {
      id: 2,
      title: "Mathematics Exam",
      type: "Exam",
      date: "2024-01-28",
      time: "10:00 - 12:00",
      location: "Exam Hall A",
      attendees: "Grade 10 Students",
      description: "Mid-term mathematics examination",
      priority: "High",
    },
    {
      id: 3,
      title: "Sports Day",
      type: "Event",
      date: "2024-02-02",
      time: "08:00 - 16:00",
      location: "Sports Ground",
      attendees: "All Students",
      description: "Annual sports day celebration",
      priority: "Medium",
    },
    {
      id: 4,
      title: "Science Fair",
      type: "Event",
      date: "2024-02-05",
      time: "09:00 - 15:00",
      location: "Science Lab",
      attendees: "Grade 8-12 Students",
      description: "Student science project exhibition",
      priority: "Medium",
    },
  ])

  const [holidays, setHolidays] = useState([
    { id: 1, name: "Republic Day", date: "2024-01-26", type: "National Holiday" },
    { id: 2, name: "Spring Break", date: "2024-03-15", type: "School Holiday" },
    { id: 3, name: "Good Friday", date: "2024-03-29", type: "Religious Holiday" },
  ])

  const getEventTypeBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case "exam":
        return <Badge variant="destructive">{type}</Badge>
      case "meeting":
        return <Badge variant="default">{type}</Badge>
      case "event":
        return <Badge variant="secondary">{type}</Badge>
      default:
        return <Badge variant="outline">{type}</Badge>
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

  // Form handling functions
  const handleEventInputChange = (field: string, value: string) => {
    setEventForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleHolidayInputChange = (field: string, value: string) => {
    setHolidayForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateEventForm = () => {
    if (!eventForm.title || !eventForm.type || !eventForm.date || !eventForm.time || !eventForm.location) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const validateHolidayForm = () => {
    if (!holidayForm.name || !holidayForm.date || !holidayForm.type) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const handleCreateEvent = async () => {
    if (!validateEventForm()) return

    setIsSubmittingEvent(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Create new event
      const newEvent = {
        id: events.length + 1,
        title: eventForm.title,
        type: eventForm.type.charAt(0).toUpperCase() + eventForm.type.slice(1),
        date: eventForm.date,
        time: eventForm.time,
        location: eventForm.location,
        attendees: eventForm.attendees,
        description: eventForm.description,
        priority: eventForm.priority.charAt(0).toUpperCase() + eventForm.priority.slice(1),
      }
      
      // Add to events list (in real app, this would be saved to backend)
      setEvents(prevEvents => [newEvent, ...prevEvents])
      
      toast({
        title: "Event Created Successfully",
        description: `Event "${eventForm.title}" has been added to the calendar.`,
      })
      
      // Reset form
      setEventForm({
        title: "",
        type: "",
        date: "",
        time: "",
        location: "",
        attendees: "",
        priority: "medium",
        description: "",
      })
      
      setIsAddEventOpen(false)
      
    } catch (error) {
      toast({
        title: "Failed to Create Event",
        description: "There was an error creating the event. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingEvent(false)
    }
  }

  const handleCreateHoliday = async () => {
    if (!validateHolidayForm()) return

    setIsSubmittingHoliday(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Create new holiday
      const newHoliday = {
        id: holidays.length + 1,
        name: holidayForm.name,
        date: holidayForm.date,
        type: holidayForm.type.charAt(0).toUpperCase() + holidayForm.type.slice(1) + " Holiday",
      }
      
      // Add to holidays list (in real app, this would be saved to backend)
      setHolidays(prevHolidays => [newHoliday, ...prevHolidays])
      
      toast({
        title: "Holiday Added Successfully",
        description: `Holiday "${holidayForm.name}" has been added to the calendar.`,
      })
      
      // Reset form
      setHolidayForm({
        name: "",
        date: "",
        type: "",
      })
      
      setIsAddHolidayOpen(false)
      
    } catch (error) {
      toast({
        title: "Failed to Add Holiday",
        description: "There was an error adding the holiday. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingHoliday(false)
    }
  }

  // Edit event handlers
  const handleEditEvent = (event: any) => {
    setSelectedEvent(event)
    setEditEventForm({
      title: event.title,
      type: event.type,
      date: event.date,
      time: event.time,
      location: event.location,
      attendees: event.attendees,
      priority: event.priority.toLowerCase(),
      description: event.description,
    })
    setIsEditEventOpen(true)
  }

  const handleEditInputChange = (field: string, value: string) => {
    setEditEventForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateEditEventForm = () => {
    if (!editEventForm.title || !editEventForm.type || !editEventForm.date || !editEventForm.time || !editEventForm.location) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const handleUpdateEvent = async () => {
    if (!validateEditEventForm() || !selectedEvent) return

    setIsSubmittingEdit(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Update event in the list
      setEvents(prevEvents => 
        prevEvents.map(event => 
          event.id === selectedEvent.id 
            ? {
                ...event,
                title: editEventForm.title,
                type: editEventForm.type.charAt(0).toUpperCase() + editEventForm.type.slice(1),
                date: editEventForm.date,
                time: editEventForm.time,
                location: editEventForm.location,
                attendees: editEventForm.attendees,
                description: editEventForm.description,
                priority: editEventForm.priority.charAt(0).toUpperCase() + editEventForm.priority.slice(1),
              }
            : event
        )
      )
      
      toast({
        title: "Event Updated Successfully",
        description: `Event "${editEventForm.title}" has been updated.`,
      })
      
      // Reset form and close dialog
      setEditEventForm({
        title: "",
        type: "",
        date: "",
        time: "",
        location: "",
        attendees: "",
        priority: "medium",
        description: "",
      })
      setSelectedEvent(null)
      setIsEditEventOpen(false)
      
    } catch (error) {
      toast({
        title: "Failed to Update Event",
        description: "There was an error updating the event. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingEdit(false)
    }
  }

  // Delete event handlers
  const handleDeleteEvent = (event: any) => {
    setSelectedEvent(event)
    setIsDeleteEventOpen(true)
  }

  const handleConfirmDeleteEvent = async () => {
    if (!selectedEvent) return

    setIsDeletingEvent(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Remove event from the list
      setEvents(prevEvents => prevEvents.filter(event => event.id !== selectedEvent.id))
      
      toast({
        title: "Event Deleted Successfully",
        description: `Event "${selectedEvent.title}" has been removed from the calendar.`,
      })
      
      // Reset and close dialog
      setSelectedEvent(null)
      setIsDeleteEventOpen(false)
      
    } catch (error) {
      toast({
        title: "Failed to Delete Event",
        description: "There was an error deleting the event. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDeletingEvent(false)
    }
  }

  return (
    <>
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Calendar & Events</h2>
          <p className="text-muted-foreground">Manage school events, holidays, and schedules</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedView} onValueChange={setSelectedView}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="View" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="week">Week</SelectItem>
              <SelectItem value="day">Day</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={isAddHolidayOpen} onOpenChange={setIsAddHolidayOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <CalendarDays className="mr-2 h-4 w-4" />
                Add Holiday
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Holiday</DialogTitle>
                <DialogDescription>Add a new holiday to the school calendar.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="holidayName" className="text-right">
                    Name *
                  </Label>
                  <Input 
                    id="holidayName" 
                    placeholder="Holiday name" 
                    className="col-span-3"
                    value={holidayForm.name}
                    onChange={(e) => handleHolidayInputChange("name", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="holidayDate" className="text-right">
                    Date *
                  </Label>
                  <Input 
                    id="holidayDate" 
                    type="date" 
                    className="col-span-3"
                    value={holidayForm.date}
                    onChange={(e) => handleHolidayInputChange("date", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="holidayType" className="text-right">
                    Type *
                  </Label>
                  <Select 
                    value={holidayForm.type}
                    onValueChange={(value) => handleHolidayInputChange("type", value)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="National">National Holiday</SelectItem>
                      <SelectItem value="Religious">Religious Holiday</SelectItem>
                      <SelectItem value="School">School Holiday</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setIsAddHolidayOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateHoliday}
                  disabled={isSubmittingHoliday}
                >
                  {isSubmittingHoliday ? "Adding..." : "Add Holiday"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={isAddEventOpen} onOpenChange={setIsAddEventOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Event
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Event</DialogTitle>
                <DialogDescription>Create a new school event or schedule.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="eventTitle" className="text-right">
                    Title *
                  </Label>
                  <Input 
                    id="eventTitle" 
                    placeholder="Event title" 
                    className="col-span-3"
                    value={eventForm.title}
                    onChange={(e) => handleEventInputChange("title", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="eventType" className="text-right">
                    Type *
                  </Label>
                  <Select 
                    value={eventForm.type}
                    onValueChange={(value) => handleEventInputChange("type", value)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Exam">Exam</SelectItem>
                      <SelectItem value="Meeting">Meeting</SelectItem>
                      <SelectItem value="Event">Event</SelectItem>
                      <SelectItem value="Holiday">Holiday</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="eventDate" className="text-right">
                    Date *
                  </Label>
                  <Input 
                    id="eventDate" 
                    type="date" 
                    className="col-span-3"
                    value={eventForm.date}
                    onChange={(e) => handleEventInputChange("date", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="eventTime" className="text-right">
                    Time *
                  </Label>
                  <Input 
                    id="eventTime" 
                    placeholder="09:00 - 17:00" 
                    className="col-span-3"
                    value={eventForm.time}
                    onChange={(e) => handleEventInputChange("time", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="eventLocation" className="text-right">
                    Location *
                  </Label>
                  <Input 
                    id="eventLocation" 
                    placeholder="Event location" 
                    className="col-span-3"
                    value={eventForm.location}
                    onChange={(e) => handleEventInputChange("location", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="eventAttendees" className="text-right">
                    Attendees
                  </Label>
                  <Input 
                    id="eventAttendees" 
                    placeholder="Who should attend" 
                    className="col-span-3"
                    value={eventForm.attendees}
                    onChange={(e) => handleEventInputChange("attendees", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="eventPriority" className="text-right">
                    Priority
                  </Label>
                  <Select 
                    value={eventForm.priority}
                    onValueChange={(value) => handleEventInputChange("priority", value)}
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
                  <Label htmlFor="eventDescription" className="text-right">
                    Description
                  </Label>
                  <Textarea 
                    id="eventDescription" 
                    placeholder="Event description..." 
                    className="col-span-3"
                    value={eventForm.description}
                    onChange={(e) => handleEventInputChange("description", e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setIsAddEventOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateEvent}
                  disabled={isSubmittingEvent}
                >
                  {isSubmittingEvent ? "Creating..." : "Create Event"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Event Dialog */}
      <Dialog open={isEditEventOpen} onOpenChange={setIsEditEventOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Event</DialogTitle>
            <DialogDescription>Update the event details.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editEventTitle" className="text-right">
                Title *
              </Label>
              <Input 
                id="editEventTitle" 
                placeholder="Event title" 
                className="col-span-3"
                value={editEventForm.title}
                onChange={(e) => handleEditInputChange("title", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editEventType" className="text-right">
                Type *
              </Label>
              <Select 
                value={editEventForm.type}
                onValueChange={(value) => handleEditInputChange("type", value)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Exam">Exam</SelectItem>
                  <SelectItem value="Meeting">Meeting</SelectItem>
                  <SelectItem value="Event">Event</SelectItem>
                  <SelectItem value="Holiday">Holiday</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editEventDate" className="text-right">
                Date *
              </Label>
              <Input 
                id="editEventDate" 
                type="date" 
                className="col-span-3"
                value={editEventForm.date}
                onChange={(e) => handleEditInputChange("date", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editEventTime" className="text-right">
                Time *
              </Label>
              <Input 
                id="editEventTime" 
                placeholder="09:00 - 17:00" 
                className="col-span-3"
                value={editEventForm.time}
                onChange={(e) => handleEditInputChange("time", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editEventLocation" className="text-right">
                Location *
              </Label>
              <Input 
                id="editEventLocation" 
                placeholder="Event location" 
                className="col-span-3"
                value={editEventForm.location}
                onChange={(e) => handleEditInputChange("location", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editEventAttendees" className="text-right">
                Attendees
              </Label>
              <Input 
                id="editEventAttendees" 
                placeholder="Who should attend" 
                className="col-span-3"
                value={editEventForm.attendees}
                onChange={(e) => handleEditInputChange("attendees", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editEventPriority" className="text-right">
                Priority
              </Label>
              <Select 
                value={editEventForm.priority}
                onValueChange={(value) => handleEditInputChange("priority", value)}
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
              <Label htmlFor="editEventDescription" className="text-right">
                Description
              </Label>
              <Textarea 
                id="editEventDescription" 
                placeholder="Event description..." 
                className="col-span-3"
                value={editEventForm.description}
                onChange={(e) => handleEditInputChange("description", e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditEventOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateEvent}
              disabled={isSubmittingEdit}
            >
              {isSubmittingEdit ? "Updating..." : "Update Event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Event Confirmation Dialog */}
      <AlertDialog open={isDeleteEventOpen} onOpenChange={setIsDeleteEventOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the event "{selectedEvent?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDeleteEvent}
              disabled={isDeletingEvent}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingEvent ? "Deleting..." : "Delete Event"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Exams Scheduled</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.filter((e) => e.type === "Exam").length}</div>
            <p className="text-xs text-muted-foreground">Next 30 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Holidays</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{holidays.length}</div>
            <p className="text-xs text-muted-foreground">This quarter</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.filter((e) => e.priority === "High").length}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Events List */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Events
          </CardTitle>
          <CardDescription>Scheduled events and activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {events.map((event) => (
              <div key={event.id} className="flex items-start justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-medium">{event.title}</h3>
                    {getEventTypeBadge(event.type)}
                    {getPriorityBadge(event.priority)}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {event.time}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {event.location}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {event.attendees}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{event.description}</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleEditEvent(event)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDeleteEvent(event)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Holidays */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Holidays & Breaks
          </CardTitle>
          <CardDescription>School holidays and breaks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {holidays.map((holiday) => (
              <div key={holiday.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <CalendarDays className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{holiday.name}</p>
                    <p className="text-sm text-muted-foreground">{holiday.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{new Date(holiday.date).toLocaleDateString()}</p>
                  <Badge variant="outline" className="text-xs">
                    {holiday.type}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  )
}
