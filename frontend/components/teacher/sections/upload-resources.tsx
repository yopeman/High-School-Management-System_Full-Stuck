"use client"

import type React from "react"

import { useState } from "react"
import { FileText, Plus, Trash2, Download } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const teacherSubject = "Mathematics"

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics" },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics" },
].filter((cls) => cls.subject === teacherSubject)

const mockResources = [
  {
    id: "res-001",
    title: "Algebra Basics Notes",
    description: "Comprehensive notes on fundamental algebra concepts.",
    classId: "10A",
    className: "Grade 10A - Mathematics",
    type: "PDF",
    fileName: "Algebra_Basics.pdf",
    size: "2.5 MB",
    uploadDate: "2025-08-01",
  },
  {
    id: "res-002",
    title: "Geometry Formulas Cheat Sheet",
    description: "Quick reference for common geometry formulas.",
    classId: "10B",
    className: "Grade 10B - Mathematics",
    type: "DOCX",
    fileName: "Geometry_Formulas.docx",
    size: "0.8 MB",
    uploadDate: "2025-08-05",
  },
  {
    id: "res-003",
    title: "Calculus Video Lecture 1",
    description: "Introduction to derivatives.",
    classId: "10A",
    className: "Grade 10A - Mathematics",
    type: "Video",
    fileName: "Calculus_Lec1.mp4",
    size: "50 MB",
    uploadDate: "2025-08-07",
  },
]

export function UploadResources() {
  const [resourceTitle, setResourceTitle] = useState("")
  const [resourceDescription, setResourceDescription] = useState("")
  const [selectedClass, setSelectedClass] = useState(classesData[0]?.id || "")
  const [file, setFile] = useState<File | null>(null)
  const [resources, setResources] = useState(mockResources)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0])
    } else {
      setFile(null)
    }
  }

  const handleSubmitResource = () => {
    if (!resourceTitle || !selectedClass || !file) {
      toast({
        title: "Missing Information",
        description: "Please fill in title, select class, and attach a file.",
        variant: "destructive",
      })
      return
    }

    const newResource = {
      id: `res-${Date.now()}`,
      title: resourceTitle,
      description: resourceDescription,
      classId: selectedClass,
      className: classesData.find((c) => c.id === selectedClass)?.name || "",
      type: file.type.split("/")[1]?.toUpperCase() || "FILE",
      fileName: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      uploadDate: new Date().toISOString().split("T")[0],
    }

    setResources((prev) => [newResource, ...prev])
    toast({
      title: "Resource Uploaded",
      description: `"${resourceTitle}" uploaded for ${newResource.className}.`,
    })

    // Reset form
    setResourceTitle("")
    setResourceDescription("")
    setSelectedClass(classesData[0]?.id || "")
    setFile(null)
    const fileInput = document.getElementById("resourceFile") as HTMLInputElement
    if (fileInput) fileInput.value = ""
  }

  const handleDeleteResource = (id: string) => {
    setResources(resources.filter((res) => res.id !== id))
    toast({
      title: "Resource Deleted",
      description: "The resource has been removed.",
    })
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <FileText className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Upload Resources</h2>
          <p className="text-muted-foreground">Share documents, PDFs, videos, or slides for class use</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload New Resource</CardTitle>
          <CardDescription>Add new learning materials for your students.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="resourceTitle">Resource Title</Label>
            <Input
              id="resourceTitle"
              placeholder="e.g., Chapter 1 Notes"
              value={resourceTitle}
              onChange={(e) => setResourceTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resourceDescription">Description (Optional)</Label>
            <Textarea
              id="resourceDescription"
              placeholder="Briefly describe the resource content..."
              rows={3}
              value={resourceDescription}
              onChange={(e) => setResourceDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="classSelect">Assign to Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger id="classSelect">
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {classesData.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="resourceFile">Upload File</Label>
              <Input id="resourceFile" type="file" onChange={handleFileChange} />
              {file && (
                <p className="text-sm text-muted-foreground">
                  Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                </p>
              )}
            </div>
          </div>

          <Button onClick={handleSubmitResource} className="w-full md:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Upload Resource
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Uploaded Resources</CardTitle>
          <CardDescription>Manage your shared learning materials.</CardDescription>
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
              {resources.length > 0 ? (
                resources.map((res) => (
                  <TableRow key={res.id}>
                    <TableCell className="font-medium">{res.title}</TableCell>
                    <TableCell>{res.className}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{res.type}</Badge>
                    </TableCell>
                    <TableCell>{res.size}</TableCell>
                    <TableCell>{res.uploadDate}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="mr-1">
                        <Download className="h-4 w-4" />
                        <span className="sr-only">Download</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteResource(res.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No resources uploaded yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
