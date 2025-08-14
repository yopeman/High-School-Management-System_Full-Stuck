"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"
import { Calendar, Plus, Clock, MapPin, Users, Edit, Trash2, CalendarDays, BookOpen, AlertCircle, RefreshCw } from "lucide-react"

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

// Fallback mock data for when backend is unavailable
const fallbackEvents = [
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
]

const fallbackHolidays = [
  { id: 1, name: "Republic Day", date: "2024-01-26", type: "National Holiday" },
  { id: 2, name: "Spring Break", date: "2024-03-15", type: "School Holiday" },
  { id: 3, name: "Good Friday", date: "2024-03-29", type: "Religious Holiday" },
]

export function CalendarContent() {
  const { toast } = useToast()
  const { token: authToken } = useAuth()
  const [isAddEventOpen, setIsAddEventOpen] = useState(false)
  const [isAddHolidayOpen, setIsAddHolidayOpen] = useState(false)
  const [isEditEventOpen, setIsEditEventOpen] = useState(false)
  const [isDeleteEventOpen, setIsDeleteEventOpen] = useState(false)
  const [isEditHolidayOpen, setIsEditHolidayOpen] = useState(false)
  const [isDeleteHolidayOpen, setIsDeleteHolidayOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [selectedHoliday, setSelectedHoliday] = useState<any>(null)
  const [selectedView, setSelectedView] = useState("month")
  const [isSubmittingEvent, setIsSubmittingEvent] = useState(false)
  const [isSubmittingHoliday, setIsSubmittingHoliday] = useState(false)
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false)
  const [isSubmittingHolidayEdit, setIsSubmittingHolidayEdit] = useState(false)
  const [isDeletingEvent, setIsDeletingEvent] = useState(false)
  const [isDeletingHoliday, setIsDeletingHoliday] = useState(false)
  
  // Real data state
  const [events, setEvents] = useState<any[]>([])
  const [holidays, setHolidays] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Local storage keys
  const EVENTS_STORAGE_KEY = 'school_management_events'
  const HOLIDAYS_STORAGE_KEY = 'school_management_holidays'

  // Helper functions for localStorage persistence
  const saveEventsToStorage = (eventsData: any[]) => {
    try {
      localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(eventsData))
    } catch (error) {
      console.warn('⚠️ Could not save events to localStorage:', error)
    }
  }

  const loadEventsFromStorage = (): any[] => {
    try {
      const stored = localStorage.getItem(EVENTS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : fallbackEvents
    } catch (error) {
      console.warn('⚠️ Could not load events from localStorage:', error)
      return fallbackEvents
    }
  }

  const saveHolidaysToStorage = (holidaysData: any[]) => {
    try {
      localStorage.setItem(HOLIDAYS_STORAGE_KEY, JSON.stringify(holidaysData))
    } catch (error) {
      console.warn('⚠️ Could not save holidays to localStorage:', error)
    }
  }

  const loadHolidaysFromStorage = (): any[] => {
    try {
      const stored = localStorage.getItem(HOLIDAYS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : fallbackHolidays
    } catch (error) {
      console.warn('⚠️ Could not load holidays from localStorage:', error)
      return fallbackHolidays
    }
  }

  // Create notifications for events
  const createEventNotifications = async (eventData: any) => {
    try {
      // Determine target audience based on event type
      let targetAudience = 'all'
      if (eventData.type === 'Exam') {
        targetAudience = 'students'
      } else if (eventData.type === 'Meeting') {
        targetAudience = 'teachers'
      } else if (eventData.type === 'Event') {
        targetAudience = 'all'
      }

      // Create announcement via API
      const announcementData = {
        title: `New Event: ${eventData.title}`,
        content: `A new ${eventData.type.toLowerCase()} has been scheduled for ${eventData.date} at ${eventData.time} in ${eventData.location}. ${eventData.description ? `Details: ${eventData.description}` : ''}`,
        type: 'event',
        targetAudience: targetAudience
      }

      // Send announcement via API
      const response = await apiClient.createAnnouncement(announcementData)
      
      if (response && (response as any).success) {
        console.log('✅ Event announcement created successfully')
        
        // Now create notifications for the target audience
        await createNotificationsForAudience(targetAudience, announcementData.title, announcementData.content, 'event')
      } else {
        console.warn('⚠️ Failed to create event announcement:', (response as any)?.error)
      }
    } catch (error) {
      console.error('❌ Error creating event announcement:', error)
    }
  }

  // Create notifications for holidays
  const createHolidayNotifications = async (holidayData: any) => {
    try {
      // Create announcement via API
      const announcementData = {
        title: `New Holiday: ${holidayData.name}`,
        content: `A new holiday has been announced: ${holidayData.name} on ${holidayData.date}. ${holidayData.description ? `Details: ${holidayData.description}` : ''}`,
        type: 'holiday',
        targetAudience: 'all' // Holidays affect everyone
      }

      // Send announcement via API
      const response = await apiClient.createAnnouncement(announcementData)
      
      if (response && (response as any).success) {
        console.log('✅ Holiday announcement created successfully')
        
        // Now create notifications for all users
        await createNotificationsForAudience('all', announcementData.title, announcementData.content, 'holiday')
      } else {
        console.warn('⚠️ Failed to create holiday announcement:', (response as any)?.error)
      }
    } catch (error) {
      console.error('❌ Error creating holiday announcement:', error)
    }
  }

  // Helper function to create notifications for target audience
  const createNotificationsForAudience = async (targetAudience: string, title: string, message: string, type: string) => {
    try {
      // Get users based on target audience
      let users: any[] = []
      
      if (targetAudience === 'all') {
        // Get all users
        const response = await apiClient.getUsers()
        if (response && (response as any).success) {
          users = (response as any).data || []
        }
      } else if (targetAudience === 'students') {
        // Get all students
        const response = await apiClient.getStudents()
        if (response && (response as any).success) {
          users = (response as any).data || []
        }
      } else if (targetAudience === 'teachers') {
        // Get all teachers
        const response = await apiClient.getTeachers()
        if (response && (response as any).success) {
          users = (response as any).data || []
        }
      } else if (targetAudience === 'parents') {
        // Get all parents
        const response = await apiClient.getUsers()
        if (response && (response as any).success) {
          users = ((response as any).data || []).filter((user: any) => user.role === 'parent')
        }
      }

      // Create notifications for each user
      for (const user of users) {
        try {
          await apiClient.createNotification({
            user_id: user.id,
            title: title,
            message: message,
            type: type
          })
        } catch (error) {
          console.warn(`⚠️ Failed to create notification for user ${user.id}:`, error)
        }
      }
      
      console.log(`✅ Created ${users.length} notifications for ${targetAudience}`)
    } catch (error) {
      console.error('❌ Error creating notifications for audience:', error)
    }
  }
  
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
  const [editHolidayForm, setEditHolidayForm] = useState({
    name: "",
    date: "",
    type: "",
    description: "",
  })
  const [holidayForm, setHolidayForm] = useState({
    name: "",
    date: "",
    type: "",
    description: "",
  })

    // Fetch events and holidays from backend
  const fetchCalendarData = async () => {
    // Always clear any existing errors first
    setError(null)
    
    if (!authToken) {
      console.log('❌ No auth token found - user not logged in')
      const storedEvents = loadEventsFromStorage()
      const storedHolidays = loadHolidaysFromStorage()
      setEvents(storedEvents)
      setHolidays(storedHolidays)
      setLoading(false)
      setError(null) // Double-check error is cleared
      
      toast({
        title: "Authentication Required",
        description: "Please log in to access calendar data. Using stored data for now.",
        variant: "default",
      })
      return
    }

    try {
      setRefreshing(true)
      setError(null)
      
      console.log('🔐 Using auth token:', authToken.substring(0, 20) + '...')
      
      // Set the token in the API client
      apiClient.setToken(authToken)
      
      // Fetch events
      console.log('📅 Fetching events...')
      const eventsRes = await apiClient.getEvents()
      console.log('📅 Events response:', eventsRes)
      
      if (eventsRes && (eventsRes as any).success) {
        const eventsData = Array.isArray((eventsRes as any).data) ? (eventsRes as any).data : []
        setEvents(eventsData as any[])
        console.log('✅ Events fetched successfully:', eventsData)
      } else {
        console.warn('⚠️ Events fetch failed, continuing with existing data:', (eventsRes as any)?.error)
        // Don't throw error, just log warning and continue
      }
      
      // Fetch holidays
      console.log('📅 Fetching holidays...')
      const holidaysRes = await apiClient.getHolidays()
      console.log('📅 Holidays response:', holidaysRes)
      
      if (holidaysRes && (holidaysRes as any).success) {
        const holidaysData = Array.isArray((holidaysRes as any).data) ? (holidaysRes as any).data : []
        setHolidays(holidaysData as any[])
        console.log('✅ Holidays fetched successfully:', holidaysData)
      } else {
        console.warn('⚠️ Holidays fetch failed, continuing with existing data:', (holidaysRes as any)?.error)
        // Don't throw error for holidays, just log warning
      }
      
    } catch (error: any) {
      console.error('❌ Error fetching calendar data:', error)
      
      // Check if it's an authentication error
      if (error.message?.includes('Not authorized') || error.message?.includes('401')) {
        setError('Authentication failed. Please log in again.')
        toast({
          title: "Authentication Error",
          description: "Your session has expired. Please log in again.",
          variant: "destructive",
        })
      } else if (error.message?.includes('Failed to fetch') || error.message?.includes('Server error')) {
        // Network/connection errors or server errors - don't show error div, just use sample data
        setError(null)
        toast({
          title: "Connection Error",
          description: "Could not connect to backend. Using sample data.",
          variant: "default",
        })
      } else {
        // Only show error div for unexpected errors
        setError(error.message || 'Failed to fetch calendar data')
        toast({
          title: "Unexpected Error",
          description: "An unexpected error occurred. Using sample data.",
          variant: "destructive",
        })
      }
      
      // Fallback to localStorage or mock data
      const storedEvents = loadEventsFromStorage()
      const storedHolidays = loadHolidaysFromStorage()
      setEvents(storedEvents)
      setHolidays(storedHolidays)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Fetch data on component mount
  useEffect(() => {
    if (authToken) {
      fetchCalendarData()
    } else {
      // If no auth token, load from localStorage or use fallback data
      console.log('🔑 No auth token, loading from localStorage or fallback data')
      const storedEvents = loadEventsFromStorage()
      const storedHolidays = loadHolidaysFromStorage()
      setEvents(storedEvents)
      setHolidays(storedHolidays)
      setLoading(false)
      setError(null)
    }
  }, [authToken])

  // Clear error when auth token changes
  useEffect(() => {
    if (!authToken) {
      setError(null)
      // Also set loading to false to show the sample data immediately
      setLoading(false)
    }
  }, [authToken])

  // Additional error clearing - ensure no errors show for unauthenticated users
  useEffect(() => {
    if (!authToken && error) {
      setError(null)
    }
  }, [authToken, error])

  // Debug: Monitor events state changes
  useEffect(() => {
    console.log('🔄 Events state changed:', events)
  }, [events])

  // Refresh data
  const handleRefresh = () => {
    if (authToken) {
      fetchCalendarData()
    } else {
      // If no auth, just reload from localStorage
      const storedEvents = loadEventsFromStorage()
      const storedHolidays = loadHolidaysFromStorage()
      setEvents(storedEvents)
      setHolidays(storedHolidays)
      toast({
        title: "Data Refreshed",
        description: "Calendar data has been refreshed from local storage.",
      })
    }
  }

  const clearLocalData = () => {
    localStorage.removeItem(EVENTS_STORAGE_KEY)
    localStorage.removeItem(HOLIDAYS_STORAGE_KEY)
    setEvents(fallbackEvents)
    setHolidays(fallbackHolidays)
    toast({
      title: "Local Data Cleared",
      description: "All locally stored events and holidays have been reset to default.",
    })
  }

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
              if (!authToken) {
          // Fallback to localStorage if no auth
          const newEvent = {
            id: Date.now(), // Use timestamp for unique ID
            title: eventForm.title,
            type: eventForm.type.charAt(0).toUpperCase() + eventForm.type.slice(1),
            date: eventForm.date,
            time: eventForm.time,
            location: eventForm.location,
            attendees: eventForm.attendees,
            description: eventForm.description,
            priority: eventForm.priority.charAt(0).toUpperCase() + eventForm.priority.slice(1),
            created_at: new Date().toISOString()
          }
          
          const updatedEvents = [newEvent, ...events]
          setEvents(updatedEvents)
          saveEventsToStorage(updatedEvents)
          
          toast({
            title: "Event Created Successfully",
            description: `Event "${eventForm.title}" has been added to the calendar.`,
          })
        } else {
        // Use real backend API
        const eventData = {
          title: eventForm.title,
          type: eventForm.type,
          date: eventForm.date,
          time: eventForm.time,
          location: eventForm.location,
          attendees: eventForm.attendees,
          priority: eventForm.priority as 'low' | 'medium' | 'high',
          description: eventForm.description,
        }
        
        // Always add the event to local state first for immediate UI feedback
        const newEvent = {
          id: Date.now(), // Use timestamp as temporary ID
          title: eventForm.title,
          type: eventForm.type,
          date: eventForm.date,
          time: eventForm.time,
          location: eventForm.location,
          attendees: eventForm.attendees,
          description: eventForm.description,
          priority: eventForm.priority,
          created_at: new Date().toISOString()
        }
        console.log('🎯 Adding new event to local state:', newEvent)
        console.log('📊 Current events before adding:', events)
        setEvents(prevEvents => {
          const newEvents = [newEvent, ...prevEvents]
          console.log('📊 New events array:', newEvents)
          return newEvents
        })
        
        // Try to save to backend
        try {
          const response = await apiClient.createEvent(eventData)
          
          if (response && (response as any).success) {
            // Create notifications for relevant users
            await createEventNotifications(eventData)
            
            // Try to refresh data from backend, but don't fail if it doesn't work
            try {
              await fetchCalendarData()
            } catch (refreshError) {
              console.warn('⚠️ Could not refresh calendar data, but event was created:', refreshError)
              // Event is already in local state, so no need to add it again
            }
            
            toast({
              title: "Event Created Successfully",
              description: `Event "${eventForm.title}" has been added to the calendar and notifications sent.`,
            })
          } else {
            console.warn('⚠️ Backend save failed, but event is visible in UI:', (response as any)?.error)
            toast({
              title: "Event Created (Local)",
              description: `Event "${eventForm.title}" has been added to the calendar. Backend save failed, but event is visible.`,
              variant: "default",
            })
          }
        } catch (backendError) {
          console.warn('⚠️ Backend API failed, but event is visible in UI:', backendError)
          toast({
            title: "Event Created (Local)",
            description: `Event "${eventForm.title}" has been added to the calendar. Backend connection failed, but event is visible.`,
            variant: "default",
          })
        }
      }
      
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
      
    } catch (error: any) {
      console.error('❌ Error creating event:', error)
      toast({
        title: "Failed to Create Event",
        description: error.message || "There was an error creating the event. Please try again.",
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
              if (!authToken) {
          // Fallback to localStorage if no auth
          const newHoliday = {
            id: Date.now(), // Use timestamp for unique ID
            name: holidayForm.name,
            date: holidayForm.date,
            type: holidayForm.type.charAt(0).toUpperCase() + holidayForm.type.slice(1) + " Holiday",
            description: holidayForm.description,
            created_at: new Date().toISOString()
          }
          
          const updatedHolidays = [newHoliday, ...holidays]
          setHolidays(updatedHolidays)
          saveHolidaysToStorage(updatedHolidays)
          
          toast({
            title: "Holiday Added Successfully",
            description: `Holiday "${holidayForm.name}" has been added to the calendar.`,
          })
        } else {
        // Use real backend API
        const holidayData = {
          name: holidayForm.name,
          date: holidayForm.date,
          type: holidayForm.type,
          description: holidayForm.description || "",
        }
        
        // Always add the holiday to local state first for immediate UI feedback
        const newHoliday = {
          id: Date.now(), // Use timestamp as temporary ID
          name: holidayForm.name,
          date: holidayForm.date,
          type: holidayForm.type,
          description: holidayForm.description || "",
          created_at: new Date().toISOString()
        }
        setHolidays(prevHolidays => [newHoliday, ...prevHolidays])
        
        // Try to save to backend
        try {
          const response = await apiClient.createHoliday(holidayData)
          
          if (response && (response as any).success) {
            // Create notifications for relevant users
            await createHolidayNotifications(holidayData)
            
            // Try to refresh data from backend, but don't fail if it doesn't work
            try {
              await fetchCalendarData()
            } catch (refreshError) {
              console.warn('⚠️ Could not refresh calendar data, but holiday was created:', refreshError)
              // Holiday is already in local state, so no need to add it again
            }
            
            toast({
              title: "Holiday Added Successfully",
              description: `Holiday "${holidayForm.name}" has been added to the calendar and notifications sent.`,
            })
          } else {
            console.warn('⚠️ Backend save failed, but holiday is visible in UI:', (response as any)?.error)
            toast({
              title: "Holiday Added (Local)",
              description: `Holiday "${holidayForm.name}" has been added to the calendar. Backend save failed, but holiday is visible.`,
              variant: "default",
            })
          }
        } catch (backendError) {
          console.warn('⚠️ Backend API failed, but holiday is visible in UI:', backendError)
          toast({
            title: "Holiday Added (Local)",
            description: `Holiday "${holidayForm.name}" has been added to the calendar. Backend connection failed, but holiday is visible.`,
            variant: "default",
          })
        }
      }
      
      // Reset form
      setHolidayForm({
        name: "",
        date: "",
        type: "",
        description: "",
      })
      
      setIsAddHolidayOpen(false)
      
    } catch (error: any) {
      console.error('❌ Error creating holiday:', error)
      toast({
        title: "Failed to Add Holiday",
        description: error.message || "There was an error adding the holiday. Please try again.",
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

  const handleSaveEdit = async () => {
    if (!validateEditEventForm()) return

    setIsSubmittingEdit(true)
    
    try {
              if (!authToken) {
          // Fallback to localStorage if no auth
          const updatedEvents = events.map(event =>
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
                  updated_at: new Date().toISOString()
                }
              : event
          )
          
          setEvents(updatedEvents)
          saveEventsToStorage(updatedEvents)
          
          toast({
            title: "Event Updated Successfully",
            description: `Event "${editEventForm.title}" has been updated.`,
          })
        } else {
        // Use real backend API
        const eventData = {
          title: editEventForm.title,
          type: editEventForm.type,
          date: editEventForm.date,
          time: editEventForm.time,
          location: editEventForm.location,
          attendees: editEventForm.attendees,
          priority: editEventForm.priority as 'low' | 'medium' | 'high',
          description: editEventForm.description,
        }
        
        const response = await apiClient.updateEvent(selectedEvent.id, eventData)
        
        if (response && response.success) {
          // Refresh data from backend
          await fetchCalendarData()
          
          toast({
            title: "Event Updated Successfully",
            description: `Event "${editEventForm.title}" has been updated.`,
          })
        } else {
          throw new Error(response?.error || 'Failed to update event')
        }
      }
      
      setIsEditEventOpen(false)
      setSelectedEvent(null)
      
    } catch (error: any) {
      console.error('❌ Error updating event:', error)
      toast({
        title: "Failed to Update Event",
        description: error.message || "There was an error updating the event. Please try again.",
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
              if (!authToken) {
          // Fallback to localStorage if no auth
          const updatedEvents = events.filter(event => event.id !== selectedEvent.id)
          setEvents(updatedEvents)
          saveEventsToStorage(updatedEvents)
          
          toast({
            title: "Event Deleted Successfully",
            description: `Event "${selectedEvent.title}" has been removed.`,
          })
        } else {
        // Use real backend API
        const response = await apiClient.deleteEvent(selectedEvent.id)
        
        if (response && response.success) {
          // Refresh data from backend
          await fetchCalendarData()
          
          toast({
            title: "Event Deleted Successfully",
            description: `Event "${selectedEvent.title}" has been removed.`,
          })
        } else {
          throw new Error(response?.error || 'Failed to delete event')
        }
      }
      
      setIsDeleteEventOpen(false)
      setSelectedEvent(null)
      
    } catch (error: any) {
      console.error('❌ Error deleting event:', error)
      toast({
        title: "Failed to Delete Event",
        description: error.message || "There was an error deleting the event. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDeletingEvent(false)
    }
  }

  // Edit holiday handlers
  const handleEditHoliday = (holiday: any) => {
    setSelectedHoliday(holiday)
    setEditHolidayForm({
      name: holiday.name,
      date: holiday.date,
      type: holiday.type,
      description: holiday.description || "",
    })
    setIsEditHolidayOpen(true)
  }

  const handleEditHolidayInputChange = (field: string, value: string) => {
    setEditHolidayForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateEditHolidayForm = () => {
    if (!editHolidayForm.name || !editHolidayForm.date || !editHolidayForm.type) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const handleSaveHolidayEdit = async () => {
    if (!validateEditHolidayForm()) return

    setIsSubmittingHolidayEdit(true)
    
    try {
              if (!authToken) {
          // Fallback to localStorage if no auth
          const updatedHolidays = holidays.map(holiday =>
            holiday.id === selectedHoliday.id
              ? {
                  ...holiday,
                  name: editHolidayForm.name,
                  date: editHolidayForm.date,
                  type: editHolidayForm.type,
                  description: editHolidayForm.description,
                  updated_at: new Date().toISOString()
                }
              : holiday
          )
          
          setHolidays(updatedHolidays)
          saveHolidaysToStorage(updatedHolidays)
          
          toast({
            title: "Holiday Updated Successfully",
            description: `Holiday "${editHolidayForm.name}" has been updated.`,
          })
        } else {
        // Use real backend API
        const holidayData = {
          name: editHolidayForm.name,
          date: editHolidayForm.date,
          type: editHolidayForm.type,
          description: editHolidayForm.description,
        }
        
        const response = await apiClient.updateHoliday(selectedHoliday.id, holidayData)
        
        if (response && (response as any).success) {
          // Refresh data from backend
          try {
            await fetchCalendarData()
          } catch (refreshError) {
            console.warn('⚠️ Could not refresh calendar data, but holiday was updated:', refreshError)
            // Holiday is already updated in local state, so no need to update again
          }
          
          toast({
            title: "Holiday Updated Successfully",
            description: `Holiday "${editHolidayForm.name}" has been updated.`,
          })
        } else {
          throw new Error((response as any)?.error || 'Failed to update holiday')
        }
      }
      
      setIsEditHolidayOpen(false)
      setSelectedHoliday(null)
      
    } catch (error: any) {
      console.error('❌ Error updating holiday:', error)
      toast({
        title: "Failed to Update Holiday",
        description: error.message || "There was an error updating the holiday. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingHolidayEdit(false)
    }
  }

  // Delete holiday handlers
  const handleDeleteHoliday = (holiday: any) => {
    setSelectedHoliday(holiday)
    setIsDeleteHolidayOpen(true)
  }

  const handleConfirmDeleteHoliday = async () => {
    if (!selectedHoliday) return

    setIsDeletingHoliday(true)
    
    try {
              if (!authToken) {
          // Fallback to localStorage if no auth
          const updatedHolidays = holidays.filter(holiday => holiday.id !== selectedHoliday.id)
          setHolidays(updatedHolidays)
          saveHolidaysToStorage(updatedHolidays)
          
          toast({
            title: "Holiday Deleted Successfully",
            description: `Holiday "${selectedHoliday.name}" has been removed.`,
          })
        } else {
        // Use real backend API
        const response = await apiClient.deleteHoliday(selectedHoliday.id)
        
        if (response && (response as any).success) {
          // Refresh data from backend
          try {
            await fetchCalendarData()
          } catch (refreshError) {
            console.warn('⚠️ Could not refresh calendar data, but holiday was deleted:', refreshError)
            // Holiday is already removed from local state, so no need to remove again
          }
          
          toast({
            title: "Holiday Deleted Successfully",
            description: `Holiday "${selectedHoliday.name}" has been removed.`,
          })
        } else {
          throw new Error((response as any)?.error || 'Failed to delete holiday')
        }
      }
      
      setIsDeleteHolidayOpen(false)
      setSelectedHoliday(null)
      
    } catch (error: any) {
      console.error('❌ Error deleting holiday:', error)
      toast({
        title: "Failed to Delete Holiday",
        description: error.message || "There was an error deleting the holiday. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDeletingHoliday(false)
    }
  }

  return (
    <>
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Calendar & Events</h2>
          <p className="text-muted-foreground">
            {loading ? "Loading calendar data..." : 
             events.length > 0 ? `Manage school events, holidays, and schedules (${events.length} events, ${holidays.length} holidays)` :
             "Manage school events, holidays, and schedules"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={loading || refreshing}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading || refreshing ? 'animate-spin' : ''}`} />
            {loading || refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Button onClick={() => setIsAddEventOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Event
          </Button>
          <Button variant="outline" onClick={() => setIsAddHolidayOpen(true)}>
            <CalendarDays className="mr-2 h-4 w-4" />
            Add Holiday
          </Button>
          {!authToken && (
            <Button variant="outline" onClick={clearLocalData} size="sm">
              Clear Local Data
            </Button>
          )}
        </div>
      </div>

      {/* Error Display - Only show for authenticated users with actual errors */}
      {error && authToken && !error.includes('Server error') && !error.includes('500') && !error.includes('Failed to fetch') && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Data Fetch Error</h3>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Authentication Prompt */}
      {!authToken && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-blue-500" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">Authentication Required</h3>
              <p className="text-sm text-blue-700">
                Please log in to access real calendar data. Currently displaying sample data.
              </p>
              <div className="mt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.location.href = '/login'}
                >
                  Go to Login
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={clearLocalData}
                  className="ml-2"
                >
                  Reset to Default
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading calendar data...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Data Source Indicator */}
          {!authToken && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-center gap-2 text-sm text-yellow-800">
                <AlertCircle className="h-4 w-4" />
                <span>📊 Displaying <strong>Locally Stored Data</strong> - Log in to access real database</span>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{events.length}</div>
                <p className="text-xs text-muted-foreground">
                  {events.length > 0 ? `${events.filter((e) => e.type === "Exam").length} exams scheduled` : "No events scheduled"}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Exams</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{events.filter((e) => e.type === "Exam").length}</div>
                <p className="text-xs text-muted-foreground">Academic assessments</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Priority</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{events.filter((e) => e.priority === "High").length}</div>
                <p className="text-xs text-muted-foreground">Urgent events</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Holidays</CardTitle>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{holidays.length}</div>
                <p className="text-xs text-muted-foreground">School holidays</p>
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
              {events.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p>No events scheduled yet.</p>
                  <p className="text-sm">Click "Add Event" to create your first event.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {events.map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="font-medium">{event.title}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <span>{event.type}</span>
                            <span>•</span>
                            <span>{event.date}</span>
                            <span>•</span>
                            <span>{event.time}</span>
                            <span>•</span>
                            <span>{event.location}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            {getEventTypeBadge(event.type)}
                            {getPriorityBadge(event.priority)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedEvent(event)
                            setEditEventForm({
                              title: event.title,
                              type: event.type,
                              date: event.date,
                              time: event.time,
                              location: event.location,
                              attendees: event.attendees || "",
                              priority: event.priority.toLowerCase(),
                              description: event.description || "",
                            })
                            setIsEditEventOpen(true)
                          }}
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
              )}
            </CardContent>
          </Card>

          {/* Holidays List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                School Holidays
              </CardTitle>
              <CardDescription>Official school holidays and breaks</CardDescription>
            </CardHeader>
            <CardContent>
              {holidays.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarDays className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p>No holidays scheduled yet.</p>
                  <p className="text-sm">Click "Add Holiday" to create your first holiday.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {holidays.map((holiday) => (
                    <div key={holiday.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                          <CalendarDays className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium">{holiday.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {holiday.date} • {holiday.type}
                          </div>
                          {holiday.description && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {holiday.description}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditHoliday(holiday)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteHoliday(holiday)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Add Event Dialog */}
      <Dialog open={isAddEventOpen} onOpenChange={setIsAddEventOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Event</DialogTitle>
            <DialogDescription>Create a new school event or activity.</DialogDescription>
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

      {/* Add Holiday Dialog */}
      <Dialog open={isAddHolidayOpen} onOpenChange={setIsAddHolidayOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Holiday</DialogTitle>
            <DialogDescription>Create a new school holiday.</DialogDescription>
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
                  <SelectItem value="National Holiday">National Holiday</SelectItem>
                  <SelectItem value="School Holiday">School Holiday</SelectItem>
                  <SelectItem value="Religious Holiday">Religious Holiday</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="holidayDescription" className="text-right">
                Description
              </Label>
              <Textarea 
                id="holidayDescription" 
                placeholder="Holiday description..." 
                className="col-span-3"
                value={holidayForm.description}
                onChange={(e) => handleHolidayInputChange("description", e.target.value)}
              />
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
              {isSubmittingHoliday ? "Creating..." : "Create Holiday"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
              onClick={handleSaveEdit}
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

      {/* Edit Holiday Dialog */}
      <Dialog open={isEditHolidayOpen} onOpenChange={setIsEditHolidayOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Holiday</DialogTitle>
            <DialogDescription>Update the holiday details.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editHolidayName" className="text-right">
                Name *
              </Label>
              <Input 
                id="editHolidayName" 
                placeholder="Holiday name" 
                className="col-span-3"
                value={editHolidayForm.name}
                onChange={(e) => handleEditHolidayInputChange("name", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editHolidayDate" className="text-right">
                Date *
              </Label>
              <Input 
                id="editHolidayDate" 
                type="date" 
                className="col-span-3"
                value={editHolidayForm.date}
                onChange={(e) => handleEditHolidayInputChange("date", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editHolidayType" className="text-right">
                Type *
              </Label>
              <Select 
                value={editHolidayForm.type}
                onValueChange={(value) => handleEditHolidayInputChange("type", value)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="National Holiday">National Holiday</SelectItem>
                  <SelectItem value="School Holiday">School Holiday</SelectItem>
                  <SelectItem value="Religious Holiday">Religious Holiday</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editHolidayDescription" className="text-right">
                Description
              </Label>
              <Textarea 
                id="editHolidayDescription" 
                placeholder="Holiday description..." 
                className="col-span-3"
                value={editHolidayForm.description}
                onChange={(e) => handleEditHolidayInputChange("description", e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditHolidayOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveHolidayEdit}
              disabled={isSubmittingHolidayEdit}
            >
              {isSubmittingHolidayEdit ? "Updating..." : "Update Holiday"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Holiday Confirmation Dialog */}
      <AlertDialog open={isDeleteHolidayOpen} onOpenChange={setIsDeleteHolidayOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the holiday "{selectedHoliday?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDeleteHoliday}
              disabled={isDeletingHoliday}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingHoliday ? "Deleting..." : "Delete Holiday"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
