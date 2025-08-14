"use client"

import { useState, useEffect } from "react"
import { Bell, Mail, MessageSquare, Calendar, GraduationCap, CreditCard, Users, Settings, Check, X, RefreshCw } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

interface NotificationsProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
  notifications?: any[]
  onNotificationUpdate?: (notifications: any[]) => void
}

// Fallback mock data for development/testing
const mockNotificationsData = [
  {
    id: 1,
    title: "New Grade Posted",
    message: "Mathematics test score has been updated: A (92%)",
    type: "grade",
    date: "2024-01-28",
    time: "10:30 AM",
    read: false,
    priority: "medium",
  },
  {
    id: 2,
    title: "Parent-Teacher Conference",
    message: "Your slot has been confirmed for February 15th at 2:00 PM",
    type: "meeting",
    date: "2024-01-28",
    time: "09:15 AM",
    read: false,
    priority: "high",
  },
  {
    id: 3,
    title: "Fee Payment Reminder",
    message: "Term 2 fees are due by February 15th. Amount: ₹10,000",
    type: "fee",
    date: "2024-01-27",
    time: "11:45 AM",
    read: true,
    priority: "high",
  },
  {
    id: 4,
    title: "Attendance Alert",
    message: "Emma was marked absent today. Please contact school if this is incorrect.",
    type: "attendance",
    date: "2024-01-26",
    time: "03:30 PM",
    read: true,
    priority: "medium",
  },
  {
    id: 5,
    title: "Science Fair Registration",
    message: "Registration is now open for the Annual Science Fair 2024",
    type: "event",
    date: "2024-01-25",
    time: "02:15 PM",
    read: true,
    priority: "low",
  },
  {
    id: 6,
    title: "Library Book Due",
    message: "The book 'Advanced Mathematics' is due for return by January 30th",
    type: "library",
    date: "2024-01-24",
    time: "01:20 PM",
    read: true,
    priority: "low",
  },
  {
    id: 7,
    title: "Timetable Update",
    message: "Physics class on Tuesday has been moved to Room 205",
    type: "schedule",
    date: "2024-01-23",
    time: "04:45 PM",
    read: true,
    priority: "medium",
  },
]

const notificationSettings = [
  {
    category: "Grades & Academic",
    icon: GraduationCap,
    enabled: true,
    description: "New grades, test scores, and academic updates",
  },
  { category: "Attendance", icon: Users, enabled: true, description: "Daily attendance notifications and alerts" },
  {
    category: "Fee Payments",
    icon: CreditCard,
    enabled: true,
    description: "Payment reminders and fee-related updates",
  },
  {
    category: "School Events",
    icon: Calendar,
    enabled: false,
    description: "Announcements about school events and activities",
  },
  { category: "Messages", icon: MessageSquare, enabled: true, description: "Direct messages from teachers and staff" },
  {
    category: "System Updates",
    icon: Settings,
    enabled: false,
    description: "App updates and system maintenance notifications",
  },
]

export function Notifications({ selectedStudent, notifications: propNotifications, onNotificationUpdate }: NotificationsProps) {
  const { user, token: authToken } = useAuth()
  const { toast } = useToast()
  const [localNotifications, setLocalNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [settings, setSettings] = useState(notificationSettings)

  // Use prop notifications if provided, otherwise use local state
  const notifications = propNotifications || localNotifications
  const setNotifications = onNotificationUpdate || setLocalNotifications

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    if (!authToken) {
      console.log('❌ No auth token in notifications component, using mock data')
      setLocalNotifications(mockNotificationsData)
      setLoading(false)
      return
    }

    console.log('🔑 Notifications component fetching with auth token:', authToken.substring(0, 20) + '...')

    try {
      setRefreshing(true)
      
      // Set the token in the API client
      apiClient.setToken(authToken)
      
      const response: any = await apiClient.getNotifications()
      console.log('📡 Notifications API Response:', response)
      
      if (response && response.success) {
        // Transform backend notifications to match frontend format
        const transformedNotifications = (response.data || []).map((notification: any) => ({
          id: notification.id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          date: new Date(notification.created_at).toISOString().split('T')[0],
          time: new Date(notification.created_at).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          read: notification.read_status,
          priority: notification.type === 'announcement' ? 'high' : 'medium',
        }))
        
        setLocalNotifications(transformedNotifications)
        console.log('✅ Fetched notifications from backend:', transformedNotifications)
      } else {
        console.error('❌ Notifications API response indicates failure:', response)
        throw new Error(response?.error || 'Failed to fetch notifications')
      }
    } catch (error) {
      console.error('❌ Error fetching notifications:', error)
      console.warn('⚠️ Backend fetch failed, using mock data')
      setLocalNotifications(mockNotificationsData)
      
      toast({
        title: "Using Sample Data",
        description: "Could not connect to backend. Displaying sample notifications.",
        variant: "default",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications()
  }, [authToken])

  // Auto-refresh notifications every 30 seconds
  useEffect(() => {
    if (!authToken) return
    
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [authToken])

  const markAsRead = async (notificationId: number) => {
    try {
      // Update local state immediately for better UX
      const updatedNotifications = notifications.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
      setNotifications(updatedNotifications)

      // Try to mark as read in backend
      if (authToken) {
        await apiClient.markNotificationAsRead(notificationId)
        console.log('✅ Notification marked as read in backend')
      }
    } catch (error) {
      console.warn('Could not mark notification as read in backend:', error)
      // Keep the local update even if backend fails
    }
  }

  const markAllAsRead = async () => {
    try {
      // Update local state immediately
      const updatedNotifications = notifications.map(notification => ({ ...notification, read: true }))
      setNotifications(updatedNotifications)

      // Try to mark all as read in backend
      if (authToken) {
        // In a real implementation, you might have a bulk update endpoint
        // For now, we'll update them one by one
        const unreadNotifications = notifications.filter(n => !n.read)
        await Promise.allSettled(
          unreadNotifications.map(n => apiClient.markNotificationAsRead(n.id))
        )
        console.log('✅ All notifications marked as read in backend')
      }
    } catch (error) {
      console.warn('Could not mark all notifications as read in backend:', error)
      // Keep the local update even if backend fails
    }
  }

  const toggleSetting = (index: number) => {
    setSettings(prev => 
      prev.map((setting, i) => 
        i === index ? { ...setting, enabled: !setting.enabled } : setting
      )
    )
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "grade":
        return <GraduationCap className="h-4 w-4 text-blue-500" />
      case "meeting":
        return <Calendar className="h-4 w-4 text-purple-500" />
      case "fee":
        return <CreditCard className="h-4 w-4 text-green-500" />
      case "attendance":
        return <Users className="h-4 w-4 text-orange-500" />
      case "event":
        return <Calendar className="h-4 w-4 text-pink-500" />
      case "library":
        return <MessageSquare className="h-4 w-4 text-indigo-500" />
      case "schedule":
        return <Calendar className="h-4 w-4 text-teal-500" />
      default:
        return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">High</Badge>
      case "medium":
        return <Badge variant="default">Medium</Badge>
      default:
        return <Badge variant="secondary">Low</Badge>
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length
  const todayNotifications = notifications.filter((n) => n.date === "2024-01-28")
  const olderNotifications = notifications.filter((n) => n.date !== "2024-01-28")

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Notifications</h2>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Badge variant="destructive" className="px-3 py-1">
                {unreadCount} Unread
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={fetchNotifications}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                Mark All as Read
              </Button>
            )}
          </div>
        </div>
        <p className="text-muted-foreground">
          Stay updated with important school information and updates
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Loading notifications...</span>
          </div>
        </div>
      )}

      {/* No Notifications */}
      {!loading && notifications.length === 0 && (
        <div className="text-center py-12">
          <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No notifications yet</h3>
          <p className="text-muted-foreground">
            You'll see important updates and announcements here when they arrive.
          </p>
        </div>
      )}

      {/* Notifications List */}
      {!loading && notifications.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Notifications List */}
          <div className="lg:col-span-2 space-y-6">
            {/* Today's Notifications */}
            {todayNotifications.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Today</h3>
                {todayNotifications.map((notification) => (
                  <Card 
                    key={notification.id} 
                    className={`${!notification.read ? "border-l-4 border-l-blue-500" : ""} cursor-pointer hover:bg-muted/50 transition-colors`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          {!notification.read && <div className="h-2 w-2 bg-blue-500 rounded-full mt-2"></div>}
                          {getTypeIcon(notification.type)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{notification.title}</h4>
                              {getPriorityBadge(notification.priority)}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                            <p className="text-xs text-muted-foreground">{notification.time}</p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            // Add delete functionality here if needed
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {todayNotifications.length > 0 && <Separator />}

            {/* Older Notifications */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Earlier</h3>
              {olderNotifications.map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`${!notification.read ? "border-l-4 border-l-blue-500" : ""} cursor-pointer hover:bg-muted/50 transition-colors`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {!notification.read && <div className="h-2 w-2 bg-blue-500 rounded-full mt-2"></div>}
                        {getTypeIcon(notification.type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{notification.title}</h4>
                            {getPriorityBadge(notification.priority)}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(notification.date).toLocaleDateString()} at {notification.time}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          // Add delete functionality here if needed
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Notification Settings */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Notification Settings
                </CardTitle>
                <CardDescription>Manage your notification preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {settings.map((setting, index) => (
                  <div key={index} className="flex items-start justify-between space-y-2">
                    <div className="flex items-start gap-3">
                      <setting.icon className="h-4 w-4 mt-1 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{setting.category}</p>
                        <p className="text-xs text-muted-foreground">{setting.description}</p>
                      </div>
                    </div>
                    <Switch checked={setting.enabled} onCheckedChange={() => toggleSetting(index)} />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start bg-transparent"
                  onClick={markAllAsRead}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Mark All as Read
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Settings className="h-4 w-4 mr-2" />
                  Notification Preferences
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Bell className="h-4 w-4 mr-2" />
                  Test Notifications
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
