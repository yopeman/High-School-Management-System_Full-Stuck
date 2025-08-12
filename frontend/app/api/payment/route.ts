import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'

export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated and is a parent
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Check if user role is parent
    if (session.user.role !== 'parent') {
      return NextResponse.json(
        { error: 'Access denied. Only parents can make payments.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    
    // This is a placeholder for Chapa integration
    // In a real implementation, you would:
    // 1. Initialize Chapa with your secret key
    // 2. Create a transaction
    // 3. Return the payment URL or transaction details
    
    console.log('Payment request from parent:', session.user.email, body)
    
    // Simulate Chapa API call
    const mockChapaResponse = {
      status: 'success',
      message: 'Payment initiated successfully',
      data: {
        checkout_url: 'https://checkout.chapa.co/test/...',
        reference: 'REF-' + Date.now(),
        amount: body.amount,
        currency: body.currency || 'ETB'
      }
    }
    
    return NextResponse.json(mockChapaResponse)
  } catch (error) {
    console.error('Payment error:', error)
    return NextResponse.json(
      { error: 'Payment processing failed' },
      { status: 500 }
    )
  }
} 