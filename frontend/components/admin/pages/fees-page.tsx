"use client"

import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  CreditCard,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  Search,
  Filter,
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const feeRecords = [
  {
    id: 1,
    student: "John Smith",
    class: "Grade 10A",
    totalFee: 2500,
    paidAmount: 2500,
    pendingAmount: 0,
    status: "Paid",
    dueDate: "2024-01-15",
    lastPayment: "2024-01-10",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 2,
    student: "Sarah Johnson",
    class: "Grade 9B",
    totalFee: 2300,
    paidAmount: 1500,
    pendingAmount: 800,
    status: "Partial",
    dueDate: "2024-01-20",
    lastPayment: "2024-01-05",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 3,
    student: "Michael Brown",
    class: "Grade 11C",
    totalFee: 2700,
    paidAmount: 0,
    pendingAmount: 2700,
    status: "Pending",
    dueDate: "2024-01-25",
    lastPayment: null,
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 4,
    student: "Emily Davis",
    class: "Grade 8A",
    totalFee: 2200,
    paidAmount: 2200,
    pendingAmount: 0,
    status: "Paid",
    dueDate: "2024-01-18",
    lastPayment: "2024-01-15",
    avatar: "/placeholder.svg?height=32&width=32",
  },
]

const recentTransactions = [
  { id: 1, student: "John Smith", amount: 2500, method: "Bank Transfer", date: "2024-01-10", status: "Completed" },
  { id: 2, student: "Emily Davis", amount: 2200, method: "Credit Card", date: "2024-01-15", status: "Completed" },
  { id: 3, student: "Sarah Johnson", amount: 1500, method: "Cash", date: "2024-01-05", status: "Completed" },
]

export function FeesContent() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isExportingReport, setIsExportingReport] = useState(false)

  const filteredRecords = feeRecords.filter((record) => {
    const matchesSearch =
      record.student.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.class.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || record.status.toLowerCase() === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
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
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const totalRevenue = feeRecords.reduce((sum, record) => sum + record.paidAmount, 0)
  const totalPending = feeRecords.reduce((sum, record) => sum + record.pendingAmount, 0)
  const collectionRate = (totalRevenue / (totalRevenue + totalPending)) * 100

  // Export functions
  const exportFeeReport = async () => {
    setIsExportingReport(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Generate comprehensive fee report
      const reportData = {
        exportDate: new Date().toISOString(),
        summary: {
          totalRevenue: totalRevenue,
          totalPending: totalPending,
          collectionRate: collectionRate,
          totalStudents: feeRecords.length,
          paidStudents: feeRecords.filter(r => r.status === "Paid").length,
          partialStudents: feeRecords.filter(r => r.status === "Partial").length,
          pendingStudents: feeRecords.filter(r => r.status === "Pending").length,
          overduePayments: 3,
        },
        feeRecords: feeRecords,
        recentTransactions: recentTransactions,
        filteredRecords: filteredRecords,
        filters: {
          searchTerm: searchTerm,
          statusFilter: statusFilter,
        }
      }
      
      // Generate CSV data for fee report export
      const headers = [
        "Student Name",
        "Class",
        "Total Fee",
        "Paid Amount",
        "Pending Amount",
        "Status",
        "Due Date",
        "Last Payment",
        "Payment Percentage"
      ]

      const rows = feeRecords.map(record => [
        record.student,
        record.class,
        record.totalFee.toString(),
        record.paidAmount.toString(),
        record.pendingAmount.toString(),
        record.status,
        new Date(record.dueDate).toLocaleDateString(),
        record.lastPayment ? new Date(record.lastPayment).toLocaleDateString() : "Never",
        ((record.paidAmount / record.totalFee) * 100).toFixed(1) + "%"
      ])

      const csvData = [headers, ...rows]
      const csvContent = csvData.map(row => row.join(',')).join('\n')
      
      // Download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `fee_report_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // In a real app, this would also generate a PDF report
      console.log("Fee report generated:", reportData)
      
      toast({
        title: "Fee Report Exported Successfully",
        description: `Comprehensive fee report has been downloaded with ${feeRecords.length} student records.`,
      })
      
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export fee report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsExportingReport(false)
    }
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
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              +12% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Fees</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalPending.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {feeRecords.filter((r) => r.status !== "Paid").length} students
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{collectionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Above target of 85%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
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
              <Button 
                variant="outline"
                onClick={exportFeeReport}
                disabled={isExportingReport}
              >
                <Download className="mr-2 h-4 w-4" />
                {isExportingReport ? "Exporting..." : "Export Report"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>

          {/* Fee Records Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Total Fee</TableHead>
                  <TableHead>Paid Amount</TableHead>
                  <TableHead>Pending</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Last Payment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={record.avatar || "/placeholder.svg"} alt={record.student} />
                          <AvatarFallback>
                            {record.student
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{record.student}</div>
                          <div className="text-sm text-muted-foreground">{record.class}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">${record.totalFee.toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-green-600 font-medium">${record.paidAmount.toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      {record.pendingAmount > 0 ? (
                        <span className="text-red-600 font-medium">${record.pendingAmount.toLocaleString()}</span>
                      ) : (
                        <span className="text-muted-foreground">$0</span>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(record.status)}</TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(record.dueDate).toLocaleDateString()}</div>
                    </TableCell>
                    <TableCell>
                      {record.lastPayment ? (
                        <div className="text-sm text-muted-foreground">
                          {new Date(record.lastPayment).toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Never</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Recent Transactions
          </CardTitle>
          <CardDescription>Latest fee payments received</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium">{transaction.student}</p>
                    <p className="text-sm text-muted-foreground">
                      {transaction.method} • {new Date(transaction.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-green-600">+${transaction.amount.toLocaleString()}</p>
                  <Badge variant="default" className="text-xs">
                    {transaction.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  )
}
