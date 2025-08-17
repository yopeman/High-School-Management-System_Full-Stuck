"use client"

import { useState, useRef, useEffect } from "react"
import { User, Camera, Lock, Mail, Phone, MapPin, Upload, X, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"

interface TeacherProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  profile_image?: string;
  phone?: string;
  address?: string;
  created_at: string;
  updated_at: string;
  employee_id: string;
  subject?: string;
  qualification?: string;
  experience_years?: number;
}

interface ManageProfileProps {
  profileImage: string
  setProfileImage: (image: string) => void
}

export function ManageProfile({ profileImage: externalProfileImage, setProfileImage: setExternalProfileImage }: ManageProfileProps) {
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [profile, setProfile] = useState<TeacherProfile | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    subject: "",
    qualification: "",
    experience_years: ""
  })

  const [localProfileImage, setLocalProfileImage] = useState<string>(() => {
    if (externalProfileImage && externalProfileImage !== "/placeholder-user.jpg") {
      // If external profile image exists and is not default, construct full URL
      return externalProfileImage.startsWith('http') 
        ? externalProfileImage 
        : `http://localhost:5000${externalProfileImage}`;
    }
    return "/placeholder-user.jpg";
  })
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  })

  // Fetch teacher profile on component mount
  useEffect(() => {
    if (user) {
      console.log('🔐 User authenticated, fetching profile...', user)
      fetchTeacherProfile()
    } else {
      console.log('❌ No user found, cannot fetch profile')
    }
  }, [user])

  // Update local profile image when external profile image changes
  useEffect(() => {
    if (externalProfileImage && externalProfileImage !== "/placeholder-user.jpg") {
      const imageUrl = externalProfileImage.startsWith('http') 
        ? externalProfileImage 
        : `http://localhost:5000${externalProfileImage}`;
      setLocalProfileImage(imageUrl)
      console.log('🔄 External profile image updated:', imageUrl)
    }
  }, [externalProfileImage])

  const fetchTeacherProfile = async () => {
    if (!user) {
      console.log('❌ No user, cannot fetch profile')
      return
    }
    
    try {
      setIsLoading(true)
      console.log('📡 Fetching teacher profile for user:', user.id, user.role)
      
      const response = await apiClient.getTeacherProfile()
      console.log('📡 API Response:', response)
      
      if (response.success && response.data) {
        const teacherProfile = response.data as TeacherProfile
        console.log('✅ Profile fetched successfully:', teacherProfile)
        setProfile(teacherProfile)
        
        // Update form data
        setFormData({
          name: teacherProfile.name || "",
          email: teacherProfile.email || "",
          phone: teacherProfile.phone || "",
          address: teacherProfile.address || "",
          subject: teacherProfile.subject || "",
          qualification: teacherProfile.qualification || "",
          experience_years: teacherProfile.experience_years?.toString() || ""
        })
        
        // Update profile image
        if (teacherProfile.profile_image) {
          // Construct full URL for the profile image
          const imageUrl = teacherProfile.profile_image.startsWith('http') 
            ? teacherProfile.profile_image 
            : `http://localhost:5000${teacherProfile.profile_image}`;
          
          setLocalProfileImage(imageUrl)
          setExternalProfileImage(imageUrl)
          console.log('✅ Profile image loaded from database:', teacherProfile.profile_image)
          console.log('🔗 Full image URL:', imageUrl)
        } else {
          // Set default image if no profile image exists
          const defaultImage = "/placeholder-user.jpg"
          setLocalProfileImage(defaultImage)
          setExternalProfileImage(defaultImage)
          console.log('ℹ️ No profile image found, using default:', defaultImage)
        }
      } else {
        console.error('❌ Profile fetch failed:', response.error)
        toast({
          title: "Error",
          description: response.error || "Failed to fetch profile information.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('❌ Error fetching teacher profile:', error)
      toast({
        title: "Error",
        description: "Failed to fetch profile information.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Debug function to check auth state
  const debugAuth = () => {
    console.log('🔍 Debug Auth State:')
    console.log('User:', user)
    console.log('Token from localStorage:', localStorage.getItem('authToken'))
    console.log('Token from cookie:', document.cookie)
    console.log('API Client token:', (apiClient as any).token)
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please select a JPG, PNG, or GIF file.",
        variant: "destructive",
      })
      return
    }

    // Validate file size (2MB limit)
    const maxSize = 2 * 1024 * 1024 // 2MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please select a file smaller than 2MB.",
        variant: "destructive",
      })
      return
    }

    // Create preview URL
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string
      setLocalProfileImage(imageUrl)
      setImageFile(file)
    }
    reader.readAsDataURL(file)

    toast({
      title: "Image selected",
      description: "Profile image has been selected. Click 'Update Profile' to save it.",
    })
  }

  const handleRemoveImage = () => {
    const defaultImage = "/placeholder-user.jpg"
    setLocalProfileImage(defaultImage)
    setExternalProfileImage(defaultImage)
    setImageFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    toast({
      title: "Image removed",
      description: "Profile image selection has been cleared.",
    })
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

    const handleProfileUpdate = async () => {
    if (!user) return

    try {
      setIsSaving(true)
      
      // First update the profile information
      const profileData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        subject: formData.subject,
        qualification: formData.qualification,
        experience_years: parseInt(formData.experience_years, 10),
      }

      const response = await apiClient.updateTeacherProfile(profileData)
      if (response.success) {
        toast({
          title: "Profile Updated",
          description: "Your profile information has been successfully updated.",
        })
        
        // If there's an image file, upload it separately
        if (imageFile) {
          try {
            console.log('📸 Uploading profile image...')
            const imageResponse = await apiClient.uploadProfileAvatar(imageFile)
            if (imageResponse.success) {
              toast({
                title: "Image Uploaded",
                description: "Your profile image has been successfully updated.",
              })
              
              // Update the external profile image state to reflect in header/sidebar
              if (imageResponse.data && imageResponse.data.profile_image) {
                // Construct full URL for the profile image
                const imageUrl = imageResponse.data.profile_image.startsWith('http') 
                  ? imageResponse.data.profile_image 
                  : `http://localhost:5000${imageResponse.data.profile_image}`;
                
                setExternalProfileImage(imageUrl)
                setLocalProfileImage(imageUrl)
                console.log('✅ Profile image updated in parent component:', imageResponse.data.profile_image)
                console.log('🔗 Full image URL:', imageUrl)
              }
              
              setImageFile(null) // Clear the image file
            } else {
              toast({
                title: "Image Upload Failed",
                description: imageResponse.error || "Failed to upload profile image.",
                variant: "destructive",
              })
            }
          } catch (imageError) {
            console.error('Error uploading image:', imageError)
            toast({
              title: "Image Upload Failed",
              description: "Profile updated but image upload failed. Please try again.",
              variant: "destructive",
            })
          }
        }
        
        // Refresh profile after update to get the latest data
        await fetchTeacherProfile()
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to update profile.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      toast({
        title: "Error",
        description: "Failed to update profile information.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handlePasswordChange = async () => {
    if (!user) return

    if (passwords.new !== passwords.confirm) {
      toast({
        title: "Error",
        description: "New passwords don't match.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsSaving(true)
      const response = await apiClient.changePassword({
        current_password: passwords.current,
        new_password: passwords.new,
      })

      if (response.success) {
        toast({
          title: "Password Changed",
          description: "Your password has been successfully updated.",
        })
        setPasswords({ current: "", new: "", confirm: "" })
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to change password.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error changing password:', error)
      toast({
        title: "Error",
        description: "Failed to change password.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>No profile data available.</p>
      </div>
    )
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-primary text-primary-foreground">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">Manage Profile</h2>
            <p className="text-muted-foreground">Update your personal information and account settings</p>
          </div>
        </div>
        
        {/* Debug button - remove after fixing */}
        <Button variant="outline" size="sm" onClick={debugAuth}>
          🔍 Debug Auth
        </Button>
      </div>

      <Tabs defaultValue="personal" className="space-y-4">
        <TabsList>
          <TabsTrigger value="personal">Personal Info</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Picture */}
              <div className="flex items-center gap-4">
                {/* Debug info - remove after fixing */}
                <div className="text-xs text-gray-500 mb-2">
                  <div>localProfileImage: {localProfileImage}</div>
                  <div>externalProfileImage: {externalProfileImage}</div>
                  <div>profile.profile_image: {profile?.profile_image || 'null'}</div>
                </div>
                <div className="relative">
                  <Avatar className="h-20 w-20">
                    <AvatarImage 
                      src={localProfileImage || undefined} 
                      alt="Profile" 
                      onError={(e) => {
                        console.error('❌ Avatar image failed to load:', localProfileImage);
                        console.error('❌ Error event:', e);
                      }}
                      onLoad={() => {
                        console.log('✅ Avatar image loaded successfully:', localProfileImage);
                      }}
                    />
                    <AvatarFallback className="text-lg">
                      {profile?.name ? profile.name.split(" ").map(n => n[0]).join("") : "JD"}
                    </AvatarFallback>
                  </Avatar>
                  {imageFile && (
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                      onClick={handleRemoveImage}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" onClick={triggerFileInput}>
                    <Camera className="h-4 w-4 mr-2" />
                    Change Photo
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <p className="text-sm text-muted-foreground">JPG, PNG or GIF. Max size 2MB.</p>
                  {imageFile && (
                    <p className="text-xs text-green-600">
                      ✓ {imageFile.name} selected
                    </p>
                  )}
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-10"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      className="pl-10"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="address"
                      className="pl-10"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Professional Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject Teaching</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="qualification">Qualifications</Label>
                  <Input
                    id="qualification"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  />
                </div>
              </div>

              {/* Experience */}
              <div className="space-y-2">
                <Label htmlFor="experience_years">Years of Experience</Label>
                <Input
                  id="experience_years"
                  type="number"
                  min="0"
                  value={formData.experience_years}
                  onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                />
              </div>

              {/* Employee ID (Read-only) */}
              <div className="space-y-2">
                <Label htmlFor="employee_id">Employee ID</Label>
                <Input
                  id="employee_id"
                  value={profile.employee_id}
                  disabled
                  className="bg-muted"
                />
              </div>

              <Button onClick={handleProfileUpdate} className="w-full md:w-auto" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Update Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage your password and security preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="currentPassword"
                    type="password"
                    className="pl-10"
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="newPassword"
                    type="password"
                    className="pl-10"
                    value={passwords.new}
                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    className="pl-10"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  />
                </div>
              </div>

              <Button onClick={handlePasswordChange} className="w-full md:w-auto" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Change Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
