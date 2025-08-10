"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiClient, RegistrationDocument, RegistrationItem } from "@/lib/api"
import { Check, Loader2, RefreshCw, X, FileText } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function RegistrationsContent() {
  const { token, isLoading: authLoading } = useAuth()
  const [items, setItems] = useState<RegistrationItem[]>([])
  const [status, setStatus] = useState<RegistrationItem['status'] | 'all'>('all')
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [total, setTotal] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [docOpen, setDocOpen] = useState(false)
  const [docLoading, setDocLoading] = useState(false)
  const [docItems, setDocItems] = useState<RegistrationDocument[]>([])
  const [docFor, setDocFor] = useState<RegistrationItem | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiClient.listRegistrations({
        status: status === 'all' ? undefined : status,
        page,
        limit,
      })
      if (res.success && res.data) {
        setItems(res.data.items)
        setTotal(res.data.total)
      } else {
        setError(res.error || 'Failed to load registrations')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && token) {
      load()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, page, authLoading, token])

  return (
    <>
      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle>Registrations</CardTitle>
            <CardDescription>Manage student registration submissions</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={status} onValueChange={(v: any) => { setPage(1); setStatus(v) }}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="pending_review">Pending Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={load} disabled={loading}>
              <RefreshCw className="mr-2 h-4 w-4" /> Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-40 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading registrations...
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-40 text-red-500 text-sm">
              {error}
            </div>
          ) : (
            <>
              {items.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-muted-foreground">
                  No registrations found.
                </div>
              ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.id}</TableCell>
                      <TableCell>{r.firstName} {r.lastName}</TableCell>
                      <TableCell>{r.email}</TableCell>
                      <TableCell>{r.phone}</TableCell>
                      <TableCell><Badge variant="secondary">{r.studentType}</Badge></TableCell>
                      <TableCell>{r.studentType === 'existing' ? `${r.currentClass} → ${r.nextClass}` : '-'}</TableCell>
                      <TableCell className="space-x-2">
                        <Badge variant={r.status === 'approved' ? 'default' : r.status === 'rejected' ? 'destructive' : 'secondary'}>
                          {r.status}
                        </Badge>
                        <Button size="sm" variant="outline" onClick={async () => { await apiClient.updateRegistrationStatus(r.id, 'approved'); load(); }} title="Approve">
                          <Check className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={async () => { await apiClient.updateRegistrationStatus(r.id, 'rejected'); load(); }} title="Reject">
                          <X className="h-3 w-3" />
                        </Button>
                      </TableCell>
                      <TableCell className="space-x-2">
                        {new Date(r.submittedAt).toLocaleDateString()}
                        <Dialog open={docOpen && docFor?.id === r.id} onOpenChange={(o) => { if (!o) { setDocOpen(false); setDocItems([]); setDocFor(null); } }}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={async () => {
                                setDocFor(r); setDocOpen(true); setDocLoading(true);
                                const res = await apiClient.listRegistrationDocuments(r.id)
                                if (res.success && res.data) setDocItems(res.data)
                                setDocLoading(false)
                              }}
                            >
                              <FileText className="h-3 w-3 mr-1" /> Docs
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-lg">
                            <DialogHeader>
                              <DialogTitle>Documents for {r.firstName} {r.lastName}</DialogTitle>
                            </DialogHeader>
                            {docLoading ? (
                              <div className="flex items-center justify-center h-40 text-muted-foreground">
                                <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading documents...
                              </div>
                            ) : docItems.length === 0 ? (
                              <div className="text-sm text-muted-foreground">No documents uploaded.</div>
                            ) : (
                              <div className="space-y-2">
                                {docItems.map((d) => (
                                  <div key={d.id} className="flex items-center justify-between border rounded p-2">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4" />
                                      <div className="text-sm">
                                        <div className="font-medium">{d.originalName || 'Document'}</div>
                                        <div className="text-xs text-muted-foreground">{d.mimeType}</div>
                                      </div>
                                    </div>
                                    <a
                                      href={`/${d.filePath}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-sm text-primary underline"
                                    >
                                      View
                                    </a>
                                  </div>
                                ))}
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              )}
              <div className="flex justify-between items-center mt-4 text-sm text-muted-foreground">
                <div>
                  Showing {(page - 1) * limit + 1}-{Math.min(page * limit, total)} of {total}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                  <Button variant="outline" size="sm" disabled={page * limit >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}


