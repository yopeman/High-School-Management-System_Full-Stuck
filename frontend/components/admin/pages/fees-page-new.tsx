"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"
import { apiClient } from "@/lib/api"
import {
  CreditCard,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  UserCheck,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function FeesContent() {
  const { toast } = useToast()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [feeData, setFeeData] = useState<any>(null)
  const [feeRecords, setFeeRecords] = useState<any[]>([])
  const [mounted, setMounted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Prevent hydration issues
  useEffect(() => {
    setMounted(true)
  }, [])

  // Fetch fee data
  useEffect(() => {
    if (!mounted) return
    
    const fetchFeeData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Check if user is authenticated and has admin role
        if (!user || user.role !== 'admin') {
          console.error('User not authenticated or not admin:', user)
          toast({
            title: "Access Denied",
            description: "You must be logged in as an admin to access fee data.",
            variant: "destructive",
          })
          return
        }
        
        // Check if we have a token
        const token = localStorage.getItem('authToken')
        if (!token) {
          console.error('No authentication token found')
          toast({
            title: "Authentication Required",
            description: "Please log in as admin to access fee data.",
            variant: "destructive",
          })
          return
        }
        
        // Ensure the API client has the token
        apiClient.setToken(token)
        
        // Try to fetch fee data, but don't fail completely if one endpoint fails
        let overviewData: any = null
        let recordsData: any[] = []
        
        try {
          const overviewRes = await apiClient.getFeeOverview()
          if (overviewRes.success) {
            overviewData = overviewRes.data
            console.log('Fee overview loaded successfully')
          } else {
            console.warn('Fee overview failed:', overviewRes.error)
          }
        } catch (err) {
          console.warn('Fee overview API call failed:', err)
        }
        
        try {
          const recordsRes = await apiClient.getFeeRecords({ 
            page: 1,
            limit: 10
          })
          if (recordsRes.success) {
            recordsData = recordsRes.data?.records || []
            console.log('✅ Fee records loaded successfully:', recordsData.length, 'records')
            console.log('📋 Sample record:', recordsData[0])
          } else {
            console.warn('❌ Fee records failed:', recordsRes.error)
          }
        } catch (err) {
          console.warn('❌ Fee records API call failed:', err)
        }
        
        // Set data even if some endpoints failed
        if (overviewData || recordsData.length > 0) {
          setFeeData(overviewData || {})
          setFeeRecords(recordsData)
        } else {
          setError('Unable to load fee data from server')
        }
        
      } catch (error) {
        console.error('Error in fee data fetch:', error)
        setError('Failed to load fee data. Please try again.')
        toast({
          title: "Error",
          description: "Failed to load fee data. Please try again.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchFeeData()
  }, [mounted, user, toast])

  // Don't render until mounted to prevent hydration issues
  if (!mounted) {
    return null
  }

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return (
          <Badge variant="default" className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            Paid
          </Badge>
        )
      case "partial":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Partial
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            Pending
          </Badge>
        )
      case "overdue":
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            Overdue
          </Badge>
        )
      default:
        return <Badge variant="outline">{status || 'Unknown'}</Badge>
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
    }).format(amount || 0)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    try {
      return new Date(dateString).toLocaleDateString('en-ET')
    } catch {
      return 'N/A'
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading fee data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Unable to Load Fee Data</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  // Show sample data if no real data is available
  const hasData = feeData && (feeData.overview || feeRecords.length > 0)
  
  if (!hasData) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Fee Data Available</h3>
          <p className="text-muted-foreground mb-4">
            The fee management system is set up but no data has been loaded yet.
          </p>
          <Button onClick={() => window.location.reload()}>
            Refresh Page
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(feeData?.overview?.totalCollected || 0)}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              Collection rate: {feeData?.overview?.collectionRate || 0}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(feeData?.overview?.totalPending || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {feeData?.overview?.pendingStudents || 0} students
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {feeData?.overview?.pendingApprovals || 0}
            </div>
            <p className="text-xs text-muted-foreground">Payments to review</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fully Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {feeData?.overview?.fullyPaidStudents || 0}
            </div>
            <p className="text-xs text-muted-foreground">Students completed payment</p>
          </CardContent>
        </Card>
      </div>

      {/* Fee Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Fee Management
              </CardTitle>
              <CardDescription>Track and manage student fee payments</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Fee Records Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Total Fee</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Pending</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Due Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {feeRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <p className="text-muted-foreground">No fee records found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  feeRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src="/placeholder.svg" />
                            <AvatarFallback>{(record.student_name || 'S').charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{record.student_name || 'Unknown Student'}</div>
                            <div className="text-sm text-muted-foreground">{record.roll_number || 'N/A'}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{record.parent_name || 'No Parent'}</div>
                          <div className="text-sm text-muted-foreground">{record.parent_phone || 'N/A'}</div>
                        </div>
                      </TableCell>
                      <TableCell>{record.class_name || 'N/A'}</TableCell>
                      <TableCell>{formatCurrency(record.final_fee_amount || 0)}</TableCell>
                      <TableCell className="text-green-600">{formatCurrency(record.paid_amount || 0)}</TableCell>
                      <TableCell className="text-red-600">{formatCurrency(record.pending_amount || 0)}</TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell>{formatDate(record.due_date)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      {feeData?.recentTransactions && feeData.recentTransactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Latest payment activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {feeData.recentTransactions.map((transaction: any) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback>{(transaction.student_name || 'S').charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{transaction.student_name || 'Unknown Student'}</p>
                      <p className="text-sm text-muted-foreground">
                        {transaction.payment_method || 'Unknown'} • {formatDate(transaction.payment_date)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(transaction.amount || 0)}</p>
                    <Badge variant={transaction.status === 'approved' ? 'default' : 'secondary'}>
                      {transaction.approval_status || 'pending'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  )
}
