"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ArrowLeft, ArrowRight, CreditCard, Upload } from "lucide-react"
import { apiClient } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function RegistrationPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [studentType, setStudentType] = useState<"new" | "existing">("new")
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    studentId: "",
    currentClass: "",
    nextClass: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    const payload = {
      studentType: studentType,
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      studentId: formData.studentId || null,
      currentClass: formData.currentClass || null,
      nextClass: formData.nextClass || null,
    } as const
    const res = await apiClient.createRegistration(payload)
    if (res.success && res.data) {
      toast({ title: "Registration submitted", description: "We will contact you shortly." })
      router.push("/payment")
    } else {
      const isDuplicate = (res as any)?.error === 'DUPLICATE_SUBMISSION'
      toast({
        title: isDuplicate ? "Already submitted" : "Submission failed",
        description: isDuplicate ? "A submission already exists for this email and is under review." : (res.error || "Please try again."),
        variant: isDuplicate ? undefined : "destructive",
      })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header currentPage="registration" registrationOpen={true} />

      <main>
        <section className="py-6 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-8">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Student Registration
              </h1>
              <p className="text-xl text-muted-foreground">
                {studentType === "new" 
                  ? "Complete the form below to register as a new student"
                  : "Register for your next class"
                }
              </p>
            </div>

            <Card>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">Student Type</h3>
                    <RadioGroup value={studentType} onValueChange={(value: "new" | "existing") => setStudentType(value)}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="new" id="new" />
                        <Label htmlFor="new">New Student</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="existing" id="existing" />
                        <Label htmlFor="existing">Existing Student (Next Class Registration)</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {studentType === "existing" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="studentId">Student ID</Label>
                        <Input
                          id="studentId"
                          value={formData.studentId}
                          onChange={(e) => handleInputChange("studentId", e.target.value)}
                          placeholder="Enter your student ID"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="currentClass">Current Class</Label>
                        <Select value={formData.currentClass} onValueChange={(value) => handleInputChange("currentClass", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select current class" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="grade9">Grade 9</SelectItem>
                            <SelectItem value="grade10">Grade 10</SelectItem>
                            <SelectItem value="grade11">Grade 11</SelectItem>
                            <SelectItem value="grade12">Grade 12</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="nextClass">Next Class</Label>
                        <Select value={formData.nextClass} onValueChange={(value) => handleInputChange("nextClass", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select next class" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="grade10">Grade 10</SelectItem>
                            <SelectItem value="grade11">Grade 11</SelectItem>
                            <SelectItem value="grade12">Grade 12</SelectItem>
                            <SelectItem value="graduation">Graduation</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">Personal Information</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                          id="firstName"
                          value={formData.firstName}
                          onChange={(e) => handleInputChange("firstName", e.target.value)}
                          placeholder="Enter first name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name *</Label>
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => handleInputChange("lastName", e.target.value)}
                          placeholder="Enter last name"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="Enter email address"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                  </div>

                                     {studentType === "new" && (
                     <div className="space-y-4">
                       <h3 className="text-xl font-semibold">Required Documents</h3>
                       <p className="text-muted-foreground">
                         Please upload the following documents. All files should be in PDF, JPG, or PNG format.
                       </p>

                       <div className="space-y-4">
                         <div className="space-y-2">
                           <Label htmlFor="birthCertificate">Birth Certificate *</Label>
                           <Button variant="outline" className="w-full">
                             <Upload className="mr-2 h-4 w-4" />
                             Upload Birth Certificate
                           </Button>
                         </div>

                         <div className="space-y-2">
                           <Label htmlFor="academicRecords">Academic Records/Transcripts *</Label>
                           <Button variant="outline" className="w-full">
                             <Upload className="mr-2 h-4 w-4" />
                             Upload Academic Records
                           </Button>
                         </div>

                         <div className="space-y-2">
                           <Label htmlFor="immunizationRecords">Immunization Records *</Label>
                           <Button variant="outline" className="w-full">
                             <Upload className="mr-2 h-4 w-4" />
                             Upload Immunization Records
                           </Button>
                         </div>

                         <div className="space-y-2">
                           <Label htmlFor="photo">Student Photo *</Label>
                           <Button variant="outline" className="w-full">
                             <Upload className="mr-2 h-4 w-4" />
                             Upload Student Photo
                           </Button>
                         </div>
                       </div>
                     </div>
                   )}

                  <div className="flex justify-end">
                    <Button onClick={handleSubmit}>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Proceed to Payment
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Important Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                                     <div>
                     <h4 className="font-semibold mb-2">Registration Fee</h4>
                     <p className="text-sm text-muted-foreground">
                       New Students: 25,000 ETB<br />
                       Existing Students: 10,000 ETB
                     </p>
                   </div>
                  <div>
                    <h4 className="font-semibold mb-2">Required Documents</h4>
                    <p className="text-sm text-muted-foreground">
                      • Birth Certificate<br />
                      • Academic Records<br />
                      • Immunization Records<br />
                      • Student Photo
                    </p>
                  </div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>Note:</strong> All documents must be uploaded before proceeding to payment. 
                    Registration is not complete until payment is processed.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
} 