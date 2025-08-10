"use client"

import { useState } from "react"
import { HelpCircle, Phone, Mail, MessageSquare, Book, Video, FileText, Search, Clock, CheckCircle, Monitor, Users, Settings, X } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface HelpSupportProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

const faqData = [
  {
    question: "How do I check my child's grades?",
    answer:
      "Navigate to the 'Grades' section from the sidebar. You can view current grades, test scores, and download detailed reports.",
    category: "Academic",
  },
  {
    question: "How can I pay school fees online?",
    answer:
      "Go to 'Fee Management' section, select the pending fees, and click 'Pay Now'. You can pay using credit card, debit card, or net banking.",
    category: "Payments",
  },
  {
    question: "How do I track my child's attendance?",
    answer:
      "Visit the 'Attendance' section to view daily, monthly, and yearly attendance records with detailed statistics.",
    category: "Attendance",
  },
  {
    question: "Can I download my child's report card?",
    answer:
      "Yes, you can download report cards from the 'Grades' section or use the quick action button on the dashboard.",
    category: "Academic",
  },
  {
    question: "How do I contact my child's teacher?",
    answer:
      "You can find teacher contact information in the 'Child Profile' section or send messages through the school portal.",
    category: "Communication",
  },
  {
    question: "What if I notice an error in attendance?",
    answer: "Contact the school office immediately at +1 (555) 123-4567 or send an email to attendance@school.edu",
    category: "Attendance",
  },
]

const supportTickets = [
  {
    id: "TKT001",
    subject: "Grade discrepancy in Mathematics",
    status: "resolved",
    date: "2024-01-25",
    priority: "medium",
    response: "Issue resolved. Grade has been corrected.",
  },
  {
    id: "TKT002",
    subject: "Unable to download report card",
    status: "in-progress",
    date: "2024-01-28",
    priority: "low",
    response: "Technical team is working on this issue.",
  },
  {
    id: "TKT003",
    subject: "Fee payment not reflecting",
    status: "pending",
    date: "2024-01-28",
    priority: "high",
    response: "Ticket submitted. Awaiting review.",
  },
]

const contactInfo = [
  {
    type: "Phone",
    icon: Phone,
    value: "+1 (555) 123-4567",
    description: "School Main Office",
    hours: "Mon-Fri: 8:00 AM - 4:00 PM",
  },
  {
    type: "Email",
    icon: Mail,
    value: "support@school.edu",
    description: "General Support",
    hours: "Response within 24 hours",
  },
  {
    type: "Emergency",
    icon: Phone,
    value: "+1 (555) 987-6543",
    description: "Emergency Contact",
    hours: "Available 24/7",
  },
]

const itSupportTeam = [
  {
    name: "David Chen",
    role: "Senior IT Specialist",
    email: "david.chen@school.edu",
    phone: "+1 (555) 234-5678",
    expertise: ["System Administration", "Network Security", "Database Management"],
    availability: "Mon-Fri: 9:00 AM - 5:00 PM",
    avatar: "DC"
  },
  {
    name: "Sarah Martinez",
    role: "Technical Support Engineer",
    email: "sarah.martinez@school.edu",
    phone: "+1 (555) 345-6789",
    expertise: ["User Support", "Software Installation", "Hardware Troubleshooting"],
    availability: "Mon-Fri: 8:00 AM - 4:00 PM",
    avatar: "SM"
  },
  {
    name: "Michael Johnson",
    role: "Network Administrator",
    email: "michael.johnson@school.edu",
    phone: "+1 (555) 456-7890",
    expertise: ["Network Infrastructure", "Cybersecurity", "Cloud Services"],
    availability: "Mon-Fri: 10:00 AM - 6:00 PM",
    avatar: "MJ"
  }
]

const userGuideSections = [
  {
    title: "Getting Started",
    icon: Settings,
    steps: [
      "Log in to your parent portal account",
      "Navigate through the dashboard to understand the layout",
      "Update your profile information in the Manage Profile section",
      "Set up notification preferences in Settings"
    ]
  },
  {
    title: "Viewing Academic Information",
    icon: Book,
    steps: [
      "Click on 'Grades' to view your child's academic performance",
      "Use the 'Download Detailed Report' button to get comprehensive reports",
      "Check the 'Attendance' section for attendance records",
      "Monitor progress through the dashboard overview"
    ]
  },
  {
    title: "Managing Payments",
    icon: FileText,
    steps: [
      "Go to 'Fee Management' to view outstanding fees",
      "Click 'Pay Now' to initiate payment through Chapa gateway",
      "Choose your preferred payment method (Card, Mobile Money, Bank Transfer)",
      "Download receipts for your records after successful payment"
    ]
  },
  {
    title: "Communication & Support",
    icon: MessageSquare,
    steps: [
      "Use the notification system to stay updated",
      "Contact IT Support for technical issues",
      "Submit support tickets for non-technical queries",
      "Access the Help & Support section for FAQs and guides"
    ]
  }
]

export function HelpSupport({ selectedStudent }: HelpSupportProps) {
  const [showItSupport, setShowItSupport] = useState(false)
  const [showUserGuide, setShowUserGuide] = useState(false)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "resolved":
        return (
          <Badge variant="default" className="bg-green-500">
            Resolved
          </Badge>
        )
      case "in-progress":
        return (
          <Badge variant="default" className="bg-blue-500">
            In Progress
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-500">
            Pending
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "resolved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "in-progress":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      default:
        return <HelpCircle className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Help & Support</h2>
        <p className="text-muted-foreground">Get assistance with the parent portal and school-related queries</p>
      </div>

      {/* Quick Help Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Help Articles
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input placeholder="Search for help topics, guides, or FAQs..." className="flex-1" />
            <Button>
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Help Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Help</CardTitle>
              <CardDescription>Get technical support and user guidance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Dialog open={showItSupport} onOpenChange={setShowItSupport}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                      <Monitor className="h-6 w-6" />
                      IT Support
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Monitor className="h-5 w-5" />
                        IT Support Team
                      </DialogTitle>
                      <DialogDescription>
                        Contact our IT specialists for technical assistance and system-related issues.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      {itSupportTeam.map((specialist, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-primary">{specialist.avatar}</span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-semibold">{specialist.name}</h4>
                                <Badge variant="outline">{specialist.role}</Badge>
                              </div>
                              <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                  <Mail className="h-4 w-4 text-muted-foreground" />
                                  <span>{specialist.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Phone className="h-4 w-4 text-muted-foreground" />
                                  <span>{specialist.phone}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-muted-foreground" />
                                  <span>{specialist.availability}</span>
                                </div>
                                <div className="mt-3">
                                  <p className="text-xs font-medium text-muted-foreground mb-1">Expertise:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {specialist.expertise.map((skill, skillIndex) => (
                                      <Badge key={skillIndex} variant="secondary" className="text-xs">
                                        {skill}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={showUserGuide} onOpenChange={setShowUserGuide}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                      <Book className="h-6 w-6" />
                      User Guide
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Book className="h-5 w-5" />
                        User Guide
                      </DialogTitle>
                      <DialogDescription>
                        Step-by-step instructions for using the parent portal effectively.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6">
                      {userGuideSections.map((section, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <section.icon className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold">{section.title}</h3>
                          </div>
                          <div className="space-y-2">
                            {section.steps.map((step, stepIndex) => (
                              <div key={stepIndex} className="flex items-start gap-3">
                                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                                  <span className="text-xs font-medium text-primary">{stepIndex + 1}</span>
                                </div>
                                <p className="text-sm text-muted-foreground">{step}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          {/* FAQ Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                Frequently Asked Questions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {faqData.map((faq, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{faq.question}</h4>
                    <Badge variant="outline">{faq.category}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All FAQs
              </Button>
            </CardContent>
          </Card>

          {/* Support Tickets */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Your Support Tickets
              </CardTitle>
              <CardDescription>Track your submitted support requests</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {supportTickets.map((ticket, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(ticket.status)}
                      <h4 className="font-medium">#{ticket.id}</h4>
                    </div>
                    {getStatusBadge(ticket.status)}
                  </div>
                  <p className="font-medium mb-1">{ticket.subject}</p>
                  <p className="text-sm text-muted-foreground mb-2">{ticket.response}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Submitted: {ticket.date}</span>
                    <Badge variant="outline" className="text-xs">
                      {ticket.priority} priority
                    </Badge>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                <FileText className="h-4 w-4 mr-2" />
                Submit New Ticket
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Contact Information */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>Get in touch with school support</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {contactInfo.map((contact, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <contact.icon className="h-4 w-4 text-primary" />
                    <span className="font-medium">{contact.type}</span>
                  </div>
                  <div className="ml-6">
                    <p className="font-medium">{contact.value}</p>
                    <p className="text-sm text-muted-foreground">{contact.description}</p>
                    <p className="text-xs text-muted-foreground">{contact.hours}</p>
                  </div>
                  {index < contactInfo.length - 1 && <Separator />}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Portal Status</span>
                <Badge variant="default" className="bg-green-500">
                  Online
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Payment System</span>
                <Badge variant="default" className="bg-green-500">
                  Online
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Grade Updates</span>
                <Badge variant="default" className="bg-green-500">
                  Online
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Last Updated</span>
                <span className="text-xs text-muted-foreground">2 min ago</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Office Hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Monday - Friday</span>
                <span>8:00 AM - 4:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Saturday</span>
                <span>9:00 AM - 1:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Sunday</span>
                <span>Closed</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Emergency</span>
                <span>24/7 Available</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
