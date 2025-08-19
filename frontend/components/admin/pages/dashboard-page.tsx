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
      console.log('🔄 Loading registration settings from database...')
      console.log('🔑 Auth state:', { user: user?.role, hasToken: !!token })
      
      // Check if API client has token
      console.log('🔑 API Client token check:', { hasToken: !!(apiClient as any).token })
      
      // Ensure API client has the token
      if ((apiClient as any).token !== token) {
        console.log('🔑 Setting API client token...')
        ;(apiClient as any).setToken(token)
      }
      
      const res = await apiClient.getRegistrationSettings()
      console.log('📡 API Response:', res)
      
      if (res.success && res.data) {
        console.log('✅ Successfully loaded settings:', res.data)
        
        // CRITICAL: Always use the database response to set the state
        const dbIsOpen = !!res.data?.isOpen
        const dbStartDate = res.data?.startDate
        const dbEndDate = res.data?.endDate
        
        console.log('🔄 Setting frontend state from database:', {
          isOpen: dbIsOpen,
          startDate: dbStartDate,
          endDate: dbEndDate
        })
        
        setRegistrationOpen(dbIsOpen)
        setRegistrationStartDate(dbStartDate)
        setRegistrationEndDate(dbEndDate)
        
        console.log('✅ Frontend state synchronized with database')
        
        // Show success message
        toast({
          title: "Settings Loaded",
          description: `Registration is currently ${dbIsOpen ? 'OPEN' : 'CLOSED'} according to database.`,
        })
      } else {
        console.error('❌ Failed to load registration settings:', res.error)
        toast({
          title: "Error",
          description: "Failed to load registration settings from database",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('❌ Error loading registration settings:', error)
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
    } else {
      console.log('⏳ Waiting for authentication...')
    }
  }, [toast, user, token])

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
      console.log('💾 Saving registration settings to database:', payload)
      console.log('🔑 Auth state during save:', { user: user?.role, hasToken: !!token })
      
      // Ensure API client has the token
      if ((apiClient as any).token !== token) {
        console.log('🔑 Setting API client token...')
        ;(apiClient as any).setToken(token)
      }
      
      const res = await apiClient.updateRegistrationSettings(payload)
      console.log('📡 Save API Response:', res)
      
      if (res.success && res.data) {
        console.log('✅ Registration settings saved to database:', res.data)
        
        // CRITICAL FIX: Update the frontend state with the response from the database
        // This ensures the frontend state matches what's actually in the database
        const newIsOpen = !!res.data.isOpen
        const newStartDate = res.data.startDate
        const newEndDate = res.data.endDate
        
        console.log('🔄 Updating frontend state:', {
          old: { isOpen: registrationOpen, startDate: registrationStartDate, endDate: registrationEndDate },
          new: { isOpen: newIsOpen, startDate: newStartDate, endDate: newEndDate }
        })
        
        setRegistrationOpen(newIsOpen)
        setRegistrationStartDate(newStartDate)
        setRegistrationEndDate(newEndDate)
        
        console.log('✅ Frontend state updated to match database')
        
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
        
        // Force a re-render to ensure the UI updates
        setTimeout(() => {
          console.log('🔍 Final state verification:', {
            frontendState: newIsOpen,
            databaseState: res.data?.isOpen,
            match: newIsOpen === !!res.data?.isOpen
          })
        }, 100)
        
        // CRITICAL: Reload from database to ensure perfect synchronization
        console.log('🔄 Reloading from database to ensure sync...')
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
              onCheckedChange={(checked) => {
                console.log('🔄 Toggle changed from', registrationOpen, 'to', checked)
                setRegistrationOpen(checked)
              }} 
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
          
          {/* Debug Info */}
          <div className="p-3 bg-muted/50 rounded-lg text-xs">
            <p><strong>Debug Info:</strong></p>
            <p>User Role: {user?.role || 'Not loaded'}</p>
            <p>Has Token: {token ? 'Yes' : 'No'}</p>
            <p>Current State: {registrationOpen ? 'Open' : 'Closed'}</p>
            <p>Start Date: {registrationStartDate || 'Not set'}</p>
            <p>End Date: {registrationEndDate || 'Not set'}</p>
            <p>Loading: {regLoading ? 'Yes' : 'No'}</p>
            <p>Saving: {regSaving ? 'Yes' : 'No'}</p>
          </div>
          <Separator />
          <div className="flex justify-end gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                console.log('🔄 Manual refresh requested')
                loadSettingsFromDatabase()
              }} 
              disabled={regLoading}
            >
              {regLoading ? 'Refreshing...' : 'Refresh Settings'}
            </Button>
            <Button 
              variant="outline" 
              onClick={async () => {
                console.log('🔍 Verifying current state...')
                // Show current frontend state vs what should be in database
                console.log('Frontend State:', {
                  registrationOpen,
                  registrationStartDate,
                  registrationEndDate
                })
                
                // Also check what's actually in the database
                try {
                  const res = await apiClient.getRegistrationSettings()
                  if (res.success && res.data) {
                    console.log('Database State:', res.data)
                    toast({
                      title: "State Comparison",
                      description: `Frontend: ${registrationOpen ? 'OPEN' : 'CLOSED'} | Database: ${res.data.isOpen ? 'OPEN' : 'CLOSED'}`,
                    })
                  }
                } catch (error) {
                  console.error('Error checking database state:', error)
                }
              }}
            >
              Verify State
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()} disabled={regSaving}>Reset</Button>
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
