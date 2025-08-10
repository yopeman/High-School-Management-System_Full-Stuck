"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  ArrowLeft,
  CreditCard,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Shield,
  Clock,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function PaymentPage() {
  const router = useRouter()
  const [paymentMethod, setPaymentMethod] = useState<"card" | "mobile_money" | "bank">("card")
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardHolder: "",
    expiryDate: "",
    cvv: "",
    phoneNumber: "",
    bankCode: "",
    accountNumber: "",
    termsAccepted: false,
  })

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handlePayment = async () => {
    setIsProcessing(true)
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false)
      setPaymentSuccess(true)
    }, 3000)
  }

  const registrationFee = 25000 // ETB for new students
  const processingFee = 500 // ETB
  const totalAmount = registrationFee + processingFee

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <Header currentPage="payment" registrationOpen={true} />
        
        <main>
          <section className="py-6 bg-muted/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <Link href="/registration" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Registration
              </Link>
            </div>
          </section>

          <section className="py-20">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div className="flex justify-center">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h1 className="text-3xl font-bold text-green-600">Payment Successful!</h1>
                      <p className="text-muted-foreground">
                        Your registration payment has been processed successfully. You will receive a confirmation email shortly.
                      </p>
                    </div>

                    <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2">Next Steps:</h3>
                      <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
                        <li>• Check your email for registration confirmation</li>
                        <li>• Complete any remaining documentation</li>
                        <li>• Attend orientation (details will be sent)</li>
                        <li>• Prepare for the upcoming academic year</li>
                      </ul>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                      <Button onClick={() => router.push("/")} className="flex-1">
                        Return to Home
                      </Button>
                      <Button variant="outline" onClick={() => router.push("/contact")} className="flex-1">
                        Contact Support
                      </Button>
                    </div>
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

  return (
    <div className="min-h-screen bg-background">
      <Header currentPage="payment" registrationOpen={true} />

      <main>
        <section className="py-6 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link href="/registration" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Registration
            </Link>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-8">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Complete Your Registration
              </h1>
              <p className="text-xl text-muted-foreground">
                Secure payment powered by Chapa
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Payment Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Payment Details</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Payment Method</Label>
                      <div className="grid gap-4 mt-2">
                        <div className="flex items-center space-x-2">
                          <input
                            type="radio"
                            id="card"
                            name="paymentMethod"
                            value="card"
                            checked={paymentMethod === "card"}
                            onChange={(e) => setPaymentMethod(e.target.value as "card" | "mobile_money" | "bank")}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="card">Credit/Debit Card</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="radio"
                            id="mobile_money"
                            name="paymentMethod"
                            value="mobile_money"
                            checked={paymentMethod === "mobile_money"}
                            onChange={(e) => setPaymentMethod(e.target.value as "card" | "mobile_money" | "bank")}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="mobile_money">Mobile Money</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="radio"
                            id="bank"
                            name="paymentMethod"
                            value="bank"
                            checked={paymentMethod === "bank"}
                            onChange={(e) => setPaymentMethod(e.target.value as "card" | "mobile_money" | "bank")}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="bank">Bank Transfer</Label>
                        </div>
                      </div>
                    </div>

                    {paymentMethod === "card" && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input
                            id="cardNumber"
                            value={formData.cardNumber}
                            onChange={(e) => handleInputChange("cardNumber", e.target.value)}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="cardHolder">Cardholder Name</Label>
                          <Input
                            id="cardHolder"
                            value={formData.cardHolder}
                            onChange={(e) => handleInputChange("cardHolder", e.target.value)}
                            placeholder="John Doe"
                          />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="expiryDate">Expiry Date</Label>
                            <Input
                              id="expiryDate"
                              value={formData.expiryDate}
                              onChange={(e) => handleInputChange("expiryDate", e.target.value)}
                              placeholder="MM/YY"
                              maxLength={5}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="cvv">CVV</Label>
                            <Input
                              id="cvv"
                              value={formData.cvv}
                              onChange={(e) => handleInputChange("cvv", e.target.value)}
                              placeholder="123"
                              maxLength={4}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === "mobile_money" && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="phoneNumber">Phone Number</Label>
                          <Input
                            id="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                            placeholder="+251 9XXXXXXXX"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Mobile Money Provider</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select provider" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="telebirr">Telebirr</SelectItem>
                              <SelectItem value="cbe_birr">CBE Birr</SelectItem>
                              <SelectItem value="amole">Amole</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {paymentMethod === "bank" && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Bank</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select bank" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cbe">Commercial Bank of Ethiopia</SelectItem>
                              <SelectItem value="dashen">Dashen Bank</SelectItem>
                              <SelectItem value="awash">Awash Bank</SelectItem>
                              <SelectItem value="bank_of_abyssinia">Bank of Abyssinia</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="accountNumber">Account Number</Label>
                          <Input
                            id="accountNumber"
                            value={formData.accountNumber}
                            onChange={(e) => handleInputChange("accountNumber", e.target.value)}
                            placeholder="Enter account number"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex items-start space-x-2">
                        <Checkbox
                          id="terms"
                          checked={formData.termsAccepted}
                          onCheckedChange={(checked) => handleInputChange("termsAccepted", checked as boolean)}
                        />
                        <Label htmlFor="terms" className="text-sm">
                          I agree to the payment terms and authorize the charge to my account
                        </Label>
                      </div>
                    </div>

                    <Button
                      onClick={handlePayment}
                      disabled={!formData.termsAccepted || isProcessing}
                      className="w-full"
                      size="lg"
                    >
                      {isProcessing ? (
                        <>
                          <Clock className="mr-2 h-4 w-4 animate-spin" />
                          Processing Payment...
                        </>
                                             ) : (
                         <>
                           <DollarSign className="mr-2 h-4 w-4" />
                           Pay {totalAmount.toLocaleString()} ETB
                         </>
                       )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Summary */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Payment Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                                         <div className="space-y-2">
                       <div className="flex justify-between">
                         <span>Registration Fee</span>
                         <span>{registrationFee.toLocaleString()} ETB</span>
                       </div>
                       <div className="flex justify-between">
                         <span>Processing Fee</span>
                         <span>{processingFee.toLocaleString()} ETB</span>
                       </div>
                       <div className="border-t pt-2">
                         <div className="flex justify-between font-semibold">
                           <span>Total Amount</span>
                           <span>{totalAmount.toLocaleString()} ETB</span>
                         </div>
                       </div>
                     </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-green-600" />
                      <span>Secure Payment</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>SSL Encrypted</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>PCI DSS Compliant</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>Instant Confirmation</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <AlertCircle className="h-5 w-5 text-yellow-500" />
                      <span>Important Notes</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>• Payment is processed securely through Chapa</p>
                    <p>• You will receive a confirmation email</p>
                    <p>• Registration is not complete until payment is confirmed</p>
                    <p>• Contact support if you encounter any issues</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
} 