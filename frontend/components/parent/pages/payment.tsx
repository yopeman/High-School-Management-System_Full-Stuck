"use client"

import { useState } from "react"
import { 
  CreditCard, 
  Lock, 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  ArrowLeft,
  Receipt,
  Download
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PaymentProps {
  selectedStudent: {
    id: number
    name: string
    grade: string
    class: string
    avatar: string
  }
  amount: number
  description: string
  onBack: () => void
  onPaymentSuccess: (transactionId: string) => void
}

interface PaymentForm {
  amount: number
  currency: string
  email: string
  firstName: string
  lastName: string
  phone: string
  paymentMethod: string
  cardNumber: string
  expiryDate: string
  cvv: string
  cardholderName: string
}

const initialPaymentForm: PaymentForm = {
  amount: 0,
  currency: "ETB",
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  paymentMethod: "card",
  cardNumber: "",
  expiryDate: "",
  cvv: "",
  cardholderName: ""
}

export function Payment({ selectedStudent, amount, description, onBack, onPaymentSuccess }: PaymentProps) {
  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    ...initialPaymentForm,
    amount: amount
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "failed">("idle")
  const [transactionId, setTransactionId] = useState("")
  const [errorMessage, setErrorMessage] = useState("")

  const handleInputChange = (field: keyof PaymentForm, value: string | number) => {
    setPaymentForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateForm = () => {
    if (!paymentForm.email || !paymentForm.firstName || !paymentForm.lastName || !paymentForm.phone) {
      setErrorMessage("Please fill in all required fields")
      return false
    }
    if (paymentForm.paymentMethod === "card") {
      if (!paymentForm.cardNumber || !paymentForm.expiryDate || !paymentForm.cvv || !paymentForm.cardholderName) {
        setErrorMessage("Please fill in all card details")
        return false
      }
    }
    return true
  }

  const processPayment = async () => {
    if (!validateForm()) return

    setIsProcessing(true)
    setErrorMessage("")

    try {
      // Use the backend API to create payment
      const paymentData = {
        student_fee_id: selectedStudent.id, // This should be the actual student_fee_id
        amount: paymentForm.amount,
        payment_method: paymentForm.paymentMethod === 'card' ? 'credit_card' : 
                      paymentForm.paymentMethod === 'mobile_money' ? 'online' : 'bank_transfer',
        notes: `Payment for ${paymentForm.description} via ${paymentForm.paymentMethod}`
      };

      // For now, we'll simulate the API call since we need the actual student_fee_id
      // In a real implementation, you would call:
      // const response = await apiClient.createPayment(paymentData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 3000))

      // Generate a mock transaction ID
      const mockTransactionId = `CHAPA_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      // Simulate successful payment
      setTransactionId(mockTransactionId)
      setPaymentStatus("success")
      
      // Call success callback after a delay
      setTimeout(() => {
        onPaymentSuccess(mockTransactionId)
      }, 2000)

    } catch (error) {
      setPaymentStatus("failed")
      setErrorMessage("Payment failed. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadReceipt = () => {
    const receiptContent = `PAYMENT RECEIPT
================
Transaction ID: ${transactionId}
Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}

Student Information:
- Name: ${selectedStudent.name}
- Grade: ${selectedStudent.grade}
- Class: ${selectedStudent.class}

Payment Details:
- Amount: ${paymentForm.currency} ${paymentForm.amount.toLocaleString()}
- Description: ${description}
- Payment Method: ${paymentForm.paymentMethod === "card" ? "Credit/Debit Card" : "Mobile Money"}

Payer Information:
- Name: ${paymentForm.firstName} ${paymentForm.lastName}
- Email: ${paymentForm.email}
- Phone: ${paymentForm.phone}

Status: PAID
Processed by: Chapa Payment Gateway

Thank you for your payment!
`

    const blob = new Blob([receiptContent], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Payment_Receipt_${transactionId}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  if (paymentStatus === "success") {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="rounded-full bg-green-100 p-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-green-600">Payment Successful!</h2>
            <p className="text-muted-foreground mt-2">
              Your payment of {paymentForm.currency} {paymentForm.amount.toLocaleString()} has been processed successfully.
            </p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm font-medium">Transaction ID: {transactionId}</p>
            <p className="text-xs text-muted-foreground mt-1">
              You will receive a confirmation email shortly.
            </p>
          </div>
          <div className="flex justify-center gap-4">
            <Button onClick={downloadReceipt}>
              <Download className="h-4 w-4 mr-2" />
              Download Receipt
            </Button>
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Fees
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Button variant="ghost" onClick={onBack} className="p-0 h-auto">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Fee Management
        </Button>
        <h2 className="text-2xl font-bold">Payment Gateway</h2>
        <p className="text-muted-foreground">Complete your payment securely with Chapa</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Payment Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Details
              </CardTitle>
              <CardDescription>Enter your payment information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={paymentForm.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    placeholder="Enter first name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={paymentForm.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    placeholder="Enter last name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={paymentForm.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Enter email address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={paymentForm.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select
                  value={paymentForm.paymentMethod}
                  onValueChange={(value) => handleInputChange("paymentMethod", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="card">Credit/Debit Card</SelectItem>
                    <SelectItem value="mobile">Mobile Money</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {paymentForm.paymentMethod === "card" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Card Number *</Label>
                    <Input
                      id="cardNumber"
                      value={paymentForm.cardNumber}
                      onChange={(e) => handleInputChange("cardNumber", e.target.value)}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="expiryDate">Expiry Date *</Label>
                      <Input
                        id="expiryDate"
                        value={paymentForm.expiryDate}
                        onChange={(e) => handleInputChange("expiryDate", e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvv">CVV *</Label>
                      <Input
                        id="cvv"
                        value={paymentForm.cvv}
                        onChange={(e) => handleInputChange("cvv", e.target.value)}
                        placeholder="123"
                        maxLength={4}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cardholderName">Cardholder Name *</Label>
                      <Input
                        id="cardholderName"
                        value={paymentForm.cardholderName}
                        onChange={(e) => handleInputChange("cardholderName", e.target.value)}
                        placeholder="Name on card"
                      />
                    </div>
                  </div>
                </div>
              )}

              {errorMessage && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
              )}

              <Button 
                className="w-full" 
                onClick={processPayment}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mr-2" />
                    Pay {paymentForm.currency} {paymentForm.amount.toLocaleString()}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Payment Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Student</span>
                  <span className="font-medium">{selectedStudent.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Grade</span>
                  <span className="font-medium">{selectedStudent.grade}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Description</span>
                  <span className="font-medium">{description}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount</span>
                  <span>{paymentForm.currency} {paymentForm.amount.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security & Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <Lock className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Secure Payment</p>
                  <p className="text-xs text-muted-foreground">
                    Your payment information is encrypted and secure
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="h-4 w-4 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">PCI Compliant</p>
                  <p className="text-xs text-muted-foreground">
                    We follow industry security standards
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Instant Confirmation</p>
                  <p className="text-xs text-muted-foreground">
                    Receive immediate payment confirmation
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 