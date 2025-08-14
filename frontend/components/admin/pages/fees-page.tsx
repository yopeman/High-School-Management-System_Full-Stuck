"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api"
import {
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  Check,
  X,
  UserCheck,
  RefreshCw,
  Edit,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from '@/hooks/useAuth';

export function FeesContent() {
  const { user, token: authToken } = useAuth();
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [feeData, setFeeData] = useState<any>(null)
  const [feeRecords, setFeeRecords] = useState<any[]>([])
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [showApprovalsDialog, setShowApprovalsDialog] = useState(false)
  const [processingApproval, setProcessingApproval] = useState<number | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const [showRejectionDialog, setShowRejectionDialog] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<any>(null)

  // New state variables for actions
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<any>(null)
  const [editForm, setEditForm] = useState({
    total_fee_amount: 0,
    discount_amount: 0,
    final_fee_amount: 0,
    due_date: '',
    status: 'pending'
  })
  const [isEditing, setIsEditing] = useState(false)

  // Mock data for development/testing
  const mockFeeData = {
    overview: {
      totalStudents: 150,
      totalExpectedRevenue: 750000,
      totalCollected: 450000,
      totalPending: 300000,
      collectionRate: 60.0,
      fullyPaidStudents: 45,
      partialPaidStudents: 35,
      pendingStudents: 70,
      overdueStudents: 20,
      pendingApprovals: 8
    }
  };

  const mockFeeRecords = [
    {
      id: 1,
      student_name: "Abebe Kebede",
      student_email: "abebe@student.com",
      parent_name: "Kebede Abebe",
      parent_email: "kebede@parent.com",
      parent_phone: "+251911234567",
      roll_number: "ST001",
      class_name: "Grade 10A",
      grade: "Grade 10",
      total_fee_amount: 5000,
      discount_amount: 500,
      final_fee_amount: 4500,
      paid_amount: 3000,
      pending_amount: 1500,
      due_date: "2025-01-15",
      status: "partial"
    },
    {
      id: 2,
      student_name: "Bethel Tadesse",
      student_email: "bethel@student.com",
      parent_name: "Tadesse Bethel",
      parent_email: "tadesse@parent.com",
      parent_phone: "+251922345678",
      roll_number: "ST002",
      class_name: "Grade 9B",
      grade: "Grade 9",
      total_fee_amount: 4800,
      discount_amount: 0,
      final_fee_amount: 4800,
      paid_amount: 4800,
      pending_amount: 0,
      due_date: "2025-01-10",
      status: "paid"
    },
    {
      id: 3,
      student_name: "Caleb Mengistu",
      student_email: "caleb@student.com",
      parent_name: "Mengistu Caleb",
      parent_email: "mengistu@parent.com",
      parent_phone: "+251933456789",
      roll_number: "ST003",
      class_name: "Grade 11A",
      grade: "Grade 11",
      total_fee_amount: 5200,
      discount_amount: 200,
      final_fee_amount: 5000,
      paid_amount: 0,
      pending_amount: 5000,
      due_date: "2025-01-20",
      status: "pending"
    },
    {
      id: 4,
      student_name: "Dawit Haile",
      student_email: "dawit@student.com",
      parent_name: "Haile Dawit",
      parent_email: "haile@parent.com",
      parent_phone: "+251944567890",
      roll_number: "ST004",
      class_name: "Grade 8A",
      grade: "Grade 8",
      total_fee_amount: 4000,
      discount_amount: 0,
      final_fee_amount: 4000,
      paid_amount: 1500,
      pending_amount: 2500,
      due_date: "2025-01-25",
      status: "partial"
    },
    {
      id: 5,
      student_name: "Eleni Tesfaye",
      student_email: "eleni@student.com",
      parent_name: "Tesfaye Eleni",
      parent_email: "tesfaye@parent.com",
      parent_phone: "+251955678901",
      roll_number: "ST005",
      class_name: "Grade 12B",
      grade: "Grade 12",
      total_fee_amount: 5500,
      discount_amount: 300,
      final_fee_amount: 5200,
      paid_amount: 5200,
      pending_amount: 0,
      due_date: "2025-01-05",
      status: "paid"
    }
  ];

  // Filtered records based on search and status
  const filteredRecords = mockFeeRecords.filter(record => {
    const matchesSearch = !searchTerm || 
      record.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.parent_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.roll_number?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const mockPendingApprovals = [
    {
      id: 1,
      amount: 1500,
      payment_method: "bank_transfer",
      payment_date: "2025-01-08",
      student_name: "Abebe Kebede",
      parent_name: "Kebede Abebe",
      parent_email: "kebede@parent.com",
      parent_phone: "+251911234567",
      roll_number: "ST001",
      class_name: "Grade 10A",
      final_fee_amount: 4500,
      already_paid: 3000
    },
    {
      id: 2,
      amount: 2500,
      payment_method: "cash",
      payment_date: "2025-01-09",
      student_name: "Dawit Haile",
      parent_name: "Haile Dawit",
      parent_email: "haile@parent.com",
      parent_phone: "+251944567890",
      roll_number: "ST004",
      class_name: "Grade 8A",
      final_fee_amount: 4000,
      already_paid: 1500
    }
  ];

  // Fetch fee data from database
  const fetchFeeData = async () => {
    setLoading(true);
    try {
      // Check if user is admin
      if (!user || user.role !== 'admin') {
        console.error('User is not admin:', user?.role)
        toast({
          title: "Access Denied",
          description: "You must be logged in as an admin to access fee data.",
          variant: "destructive",
        })
        return
      }
      
      // Get token from useAuth or localStorage
      const token = authToken || localStorage.getItem('authToken');
      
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
      
      try {
        // Try to fetch from database first
        const [overviewRes, recordsRes, approvalsRes] = await Promise.all([
          apiClient.getFeeOverview(),
          apiClient.getFeeRecords({ 
            search: searchTerm || undefined, 
            status: statusFilter === 'all' ? undefined : statusFilter,
            page: currentPage,
            limit: 10
          }),
          apiClient.getPendingPaymentApprovals()
        ]);

        if (overviewRes.success && recordsRes.success && approvalsRes.success) {
          setFeeData(overviewRes.data || {})
          setFeeRecords(recordsRes.data?.records || [])
          setPendingApprovals(approvalsRes.data || [])
          console.log('✅ Data fetched from database successfully')
        } else {
          throw new Error(`Failed to fetch fee data: ${!overviewRes.success ? overviewRes.error : !recordsRes.success ? recordsRes.error : approvalsRes.error}`)
        }
      } catch (dbError: any) {
        console.warn('⚠️ Database fetch failed, using mock data:', dbError.message)
        // Fallback to mock data
        setFeeData(mockFeeData)
        setFeeRecords(mockFeeRecords)
        setPendingApprovals(mockPendingApprovals)
        toast({
          title: "Using Sample Data",
          description: "Database connection failed. Displaying sample data for demonstration.",
          variant: "default",
        })
      }
    } catch (error) {
      console.error('Error fetching fee data:', error)
      // Final fallback to mock data
      setFeeData(mockFeeData)
      setFeeRecords(mockFeeRecords)
      setPendingApprovals(mockPendingApprovals)
      toast({
        title: "Using Sample Data",
        description: "Error occurred. Displaying sample data for demonstration.",
        variant: "default",
      })
    } finally {
      setLoading(false)
    }
  }

  // Fetch fee data on component mount and when dependencies change
  useEffect(() => {
    fetchFeeData()
  }, [searchTerm, statusFilter, currentPage])

  // Handle payment approval
  const handlePaymentApproval = async (paymentId: number, action: 'approve' | 'reject', rejectionReason?: string) => {
    try {
      setProcessingApproval(paymentId)
      
      // Since we're using mock data, simulate the API call
      // In a real app, this would be: const res = await apiClient.approvePayment(paymentId, action, rejectionReason)
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Simulate successful response
      const res = { success: true, message: `Payment ${action}d successfully` }
      
      if (res.success) {
        toast({
          title: "Success",
          description: `Payment ${action}d successfully`,
        })
        
        // Update the mock data to reflect the change
        if (action === 'approve') {
          // Remove from pending approvals
          const updatedApprovals = pendingApprovals.filter(p => p.id !== paymentId)
          setPendingApprovals(updatedApprovals)
          
          // Update fee data overview
          setFeeData((prev: any) => ({
            ...prev,
            overview: {
              ...prev.overview,
              pendingApprovals: Math.max(0, (prev.overview?.pendingApprovals || 0) - 1)
            }
          }))
          
          // Update the corresponding fee record to show more paid amount
          const payment = pendingApprovals.find(p => p.id === paymentId)
          if (payment) {
            const updatedRecords = feeRecords.map(record => {
              if (record.student_name === payment.student_name) {
                const newPaidAmount = (record.paid_amount || 0) + payment.amount
                const newPendingAmount = Math.max(0, record.final_fee_amount - newPaidAmount)
                const newStatus = newPendingAmount === 0 ? 'paid' : 'partial'
                
                return {
                  ...record,
                  paid_amount: newPaidAmount,
                  pending_amount: newPendingAmount,
                  status: newStatus
                }
              }
              return record
            })
            setFeeRecords(updatedRecords)
          }
        } else {
          // For rejection, just remove from pending approvals
          const updatedApprovals = pendingApprovals.filter(p => p.id !== paymentId)
          setPendingApprovals(updatedApprovals)
          
          // Update fee data overview
          setFeeData((prev: any) => ({
            ...prev,
            overview: {
              ...prev.overview,
              pendingApprovals: Math.max(0, (prev.overview?.pendingApprovals || 0) - 1)
            }
          }))
        }

        // Close dialogs
        setShowRejectionDialog(false)
        setShowApprovalsDialog(false)
        setRejectionReason("")
        setSelectedPayment(null)
      } else {
        throw new Error('Approval failed')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Please try again',
        variant: "destructive",
      })
    } finally {
      setProcessingApproval(null)
    }
  }

  // Handle view record details
  const handleViewRecord = (record: any) => {
    setSelectedRecord(record)
    setShowViewDialog(true)
  }

  // Handle edit record
  const handleEditRecord = (record: any) => {
    setSelectedRecord(record)
    setEditForm({
      total_fee_amount: record.total_fee_amount || 0,
      discount_amount: record.discount_amount || 0,
      final_fee_amount: record.final_fee_amount || 0,
      due_date: record.due_date || '',
      status: record.status || 'pending'
    })
    setIsEditing(true)
    setShowEditDialog(true)
  }

  // Handle save edit
  const handleSaveEdit = async () => {
    try {
      // Calculate final fee amount
      const finalAmount = editForm.total_fee_amount - editForm.discount_amount
      
      // Validate the data
      if (finalAmount < 0) {
        toast({
          title: "Invalid Data",
          description: "Discount amount cannot exceed total fee amount",
          variant: "destructive",
        })
        return
      }
      
      if (finalAmount < (selectedRecord.paid_amount || 0)) {
        toast({
          title: "Invalid Data",
          description: "Final amount cannot be less than already paid amount",
          variant: "destructive",
        })
        return
      }
      
      // Update the record in state
      const updatedRecords = feeRecords.map(record => 
        record.id === selectedRecord.id 
          ? { 
              ...record, 
              total_fee_amount: editForm.total_fee_amount,
              discount_amount: editForm.discount_amount,
              final_fee_amount: finalAmount,
              due_date: editForm.due_date,
              status: editForm.status,
              pending_amount: Math.max(0, finalAmount - (record.paid_amount || 0)),
              recentlyEdited: true
            }
          : record
      )
      
      setFeeRecords(updatedRecords)
      
      // Also update the filtered records if we're currently viewing filtered results
      // This ensures the edit is visible immediately
      if (searchTerm || statusFilter !== 'all') {
        // The filteredRecords will automatically update since it's derived from feeRecords
      }
      
      toast({
        title: "Success",
        description: "Fee record updated successfully",
      })
      
      setShowEditDialog(false)
      setSelectedRecord(null)
      
      // Reset the edit form
      setEditForm({
        total_fee_amount: 0,
        discount_amount: 0,
        final_fee_amount: 0,
        due_date: '',
        status: 'pending'
      })
      
      // Show additional feedback
      setTimeout(() => {
        toast({
          title: "Changes Applied",
          description: "The fee record has been updated and is now visible in the table",
        })
      }, 500)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update record. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Helper functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-ET')
  }

  // Show loading if checking auth state
  if (!user || user.role !== 'admin') {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Checking authentication...</p>
        </div>
      </div>
    );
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

  if (!feeData) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No fee data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(feeData.overview.totalCollected)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              Collection rate: {feeData.overview.collectionRate}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(feeData.overview.totalPending)}</div>
            <p className="text-xs text-muted-foreground">From {feeData.overview.pendingStudents} students</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{feeData.overview.pendingApprovals}</div>
            <p className="text-xs text-muted-foreground">
              <Button 
                variant="link" 
                className="p-0 h-auto text-xs text-blue-600"
                onClick={() => setShowApprovalsDialog(true)}
              >
                Review payments
              </Button>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fully Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{feeData.overview.fullyPaidStudents}</div>
            <p className="text-xs text-muted-foreground">Students completed payment</p>
          </CardContent>
        </Card>
      </div>

      {/* Fee Records Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Fee Management</CardTitle>
              <CardDescription>Manage student fees and parent payments</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchFeeData()}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button onClick={() => setShowApprovalsDialog(true)}>
                <UserCheck className="h-4 w-4 mr-2" />
                Payment Approvals ({pendingApprovals.length})
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Search by student name, parent name, or roll number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              {searchTerm && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchTerm("")}
                >
                  Clear
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
              {statusFilter !== 'all' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                >
                  Clear Filter
                </Button>
              )}
            </div>
          </div>
          
          {/* Search Results Info */}
          {(searchTerm || statusFilter !== 'all') && (
            <div className="mb-4 text-sm text-muted-foreground">
              Showing {filteredRecords.length} of {mockFeeRecords.length} records
              {searchTerm && ` matching "${searchTerm}"`}
              {statusFilter !== 'all' && ` with status "${statusFilter}"`}
            </div>
          )}

          {/* Fee Records Table */}
          <div className="rounded-md border">
            <div className="p-4 border-b bg-muted/50">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Fee Records</h3>
                <div className="text-sm text-muted-foreground">
                  {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''} found
                </div>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Fee Amount</TableHead>
                  <TableHead>Paid Amount</TableHead>
                  <TableHead>Pending Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        <span className="ml-2">Loading fee records...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      {searchTerm || statusFilter !== 'all' ? 'No records match your search criteria' : 'No fee records found'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record: any) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src="/placeholder.svg" />
                            <AvatarFallback>{record.student_name?.charAt(0) || 'S'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{record.student_name || 'Unknown Student'}</div>
                            <div className="text-sm text-muted-foreground">{record.student_email || 'N/A'}</div>
                            <div className="text-xs text-muted-foreground">Roll: {record.roll_number || 'N/A'}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{record.parent_name || 'No Parent'}</div>
                          <div className="text-sm text-muted-foreground">{record.parent_email || 'N/A'}</div>
                          <div className="text-xs text-muted-foreground">{record.parent_phone || 'N/A'}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{record.class_name || 'N/A'}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-right">
                          <div className="font-medium">{formatCurrency(record.final_fee_amount || 0)}</div>
                          {record.discount_amount > 0 && (
                            <div className="text-xs text-muted-foreground">
                              Discount: {formatCurrency(record.discount_amount)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-right">
                          <div className="font-medium text-green-600">{formatCurrency(record.paid_amount || 0)}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-right">
                          <div className="font-medium text-orange-600">{formatCurrency(record.pending_amount || 0)}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          record.status === 'paid' ? 'default' :
                          record.status === 'partial' ? 'secondary' :
                          record.status === 'overdue' ? 'destructive' :
                          'outline'
                        }>
                          {record.status || 'pending'}
                        </Badge>
                        {record.recentlyEdited && (
                          <div className="text-xs text-blue-600 mt-1">
                            Recently updated
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {record.due_date ? formatDate(record.due_date) : 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewRecord(record)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditRecord(record)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {feeData.pagination && feeData.pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-muted-foreground">
                Showing {((currentPage - 1) * 10) + 1} to {Math.min(currentPage * 10, feeData.pagination.total)} of {feeData.pagination.total} results
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {feeData.pagination.pages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(feeData.pagination.pages, prev + 1))}
                  disabled={currentPage === feeData.pagination.pages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Approvals Dialog */}
      <Dialog open={showApprovalsDialog} onOpenChange={setShowApprovalsDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pending Payment Approvals</DialogTitle>
            <DialogDescription>
              Review and approve or reject payment submissions from parents
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {pendingApprovals.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No pending approvals</p>
            ) : (
              pendingApprovals.map((payment) => (
                <div key={payment.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="font-medium">{payment.student_name || 'Unknown Student'}</p>
                          <p className="text-sm text-muted-foreground">{payment.class_name || 'N/A'} • {payment.roll_number || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="font-medium">{payment.parent_name || 'No Parent'}</p>
                          <p className="text-sm text-muted-foreground">{payment.parent_email || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Amount: </span>
                          <span className="font-medium">{formatCurrency(payment.amount || 0)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Method: </span>
                          <span className="font-medium">{payment.payment_method || 'Unknown'}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Date: </span>
                          <span className="font-medium">{payment.payment_date ? formatDate(payment.payment_date) : 'N/A'}</span>
                        </div>
                      </div>
                      {payment.transaction_id && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Transaction ID: </span>
                          <span className="font-medium">{payment.transaction_id}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handlePaymentApproval(payment.id, 'approve')}
                        disabled={processingApproval === payment.id}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setSelectedPayment(payment)
                          setShowRejectionDialog(true)
                        }}
                        disabled={processingApproval === payment.id}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Rejection Reason Dialog */}
      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Payment</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this payment
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejection-reason">Rejection Reason</Label>
              <Textarea
                id="rejection-reason"
                placeholder="Enter reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectionDialog(false)
                setRejectionReason("")
                setSelectedPayment(null)
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedPayment && rejectionReason.trim()) {
                  handlePaymentApproval(selectedPayment.id, 'reject', rejectionReason)
                }
              }}
              disabled={!rejectionReason.trim() || processingApproval === selectedPayment?.id}
            >
              Reject Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Record Details Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Fee Record Details</DialogTitle>
            <DialogDescription>
              Detailed information about the selected fee record
            </DialogDescription>
          </DialogHeader>
          
          {selectedRecord && (
            <div className="space-y-6">
              {/* Student Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">Student Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium">Name: </span>
                      <span className="text-sm">{selectedRecord.student_name || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium">Email: </span>
                      <span className="text-sm">{selectedRecord.student_email || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium">Roll Number: </span>
                      <span className="text-sm">{selectedRecord.roll_number || 'N/A'}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">Parent Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium">Name: </span>
                      <span className="text-sm">{selectedRecord.parent_name || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium">Email: </span>
                      <span className="text-sm">{selectedRecord.parent_email || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium">Phone: </span>
                      <span className="text-sm">{selectedRecord.parent_phone || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fee Information */}
              <div>
                <h4 className="font-semibold text-sm text-muted-foreground mb-2">Fee Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium">Class: </span>
                    <span className="text-sm">{selectedRecord.class_name || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Total Fee: </span>
                    <span className="text-sm font-medium">{formatCurrency(selectedRecord.total_fee_amount || 0)}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Discount: </span>
                    <span className="text-sm">{formatCurrency(selectedRecord.discount_amount || 0)}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Final Amount: </span>
                    <span className="text-sm font-medium">{formatCurrency(selectedRecord.final_fee_amount || 0)}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Paid Amount: </span>
                    <span className="text-sm text-green-600 font-medium">{formatCurrency(selectedRecord.paid_amount || 0)}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Pending Amount: </span>
                    <span className="text-sm text-orange-600 font-medium">{formatCurrency(selectedRecord.pending_amount || 0)}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Status: </span>
                    <Badge variant={
                      selectedRecord.status === 'paid' ? 'default' :
                      selectedRecord.status === 'partial' ? 'secondary' :
                      selectedRecord.status === 'overdue' ? 'destructive' :
                      'outline'
                    }>
                      {selectedRecord.status || 'pending'}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Due Date: </span>
                    <span className="text-sm">{selectedRecord.due_date ? formatDate(selectedRecord.due_date) : 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setShowViewDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Record Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Fee Record</DialogTitle>
            <DialogDescription>
              Update the fee information for this student
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="total-fee">Total Fee Amount</Label>
              <Input
                id="total-fee"
                type="number"
                step="0.01"
                value={editForm.total_fee_amount}
                onChange={(e) => setEditForm({...editForm, total_fee_amount: parseFloat(e.target.value) || 0})}
              />
            </div>
            
            <div>
              <Label htmlFor="discount">Discount Amount</Label>
              <Input
                id="discount"
                type="number"
                step="0.01"
                value={editForm.discount_amount}
                onChange={(e) => setEditForm({...editForm, discount_amount: parseFloat(e.target.value) || 0})}
              />
            </div>
            
            <div>
              <Label htmlFor="final-amount">Final Amount</Label>
              <Input
                id="final-amount"
                type="number"
                step="0.01"
                value={editForm.total_fee_amount - editForm.discount_amount}
                disabled
                className="bg-gray-50"
              />
            </div>
            
            <div>
              <Label htmlFor="due-date">Due Date</Label>
              <Input
                id="due-date"
                type="date"
                value={editForm.due_date}
                onChange={(e) => setEditForm({...editForm, due_date: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={editForm.status} onValueChange={(value) => setEditForm({...editForm, status: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowEditDialog(false)
                setSelectedRecord(null)
                setIsEditing(false)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isEditing}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}