"use client"

import { useState } from "react"

import { HelpCircle, Phone, MessageSquare, BookOpen, X, Mail, Clock, MapPin, User, CheckCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/hooks/use-toast"

const faqs = [
  {
    question: "How do I mark attendance for my class?",
    answer:
      "Navigate to 'Mark Attendance' from the sidebar, select your class and the date, then mark each student as Present, Absent, or Late. Don't forget to click 'Submit Attendance' when done.",
  },
  {
    question: "Can I upload multiple files for an assignment?",
    answer:
      "Yes, when creating a new assignment in the 'Upload Assignments' section, you can select multiple files to attach.",
  },
  {
    question: "Where can I view student grades?",
    answer:
      "You can view and enter student grades in the 'Enter Student Grades' section, or review graded submissions in 'Grade Submissions'. For overall class performance, check 'View Class Reports'.",
  },
  {
    question: "How do I post an announcement for a specific class?",
    answer:
      "In the 'Post Announcements' section, compose your message and select the target class from the dropdown menu before posting.",
  },
  {
    question: "What if I forget my password?",
    answer:
      "You can change your password in the 'Manage Profile' section under the 'Security' tab. If you've forgotten it, please contact IT support.",
  },
]

const howToGuides = [
  {
    title: "Getting Started",
    steps: [
      "1. Log in to your teacher dashboard using your credentials",
      "2. Familiarize yourself with the sidebar navigation",
      "3. Update your profile information in 'Manage Profile'",
      "4. Review your class schedule in 'Timetable'",
    ]
  },
  {
    title: "Managing Attendance",
    steps: [
      "1. Navigate to 'Mark Attendance' from the sidebar",
      "2. Select your class from the dropdown menu",
      "3. Choose the date for attendance marking",
      "4. Mark each student as Present (✓), Absent (✗), or Late (⏰)",
      "5. Click 'Submit Attendance' to save your records",
      "6. Review attendance reports in the dashboard",
    ]
  },
  {
    title: "Creating and Managing Assignments",
    steps: [
      "1. Go to 'Upload Assignments' section",
      "2. Fill in the assignment title and description",
      "3. Select the target class from the dropdown",
      "4. Set the due date using the date picker",
      "5. Attach any relevant files (optional)",
      "6. Click 'Create Assignment' to publish",
      "7. Monitor submissions in 'Grade Submissions'",
    ]
  },
  {
    title: "Grading Student Work",
    steps: [
      "1. Navigate to 'Grade Submissions'",
      "2. Select your class and assignment",
      "3. Review submitted work for each student",
      "4. Enter grades (0-100) and provide feedback",
      "5. Click 'Save Grade' to record the assessment",
      "6. View grade distribution in 'View Class Reports'",
    ]
  },
  {
    title: "Posting Announcements",
    steps: [
      "1. Access 'Post Announcements' from the sidebar",
      "2. Write a clear, concise title for your announcement",
      "3. Compose your message in the text area",
      "4. Select the target class or 'All My Classes'",
      "5. Check 'Pin to Dashboard' if it's important",
      "6. Click 'Post Announcement' to publish",
      "7. Edit or delete announcements as needed",
    ]
  },
  {
    title: "Viewing Class Reports",
    steps: [
      "1. Go to 'View Class Reports' section",
      "2. Select your class from the dropdown",
      "3. Review the performance overview cards",
      "4. Analyze grade distribution charts",
      "5. Check top and low-performing students",
      "6. Export or print reports as needed",
    ]
  }
]

const itSupportContacts = [
  {
    name: "Sarah Johnson",
    role: "IT Support Specialist",
    phone: "+1 (555) 123-4567",
    email: "sarah.johnson@school.edu",
    availability: "Mon-Fri, 8:00 AM - 5:00 PM",
    specialization: "General IT Issues, Account Access"
  },
  {
    name: "Michael Chen",
    role: "Senior IT Technician",
    phone: "+1 (555) 123-4568",
    email: "michael.chen@school.edu",
    availability: "Mon-Fri, 7:00 AM - 6:00 PM",
    specialization: "System Administration, Network Issues"
  },
  {
    name: "Emily Rodriguez",
    role: "Educational Technology Specialist",
    phone: "+1 (555) 123-4569",
    email: "emily.rodriguez@school.edu",
    availability: "Mon-Fri, 9:00 AM - 4:00 PM",
    specialization: "Software Training, LMS Support"
  }
]

export function HelpSupport() {
  const [contactName, setContactName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [contactSubject, setContactSubject] = useState("")
  const [contactMessage, setContactMessage] = useState("")
  const [showHowToGuide, setShowHowToGuide] = useState(false)

  const handleSubmitContactForm = () => {
    if (!contactName || !contactEmail || !contactSubject || !contactMessage) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to send your message.",
        variant: "destructive",
      })
      return
    }

    toast({
      title: "Message Sent",
      description: "Your support request has been sent. We will get back to you shortly.",
    })

    // Reset form
    setContactName("")
    setContactEmail("")
    setContactSubject("")
    setContactMessage("")
  }

  return (
    <div className="w-full min-w-full max-w-none space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <HelpCircle className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Help & Support</h2>
          <p className="text-muted-foreground">Contact IT or admin, access how-to guides and FAQs</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
          <CardDescription>Find quick answers to common questions.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact Support</CardTitle>
          <CardDescription>Fill out the form below to send a message to IT or administration.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactName">Your Name</Label>
              <Input id="contactName" value={contactName} onChange={(e) => setContactName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Your Email</Label>
              <Input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactSubject">Subject</Label>
            <Input id="contactSubject" value={contactSubject} onChange={(e) => setContactSubject(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactMessage">Message</Label>
            <Textarea
              id="contactMessage"
              rows={5}
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              placeholder="Describe your issue or question..."
            />
          </div>
          <Button onClick={handleSubmitContactForm} className="w-full md:w-auto">
            <MessageSquare className="h-4 w-4 mr-2" />
            Send Message
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Links</CardTitle>
          <CardDescription>Access useful resources and guides.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button 
            variant="outline" 
            className="justify-start bg-transparent"
            onClick={() => setShowHowToGuide(true)}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            How-to Guides
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="justify-start bg-transparent">
                <Phone className="h-4 w-4 mr-2" />
                IT Support Contact
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>IT Support Team</DialogTitle>
                <DialogDescription>
                  Contact our IT support team for technical assistance and account issues.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {itSupportContacts.map((contact, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="font-semibold text-lg">{contact.name}</h4>
                        <p className="text-sm text-muted-foreground">{contact.role}</p>
                        <Badge variant="secondary" className="text-xs">
                          {contact.specialization}
                        </Badge>
                      </div>
                      <div className="text-right text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {contact.availability}
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{contact.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{contact.email}</span>
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="bg-muted/50 rounded-lg p-4">
                  <h5 className="font-semibold mb-2">Emergency Support</h5>
                  <p className="text-sm text-muted-foreground">
                    For urgent technical issues outside business hours, please email 
                    <span className="font-medium"> emergency-support@school.edu</span> 
                    or call the main office at <span className="font-medium">+1 (555) 123-4000</span>.
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* How-to Guide Modal */}
      {showHowToGuide && (
        <Dialog open={showHowToGuide} onOpenChange={setShowHowToGuide}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>How-to Guides</DialogTitle>
              <DialogDescription>
                Step-by-step instructions for using the teacher dashboard effectively.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {howToGuides.map((guide, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">{guide.title}</h3>
                  </div>
                  <div className="space-y-2">
                    {guide.steps.map((step, stepIndex) => (
                      <div key={stepIndex} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-medium mt-0.5">
                          {stepIndex + 1}
                        </div>
                        <p className="text-sm">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end">
              <Button onClick={() => setShowHowToGuide(false)}>
                <X className="h-4 w-4 mr-2" />
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
