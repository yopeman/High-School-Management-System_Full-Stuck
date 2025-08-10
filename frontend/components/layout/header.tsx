"use client"

import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { GraduationCap, Menu, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface HeaderProps {
  currentPage?: string
  registrationOpen?: boolean
}

export function Header({ currentPage, registrationOpen = true }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
        <div className="flex items-center space-x-2">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold">Next_Tech High School</span>
        </div>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link 
            href="/" 
            className={`text-sm font-medium transition-colors ${
              currentPage === "home" ? "text-primary" : "hover:text-primary"
            }`}
          >
            Home
          </Link>
          <Link 
            href="/about" 
            className={`text-sm font-medium transition-colors ${
              currentPage === "about" ? "text-primary" : "hover:text-primary"
            }`}
          >
            About Us
          </Link>
          <Link 
            href="/blog" 
            className={`text-sm font-medium transition-colors ${
              currentPage === "blog" ? "text-primary" : "hover:text-primary"
            }`}
          >
            Blog
          </Link>
          <Link 
            href="/contact" 
            className={`text-sm font-medium transition-colors ${
              currentPage === "contact" ? "text-primary" : "hover:text-primary"
            }`}
          >
            Contact
          </Link>
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={() => router.push("/login")}>
            Login
          </Button>
          {registrationOpen ? (
            <Link href="/registration">
              <Button size="sm">
                Register
              </Button>
            </Link>
          ) : (
            <Button size="sm" disabled className="opacity-50 cursor-not-allowed">
              Register (Closed)
            </Button>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
            <nav className="flex flex-col space-y-4">
              <Link 
                href="/" 
                className={`text-sm font-medium transition-colors ${
                  currentPage === "home" ? "text-primary" : "hover:text-primary"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                href="/about" 
                className={`text-sm font-medium transition-colors ${
                  currentPage === "about" ? "text-primary" : "hover:text-primary"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                About Us
              </Link>
              <Link 
                href="/blog" 
                className={`text-sm font-medium transition-colors ${
                  currentPage === "blog" ? "text-primary" : "hover:text-primary"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Blog
              </Link>
              <Link 
                href="/contact" 
                className={`text-sm font-medium transition-colors ${
                  currentPage === "contact" ? "text-primary" : "hover:text-primary"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
            </nav>
            <div className="flex flex-col space-y-2 pt-4 border-t">
              <Button variant="outline" size="sm" className="w-full" onClick={() => {
                router.push("/login")
                setIsMenuOpen(false)
              }}>
                Login
              </Button>
              {registrationOpen ? (
                <Link href="/registration" className="w-full">
                  <Button size="sm" className="w-full">
                    Register
                  </Button>
                </Link>
              ) : (
                <Button size="sm" className="w-full" disabled>
                  Register (Closed)
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
} 