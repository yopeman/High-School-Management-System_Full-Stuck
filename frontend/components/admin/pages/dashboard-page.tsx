// ...existing code...
// ...existing code...
// ...existing code...
// ...existing code...
"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Users,
  GraduationCap,
  DollarSign,
  UserCheck,
  UserPlus,
  CheckCircle,
  XCircle,
  AlertCircle,
  BookOpen,
  MessageSquare,
  TrendingUp,
  Calendar,
  Settings,
  CreditCard,
  Bell,
  FileText,
  BarChart3,
  BookMarked,
  Clock,
  Megaphone,
  CalendarDays,
  User,
  ClipboardList,
} from "lucide-react"

import dynamic from "next/dynamic"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

export function DashboardPage() {
  return <DashboardContent />
}

export function DashboardContent() {
  const { toast } = useToast()
  const { user, token } = useAuth()
  const [registrationOpen, setRegistrationOpen] = useState(false)
  const [registrationStartDate, setRegistrationStartDate] = useState<string | null>(null)
  const [registrationEndDate, setRegistrationEndDate] = useState<string | null>(null)
  const [regLoading, setRegLoading] = useState(false)
  const [regSaving, setRegSaving] = useState(false)

  // Function to load settings from database
  const loadSettingsFromDatabase = async () => {
    setRegLoading(true)
    try {
      // Ensure API client has the token
      if ((apiClient as any).token !== token) {
        ;(apiClient as any).setToken(token)
      }
      
      const res = await apiClient.getRegistrationSettings()
      
      if (res.success && res.data) {
        // CRITICAL: Always use the database response to set the state
        const dbIsOpen = !!res.data?.isOpen
        const dbStartDate = res.data?.startDate
        const dbEndDate = res.data?.endDate
        
        setRegistrationOpen(dbIsOpen)
        setRegistrationStartDate(dbStartDate)
        setRegistrationEndDate(dbEndDate)
      } else {
        toast({
          title: "Error",
          description: "Failed to load registration settings from database",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load registration settings from database",
        variant: "destructive",
      })
    } finally {
      setRegLoading(false)
    }
  }

  // Load current settings on mount
  useEffect(() => {
    // Only load if we have authentication
    if (user && token) {
      loadSettingsFromDatabase()
    }
  }, [user, token])

  const handleSaveRegistration = async () => {
    if (registrationStartDate && registrationEndDate && registrationStartDate > registrationEndDate) {
      toast({ title: "Invalid dates", description: "Start date must be before end date.", variant: "destructive" })
      return
    }
    
    if (!user || !token) {
      toast({ 
        title: "Authentication Error", 
        description: "You must be logged in to save settings", 
        variant: "destructive" 
      })
      return
    }
    
    setRegSaving(true)
    try {
      const payload = {
        isOpen: registrationOpen,
        startDate: registrationStartDate,
        endDate: registrationEndDate,
      }
      
      // Ensure API client has the token
      if ((apiClient as any).token !== token) {
        ;(apiClient as any).setToken(token)
      }
      
      const res = await apiClient.updateRegistrationSettings(payload)
      
      if (res.success && res.data) {
        // CRITICAL FIX: Update the frontend state with the response from the database
        // This ensures the frontend state matches what's actually in the database
        const newIsOpen = !!res.data.isOpen
        const newStartDate = res.data.startDate
        const newEndDate = res.data.endDate
        
        setRegistrationOpen(newIsOpen)
        setRegistrationStartDate(newStartDate)
        setRegistrationEndDate(newEndDate)
        
        toast({ 
          title: "Settings Saved!", 
          description: `Registration is now ${newIsOpen ? 'open' : 'closed'}. Changes have been saved to the database and will persist after refresh.` 
        })
        
        // Update localStorage for landing page
        if (typeof window !== 'undefined') {
          const toStore = { ...res.data, updatedAt: (res.data as any).updatedAt || new Date().toISOString() }
          localStorage.setItem('registrationSettings', JSON.stringify(toStore))
          // Notify other listeners in the same tab
          window.dispatchEvent(new CustomEvent('registrationSettingsUpdated', { detail: toStore }))
        }
        
        // CRITICAL: Reload from database to ensure perfect synchronization
        setTimeout(() => {
          loadSettingsFromDatabase()
        }, 200)
        
      } else {
        console.error('❌ Failed to save registration settings:', res.error)
        toast({ 
          title: "Failed to save", 
          description: res.error || "Please try again.", 
          variant: "destructive" 
        })
      }
    } catch (error) {
      console.error('❌ Error saving registration settings:', error)
      toast({ 
        title: "Failed to save", 
        description: error instanceof Error ? error.message : "Please try again.", 
        variant: "destructive" 
      })
    } finally {
      setRegSaving(false)
    }
  }

  // Dashboard summary metrics
  const [summary, setSummary] = useState<{ totalStudents: number; activeTeachers: number; monthlyRevenue: number; attendanceRate: number | null } | null>(null)
  useEffect(() => {
    const loadSummary = async () => {
      const res = await apiClient.getDashboardSummary()
      if (res.success && res.data) setSummary(res.data)
    }
    loadSummary()
  }, [])

  // Mock trend data. Replace with backend endpoint when available
  const trendData = useMemo(
    () => [
      { month: 'Jan', registrations: 12 },
      { month: 'Feb', registrations: 18 },
      { month: 'Mar', registrations: 32 },
      { month: 'Apr', registrations: 20 },
      { month: 'May', registrations: 25 },
      { month: 'Jun', registrations: 40 },
      { month: 'Jul', registrations: 55 },
      { month: 'Aug', registrations: 70 },
      { month: 'Sep', registrations: 22 },
      { month: 'Oct', registrations: 15 },
      { month: 'Nov', registrations: 10 },
      { month: 'Dec', registrations: 5 },
    ],
    []
  )

  return (
    <>
      {/* Dashboard Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary ? summary.totalStudents : '—'}</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Teachers</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary ? summary.activeTeachers : '—'}</div>
            <p className="text-xs text-muted-foreground">+2 new this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${summary ? summary.monthlyRevenue.toLocaleString() : '—'}</div>
            <p className="text-xs text-muted-foreground">+19% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.attendanceRate != null ? `${summary.attendanceRate}%` : '—'}</div>
            <p className="text-xs text-muted-foreground">+2.1% from last week</p>
          </CardContent>
        </Card>
      </div>

      {/* Seasonal Registration Controller */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Seasonal Registration Controller
              </CardTitle>
              <CardDescription>Control when students can register for the new academic year</CardDescription>
            </div>
            <Badge variant={registrationOpen ? "default" : "secondary"} className="flex items-center gap-1">
              {registrationOpen ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              {registrationOpen ? "Open" : "Closed"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="registration-toggle" className="text-sm font-medium">
              Registration Status
            </Label>
            <Switch 
              id="registration-toggle" 
              checked={registrationOpen} 
              onCheckedChange={setRegistrationOpen}
              disabled={regLoading || regSaving} 
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="start-date">Registration Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={registrationStartDate ?? ''}
                onChange={(e) => setRegistrationStartDate(e.target.value || null)}
                disabled={regLoading || regSaving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">Registration End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={registrationEndDate ?? ''}
                onChange={(e) => setRegistrationEndDate(e.target.value || null)}
                disabled={regLoading || regSaving}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span>Current registrations: 156 pending approval</span>
          </div>
          

          <Separator />
          <div className="flex justify-end gap-2">
            <Button onClick={handleSaveRegistration} disabled={regSaving}>
              {regSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Registration Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Seasonal Registration Trends
          </CardTitle>
          <CardDescription>Monthly registration activity for the current academic year</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{ registrations: { label: 'Registrations', color: 'hsl(var(--primary))' } }}
            className="h-64 w-full"
          >
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="registrations" fill="var(--color-registrations)" radius={[4, 4, 0, 0]} />
              <ChartLegend content={<ChartLegendContent />} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </>
  )
}
