"use client"

import { useState } from "react"
import { 
  Settings, 
  Palette, 
  Bell, 
  Shield, 
  Eye, 
  EyeOff,
  Globe,
  Languages,
  Monitor,
  Smartphone,
  Tablet,
  Wifi,
  WifiOff,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Info
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface SettingsProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

const settingsData = {
  display: {
    theme: "system",
    fontSize: "medium",
    compactMode: false,
    showAnimations: true,
    autoRefresh: true,
    refreshInterval: 5
  },
  notifications: {
    email: true,
    sms: true,
    push: true,
    desktop: true,
    sound: true,
    vibration: false,
    quietHours: {
      enabled: false,
      start: "22:00",
      end: "07:00"
    }
  },
  privacy: {
    shareAnalytics: true,
    shareUsageData: false,
    allowCookies: true,
    locationServices: false,
    autoBackup: true,
    syncAcrossDevices: true
  },
  data: {
    storageUsed: 2.4,
    storageLimit: 10,
    lastBackup: "2024-01-28 10:30 AM",
    autoSync: true,
    compressionEnabled: true
  },
  system: {
    language: "English",
    timezone: "EST (UTC-5)",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12-hour",
    currency: "USD"
  }
}

export function SettingsPage({ selectedStudent }: SettingsProps) {
  const [settings, setSettings] = useState(settingsData)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const updateSetting = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value
      }
    }))
  }

  const updateNestedSetting = (section: string, subsection: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [subsection]: {
          ...(prev[section as keyof typeof prev] as any)[subsection],
          [field]: value
        }
      }
    }))
  }

  const handleResetSettings = () => {
    if (confirm("Are you sure you want to reset all settings to default? This action cannot be undone.")) {
      setSettings(settingsData)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Settings</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleResetSettings}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset to Default
            </Button>
            <Button onClick={() => setShowAdvanced(!showAdvanced)}>
              <Settings className="h-4 w-4 mr-2" />
              {showAdvanced ? "Hide" : "Show"} Advanced
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground">
          Customize your application experience and manage your preferences
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Display Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Display Settings
            </CardTitle>
            <CardDescription>
              Customize the appearance and behavior of the application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Theme</Label>
              <Select
                value={settings.display.theme}
                onValueChange={(value) => updateSetting("display", "theme", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Font Size</Label>
              <Select
                value={settings.display.fontSize}
                onValueChange={(value) => updateSetting("display", "fontSize", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Compact Mode</Label>
                  <p className="text-xs text-muted-foreground">Reduce spacing for more content</p>
                </div>
                <Switch
                  checked={settings.display.compactMode}
                  onCheckedChange={(checked) => updateSetting("display", "compactMode", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Show Animations</Label>
                  <p className="text-xs text-muted-foreground">Enable smooth transitions and effects</p>
                </div>
                <Switch
                  checked={settings.display.showAnimations}
                  onCheckedChange={(checked) => updateSetting("display", "showAnimations", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Auto Refresh</Label>
                  <p className="text-xs text-muted-foreground">Automatically update data</p>
                </div>
                <Switch
                  checked={settings.display.autoRefresh}
                  onCheckedChange={(checked) => updateSetting("display", "autoRefresh", checked)}
                />
              </div>
            </div>

            {settings.display.autoRefresh && (
              <div className="space-y-2">
                <Label>Refresh Interval (minutes)</Label>
                <Select
                  value={settings.display.refreshInterval.toString()}
                  onValueChange={(value) => updateSetting("display", "refreshInterval", parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 minute</SelectItem>
                    <SelectItem value="5">5 minutes</SelectItem>
                    <SelectItem value="10">10 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Settings
            </CardTitle>
            <CardDescription>
              Manage how and when you receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Email Notifications</Label>
                  <p className="text-xs text-muted-foreground">Receive notifications via email</p>
                </div>
                <Switch
                  checked={settings.notifications.email}
                  onCheckedChange={(checked) => updateSetting("notifications", "email", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">SMS Notifications</Label>
                  <p className="text-xs text-muted-foreground">Receive notifications via SMS</p>
                </div>
                <Switch
                  checked={settings.notifications.sms}
                  onCheckedChange={(checked) => updateSetting("notifications", "sms", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Push Notifications</Label>
                  <p className="text-xs text-muted-foreground">Receive push notifications</p>
                </div>
                <Switch
                  checked={settings.notifications.push}
                  onCheckedChange={(checked) => updateSetting("notifications", "push", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Desktop Notifications</Label>
                  <p className="text-xs text-muted-foreground">Show notifications on desktop</p>
                </div>
                <Switch
                  checked={settings.notifications.desktop}
                  onCheckedChange={(checked) => updateSetting("notifications", "desktop", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Sound Alerts</Label>
                  <p className="text-xs text-muted-foreground">Play sound for notifications</p>
                </div>
                <Switch
                  checked={settings.notifications.sound}
                  onCheckedChange={(checked) => updateSetting("notifications", "sound", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Vibration</Label>
                  <p className="text-xs text-muted-foreground">Vibrate for notifications</p>
                </div>
                <Switch
                  checked={settings.notifications.vibration}
                  onCheckedChange={(checked) => updateSetting("notifications", "vibration", checked)}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Quiet Hours</Label>
                  <p className="text-xs text-muted-foreground">Silence notifications during specific hours</p>
                </div>
                <Switch
                  checked={settings.notifications.quietHours.enabled}
                  onCheckedChange={(checked) => updateNestedSetting("notifications", "quietHours", "enabled", checked)}
                />
              </div>

              {settings.notifications.quietHours.enabled && (
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={settings.notifications.quietHours.start}
                      onChange={(e) => updateNestedSetting("notifications", "quietHours", "start", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={settings.notifications.quietHours.end}
                      onChange={(e) => updateNestedSetting("notifications", "quietHours", "end", e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Privacy & Security
            </CardTitle>
            <CardDescription>
              Control your privacy and security preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Share Analytics</Label>
                  <p className="text-xs text-muted-foreground">Help improve the app with anonymous usage data</p>
                </div>
                <Switch
                  checked={settings.privacy.shareAnalytics}
                  onCheckedChange={(checked) => updateSetting("privacy", "shareAnalytics", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Share Usage Data</Label>
                  <p className="text-xs text-muted-foreground">Share detailed usage patterns</p>
                </div>
                <Switch
                  checked={settings.privacy.shareUsageData}
                  onCheckedChange={(checked) => updateSetting("privacy", "shareUsageData", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Allow Cookies</Label>
                  <p className="text-xs text-muted-foreground">Store preferences and session data</p>
                </div>
                <Switch
                  checked={settings.privacy.allowCookies}
                  onCheckedChange={(checked) => updateSetting("privacy", "allowCookies", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Location Services</Label>
                  <p className="text-xs text-muted-foreground">Allow access to your location</p>
                </div>
                <Switch
                  checked={settings.privacy.locationServices}
                  onCheckedChange={(checked) => updateSetting("privacy", "locationServices", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Auto Backup</Label>
                  <p className="text-xs text-muted-foreground">Automatically backup your data</p>
                </div>
                <Switch
                  checked={settings.privacy.autoBackup}
                  onCheckedChange={(checked) => updateSetting("privacy", "autoBackup", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Sync Across Devices</Label>
                  <p className="text-xs text-muted-foreground">Keep data synchronized across all devices</p>
                </div>
                <Switch
                  checked={settings.privacy.syncAcrossDevices}
                  onCheckedChange={(checked) => updateSetting("privacy", "syncAcrossDevices", checked)}
                />
              </div>
            </div>
          </CardContent>
        </Card>



        {/* System Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              System Settings
            </CardTitle>
            <CardDescription>
              Configure system preferences and regional settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Language</Label>
                <Select
                  value={settings.system.language}
                  onValueChange={(value) => updateSetting("system", "language", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Spanish">Spanish</SelectItem>
                    <SelectItem value="French">French</SelectItem>
                    <SelectItem value="German">German</SelectItem>
                    <SelectItem value="Chinese">Chinese</SelectItem>
                    <SelectItem value="Japanese">Japanese</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select
                  value={settings.system.timezone}
                  onValueChange={(value) => updateSetting("system", "timezone", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EST (UTC-5)">EST (UTC-5)</SelectItem>
                    <SelectItem value="CST (UTC-6)">CST (UTC-6)</SelectItem>
                    <SelectItem value="MST (UTC-7)">MST (UTC-7)</SelectItem>
                    <SelectItem value="PST (UTC-8)">PST (UTC-8)</SelectItem>
                    <SelectItem value="GMT (UTC+0)">GMT (UTC+0)</SelectItem>
                    <SelectItem value="CET (UTC+1)">CET (UTC+1)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date Format</Label>
                <Select
                  value={settings.system.dateFormat}
                  onValueChange={(value) => updateSetting("system", "dateFormat", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Time Format</Label>
                <Select
                  value={settings.system.timeFormat}
                  onValueChange={(value) => updateSetting("system", "timeFormat", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12-hour">12-hour</SelectItem>
                    <SelectItem value="24-hour">24-hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Currency</Label>
                <Select
                  value={settings.system.currency}
                  onValueChange={(value) => updateSetting("system", "currency", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ETB">ETB (ብር)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="JPY">JPY (¥)</SelectItem>
                    <SelectItem value="CAD">CAD (C$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Advanced Settings */}
        {showAdvanced && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Advanced Settings
              </CardTitle>
              <CardDescription>
                Advanced configuration options for power users
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  These settings are for advanced users. Changes may affect application performance and functionality.
                </AlertDescription>
              </Alert>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Cache Size (MB)</Label>
                  <Input type="number" placeholder="100" />
                </div>
                <div className="space-y-2">
                  <Label>Log Level</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="warn">Warning</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="debug">Debug</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Developer Mode</Label>
                    <p className="text-xs text-muted-foreground">Enable developer tools and debugging</p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Beta Features</Label>
                    <p className="text-xs text-muted-foreground">Enable experimental features</p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Performance Mode</Label>
                    <p className="text-xs text-muted-foreground">Optimize for performance over battery life</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
} 