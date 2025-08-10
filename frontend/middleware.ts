import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the path is a dashboard route
  if (pathname.startsWith("/dashboard/")) {
    // Get the auth token from cookies or headers
    const authToken = request.cookies.get("authToken")?.value || 
                     request.headers.get("authorization")?.replace("Bearer ", "")
    const authRole = request.cookies.get("authRole")?.value

    // If no token, redirect to login
    if (!authToken) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    // For real JWT tokens, rely on role cookie to gate dashboards if present
    if (authRole && pathname.startsWith("/dashboard/")) {
      const requestedRole = pathname.split("/")[2]
      if (requestedRole && requestedRole !== authRole) {
        return NextResponse.redirect(new URL(`/dashboard/${authRole}`, request.url))
      }
    }
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"]
}
