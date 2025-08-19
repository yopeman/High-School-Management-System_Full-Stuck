"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import {
  GraduationCap,
  Users,
  Award,
  Monitor,
  MapPin,
  Phone,
  Clock,
  Mail,
  Calendar,
  Lock,
  Unlock,
  Facebook,
  Youtube,
  MessageCircle,
  ArrowRight,
  BookOpen,
  Trophy,
  Lightbulb,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { apiClient } from "@/lib/api"

export default function LandingPage() {
  const router = useRouter()
  const [registrationOpen, setRegistrationOpen] = useState(false)
  const [registrationDeadline, setRegistrationDeadline] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.getRegistrationSettings()
        if (res.success && res.data) {
          // If we have a cached copy that is newer, prefer it (handles local fallback saves)
          if (typeof window !== 'undefined') {
            const cachedRaw = localStorage.getItem('registrationSettings')
            if (cachedRaw) {
              try {
                const cached = JSON.parse(cachedRaw) as { isOpen: boolean; startDate: string | null; endDate: string | null; updatedAt?: string }
                if (cached.updatedAt && (res.data as any).updatedAt) {
                  const cachedTime = new Date(cached.updatedAt).getTime()
                  const serverTime = new Date((res.data as any).updatedAt).getTime()
                  if (!isNaN(cachedTime) && cachedTime > serverTime) {
                    setRegistrationOpen(!!cached.isOpen)
                    setRegistrationDeadline(cached.endDate)
                    return
                  }
                }
              } catch (_) {}
            }
          }
          setRegistrationOpen(res.data.isOpen)
          setRegistrationDeadline(res.data.endDate)
          if (typeof window !== 'undefined') {
            const toStore = { ...res.data, updatedAt: (res.data as any).updatedAt || new Date().toISOString() }
            localStorage.setItem('registrationSettings', JSON.stringify(toStore))
          }
          return
        }
      } catch (_) {
        // ignore and fallback
      }
      // Fallback: read cached settings
      if (typeof window !== 'undefined') {
        const cached = localStorage.getItem('registrationSettings')
        if (cached) {
          try {
            const parsed = JSON.parse(cached) as { isOpen: boolean; startDate: string | null; endDate: string | null }
            setRegistrationOpen(!!parsed.isOpen)
            setRegistrationDeadline(parsed.endDate)
          } catch {}
        }
      }
    }
    load()
    // Listen for same-tab updates to update the UI immediately
    const onCustom = (e: Event) => {
      try {
        const ce = e as CustomEvent
        const data = ce.detail
        if (data && typeof data.isOpen === 'boolean') {
          setRegistrationOpen(!!data.isOpen)
          setRegistrationDeadline(data.endDate || null)
          if (typeof window !== 'undefined') {
            localStorage.setItem('registrationSettings', JSON.stringify(data))
          }
        }
      } catch (_) {}
    }
    window.addEventListener('registrationSettingsUpdated', onCustom as EventListener)

    return () => {
      window.removeEventListener('registrationSettingsUpdated', onCustom as EventListener)
    }
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Header currentPage="home" registrationOpen={registrationOpen} />

      <main>
        {/* Hero Section */}
        <section id="home" className="relative bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-blue-950 dark:via-gray-900 dark:to-teal-950 pt-16 pb-20 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-20 left-10 w-72 h-72 bg-blue-100 dark:bg-blue-900 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
            <div className="absolute top-40 right-10 w-96 h-96 bg-teal-100 dark:bg-teal-900 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
          </div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-gray-100 mb-6 leading-tight">
                Empowering Education
                <span className="block text-blue-600 dark:text-blue-400">Through Innovation</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
                Your centralized school portal for learning, tracking, and communication.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
                <Button 
                  size="lg" 
                  className="text-lg px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg transform hover:scale-105 transition-all duration-200"
                  onClick={() => router.push("/login")}
                >
                  Login to Portal
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className={`text-lg px-8 py-4 font-semibold ${
                    registrationOpen
                      ? "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 cursor-not-allowed opacity-75"
                  }`}
                  disabled={!registrationOpen}
                  onClick={() => registrationOpen && router.push("/registration")}
                >
                  {registrationOpen ? "Register Now" : "Register (Closed)"}
                </Button>
              </div>
              
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
                  <Users className="h-12 w-12 text-blue-600 dark:text-blue-400 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">1,200+</h3>
                  <p className="text-gray-600 dark:text-gray-300">Active Students</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
                  <BookOpen className="h-12 w-12 text-teal-600 dark:text-teal-400 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">95%</h3>
                  <p className="text-gray-600 dark:text-gray-300">Success Rate</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
                  <Award className="h-12 w-12 text-yellow-600 dark:text-yellow-400 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">50+</h3>
                  <p className="text-gray-600 dark:text-gray-300">Awards Won</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="about" className="py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                About NextTech High School
              </h2>
              <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
                Founded with a vision to nurture academic excellence and integrity, our high school is committed to
                preparing students for the future with the help of smart, secure, and student-focused digital tools.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <Card className="text-center overflow-hidden group">
                <div className="relative h-48 overflow-hidden">
                  <Image 
                    src="https://images.pexels.com/photos/5212700/pexels-photo-5212700.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Qualified Teachers"
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <CardHeader>
                  <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                  <CardTitle>Qualified, Caring Teachers</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Our dedicated faculty brings years of experience and passion for education to every classroom.
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center overflow-hidden group">
                <div className="relative h-48 overflow-hidden">
                  <Image 
                    src="https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Academic Excellence"
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <CardHeader>
                  <Award className="h-12 w-12 text-primary mx-auto mb-4" />
                  <CardTitle>Academic Excellence Record</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Consistently high graduation rates and university acceptance rates speak to our commitment to
                    success.
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center overflow-hidden group">
                <div className="relative h-48 overflow-hidden">
                  <Image 
                    src="https://images.pexels.com/photos/4144101/pexels-photo-4144101.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Technology Classrooms"
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <CardHeader>
                  <Monitor className="h-12 w-12 text-primary mx-auto mb-4" />
                  <CardTitle>Technology-Integrated Classrooms</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Modern learning environments equipped with the latest technology to enhance the educational
                    experience.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-blue-50 dark:bg-blue-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 lg:p-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                {/* Left Content */}
                <div className="space-y-6">
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">
                    Why Choose NextTech High School?
                  </h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">Small class sizes ensuring personalized attention</p>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">Comprehensive extracurricular program</p>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">Strong parent-school communication system</p>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">Modern facilities and learning resources</p>
                    </div>
                  </div>
                </div>
                
                {/* Right Image */}
                <div className="flex justify-center lg:justify-end">
                  <div className="relative">
                    <Image 
                      src="https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg?auto=compress&cs=tinysrgb&w=800"
                      alt="Student at Excellence High School"
                      width={400}
                      height={500}
                      className="rounded-2xl shadow-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Blog Highlights Section */}
        <section id="blog" className="py-20 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-6">Latest News & Updates</h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Stay informed about our school's achievements, educational insights, and community events.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <article className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
                <div className="relative">
                  <Image 
                    src="https://images.pexels.com/photos/4145236/pexels-photo-4145236.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Science Fair Winners"
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Achievement
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm mb-3">
                    <Calendar className="h-4 w-4 mr-2" />
                    March 15, 2025
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                    How Our Students Won the National Science Fair
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                    Discover the incredible journey of our science team as they competed against the best schools nationwide and emerged victorious.
                  </p>
                  
                  <button className="flex items-center text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200">
                    Read More
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                  </button>
                </div>
              </article>

              <article className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
                <div className="relative">
                  <Image 
                    src="https://images.pexels.com/photos/4145192/pexels-photo-4145192.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Study Tips"
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Education
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm mb-3">
                    <Calendar className="h-4 w-4 mr-2" />
                    March 10, 2025
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                    Top 5 Study Habits for Success
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                    Learn the proven study techniques that help our students excel academically and develop lifelong learning skills.
                  </p>
                  
                  <button className="flex items-center text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200">
                    Read More
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                  </button>
                </div>
              </article>

              <article className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
                <div className="relative">
                  <Image 
                    src="https://images.pexels.com/photos/4145193/pexels-photo-4145193.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Digital Classrooms"
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Technology
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm mb-3">
                    <Calendar className="h-4 w-4 mr-2" />
                    March 5, 2025
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                    Why Digital Classrooms Improve Learning Outcomes
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                    Explore how technology integration in our classrooms has revolutionized the learning experience and improved student engagement.
                  </p>
                  
                  <button className="flex items-center text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200">
                    Read More
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                  </button>
                </div>
              </article>
            </div>
            
            <div className="text-center">
              <Link 
                href="/blog" 
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200 inline-flex items-center space-x-2"
              >
                <span>View All Posts</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Registration Section */}
        <section className="py-20 bg-primary/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left Content */}
              <div className="text-center lg:text-left space-y-8">
                <div className="space-y-4">
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Student Registration</h2>
                  <div className="flex items-center justify-center lg:justify-start space-x-4">
                    <Badge variant={registrationOpen ? "default" : "secondary"} className="text-lg px-4 py-2">
                      {registrationOpen ? (
                        <>
                          <Unlock className="mr-2 h-5 w-5" />
                          Registration Open
                        </>
                      ) : (
                        <>
                          <Lock className="mr-2 h-5 w-5" />
                          Registration Closed
                        </>
                      )}
                    </Badge>
                  </div>
                </div>

                <Card className="max-w-2xl mx-auto lg:mx-0">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-center lg:justify-start space-x-2">
                      <Calendar className="h-6 w-6" />
                      <span>Registration Period</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="text-center lg:text-left">
                      <p className="text-lg font-semibold">Registration Deadline</p>
                      <p className="text-2xl font-bold text-primary">{registrationDeadline || 'TBA'}</p>
                    </div>

                    <div className="space-y-4">
                      <p className="text-muted-foreground">
                        Ready to join our community of learners? Registration includes account setup and student
                        onboarding steps managed by our administrative team.
                      </p>

                      <Button 
                        size="lg" 
                        className="w-full text-lg" 
                        disabled={!registrationOpen}
                        onClick={() => registrationOpen && router.push("/registration")}
                      >
                        {registrationOpen ? (
                          <>
                            <Unlock className="mr-2 h-5 w-5" />
                            Start Registration Process
                          </>
                        ) : (
                          <>
                            <Lock className="mr-2 h-5 w-5" />
                            Registration Currently Closed
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Right Image */}
              <div className="hidden lg:block">
                <div className="relative">
                  <Image 
                    src="https://images.pexels.com/photos/5212700/pexels-photo-5212700.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Student Registration"
                    width={500}
                    height={600}
                    className="rounded-2xl shadow-2xl"
                  />
                  <div className="absolute -bottom-6 -right-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">Join Us</p>
                        <p className="text-xs text-muted-foreground">Become a Student</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Map & Location Section */}
        <section className="py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Visit Our Campus</h2>
              <p className="text-xl text-muted-foreground">Find us at the heart of the educational district</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2 items-start">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <MapPin className="h-6 w-6 text-primary" />
                      <span>School Address</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-lg">
                      123 Education Boulevard
                      <br />
                      Academic District
                      <br />
                      Addis Ababa, Ethiopia
                    </p>

                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <Phone className="h-5 w-5 text-primary" />
                        <span>+251-XXX-XXXXXX</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Mail className="h-5 w-5 text-primary" />
                        <span>support@excellencehigh.edu</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Clock className="h-5 w-5 text-primary" />
                        <span>Office Hours: Mon-Fri 8:00 AM - 5:00 PM</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-muted rounded-lg p-8">
                <div className="text-center mb-4">
                  <MapPin className="h-16 w-16 text-primary mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">Interactive Map</p>
                  <p className="text-muted-foreground mb-4">
                    Find our exact location on the map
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
                    title="NextTech High School Location"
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
        </section>

        {/* Contact Us Section */}
        <section id="contact" className="py-20 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Get In Touch</h2>
              <p className="text-xl text-muted-foreground">Have questions? We'd love to hear from you.</p>
            </div>

            <div className="max-w-2xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle>Send us a message</CardTitle>
                  <CardDescription>
                    Fill out the form below and we'll get back to you as soon as possible.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">
                          Name
                        </label>
                        <Input id="name" placeholder="Your full name" />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium">
                          Email
                        </label>
                        <Input id="email" type="email" placeholder="your.email@example.com" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="subject" className="text-sm font-medium">
                        Subject
                      </label>
                      <Input id="subject" placeholder="What is this regarding?" />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="message" className="text-sm font-medium">
                        Message
                      </label>
                      <Textarea
                        id="message"
                        placeholder="Tell us more about your inquiry..."
                        className="min-h-[120px]"
                      />
                    </div>

                    <Button type="submit" className="w-full">
                      Send Message
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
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
