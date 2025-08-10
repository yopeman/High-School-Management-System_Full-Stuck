import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { GraduationCap, MapPin, Phone, Mail, ArrowLeft, Send, MessageCircle, Calendar, HelpCircle } from "lucide-react"
import Link from "next/link"

export default function ContactPage() {
  const contactMethods = [
    {
      icon: Phone,
      title: "Phone",
      description: "Call us during office hours",
      contact: "+251-XXX-XXXXXX",
      availability: "Mon-Fri 8:00 AM - 5:00 PM",
    },
    {
      icon: Mail,
      title: "Email",
      description: "Send us an email anytime",
      contact: "support@excellencehigh.edu",
      availability: "We respond within 24 hours",
    },
    {
      icon: MessageCircle,
      title: "Live Chat",
      description: "Chat with our support team",
      contact: "Available on website",
      availability: "Mon-Fri 9:00 AM - 4:00 PM",
    },
  ]

  const departments = [
    {
      name: "Admissions Office",
      email: "admissions@excellencehigh.edu",
      phone: "+251-XXX-XXX1",
      description: "Student registration, enrollment, and admission inquiries",
    },
    {
      name: "Academic Affairs",
      email: "academics@excellencehigh.edu",
      phone: "+251-XXX-XXX2",
      description: "Curriculum, grades, and academic program questions",
    },
    {
      name: "Student Services",
      email: "students@excellencehigh.edu",
      phone: "+251-XXX-XXX3",
      description: "Student support, counseling, and extracurricular activities",
    },
    {
      name: "IT Support",
      email: "tech@excellencehigh.edu",
      phone: "+251-XXX-XXX4",
      description: "Technical issues, portal access, and digital platform support",
    },
    {
      name: "Finance Office",
      email: "finance@excellencehigh.edu",
      phone: "+251-XXX-XXX5",
      description: "Tuition, fees, payment plans, and financial assistance",
    },
    {
      name: "Parent Relations",
      email: "parents@excellencehigh.edu",
      phone: "+251-XXX-XXX6",
      description: "Parent-teacher communication and family engagement",
    },
  ]

  const faqs = [
    {
      question: "What are the school hours?",
      answer:
        "Regular school hours are Monday through Friday, 8:00 AM to 3:30 PM. Office hours are 8:00 AM to 5:00 PM.",
    },
    {
      question: "How do I register my child?",
      answer:
        "Registration is available during our enrollment periods. Visit our registration section or contact the admissions office for current availability.",
    },
    {
      question: "What documents are required for enrollment?",
      answer:
        "Required documents include birth certificate, previous school transcripts, immunization records, and completed application forms.",
    },
    {
      question: "Do you offer transportation services?",
      answer:
        "Yes, we provide school bus services to various routes throughout the city. Contact our office for route information and schedules.",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header currentPage="contact" registrationOpen={false} />

      <main>
        {/* Breadcrumb */}
        <section className="py-6 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </div>
        </section>

        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-6 max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">Get In Touch</h1>
              <p className="text-xl text-muted-foreground">
                We're here to help! Reach out to us with any questions, concerns, or feedback. Our dedicated team is
                ready to assist you.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Methods */}
        <section className="py-16 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How to Reach Us</h2>
              <p className="text-xl text-muted-foreground">Choose the method that works best for you</p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {contactMethods.map((method, index) => (
                <Card key={index} className="text-center">
                  <CardHeader>
                    <method.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                    <CardTitle>{method.title}</CardTitle>
                    <CardDescription>{method.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="font-semibold text-lg mb-2">{method.contact}</p>
                    <p className="text-sm text-muted-foreground">{method.availability}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Form & Location */}
        <section className="py-16 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2">
              {/* Contact Form */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">Send us a message</CardTitle>
                    <CardDescription>
                      Fill out the form below and we'll get back to you as soon as possible.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-6">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <label htmlFor="firstName" className="text-sm font-medium">
                            First Name *
                          </label>
                          <Input id="firstName" placeholder="John" required />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="lastName" className="text-sm font-medium">
                            Last Name *
                          </label>
                          <Input id="lastName" placeholder="Doe" required />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium">
                          Email Address *
                        </label>
                        <Input id="email" type="email" placeholder="john.doe@example.com" required />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="phone" className="text-sm font-medium">
                          Phone Number
                        </label>
                        <Input id="phone" type="tel" placeholder="+251-XXX-XXXXXX" />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="category" className="text-sm font-medium">
                          Inquiry Category *
                        </label>
                        <select
                          id="category"
                          className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                          required
                        >
                          <option value="">Select a category</option>
                          <option value="admissions">Admissions</option>
                          <option value="academics">Academic Affairs</option>
                          <option value="student-services">Student Services</option>
                          <option value="technical">Technical Support</option>
                          <option value="finance">Finance</option>
                          <option value="general">General Inquiry</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="subject" className="text-sm font-medium">
                          Subject *
                        </label>
                        <Input id="subject" placeholder="What is this regarding?" required />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="message" className="text-sm font-medium">
                          Message *
                        </label>
                        <Textarea
                          id="message"
                          placeholder="Please provide details about your inquiry..."
                          className="min-h-[120px]"
                          required
                        />
                      </div>

                      <Button type="submit" className="w-full">
                        Send Message
                        <Send className="ml-2 h-4 w-4" />
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Location & Office Hours */}
              <div className="space-y-8">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <MapPin className="h-6 w-6 text-primary" />
                      <span>Visit Our Campus</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">School Address</h4>
                      <p className="text-muted-foreground">
                        123 Education Boulevard
                        <br />
                        Academic District
                        <br />
                        Addis Ababa, Ethiopia
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Office Hours</h4>
                      <div className="space-y-1 text-muted-foreground">
                        <p>Monday - Friday: 8:00 AM - 5:00 PM</p>
                        <p>Saturday: 9:00 AM - 1:00 PM</p>
                        <p>Sunday: Closed</p>
                      </div>
                    </div>

                    <Button variant="outline" className="w-full bg-transparent" asChild>
                      <a 
                        href="https://www.google.com/maps?q=8.564711889509764,39.290438262847225" 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        <MapPin className="mr-2 h-4 w-4" />
                        Open in Google Maps
                      </a>
                    </Button>
                  </CardContent>
                </Card>

                {/* Interactive Map */}
                <div className="bg-muted rounded-lg p-8">
                  <div className="text-center mb-4">
                    <MapPin className="h-16 w-16 text-primary mx-auto mb-4" />
                    <p className="text-lg font-semibold mb-2">Interactive Campus Map</p>
                    <p className="text-muted-foreground mb-4">
                      Find our exact location and campus layout
                    </p>
                  </div>
                  <div className="w-full h-80 rounded-lg overflow-hidden">
                    <iframe 
                      src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d4446.18969320136!2d39.290438262847225!3d8.564711889509764!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1sen!2set!4v1754054718340!5m2!1sen!2set" 
                      width="100%" 
                      height="100%" 
                      style={{border:0}} 
                      allowFullScreen 
                      loading="lazy" 
                      referrerPolicy="no-referrer-when-downgrade"
                      title="NextTech High School Campus Location"
                    />
                  </div>
                  <div className="text-center mt-4">
                    <Button variant="outline" asChild>
                      <a 
                        href="https://www.google.com/maps?q=8.564711889509764,39.290438262847225" 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        Open in Google Maps
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Department Contacts */}
        <section className="py-16 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Department Contacts</h2>
              <p className="text-xl text-muted-foreground">
                Connect directly with the right department for faster assistance
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {departments.map((dept, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-lg">{dept.name}</CardTitle>
                    <CardDescription>{dept.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm">
                      <Mail className="h-4 w-4 text-primary" />
                      <span>{dept.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Phone className="h-4 w-4 text-primary" />
                      <span>{dept.phone}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Frequently Asked Questions</h2>
              <p className="text-xl text-muted-foreground">Quick answers to common questions</p>
            </div>

            <div className="max-w-3xl mx-auto space-y-6">
              {faqs.map((faq, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-start space-x-2 text-lg">
                      <HelpCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <span>{faq.question}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground pl-7">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-12">
              <p className="text-muted-foreground mb-4">Don't see your question answered here?</p>
              <Button variant="outline">View All FAQs</Button>
            </div>
          </div>
        </section>

        {/* Emergency Contact */}
        <section className="py-16 bg-primary/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <h2 className="text-3xl font-bold">Emergency Contact</h2>
              <p className="text-lg text-muted-foreground">
                For urgent matters outside of office hours, please use our emergency contact line.
              </p>
              <Card className="bg-background">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-center space-x-4">
                    <Phone className="h-6 w-6 text-primary" />
                    <div>
                      <p className="font-semibold text-lg">Emergency Line</p>
                      <p className="text-2xl font-bold text-primary">+251-XXX-EMERGENCY</p>
                      <p className="text-sm text-muted-foreground">Available 24/7 for urgent school matters</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
