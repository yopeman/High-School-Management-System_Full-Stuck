"use client"

import { useState } from "react"
import { CreditCard, Download, Calendar, CheckCircle, Clock, AlertCircle, Receipt } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Payment } from "./payment"

interface FeeManagementProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
}

const feeData = {
  currentTerm: "Term 2, 2024",
  totalAnnualFee: 25000,
  paidAmount: 15000,
  pendingAmount: 10000,
  nextDueDate: "2024-02-15",
  feeStructure: [
    { category: "Tuition Fee", amount: 15000, status: "paid", dueDate: "2024-01-15" },
    { category: "Library Fee", amount: 1000, status: "paid", dueDate: "2024-01-15" },
    { category: "Laboratory Fee", amount: 2000, status: "paid", dueDate: "2024-01-15" },
    { category: "Sports Fee", amount: 1500, status: "pending", dueDate: "2024-02-15" },
    { category: "Transport Fee", amount: 3000, status: "pending", dueDate: "2024-02-15" },
    { category: "Examination Fee", amount: 2500, status: "pending", dueDate: "2024-02-15" },
  ],
  paymentHistory: [
    {
      id: "PAY001",
      date: "2024-01-15",
      amount: 18000,
      method: "Online Banking",
      status: "completed",
      description: "Term 2 Fees - Tuition, Library, Laboratory",
      transactionId: "TXN123456789",
    },
    {
      id: "PAY002",
      date: "2023-09-15",
      amount: 20000,
      method: "Credit Card",
      status: "completed",
      description: "Term 1 Fees - Full Payment",
      transactionId: "TXN987654321",
    },
    {
      id: "PAY003",
      date: "2023-04-15",
      amount: 22000,
      method: "Bank Transfer",
      status: "completed",
      description: "Annual Fees 2023-24",
      transactionId: "TXN456789123",
    },
  ],
  upcomingDues: [
    { description: "Sports & Transport Fee", amount: 4500, dueDate: "2024-02-15" },
    { description: "Examination Fee", amount: 2500, dueDate: "2024-02-15" },
    { description: "Annual Day Event Fee", amount: 1000, dueDate: "2024-03-01" },
  ],
}

export function FeeManagement({ selectedStudent }: FeeManagementProps) {
  const [showPayment, setShowPayment] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [paymentDescription, setPaymentDescription] = useState("")
  const [recentTransactionId, setRecentTransactionId] = useState("")

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "overdue":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
      case "completed":
        return (
          <Badge variant="default" className="bg-green-500">
            Paid
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-500">
            Pending
          </Badge>
        )
      case "overdue":
        return <Badge variant="destructive">Overdue</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const paymentProgress = (feeData.paidAmount / feeData.totalAnnualFee) * 100

  const handlePayNow = (amount: number, description: string) => {
    setPaymentAmount(amount)
    setPaymentDescription(description)
    setShowPayment(true)
  }

  const handlePaymentSuccess = (transactionId: string) => {
    setRecentTransactionId(transactionId)
    setShowPayment(false)
    // Here you would typically update the fee data to reflect the new payment
    console.log("Payment successful:", transactionId)
  }

  const handleBackToFees = () => {
    setShowPayment(false)
    setPaymentAmount(0)
    setPaymentDescription("")
  }

  const downloadPaymentReceipt = (payment: any) => {
    const receiptContent = `PAYMENT RECEIPT
================
Transaction ID: ${payment.transactionId}
Payment ID: ${payment.id}
Date: ${payment.date}
Time: ${new Date().toLocaleTimeString()}

Student Information:
- Name: ${selectedStudent.name}
- Grade: ${selectedStudent.grade}
- Class: ${selectedStudent.class}

Payment Details:
- Amount: ETB ${payment.amount.toLocaleString()}
- Description: ${payment.description}
- Payment Method: ${payment.method}
- Status: ${payment.status.toUpperCase()}

Payer Information:
- Payment ID: ${payment.id}
- Transaction ID: ${payment.transactionId}
- Date: ${payment.date}

Payment Breakdown:
- Tuition Fee: ETB ${payment.amount * 0.6}
- Library Fee: ETB ${payment.amount * 0.1}
- Laboratory Fee: ETB ${payment.amount * 0.15}
- Other Fees: ETB ${payment.amount * 0.15}

Status: ${payment.status.toUpperCase()}
Processed by: School Payment System

Terms and Conditions:
- This receipt serves as proof of payment
- Keep this receipt for your records
- For any queries, contact the school administration
- Receipt is valid for tax purposes

Thank you for your payment!

Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
`

    const blob = new Blob([receiptContent], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Payment_Receipt_${payment.id}_${selectedStudent.name.replace(/\s+/g, '_')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  if (showPayment) {
    return (
      <Payment
        selectedStudent={selectedStudent}
        amount={paymentAmount}
        description={paymentDescription}
        onBack={handleBackToFees}
        onPaymentSuccess={handlePaymentSuccess}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Fee Management</h2>
        <p className="text-muted-foreground">Manage {selectedStudent.name}'s school fees and payment history</p>
      </div>

      {/* Fee Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Annual Fee</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">ETB {feeData.totalAnnualFee.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Academic Year 2023-24</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amount Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">ETB {feeData.paidAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{Math.round(paymentProgress)}% completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">ETB {feeData.pendingAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Due: {feeData.nextDueDate}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Status</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">Partial</div>
            <p className="text-xs text-muted-foreground">Next due in 18 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Progress
          </CardTitle>
          <CardDescription>Annual fee payment status for {feeData.currentTerm}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Annual Fee Progress</span>
              <span>{Math.round(paymentProgress)}%</span>
            </div>
            <Progress value={paymentProgress} className="h-3" />
          </div>
                      <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-green-600">ETB {feeData.paidAmount.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Paid</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">ETB {feeData.pendingAmount.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Remaining</p>
              </div>
            </div>
          {feeData.pendingAmount > 0 && (
            <div className="pt-4">
              <Button 
                className="w-full"
                onClick={() => handlePayNow(feeData.pendingAmount, "All Pending Fees")}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Pay All Pending (ETB {feeData.pendingAmount.toLocaleString()})
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Fee Structure */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Fee Structure
            </CardTitle>
            <CardDescription>Breakdown of annual fees</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {feeData.feeStructure.map((fee, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(fee.status)}
                  <div>
                    <p className="font-medium">{fee.category}</p>
                    <p className="text-sm text-muted-foreground">Due: {fee.dueDate}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">ETB {fee.amount.toLocaleString()}</p>
                  {getStatusBadge(fee.status)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Dues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Dues
            </CardTitle>
            <CardDescription>Payments due in the coming months</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {feeData.upcomingDues.map((due, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{due.description}</p>
                  <p className="text-sm text-muted-foreground">Due: {due.dueDate}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">ETB {due.amount.toLocaleString()}</p>
                  <Badge variant="outline">Upcoming</Badge>
                </div>
              </div>
            ))}
            <Button 
              className="w-full"
              onClick={() => handlePayNow(4500, "Sports & Transport Fee")}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Pay Now
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Payment History
          </CardTitle>
          <CardDescription>Complete record of all fee payments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {feeData.paymentHistory.map((payment, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(payment.status)}
                    <div>
                      <p className="font-medium">Payment #{payment.id}</p>
                      <p className="text-sm text-muted-foreground">{payment.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">ETB {payment.amount.toLocaleString()}</p>
                    {getStatusBadge(payment.status)}
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Date</p>
                    <p className="font-medium">{payment.date}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Method</p>
                    <p className="font-medium">{payment.method}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Transaction ID</p>
                    <p className="font-medium">{payment.transactionId}</p>
                  </div>
                  <div className="flex justify-end">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => downloadPaymentReceipt(payment)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Receipt
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
