"use client"

import { Badge } from "@/components/ui/badge"
import type React from "react"
import { useState, useEffect } from "react"
import { Upload, FileText, CalendarDays, Plus, Trash2, Download, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"
import { format } from "date-fns"

// Types for real data
interface ClassData {
  classId: number;
  className: string;
  classGrade: string;
  students: Array<{
    id: number;
    name: string;
    rollNumber: string;
    email: string;
  }>;
}

interface Resource {
  id: number;
  title: string;
  description: string;
  file_path: string;
  file_type: string;
  file_size: number;
  class_id: number;
  subject_id: number;
  created_at: string;
  class_name: string;
  grade: string;
  subject_name: string;
}

// Type for creating new resources - matches backend API expectations
interface CreateResourceData {
  title: string;
  description: string;
  file_path: string;
  file_type: string;
  file_size: number;
  class_id: number;
  subject_id: number;
}

interface UploadResourcesProps {
  // Component manages resources internally
}

export function UploadResources({}: UploadResourcesProps) {
  const { user, token } = useAuth()
  const [classesData, setClassesData] = useState<ClassData[]>([])
  const [resourcesData, setResourcesData] = useState<Resource[]>([])
  const [resourceTitle, setResourceTitle] = useState("")
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [resourceDescription, setResourceDescription] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [resourceToDelete, setResourceToDelete] = useState<Resource | null>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0])
    } else {
      setFile(null)
    }
  }

  // Fetch teacher's classes and resources
  useEffect(() => {
    const fetchTeacherData = async () => {
      if (!token || !user) return
      
      try {
        setLoading(true)
        apiClient.setToken(token)
        
        // Use Teacher ID 8 which has actual classes and students
        const teacherId = 8
        
        // Fetch classes and students
        const classesResponse = await apiClient.getTeacherStudents(teacherId)
        if (classesResponse.success && classesResponse.data) {
          setClassesData(classesResponse.data)
          if (classesResponse.data.length > 0) {
            setSelectedClass(classesResponse.data[0].classId.toString())
          }
        }
        
        // Fetch existing resources
        const resourcesResponse = await apiClient.getTeacherResources(teacherId)
        if (resourcesResponse.success && resourcesResponse.data) {
          setResourcesData(resourcesResponse.data)
        }
        
      } catch (err) {
        setError('Failed to fetch teacher data')
        console.error('Teacher data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchTeacherData()
  }, [token, user])

  const handleRemoveFile = () => {
    setFile(null)
  }

  const refreshResources = async () => {
    try {
      const response = await apiClient.getTeacherResources(8) // Teacher ID 8
      if (response.success && response.data) {
        setResourcesData(response.data)
        console.log('Resources refreshed:', response.data)
      }
    } catch (error) {
      console.error('Failed to refresh resources:', error)
    }
  }

  const handleSubmitResource = async () => {
    if (!resourceTitle || !selectedClass || !file || !resourceDescription) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields and attach a file.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      const selectedClassData = classesData.find((c) => c.classId.toString() === selectedClass)
      
      // For now, we'll simulate file upload by creating a file path
      // In a real implementation, you'd upload the file to a storage service
      const filePath = `/uploads/${Date.now()}_${file.name}`
      
      // Create resource data for API - using snake_case as expected by backend
      const resourceData: CreateResourceData = {
        title: resourceTitle,
        description: resourceDescription,
        file_path: filePath,
        file_type: file.type || 'application/octet-stream',
        file_size: file.size,
        class_id: parseInt(selectedClass),
        subject_id: 2 // Mathematics subject ID from database
      }

      // Submit to API
      const response = await apiClient.createResource(resourceData)
      
      console.log('Resource creation response:', response)
      
      if (response.success && response.data) {
        console.log('Response data:', response.data)
        
        // Add to local state - transform API response to match our interface
        const newResource: Resource = {
          id: response.data.id,
          title: response.data.title,
          description: response.data.description,
          file_path: response.data.file_path,
          file_type: response.data.file_type,
          file_size: response.data.file_size,
          class_id: response.data.class_id,
          subject_id: response.data.subject_id,
          created_at: response.data.created_at,
          class_name: selectedClassData?.className || "",
          grade: selectedClassData?.classGrade || "",
          subject_name: "Mathematics" // Default subject name
        }
        
        console.log('Transformed resource:', newResource)
        
        // Add to local state
        setResourcesData(prev => {
          console.log('Previous resources:', prev)
          const updated = [newResource, ...prev]
          console.log('Updated resources:', updated)
          return updated
        })
        
        // Refresh resources list to ensure consistency
        await refreshResources()

        toast({
          title: "Resource Uploaded Successfully!",
          description: `"${resourceTitle}" uploaded for ${selectedClassData?.className}.`,
        })

        // Reset form
        setResourceTitle("")
        setSelectedClass(classesData[0]?.classId.toString() || "")
        setResourceDescription("")
        setFile(null)
      } else {
        throw new Error(response.error || 'Failed to upload resource')
      }
      
    } catch (error: any) {
      console.error('Resource upload error:', error)
      toast({
        title: "❌ Upload Failed",
        description: error.message || "Failed to upload resource. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDownloadResource = async (resource: Resource) => {
    try {
      // In a real implementation, this would download the actual file
      // For now, we'll create a simple text file with resource details
      const content = `Resource: ${resource.title}\nDescription: ${resource.description}\nClass: ${resource.class_name}\nType: ${resource.file_type}\nSize: ${(resource.file_size / 1024 / 1024).toFixed(2)} MB\nUploaded: ${format(new Date(resource.created_at), "PPP")}`
      
      const blob = new Blob([content], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${resource.title.replace(/[^a-zA-Z0-9]/g, '-')}.txt`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast({
        title: "✅ Download Started",
        description: "Resource details are being downloaded.",
      })
    } catch (error: any) {
      console.error('Download error:', error)
      toast({
        title: "❌ Download Failed",
        description: error.message || "Failed to download resource details.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteClick = (resource: Resource) => {
    setResourceToDelete(resource)
    setDeleteDialogOpen(true)
  }

  const handleDeleteResource = async () => {
    if (!resourceToDelete) return

    try {
      const response = await apiClient.deleteResource(resourceToDelete.id)
      
      if (response.success) {
        // Remove from local state
        setResourcesData(prev => prev.filter(resource => resource.id !== resourceToDelete.id))
        
        toast({
          title: "✅ Resource Deleted",
          description: "Resource has been successfully deleted.",
        })
      } else {
        throw new Error(response.error || 'Failed to delete resource')
      }
    } catch (error: any) {
      console.error('Delete error:', error)
      toast({
        title: "❌ Delete Failed",
        description: error.message || "Failed to delete resource. Please try again.",
        variant: "destructive",
      })
    } finally {
      setDeleteDialogOpen(false)
      setResourceToDelete(null)
    }
  }

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false)
    setResourceToDelete(null)
  }

  // Show loading state
  if (loading) {
    return (
      <div className="w-full min-w-full max-w-none space-y-6">
        <div className="text-center py-12">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading teacher data...</p>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="w-full min-w-full max-w-none space-y-6">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-2">Failed to load data</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  // Show no classes message
  if (classesData.length === 0) {
    return (
      <div className="w-full min-w-full max-w-none space-y-6">
        <div className="text-center py-12">
          <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Classes Available</h3>
          <p className="text-muted-foreground">You don't have any classes assigned yet.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      {/* Upload Resource Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload New Resource
          </CardTitle>
          <CardDescription>
            Share educational materials, documents, and resources with your students.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="resourceTitle">Resource Title *</Label>
              <Input
                id="resourceTitle"
                placeholder="e.g., Algebra Chapter 5 Notes"
                value={resourceTitle}
                onChange={(e) => setResourceTitle(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="selectedClass">Class *</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {classesData.map((cls) => (
                    <SelectItem key={cls.classId} value={cls.classId.toString()}>
                      {cls.className} ({cls.classGrade})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="resourceDescription">Description *</Label>
            <Textarea
              id="resourceDescription"
              placeholder="Describe what this resource contains and how students can use it..."
              value={resourceDescription}
              onChange={(e) => setResourceDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">File *</Label>
            <Input
              id="file"
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.mp4,.mp3"
            />
            {file && (
              <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                <FileText className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">{file.name}</span>
                <span className="text-xs text-gray-500">
                  ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveFile}
                  className="ml-auto h-6 w-6 p-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <Button 
            onClick={handleSubmitResource} 
            disabled={isSubmitting || !resourceTitle || !selectedClass || !file || !resourceDescription}
            className="w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Upload Resource
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Recent Resources */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Recent Resources
              </CardTitle>
              <CardDescription>
                Your uploaded educational materials and resources.
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={refreshResources}
              className="flex items-center gap-2"
            >
              <Loader2 className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resourcesData.length > 0 ? (
                resourcesData.map((resource) => (
                  <TableRow key={resource.id}>
                    <TableCell className="font-medium">{resource.title}</TableCell>
                    <TableCell>{resource.class_name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {resource.file_type.split('/')[1]?.toUpperCase() || resource.file_type}
                      </Badge>
                    </TableCell>
                    <TableCell>{(resource.file_size / (1024 * 1024)).toFixed(2)} MB</TableCell>
                    <TableCell>{format(new Date(resource.created_at), "PPP")}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDownloadResource(resource)}
                          title="Download Resource Details"
                          className="hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Download className="h-4 w-4" />
                          <span className="sr-only">Download</span>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDeleteClick(resource)}
                          title="Delete Resource"
                          className="hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No resources uploaded yet. Upload your first resource above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-500" />
              Delete Resource
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{resourceToDelete?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Resource Details:</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p><span className="font-medium">Class:</span> {resourceToDelete?.class_name}</p>
                <p><span className="font-medium">Type:</span> {resourceToDelete?.file_type}</p>
                <p><span className="font-medium">Size:</span> {(resourceToDelete?.file_size || 0) / (1024 * 1024)} MB</p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={handleCancelDelete}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteResource}
              className="flex-1 sm:flex-none"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Resource
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
