"use client"

import { useEffect, useMemo, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  BookOpen,
  Plus,
  Search,
  Users,
  Clock,
  Edit,
  Trash2,
  MoreHorizontal,
  BookMarked,
  GraduationCap,
  User,
  Calendar,
  CheckCircle,
  AlertCircle,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"

type UiClass = { id: number; name: string; level: string; students: number; teacher: string; subjects: string[]; room?: string; schedule?: string }
type UiSubject = { id: number; name: string; code: string; description?: string }

export function ClassesContent() {
  // State for viewing students
  const [viewStudentsOpen, setViewStudentsOpen] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState<number|null>(null);

  // State for editing classes
  const [editClassOpen, setEditClassOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<UiClass | null>(null);
  const [isEditingClass, setIsEditingClass] = useState(false);

  // State for editing subjects
  const [editSubjectOpen, setEditSubjectOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<UiSubject | null>(null);
  const [isEditingSubject, setIsEditingSubject] = useState(false);

  // State for random assignment
  const [isAssigningRandomly, setIsAssigningRandomly] = useState(false);

  // Fetch students for a class
  const handleViewStudents = async (classId: number) => {
    setViewStudentsOpen(true);
    setSelectedClassId(classId);
    setStudentsLoading(true);
    try {
      const res = await apiClient.getClass(classId);
      if (res.success && res.data) {
        setStudents((res.data as any).students || []);
      } else {
        setStudents([]);
        toast({ title: 'Error', description: 'Failed to fetch students', variant: 'destructive' });
      }
    } catch (e) {
      setStudents([]);
      toast({ title: 'Error', description: 'Failed to fetch students', variant: 'destructive' });
    } finally {
      setStudentsLoading(false);
    }
  };

  // Delete student
  const handleDeleteStudent = async (studentId: number) => {
    try {
      const res = await apiClient.deleteStudent(studentId);
      if (res.success) {
        setStudents(prev => prev.filter((s: any) => s.id !== studentId));
        toast({ title: 'Student deleted' });
      } else {
        throw new Error(res.error || 'Delete failed');
      }
    } catch (e) {
      toast({ title: 'Delete failed', description: e instanceof Error ? e.message : 'Please try again', variant: 'destructive' });
    }
  };

  // Edit class functions
  const handleEditClass = (cls: UiClass) => {
    setEditingClass(cls);
    setClassFormData({
      name: cls.name,
      grade: cls.level,
      teacherId: '', // We'll need to find the teacher ID from teachers list
      capacity: 30
    });
    setEditClassOpen(true);
  };

  const handleEditClassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingClass || !validateClassForm()) return;
    
    setIsEditingClass(true);
    
    try {
      const res = await apiClient.updateClass(editingClass.id, {
        name: classFormData.name,
        grade: classFormData.grade,
        capacity: classFormData.capacity,
        ...(classFormData.teacherId ? { teacher_id: parseInt(classFormData.teacherId, 10) } : {}),
      } as any);
      
      if (res.success && res.data) {
        const d: any = res.data;
        const updatedClass: UiClass = {
          id: d.id,
          name: d.name,
          level: d.grade,
          students: editingClass.students, // Keep current student count
          teacher: d.teacher_name || '—',
          subjects: editingClass.subjects,
          room: editingClass.room,
          schedule: editingClass.schedule,
        };
        
        setClasses(prev => prev.map(c => c.id === editingClass.id ? updatedClass : c));
        setEditClassOpen(false);
        setEditingClass(null);
        setClassFormData({ name: "", grade: "", teacherId: "", capacity: 30 });
        
        toast({
          title: "Class Updated Successfully",
          description: `${classFormData.name} has been updated.`,
        });
      } else {
        throw new Error(res.error || 'Update failed');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update class. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsEditingClass(false);
    }
  };

  // Delete class function
  const handleDeleteClass = async (classId: number) => {
    try {
      const res = await apiClient.deleteClass(classId);
      
      if (res.success) {
        // Remove the class from the state
        setClasses(prev => prev.filter(c => c.id !== classId));
        
        toast({
          title: "Class Deleted Successfully",
          description: "The class has been removed from the system.",
        });
      } else {
        throw new Error(res.error || 'Delete failed');
      }
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: error instanceof Error ? error.message : 'Please try again',
        variant: "destructive",
      });
    }
  };

  // Edit subject functions
  const handleEditSubject = (subject: UiSubject) => {
    setEditingSubject(subject);
    setSubjectFormData({
      name: subject.name,
      code: subject.code,
      description: subject.description || '',
    });
    setEditSubjectOpen(true);
  };

  const handleEditSubjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingSubject || !validateSubjectForm()) return;
    
    setIsEditingSubject(true);
    
    try {
      const res = await apiClient.updateSubject(editingSubject.id, {
        name: subjectFormData.name,
        code: subjectFormData.code,
        description: subjectFormData.description,
      });
      
      if (res.success && res.data) {
        const updatedSubject: UiSubject = {
          id: (res.data as any).id,
          name: (res.data as any).name,
          code: (res.data as any).code,
          description: (res.data as any).description,
        };
        
        setSubjects(prev => prev.map(s => s.id === editingSubject.id ? updatedSubject : s));
        setEditSubjectOpen(false);
        setEditingSubject(null);
        setSubjectFormData({ name: "", code: "", description: "" });
        
        toast({
          title: "Subject Updated Successfully",
          description: `${subjectFormData.name} has been updated.`,
        });
      } else {
        throw new Error(res.error || 'Update failed');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update subject. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsEditingSubject(false);
    }
  };

  // Random assignment function
  const handleRandomAssignment = async () => {
    setIsAssigningRandomly(true);
    
    try {
      const res = await apiClient.assignStudentsRandomly();
      if (res.success && res.data) {
        toast({
          title: "Random Assignment Completed",
          description: res.data.message,
        });
        
        // Refresh classes to get updated student counts
        const classesRes = await apiClient.getClasses();
        if (classesRes.success && classesRes.data) {
          const mapped: UiClass[] = (classesRes.data as any[]).map((cl) => ({
            id: cl.id,
            name: cl.name,
            level: cl.grade,
            students: cl.student_count || 0,
            teacher: cl.teacher_name || '—',
            subjects: [],
            room: undefined,
            schedule: undefined,
          }));
          setClasses(mapped);
        }
      } else {
        throw new Error(res.error || 'Assignment failed');
      }
    } catch (error) {
      toast({
        title: "Random Assignment Failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAssigningRandomly(false);
    }
  };
  const { toast } = useToast()
  const { token, isLoading: authLoading } = useAuth()
  const [classes, setClasses] = useState<UiClass[]>([])
  const [subjects, setSubjects] = useState<UiSubject[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("classes")
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddClassOpen, setIsAddClassOpen] = useState(false)
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false)
  const [isSubmittingClass, setIsSubmittingClass] = useState(false)
  const [isSubmittingSubject, setIsSubmittingSubject] = useState(false)
  const [isCreateTimetableOpen, setIsCreateTimetableOpen] = useState(false)
  const [teachers, setTeachers] = useState<{ id: number; label: string; value: number }[]>([])
  const [isSubmittingTimetable, setIsSubmittingTimetable] = useState(false)
  
  // Timetable state
  const [timetables, setTimetables] = useState([
    {
      id: 1,
      className: "Grade 10A",
      classId: 1,
      schedule: {
        monday: [
          { time: "08:00-09:00", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
          { time: "09:00-10:00", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
          { time: "10:00-10:15", subject: "Break", teacher: "", room: "" },
          { time: "10:15-11:15", subject: "Chemistry", teacher: "Sarah Wilson", room: "Room 103" },
          { time: "11:15-12:15", subject: "English", teacher: "Emily Davis", room: "Room 104" },
          { time: "12:15-13:00", subject: "Lunch", teacher: "", room: "" },
          { time: "13:00-14:00", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
          { time: "14:00-15:00", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
        ],
        tuesday: [
          { time: "08:00-09:00", subject: "English", teacher: "Emily Davis", room: "Room 104" },
          { time: "09:00-10:00", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
          { time: "10:00-10:15", subject: "Break", teacher: "", room: "" },
          { time: "10:15-11:15", subject: "Chemistry", teacher: "Sarah Wilson", room: "Room 103" },
          { time: "11:15-12:15", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
          { time: "12:15-13:00", subject: "Lunch", teacher: "", room: "" },
          { time: "13:00-14:00", subject: "English", teacher: "Emily Davis", room: "Room 104" },
          { time: "14:00-15:00", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
        ],
        wednesday: [
          { time: "08:00-09:00", subject: "Chemistry", teacher: "Sarah Wilson", room: "Room 103" },
          { time: "09:00-10:00", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
          { time: "10:00-10:15", subject: "Break", teacher: "", room: "" },
          { time: "10:15-11:15", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
          { time: "11:15-12:15", subject: "English", teacher: "Emily Davis", room: "Room 104" },
          { time: "12:15-13:00", subject: "Lunch", teacher: "", room: "" },
          { time: "13:00-14:00", subject: "Chemistry", teacher: "Sarah Wilson", room: "Room 103" },
          { time: "14:00-15:00", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
        ],
        thursday: [
          { time: "08:00-09:00", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
          { time: "09:00-10:00", subject: "English", teacher: "Emily Davis", room: "Room 104" },
          { time: "10:00-10:15", subject: "Break", teacher: "", room: "" },
          { time: "10:15-11:15", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
          { time: "11:15-12:15", subject: "Chemistry", teacher: "Sarah Wilson", room: "Room 103" },
          { time: "12:15-13:00", subject: "Lunch", teacher: "", room: "" },
          { time: "13:00-14:00", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
          { time: "14:00-15:00", subject: "English", teacher: "Emily Davis", room: "Room 104" },
        ],
        friday: [
          { time: "08:00-09:00", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
          { time: "09:00-10:00", subject: "Chemistry", teacher: "Sarah Wilson", room: "Room 103" },
          { time: "10:00-10:15", subject: "Break", teacher: "", room: "" },
          { time: "10:15-11:15", subject: "Physics", teacher: "Michael Brown", room: "Room 102" },
          { time: "11:15-12:15", subject: "English", teacher: "Emily Davis", room: "Room 104" },
          { time: "12:15-13:00", subject: "Lunch", teacher: "", room: "" },
          { time: "13:00-14:00", subject: "Mathematics", teacher: "John Smith", room: "Room 101" },
          { time: "14:00-15:00", subject: "Chemistry", teacher: "Sarah Wilson", room: "Room 103" },
        ],
      },
    },
  ])
  
  // Timetable form state
  const [timetableFormData, setTimetableFormData] = useState({
    selectedClass: "",
    selectedSubject: "",
    selectedTeacher: "",
    selectedRoom: "",
    selectedDay: "monday",
    selectedTimeSlot: "08:00-09:00",
  })
  
  // Form state for classes
  const [classFormData, setClassFormData] = useState({
    name: "",
    grade: "",
    teacherId: "",
    capacity: 30,
  })
  
  // Form state for subjects
  const [subjectFormData, setSubjectFormData] = useState({
    name: "",
    code: "",
    description: "",
  })

  const filteredClasses = useMemo(() => classes.filter(
    (cls) =>
      cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.teacher.toLowerCase().includes(searchTerm.toLowerCase()),
  ), [classes, searchTerm])

  const filteredSubjects = useMemo(() => subjects.filter(
    (subject) =>
      subject.name.toLowerCase().includes(searchTerm.toLowerCase()),
  ), [subjects, searchTerm])

  // Load classes and subjects
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [c, s, t] = await Promise.all([apiClient.getClasses(), apiClient.getSubjects(), apiClient.getTeachers()])
        if (c.success && c.data) {
          const mapped: UiClass[] = (c.data as any[]).map((cl) => ({
            id: cl.id,
            name: cl.name,
            level: cl.grade,
            students: cl.student_count || 0,
            teacher: cl.teacher_name || '—',
            subjects: [],
            room: undefined,
            schedule: undefined,
          }))
          setClasses(mapped)
        }
        if (s.success && s.data) {
          const mappedS: UiSubject[] = (s.data as any[]).map((su) => ({ id: su.id, name: su.name, code: su.code, description: su.description }))
          setSubjects(mappedS)
        }
        if (t.success && t.data) {
          const mappedT = (t.data as any[]).map((te: any) => ({ id: te.id, label: te.name, value: te.id }))
          // @ts-ignore
          setTeachers(mappedT)
        }
      } finally {
        setLoading(false)
      }
    }
    if (!authLoading && token) load()
  }, [authLoading, token])

  // Form handling functions for classes
  const handleClassInputChange = (field: string, value: string) => {
    setClassFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateClassForm = () => {
    if (!classFormData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Class name is required",
        variant: "destructive",
      })
      return false
    }
    if (!classFormData.grade) {
      toast({
        title: "Validation Error",
        description: "Level is required",
        variant: "destructive",
      })
      return false
    }
    if (!classFormData.teacherId) {
      toast({
        title: "Validation Error",
        description: "Teacher is required",
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const handleClassSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateClassForm()) return
    
    setIsSubmittingClass(true)
    
    try {
      const res = await apiClient.createClass({
        name: classFormData.name,
        grade: classFormData.grade,
        capacity: classFormData.capacity,
        ...(classFormData.teacherId ? { teacher_id: parseInt(classFormData.teacherId, 10) } : {}),
      } as any)
      if (res.success && res.data) {
        const d: any = res.data
        const newClass: UiClass = {
          id: d.id,
          name: d.name,
          level: d.grade,
          students: 0,
          teacher: d.teacher_name || '—',
          subjects: [],
          room: undefined,
          schedule: undefined,
        }
        setClasses(prev => [...prev, newClass])
      } else {
        throw new Error(res.error || 'Create failed')
      }
      
      // Reset form
      setClassFormData({ name: "", grade: "", teacherId: "", capacity: 30 })
      
      // Close dialog
      setIsAddClassOpen(false)
      
      // Show success message
      toast({
        title: "Class Created Successfully",
        description: `${classFormData.name} has been added to the system.`,
      })
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create class. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingClass(false)
    }
  }

  const handleClassCancel = () => {
    setClassFormData({ name: "", grade: "", teacherId: "", capacity: 30 })
    setIsAddClassOpen(false)
  }

  // Form handling functions for subjects
  const handleSubjectInputChange = (field: string, value: string) => {
    setSubjectFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateSubjectForm = () => {
    if (!subjectFormData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Subject name is required",
        variant: "destructive",
      })
      return false
    }
    if (!subjectFormData.code.trim()) {
      toast({ title: "Validation Error", description: "Subject code is required", variant: "destructive" })
      return false
    }
    return true
  }

  const handleSubjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateSubjectForm()) return
    
    setIsSubmittingSubject(true)
    
    try {
      const res = await apiClient.createSubject({ name: subjectFormData.name, code: subjectFormData.code, description: subjectFormData.description })
      if (res.success && res.data) {
        const ns: UiSubject = { id: (res.data as any).id, name: (res.data as any).name, code: (res.data as any).code, description: (res.data as any).description }
        setSubjects(prev => [...prev, ns])
      } else {
        throw new Error(res.error || 'Create failed')
      }
      
      // Reset form
      setSubjectFormData({ name: "", code: "", description: "" })
      
      // Close dialog
      setIsAddSubjectOpen(false)
      
      // Show success message
      toast({ title: "Subject Created Successfully", description: `${subjectFormData.name} has been added.` })
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create subject. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingSubject(false)
    }
  }

  const handleSubjectCancel = () => {
    setSubjectFormData({ name: "", code: "", description: "" })
    setIsAddSubjectOpen(false)
  }

  // Timetable helper functions
  const timeSlots = [
    "08:00-09:00",
    "09:00-10:00", 
    "10:00-10:15", // Break
    "10:15-11:15",
    "11:15-12:15",
    "12:15-13:00", // Lunch
    "13:00-14:00",
    "14:00-15:00",
  ]

  const days = [
    { value: "monday", label: "Monday" },
    { value: "tuesday", label: "Tuesday" },
    { value: "wednesday", label: "Wednesday" },
    { value: "thursday", label: "Thursday" },
    { value: "friday", label: "Friday" },
  ]

  const handleTimetableInputChange = (field: string, value: string) => {
    setTimetableFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateTimetableForm = () => {
    if (!timetableFormData.selectedClass) {
      toast({
        title: "Validation Error",
        description: "Please select a class",
        variant: "destructive",
      })
      return false
    }
    if (!timetableFormData.selectedSubject) {
      toast({
        title: "Validation Error",
        description: "Please select a subject",
        variant: "destructive",
      })
      return false
    }
    if (!timetableFormData.selectedTeacher) {
      toast({
        title: "Validation Error",
        description: "Please select a teacher",
        variant: "destructive",
      })
      return false
    }
    if (!timetableFormData.selectedRoom) {
      toast({
        title: "Validation Error",
        description: "Please select a room",
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const handleTimetableSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateTimetableForm()) return
    
    setIsSubmittingTimetable(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const selectedClass = classes.find(c => c.id.toString() === timetableFormData.selectedClass)
      const selectedSubject = subjects.find(s => s.id.toString() === timetableFormData.selectedSubject)
      
      if (!selectedClass || !selectedSubject) {
        throw new Error("Invalid class or subject selection")
      }
      
      // Check if timetable exists for this class
      let existingTimetable = timetables.find(t => t.classId.toString() === timetableFormData.selectedClass)
      
      if (!existingTimetable) {
        // Create new timetable for this class
        const newTimetable = {
          id: Math.max(...timetables.map(t => t.id)) + 1,
          className: selectedClass.name,
          classId: selectedClass.id,
          schedule: {
            monday: [],
            tuesday: [],
            wednesday: [],
            thursday: [],
            friday: [],
          },
        }
        setTimetables(prev => [...prev, newTimetable])
        existingTimetable = newTimetable
      }
      
      // Add the schedule entry
      const updatedTimetables = timetables.map(timetable => {
        if (timetable.classId.toString() === timetableFormData.selectedClass) {
          const updatedSchedule = {
            ...timetable.schedule,
            [timetableFormData.selectedDay]: [
              ...timetable.schedule[timetableFormData.selectedDay as keyof typeof timetable.schedule],
              {
                time: timetableFormData.selectedTimeSlot,
                subject: selectedSubject.name,
                teacher: timetableFormData.selectedTeacher,
                room: timetableFormData.selectedRoom,
              }
            ].sort((a, b) => {
              // Sort by time slot
              const timeOrder = timeSlots.indexOf(a.time) - timeSlots.indexOf(b.time)
              return timeOrder
            })
          }
          return {
            ...timetable,
            schedule: updatedSchedule
          }
        }
        return timetable
      })
      
      setTimetables(updatedTimetables)
      
      // Reset form
      setTimetableFormData({
        selectedClass: "",
        selectedSubject: "",
        selectedTeacher: "",
        selectedRoom: "",
        selectedDay: "monday",
        selectedTimeSlot: "08:00-09:00",
      })
      
      // Show success message
      toast({
        title: "Schedule Entry Added",
        description: `${selectedSubject.name} has been scheduled for ${selectedClass.name} on ${timetableFormData.selectedDay.charAt(0).toUpperCase() + timetableFormData.selectedDay.slice(1)} at ${timetableFormData.selectedTimeSlot}.`,
      })
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add schedule entry. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingTimetable(false)
    }
  }

  const handleTimetableCancel = () => {
    setTimetableFormData({
      selectedClass: "",
      selectedSubject: "",
      selectedTeacher: "",
      selectedRoom: "",
      selectedDay: "monday",
      selectedTimeSlot: "08:00-09:00",
    })
    setIsCreateTimetableOpen(false)
  }

  const getCurrentTimetable = (classId: string) => {
    return timetables.find(t => t.classId.toString() === classId)
  }

  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes.length}</div>
            <p className="text-xs text-muted-foreground">Active classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subjects</CardTitle>
            <BookMarked className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{subjects.length}</div>
            <p className="text-xs text-muted-foreground">Available subjects</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes.reduce((sum, cls) => sum + cls.students, 0)}</div>
            <p className="text-xs text-muted-foreground">Enrolled students</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Teachers</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes.filter(c=>c.teacher && c.teacher !== '—').length}</div>
            <p className="text-xs text-muted-foreground">Teaching staff</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Classes & Subjects Management
              </CardTitle>
              <CardDescription>Manage academic structure and curriculum</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="secondary" 
                onClick={handleRandomAssignment}
                disabled={isAssigningRandomly}
              >
                {isAssigningRandomly ? "Assigning..." : "Random Assignment"}
              </Button>
              <Dialog open={isAddClassOpen} onOpenChange={setIsAddClassOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Class
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Add New Class</DialogTitle>
                    <DialogDescription>Create a new class. Fill in the required information below.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleClassSubmit}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="className" className="text-right">
                          Class Name *
                        </Label>
                        <Input 
                          id="className" 
                          placeholder="Grade 10A" 
                          className="col-span-3"
                          value={classFormData.name}
                          onChange={(e) => handleClassInputChange("name", e.target.value)}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="level" className="text-right">
                          Level *
                        </Label>
                        <Select value={classFormData.grade} onValueChange={(value) => handleClassInputChange("grade", value)}>
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select level" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Grade 8">Grade 8</SelectItem>
                            <SelectItem value="Grade 9">Grade 9</SelectItem>
                            <SelectItem value="Grade 10">Grade 10</SelectItem>
                            <SelectItem value="Grade 11">Grade 11</SelectItem>
                            <SelectItem value="Grade 12">Grade 12</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="teacher" className="text-right">
                          Teacher *
                        </Label>
                        <Select value={classFormData.teacherId} onValueChange={(value) => handleClassInputChange("teacherId", value)}>
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select teacher" />
                          </SelectTrigger>
                          <SelectContent>
                            {teachers?.map((t) => (
                              <SelectItem key={t.value} value={String(t.value)}>{t.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={handleClassCancel}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isSubmittingClass}>
                        {isSubmittingClass ? "Creating..." : "Create Class"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
              <Dialog open={isAddSubjectOpen} onOpenChange={setIsAddSubjectOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Subject
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Add New Subject</DialogTitle>
                    <DialogDescription>Create a new subject. Fill in the required information below.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubjectSubmit}>
                    <div className="grid gap-4 py-4">
                       <div className="grid grid-cols-4 items-center gap-4">
                         <Label htmlFor="subjectName" className="text-right">Subject Name *</Label>
                         <Input id="subjectName" placeholder="Mathematics" className="col-span-3" value={subjectFormData.name} onChange={(e) => handleSubjectInputChange("name", e.target.value)} required />
                       </div>
                       <div className="grid grid-cols-4 items-center gap-4">
                         <Label htmlFor="subjectCode" className="text-right">Code *</Label>
                         <Input id="subjectCode" placeholder="MATH-101" className="col-span-3" value={subjectFormData.code} onChange={(e) => handleSubjectInputChange("code", e.target.value)} required />
                       </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="description" className="text-right">
                          Description
                        </Label>
                        <Textarea 
                          id="description" 
                          placeholder="Subject description..." 
                          className="col-span-3"
                          value={subjectFormData.description}
                          onChange={(e) => handleSubjectInputChange("description", e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={handleSubjectCancel}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isSubmittingSubject}>
                        {isSubmittingSubject ? "Creating..." : "Create Subject"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Tabs */}
          <div className="flex space-x-1 mb-6">
            <Button
              variant={activeTab === "classes" ? "default" : "ghost"}
              onClick={() => setActiveTab("classes")}
              className="flex items-center gap-2"
            >
              <BookOpen className="h-4 w-4" />
              Classes
            </Button>
            <Button
              variant={activeTab === "subjects" ? "default" : "ghost"}
              onClick={() => setActiveTab("subjects")}
              className="flex items-center gap-2"
            >
              <BookMarked className="h-4 w-4" />
              Subjects
            </Button>
            <Button
              variant={activeTab === "timetable" ? "default" : "ghost"}
              onClick={() => setActiveTab("timetable")}
              className="flex items-center gap-2"
            >
              <Clock className="h-4 w-4" />
              Timetable
            </Button>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>

          {/* Classes Tab */}
          {activeTab === "classes" && (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Class</TableHead>
                      <TableHead>Teacher</TableHead>
                      <TableHead>Students</TableHead>
                      <TableHead>Subjects</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow><TableCell colSpan={6}>Loading...</TableCell></TableRow>
                    ) : filteredClasses.map((cls) => (
                      <TableRow key={cls.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{cls.name}</div>
                            <div className="text-sm text-muted-foreground">{cls.level}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            {cls.teacher}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                            <Users className="h-3 w-3" />
                            {cls.students}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {cls.subjects.slice(0, 2).map((subject, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {subject}
                              </Badge>
                            ))}
                            {cls.subjects.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{cls.subjects.length - 2}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{cls.room}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEditClass(cls)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Class
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleViewStudents(cls.id)}>
                                <Users className="mr-2 h-4 w-4" />
                                View Students
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteClass(cls.id)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Class
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {/* Students Modal */}
              <Dialog open={viewStudentsOpen} onOpenChange={setViewStudentsOpen}>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Students in Class</DialogTitle>
                  </DialogHeader>
                  {studentsLoading ? (
                    <div className="py-8 text-center">Loading...</div>
                  ) : (
                    <div className="space-y-2">
                      {students.length === 0 ? (
                        <div className="py-8 text-center text-muted-foreground">No students found for this class.</div>
                      ) : (
                        students.map((student: any) => (
                          <div key={student.id} className="flex items-center justify-between p-2 border rounded-md">
                            <div>
                              <div className="font-medium">{student.name}</div>
                              <div className="text-xs text-muted-foreground">{student.email}</div>
                              <div className="text-xs text-muted-foreground">Roll: {student.roll_number}</div>
                            </div>
                            <Button variant="destructive" size="sm" onClick={() => handleDeleteStudent(student.id)}>
                              Delete
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </>
          )}

          {/* Subjects Tab */}
          {activeTab === "subjects" && (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Classes</TableHead>
                    <TableHead>Hours/Week</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={5}>Loading...</TableCell></TableRow>
                  ) : filteredSubjects.map((subject) => (
                    <TableRow key={subject.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <BookMarked className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{subject.name}</span>
                        </div>
                      </TableCell>
                       <TableCell>
                         <div className="flex items-center gap-2">
                           <GraduationCap className="h-4 w-4 text-muted-foreground" />
                           —
                         </div>
                       </TableCell>
                       <TableCell>—</TableCell>
                       <TableCell>—</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEditSubject(subject)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Subject
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Users className="mr-2 h-4 w-4" />
                              Assign Classes
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                             <DropdownMenuItem className="text-red-600" onClick={async () => {
                               try { const res = await apiClient.deleteSubject(subject.id); if (!res.success) throw new Error(res.error || 'Delete failed'); setSubjects(prev=>prev.filter(s=>s.id!==subject.id)); toast({ title: 'Subject deleted' }); } catch(e){ toast({ title:'Delete failed', description: e instanceof Error ? e.message : 'Please try again', variant:'destructive' }) }
                             }}>
                               <Trash2 className="mr-2 h-4 w-4" />
                               Delete Subject
                             </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Timetable Tab */}
          {activeTab === "timetable" && (
            <div className="space-y-6">
              {/* Timetable Creation */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Timetable Management</h3>
                  <p className="text-sm text-muted-foreground">Create and manage class schedules to avoid conflicts</p>
                </div>
                <Dialog open={isCreateTimetableOpen} onOpenChange={setIsCreateTimetableOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Schedule Entry
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>Add Schedule Entry</DialogTitle>
                      <DialogDescription>Schedule a subject for a specific class, day, and time.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleTimetableSubmit}>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="timetableClass" className="text-right">
                            Class *
                          </Label>
                          <Select value={timetableFormData.selectedClass} onValueChange={(value) => handleTimetableInputChange("selectedClass", value)}>
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select class" />
                            </SelectTrigger>
                            <SelectContent>
                              {classes.map((cls) => (
                                <SelectItem key={cls.id} value={cls.id.toString()}>
                                  {cls.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="timetableSubject" className="text-right">
                            Subject *
                          </Label>
                          <Select value={timetableFormData.selectedSubject} onValueChange={(value) => handleTimetableInputChange("selectedSubject", value)}>
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select subject" />
                            </SelectTrigger>
                            <SelectContent>
                              {subjects.map((subject) => (
                                <SelectItem key={subject.id} value={subject.id.toString()}>
                                  {subject.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="timetableTeacher" className="text-right">
                            Teacher *
                          </Label>
                          <Select value={timetableFormData.selectedTeacher} onValueChange={(value) => handleTimetableInputChange("selectedTeacher", value)}>
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select teacher" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="John Smith">John Smith</SelectItem>
                              <SelectItem value="Sarah Johnson">Sarah Johnson</SelectItem>
                              <SelectItem value="Michael Brown">Michael Brown</SelectItem>
                              <SelectItem value="Emily Davis">Emily Davis</SelectItem>
                              <SelectItem value="David Wilson">David Wilson</SelectItem>
                              <SelectItem value="Sarah Wilson">Sarah Wilson</SelectItem>
                              <SelectItem value="Lisa Anderson">Lisa Anderson</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="timetableRoom" className="text-right">
                            Room *
                          </Label>
                          <Select value={timetableFormData.selectedRoom} onValueChange={(value) => handleTimetableInputChange("selectedRoom", value)}>
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select room" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Room 101">Room 101</SelectItem>
                              <SelectItem value="Room 102">Room 102</SelectItem>
                              <SelectItem value="Room 103">Room 103</SelectItem>
                              <SelectItem value="Room 104">Room 104</SelectItem>
                              <SelectItem value="Room 201">Room 201</SelectItem>
                              <SelectItem value="Room 202">Room 202</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="timetableDay" className="text-right">
                            Day *
                          </Label>
                          <Select value={timetableFormData.selectedDay} onValueChange={(value) => handleTimetableInputChange("selectedDay", value)}>
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select day" />
                            </SelectTrigger>
                            <SelectContent>
                              {days.map((day) => (
                                <SelectItem key={day.value} value={day.value}>
                                  {day.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="timetableTime" className="text-right">
                            Time Slot *
                          </Label>
                          <Select value={timetableFormData.selectedTimeSlot} onValueChange={(value) => handleTimetableInputChange("selectedTimeSlot", value)}>
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select time slot" />
                            </SelectTrigger>
                            <SelectContent>
                              {timeSlots.map((slot) => (
                                <SelectItem key={slot} value={slot}>
                                  {slot}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="button" variant="outline" onClick={handleTimetableCancel}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmittingTimetable}>
                          {isSubmittingTimetable ? "Adding..." : "Add Schedule Entry"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Timetable Display */}
              <div className="space-y-4">
                <h4 className="text-md font-medium">Class Timetables</h4>
                {classes.map((cls) => {
                  const timetable = getCurrentTimetable(cls.id.toString())
                  return (
                    <Card key={cls.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          {cls.name} Timetable
                        </CardTitle>
                        <CardDescription>Weekly schedule for {cls.name}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {timetable ? (
                          <div className="space-y-4">
                            {days.map((day) => {
                              const daySchedule = timetable.schedule[day.value as keyof typeof timetable.schedule] || []
                              return (
                                <div key={day.value} className="space-y-2">
                                  <h5 className="font-medium text-sm capitalize">{day.label}</h5>
                                  {daySchedule.length > 0 ? (
                                    <div className="grid gap-2">
                                      {daySchedule.map((entry, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                                          <div className="flex items-center gap-3">
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                            <span className="font-mono text-sm">{entry.time}</span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <Badge variant="secondary">{entry.subject}</Badge>
                                            {entry.teacher && (
                                              <span className="text-sm text-muted-foreground">
                                                {entry.teacher}
                                              </span>
                                            )}
                                            {entry.room && (
                                              <span className="text-sm text-muted-foreground">
                                                {entry.room}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="text-sm text-muted-foreground p-2 bg-muted/30 rounded-md">
                                      No classes scheduled
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">No timetable created yet</p>
                            <p className="text-xs text-muted-foreground">Add schedule entries to create a timetable</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Class Dialog */}
      <Dialog open={editClassOpen} onOpenChange={setEditClassOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Class</DialogTitle>
            <DialogDescription>Update class information below.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditClassSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editClassName" className="text-right">
                  Class Name *
                </Label>
                <Input 
                  id="editClassName" 
                  placeholder="Grade 10A" 
                  className="col-span-3"
                  value={classFormData.name}
                  onChange={(e) => handleClassInputChange("name", e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editLevel" className="text-right">
                  Level *
                </Label>
                <Select value={classFormData.grade} onValueChange={(value) => handleClassInputChange("grade", value)}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Grade 8">Grade 8</SelectItem>
                    <SelectItem value="Grade 9">Grade 9</SelectItem>
                    <SelectItem value="Grade 10">Grade 10</SelectItem>
                    <SelectItem value="Grade 11">Grade 11</SelectItem>
                    <SelectItem value="Grade 12">Grade 12</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editTeacher" className="text-right">
                  Teacher *
                </Label>
                <Select value={classFormData.teacherId} onValueChange={(value) => handleClassInputChange("teacherId", value)}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers?.map((t) => (
                      <SelectItem key={t.value} value={String(t.value)}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => {
                setEditClassOpen(false);
                setEditingClass(null);
                setClassFormData({ name: "", grade: "", teacherId: "", capacity: 30 });
              }}>
                Cancel
              </Button>
              <Button type="submit" disabled={isEditingClass}>
                {isEditingClass ? "Updating..." : "Update Class"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Subject Dialog */}
      <Dialog open={editSubjectOpen} onOpenChange={setEditSubjectOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Subject</DialogTitle>
            <DialogDescription>Update subject information below.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubjectSubmit}>
            <div className="grid gap-4 py-4">
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="editSubjectName" className="text-right">Subject Name *</Label>
                 <Input id="editSubjectName" placeholder="Mathematics" className="col-span-3" value={subjectFormData.name} onChange={(e) => handleSubjectInputChange("name", e.target.value)} required />
               </div>
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="editSubjectCode" className="text-right">Code *</Label>
                 <Input id="editSubjectCode" placeholder="MATH-101" className="col-span-3" value={subjectFormData.code} onChange={(e) => handleSubjectInputChange("code", e.target.value)} required />
               </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editDescription" className="text-right">
                  Description
                </Label>
                <Textarea 
                  id="editDescription" 
                  placeholder="Subject description..." 
                  className="col-span-3"
                  value={subjectFormData.description}
                  onChange={(e) => handleSubjectInputChange("description", e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => {
                setEditSubjectOpen(false);
                setEditingSubject(null);
                setSubjectFormData({ name: "", code: "", description: "" });
              }}>
                Cancel
              </Button>
              <Button type="submit" disabled={isEditingSubject}>
                {isEditingSubject ? "Updating..." : "Update Subject"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
