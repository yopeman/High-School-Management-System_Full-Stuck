"use client"

import { Badge } from "@/components/ui/badge"

import type React from "react"

import { useState } from "react"
import { Upload, FileText, CalendarDays, Plus, Trash2, Download } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { toast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const teacherSubject = "Mathematics"

const classesData = [
  { id: "10A", name: "Grade 10A - Mathematics", subject: "Mathematics" },
  { id: "10B", name: "Grade 10B - Mathematics", subject: "Mathematics" },
].filter((cls) => cls.subject === teacherSubject)

interface UploadAssignmentsProps {
  onAddAssignment?: (assignment: any) => void
  assignments?: any[]
}

export function UploadAssignments({ onAddAssignment, assignments = [] }: UploadAssignmentsProps) {
  const [assignmentTitle, setAssignmentTitle] = useState("")
  const [selectedClass, setSelectedClass] = useState(classesData[0]?.id || "")
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined)
  const [instructions, setInstructions] = useState("")
  const [files, setFiles] = useState<File[]>([])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(Array.from(event.target.files))
    }
  }

  const handleRemoveFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const handleSubmitAssignment = () => {
    if (!assignmentTitle || !selectedClass || !dueDate || !instructions) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    const selectedClassData = classesData.find((c) => c.id === selectedClass)
    const newAssignment = {
      title: assignmentTitle,
      classId: selectedClass,
      className: selectedClassData?.name || "",
      dueDate: format(dueDate, "yyyy-MM-dd"),
      instructions: instructions,
      files: files.map(file => ({
        name: file.name,
        size: `${(file.size / 1024).toFixed(2)} KB`
      }))
    }

    // Add to shared state if callback is provided
    if (onAddAssignment) {
      onAddAssignment(newAssignment)
    }

    toast({
      title: "Assignment Uploaded",
      description: `"${assignmentTitle}" for ${selectedClassData?.name} due on ${format(dueDate, "PPP")}.`,
    })

    // Reset form
    setAssignmentTitle("")
    setSelectedClass(classesData[0]?.id || "")
    setDueDate(undefined)
    setInstructions("")
    setFiles([])
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex w-full items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <Upload className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Upload Assignments</h2>
          <p className="text-muted-foreground">Assign homework or projects to specific classes</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Assignment</CardTitle>
          <CardDescription>Fill in the details to create and assign a new task.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="assignmentTitle">Assignment Title</Label>
            <Input
              id="assignmentTitle"
              placeholder="e.g., Algebra Homework Chapter 5"
              value={assignmentTitle}
              onChange={(e) => setAssignmentTitle(e.target.value)}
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
              <Label htmlFor="dueDate">Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant={"outline"} className="w-full justify-start text-left font-normal" id="dueDate">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={dueDate} onSelect={setDueDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="instructions">Instructions</Label>
            <Textarea
              id="instructions"
              placeholder="Provide detailed instructions for the assignment..."
              rows={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fileUpload">Attach Files (Optional)</Label>
            <Input id="fileUpload" type="file" multiple onChange={handleFileChange} />
            {files.length > 0 && (
              <div className="mt-2 space-y-2">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between rounded-md border p-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>{file.name}</span>
                      <span className="text-xs text-muted-foreground">({(file.size / 1024).toFixed(2)} KB)</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveFile(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button onClick={handleSubmitAssignment} className="w-full md:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Create Assignment
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Assignments</CardTitle>
          <CardDescription>Overview of assignments you have created.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Files</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.length > 0 ? (
                assignments.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">{assignment.title}</TableCell>
                    <TableCell>{assignment.className}</TableCell>
                    <TableCell>{format(new Date(assignment.dueDate), "PPP")}</TableCell>
                    <TableCell>
                      {assignment.files.length > 0 ? (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <FileText className="h-4 w-4" />
                          {assignment.files.length} file(s)
                        </div>
                      ) : (
                        "N/A"
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={assignment.status === "Active" ? "default" : "secondary"}>
                        {assignment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                        <span className="sr-only">Download</span>
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No assignments created yet. Create your first assignment above.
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
