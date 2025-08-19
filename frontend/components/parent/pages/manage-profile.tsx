"use client"

import { useState, useRef, useEffect } from "react"
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Camera, 
  Save, 
  Edit, 
  Lock, 
  Eye, 
  EyeOff,
  Shield,
  Bell,
  Globe,
  Languages,
  Palette,
  Loader2
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"
import { toast } from "@/hooks/use-toast"

interface ManageProfileProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
  profilePicture?: string
  onProfilePictureChange?: (picture: string) => void
  onProfileUpdate?: () => void
}

// Default profile structure
const defaultProfileData = {
  personalInfo: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    emergencyContact: "",
    relationship: "Mother",
    profilePicture: "/placeholder-user.jpg"
  },
  preferences: {
    language: "English",
    timezone: "EST (UTC-5)",
    theme: "System",
    notifications: {
      email: true,
      sms: true,
      push: true,
      weeklyReports: true,
      urgentAlerts: true
    }
  },
  security: {
    twoFactorEnabled: false,
    lastPasswordChange: "",
    loginHistory: []
  }
}

export function ManageProfile({ selectedStudent, profilePicture, onProfilePictureChange, onProfileUpdate }: ManageProfileProps) {
  const { user, token } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [profile, setProfile] = useState(defaultProfileData)
  const [showPassword, setShowPassword] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load profile data from backend
  const loadProfileData = async () => {
    if (!user || !token) return
    
    setIsLoading(true)
    try {
      apiClient.setToken(token)
      const response = await apiClient.getProfile()
      
      if (response.success && response.data) {
        const userData = response.data
        
        // Parse name into first and last name
        const nameParts = userData.name ? userData.name.split(' ') : ['', '']
        const firstName = nameParts[0] || ''
        const lastName = nameParts.slice(1).join(' ') || ''
        
        setProfile(prev => ({
          ...prev,
          personalInfo: {
            ...prev.personalInfo,
            firstName,
            lastName,
            email: userData.email || '',
            phone: userData.phone || '',
            address: userData.address || '',
            emergencyContact: '', // This would need a separate field in the database
            relationship: 'Mother', // This would need a separate field in the database
            profilePicture: userData.profile_image || '/placeholder-user.jpg'
          }
        }))
        
        // Update profile picture if available
        if (userData.profile_image && onProfilePictureChange) {
          const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace('/api', '')
          const imageUrl = userData.profile_image.startsWith('http') 
            ? userData.profile_image 
            : `${baseUrl}${userData.profile_image}`
          onProfilePictureChange(imageUrl)
        }
      }
    } catch (error) {
      console.error('Failed to load profile:', error)
      toast({
        title: "Error",
        description: "Failed to load profile data",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Save profile changes to backend
  const handleSave = async () => {
    if (!user || !token) return
    
    setIsSaving(true)
    try {
      apiClient.setToken(token)
      
      // Prepare data for backend
      const profileData = {
        name: `${profile.personalInfo.firstName} ${profile.personalInfo.lastName}`.trim(),
        email: profile.personalInfo.email,
        phone: profile.personalInfo.phone,
        address: profile.personalInfo.address
      }
      
      const response = await apiClient.updateProfile(profileData)
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Profile updated successfully",
        })
        setIsEditing(false)
        
        // Reload profile data to ensure consistency
        await loadProfileData()
        
        // Notify parent dashboard to refresh profile data
        onProfileUpdate?.()
      } else {
        throw new Error(response.error || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Failed to save profile:', error)
      toast({
        title: "Error",
        description: "Failed to save profile changes",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    // Reload original data from backend
    loadProfileData()
    setIsEditing(false)
    setNewPassword("")
    setConfirmPassword("")
  }

  const updateProfile = (section: string, field: string, value: any) => {
    setProfile(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value
      }
    }))
  }

  const updateNotificationPreference = (key: string, value: boolean) => {
    setProfile(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        notifications: {
          ...prev.preferences.notifications,
          [key]: value
        }
      }
    }))
  }

  const handleProfilePictureChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !user || !token) return
    
    setUploadingImage(true)
    try {
      apiClient.setToken(token)
      const response = await apiClient.uploadProfileAvatar(file)
      
      if (response.success && response.data) {
        // Update profile picture in state
        const imageUrl = response.data.profile_image || response.data.profileImage
        if (imageUrl) {
          // Construct full URL
          const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace('/api', '')
          const fullImageUrl = imageUrl.startsWith('http') 
            ? imageUrl 
            : `${baseUrl}${imageUrl}`
          
          updateProfile("personalInfo", "profilePicture", fullImageUrl)
          onProfilePictureChange?.(fullImageUrl)
          
          toast({
            title: "Success",
            description: "Profile picture updated successfully",
          })
          
          // Notify parent dashboard to refresh profile data
          onProfileUpdate?.()
        }
      } else {
        throw new Error(response.error || 'Failed to upload image')
      }
    } catch (error) {
      console.error('Failed to upload profile picture:', error)
      toast({
        title: "Error",
        description: "Failed to upload profile picture",
        variant: "destructive"
      })
    } finally {
      setUploadingImage(false)
    }
  }

  // Load profile data when component mounts
  useEffect(() => {
    loadProfileData()
  }, [user, token])

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Manage Profile</h2>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>
        </div>
        <p className="text-muted-foreground">
          Manage your personal information, preferences, and account settings
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Overview */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="flex flex-col items-center space-y-4">
                  <div className="h-24 w-24 rounded-full bg-muted animate-pulse" />
                  <div className="space-y-2 text-center">
                    <div className="h-6 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={profile.personalInfo.profilePicture} />
                      <AvatarFallback>
                        {profile.personalInfo.firstName[0] || 'P'}{profile.personalInfo.lastName[0] || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                        onClick={triggerFileInput}
                        disabled={uploadingImage}
                      >
                        {uploadingImage ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Camera className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      className="hidden"
                    />
                  </div>
                  <div className="text-center">
                    <h3 className="text-lg font-semibold">
                      {profile.personalInfo.firstName && profile.personalInfo.lastName 
                        ? `${profile.personalInfo.firstName} ${profile.personalInfo.lastName}`
                        : 'Loading...'
                      }
                    </h3>
                    <p className="text-sm text-muted-foreground">{profile.personalInfo.relationship}</p>
                    <Badge variant="secondary" className="mt-2">
                      Parent Account
                    </Badge>
                  </div>
                </div>
              )}
              
              <Separator />
              
              {!isLoading && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.personalInfo.email || 'Not provided'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.personalInfo.phone || 'Not provided'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{profile.personalInfo.address || 'Not provided'}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {isLoading ? (
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-6 w-48 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-64 bg-muted animate-pulse rounded" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      {[1, 2, 3, 4].map((j) => (
                        <div key={j} className="space-y-2">
                          <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                          <div className="h-10 w-full bg-muted animate-pulse rounded" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Personal Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal details and contact information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={profile.personalInfo.firstName}
                        onChange={(e) => updateProfile("personalInfo", "firstName", e.target.value)}
                        disabled={!isEditing}
                        placeholder="Enter first name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={profile.personalInfo.lastName}
                        onChange={(e) => updateProfile("personalInfo", "lastName", e.target.value)}
                        disabled={!isEditing}
                        placeholder="Enter last name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.personalInfo.email}
                        onChange={(e) => updateProfile("personalInfo", "email", e.target.value)}
                        disabled={!isEditing}
                        placeholder="Enter email address"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={profile.personalInfo.phone}
                        onChange={(e) => updateProfile("personalInfo", "phone", e.target.value)}
                        disabled={!isEditing}
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        id="address"
                        value={profile.personalInfo.address}
                        onChange={(e) => updateProfile("personalInfo", "address", e.target.value)}
                        disabled={!isEditing}
                        rows={2}
                        placeholder="Enter your address"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContact">Emergency Contact</Label>
                      <Input
                        id="emergencyContact"
                        value={profile.personalInfo.emergencyContact}
                        onChange={(e) => updateProfile("personalInfo", "emergencyContact", e.target.value)}
                        disabled={!isEditing}
                        placeholder="Enter emergency contact"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="relationship">Relationship to Student</Label>
                      <Select
                        value={profile.personalInfo.relationship}
                        onValueChange={(value) => updateProfile("personalInfo", "relationship", value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Mother">Mother</SelectItem>
                          <SelectItem value="Father">Father</SelectItem>
                          <SelectItem value="Guardian">Guardian</SelectItem>
                          <SelectItem value="Grandparent">Grandparent</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

          {/* Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Preferences
              </CardTitle>
              <CardDescription>
                Customize your app experience and notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select
                    value={profile.preferences.language}
                    onValueChange={(value) => updateProfile("preferences", "language", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="German">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={profile.preferences.timezone}
                    onValueChange={(value) => updateProfile("preferences", "timezone", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EST (UTC-5)">EST (UTC-5)</SelectItem>
                      <SelectItem value="CST (UTC-6)">CST (UTC-6)</SelectItem>
                      <SelectItem value="MST (UTC-7)">MST (UTC-7)</SelectItem>
                      <SelectItem value="PST (UTC-8)">PST (UTC-8)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="theme">Theme</Label>
                  <Select
                    value={profile.preferences.theme}
                    onValueChange={(value) => updateProfile("preferences", "theme", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Light">Light</SelectItem>
                      <SelectItem value="Dark">Dark</SelectItem>
                      <SelectItem value="System">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Notification Preferences</h4>
                <div className="space-y-3">
                  {Object.entries(profile.preferences.notifications).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Receive {key.toLowerCase()} notifications
                        </p>
                      </div>
                      <Switch
                        checked={value}
                        onCheckedChange={(checked) => updateNotificationPreference(key, checked)}
                        disabled={!isEditing}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Manage your account security and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Two-Factor Authentication</Label>
                    <p className="text-xs text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Switch
                    checked={profile.security.twoFactorEnabled}
                    onCheckedChange={(checked) => updateProfile("security", "twoFactorEnabled", checked)}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Change Password</Label>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          disabled={!isEditing}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={!isEditing}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Recent Login Activity</Label>
                  <div className="space-y-2">
                    {profile.security.loginHistory.map((login, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{login.device}</p>
                          <p className="text-xs text-muted-foreground">
                            {login.date} at {login.time} • {login.location}
                          </p>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          Current
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
} 