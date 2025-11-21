import { motion } from 'framer-motion';
import { notify } from '../lib/notifications';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import type { LeaveRequest } from '../types';
import { formatDate } from '../utils/date';
import SearchNFilter from '../components/custom/SearchNFilter';
import LeaveDetailsModal from '../components/custom/LeaveDetailsModal';
import ConfirmDialog from '../components/custom/ConfirmDialog';
import StatusBadge from '../components/custom/StatusBadge';
import UserRolePill from '../components/custom/UserRolePill';

const SupervisorLeaves = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkRejectOpen, setBulkRejectOpen] = useState(false);
  const [bulkReasons, setBulkReasons] = useState<Record<number, string>>({});
  const [bulkIndex, setBulkIndex] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'VACATION' | 'COMPENSATION' | 'DAY_OFF'>('ALL');
  const [sortKey, setSortKey] = useState<'applied' | 'start' | 'user' | 'status'>('applied');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | 'USER' | 'SUPERVISOR' | 'ADMIN'>('ALL');
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await api.get<LeaveRequest[]>('/leaves/all');
      setLeaves(response.data);
    } catch (error) {
      console.error('Failed to fetch leaves', error);
      notify.error('Failed to fetch leaves');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const pendingIds = leaves.filter((l) => l.status === 'PENDING').map((l) => l.id);
    if (selectedIds.length === pendingIds.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pendingIds);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(
        selectedIds.map((id) => api.put(`/leaves/${id}/status`, { status: 'APPROVED' }))
      );
      notify.success('Selected requests approved');
      setSelectedIds([]);
      fetchLeaves();
    } catch (error) {
      console.error(error);
      notify.error('Failed to approve selected');
    }
  };

  const openBulkReject = () => {
    if (selectedIds.length === 0) return;
    setBulkReasons({});
    setBulkIndex(0);
    setBulkRejectOpen(true);
  };

  const handleBulkRejectConfirm = async () => {
    try {
      await Promise.all(
        selectedIds.map((id) =>
          api.put(`/leaves/${id}/status`, {
            status: 'REJECTED',
            reason: bulkReasons[id] || '',
          })
        )
      );
      notify.success('Selected requests rejected');
      setSelectedIds([]);
      setBulkRejectOpen(false);
      fetchLeaves();
    } catch (error) {
      console.error(error);
      notify.error('Failed to reject selected');
    }
  };

  type LeaveWithRole = LeaveRequest & {
    role?: 'USER' | 'SUPERVISOR' | 'ADMIN';
    userRole?: 'USER' | 'SUPERVISOR' | 'ADMIN';
  };

  const filteredLeaves = useMemo(() => {
    // use the original order from the API as the applied-date order
    const indexMap = new Map(leaves.map((l, i) => [l.id, i]));

    let list: LeaveWithRole[] = [...leaves] as LeaveWithRole[];

    if (statusFilter !== 'ALL') {
      list = list.filter((l) => l.status === statusFilter);
    }
    if (typeFilter !== 'ALL') {
      list = list.filter((l) => l.type === typeFilter);
    }
    if (userRoleFilter !== 'ALL') {
      list = list.filter(
        (l) => (l.role ?? l.userRole) === userRoleFilter,
      );
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((l) =>
        l.username.toLowerCase().includes(q) ||
        (l.reason ?? '').toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (sortKey === 'applied') {
        const aIdx = indexMap.get(a.id) ?? 0;
        const bIdx = indexMap.get(b.id) ?? 0;
        return sortDir === 'asc' ? aIdx - bIdx : bIdx - aIdx;
      }
      if (sortKey === 'start') {
        const aTime = new Date(a.startDate).getTime();
        const bTime = new Date(b.startDate).getTime();
        return sortDir === 'asc' ? aTime - bTime : bTime - aTime;
      }
      if (sortKey === 'user') {
        const cmp = a.username.localeCompare(b.username);
        return sortDir === 'asc' ? cmp : -cmp;
      }
      if (sortKey === 'status') {
        const order: Record<string, number> = { PENDING: 0, APPROVED: 1, REJECTED: 2 };
        const cmp = (order[a.status] ?? 9) - (order[b.status] ?? 9);
        return sortDir === 'asc' ? cmp : -cmp;
      }
      return 0;
    });

    return list;
  }, [leaves, search, statusFilter, typeFilter, userRoleFilter, sortKey, sortDir]);

  const handleStatusChange = async (id: number, status: 'APPROVED' | 'REJECTED', reason = '') => {
    try {
      await api.put(`/leaves/${id}/status`, { status, reason });
      notify.success(`Request ${status.toLowerCase()}`);
      fetchLeaves();
    } catch (error) {
      console.error(error);
      notify.error('Failed to update status');
    }
  };

  const openRejectDialog = (id: number) => {
    setRejectId(id);
    setRejectReason('');
    setRejectDialogOpen(true);
  };

  const confirmReject = async () => {
    if (!rejectId) return;
    await handleStatusChange(rejectId, 'REJECTED', rejectReason);
    setRejectDialogOpen(false);
    setRejectId(null);
    setRejectReason('');
  };

  const downloadReport = async () => {
    try {
      const response = await api.get('/leaves/report', {
        params: {
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          type: typeFilter !== 'ALL' ? typeFilter : undefined,
          role: userRoleFilter !== 'ALL' ? userRoleFilter : undefined,
          search: search || undefined,
        },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'leaves_report.xlsx');
      document.body.appendChild(link);
      link.click();
      notify.success('Report exported');
    } catch (error) {
      console.error(error);
      notify.error('Failed to download report');
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
          <i className="ri-task-line text-blue-600" />
          Manage Leaves
        </h1>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={filteredLeaves.length === 0}
            className="inline-flex items-center gap-1 cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition disabled:opacity-40"
            onClick={downloadReport}
          >
            <i className="ri-file-excel-2-line" /> Export
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="text-base">All Requests</CardTitle>
              <CardDescription>Filter, search, and act on pending requests.</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center gap-2 ml-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={selectedIds.length === 0}
                  className="inline-flex items-center gap-1 cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition disabled:opacity-40"
                  onClick={handleBulkApprove}
                >
                  <i className="ri-check-double-line" /> Approve selected
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={selectedIds.length === 0}
                  className="inline-flex items-center gap-1 cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition disabled:opacity-40"
                  onClick={openBulkReject}
                >
                  <i className="ri-close-circle-line" /> Reject selected
                </Button>
              </div>
            </div>
          </div>
          <SearchNFilter
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            sortKey={sortKey}
            onSortKeyChange={(v) =>
              setSortKey(v as 'applied' | 'start' | 'user' | 'status')
            }
            sortDir={sortDir}
            onSortDirChange={setSortDir}
            searchPlaceholder="Search by user or reason"
            showUserRoleFilter
            userRoleFilter={userRoleFilter}
            onUserRoleFilterChange={setUserRoleFilter}
          />
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-4 md:mx-0">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead>
                  <input
                    type="checkbox"
                    checked={selectedIds.length === leaves.length && leaves.length > 0}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 sm:h-5 sm:w-5 accent-blue-600 cursor-pointer"
                  />
                </TableHead>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Responded by</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeaves.map((leave) => (
                <motion.tr
                  key={leave.id}
                  whileHover={{ backgroundColor: 'rgba(15,23,42,0.03)' }}
                  transition={{ duration: 0.15 }}
                  className="border-b cursor-pointer"
                  onClick={() => {
                    setSelectedLeave(leave);
                    setDetailModalOpen(true);
                  }}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {leave.status === 'PENDING' ? (
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(leave.id)}
                        onChange={() => toggleSelect(leave.id)}
                        className="h-4 w-4 sm:h-5 sm:w-5 accent-blue-600 cursor-pointer"
                      />
                    ) : (
                      <span className="text-[10px] text-gray-400">—</span>
                    )}

      <ConfirmDialog
        open={rejectDialogOpen}
        title="Reject leave request"
        description="Optionally provide a reason for rejecting this request. The reason will be included in the notification sent to the employee."
        confirmLabel="Reject"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={confirmReject}
        onCancel={() => {
          setRejectDialogOpen(false);
          setRejectId(null);
          setRejectReason('');
        }}
      >
        <div className="space-y-1">
          <div className="text-xs text-gray-500">Rejection reason</div>
          <textarea
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
      </ConfirmDialog>
                  </TableCell>
                  <TableCell className="font-medium">{leave.username}</TableCell>
                  <TableCell>
                    <UserRolePill
                      role={(leave as LeaveWithRole).role ?? (leave as LeaveWithRole).userRole}
                    />
                  </TableCell>
                  <TableCell>{leave.type}</TableCell>
                  <TableCell>
                    {(() => {
                      const start = new Date(leave.startDate);
                      const end = new Date(leave.endDate);
                      const diffMs = end.getTime() - start.getTime();
                      const days = diffMs >= 0 ? diffMs / (1000 * 60 * 60 * 24) + 1 : 0;
                      const displayDays = Math.round(days);
                      return (
                        <>
                          <div className="flex items-center justify-between w-110">                   
                            {formatDate(leave.startDate)} - {formatDate(leave.endDate)} 
                            <Badge className="ml-3 w-20 bg-slate-100 text-slate-700 border-slate-200">
                              {displayDays} days
                            </Badge>
                          </div>
                        </>
                      );
                    })()}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={leave.status} />
                  </TableCell>
                  <TableCell className="text-gray-700 text-sm">{leave.approvedBy || '—'}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {leave.status === 'PENDING' ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                          onClick={() => handleStatusChange(leave.id, 'APPROVED')}
                        >
                          <i className="ri-check-line mr-1" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                          onClick={() => openRejectDialog(leave.id)}
                        >
                          <i className="ri-close-line mr-1" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">No actions available</span>
                    )}
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      <LeaveDetailsModal
        open={detailModalOpen}
        leave={selectedLeave}
        title="Leave details"
        description="Review and act on this request."
        extraRows={
          selectedLeave && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-gray-500">User</div>
                <div className="font-medium flex items-center gap-1">
                  <i className="ri-user-3-line text-gray-400" /> {selectedLeave.username}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Role</div>
                <UserRolePill
                  role={
                    (selectedLeave as LeaveWithRole).role ??
                    (selectedLeave as LeaveWithRole).userRole
                  }
                />
              </div>
            </div>
          )
        }
        footer={
          selectedLeave?.status === 'PENDING' ? (
            <>
              <Button
                size="sm"
                variant="outline"
                className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition inline-flex items-center gap-1"
                onClick={() => selectedLeave && handleStatusChange(selectedLeave.id, 'APPROVED')}
              >
                <i className="ri-check-line" /> Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition inline-flex items-center gap-1"
                onClick={() => selectedLeave && openRejectDialog(selectedLeave.id)}
              >
                <i className="ri-close-line" /> Reject
              </Button>
            </>
          ) : undefined
        }
        onClose={() => {
          setDetailModalOpen(false);
          setSelectedLeave(null);
        }}
      />

      {bulkRejectOpen && selectedIds.length > 0 && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-lg px-4"
          >
            <Card className="shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <i className="ri-list-unordered text-blue-600" />
                    Reject selected requests
                  </span>
                  <button
                    type="button"
                    className="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                    onClick={() => setBulkRejectOpen(false)}
                  >
                    <i className="ri-close-line" />
                  </button>
                </CardTitle>
                <CardDescription>
                  Step {bulkIndex + 1} of {selectedIds.length}: provide a reason.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                {(() => {
                  const currentId = selectedIds[bulkIndex];
                  const current = leaves.find((l) => l.id === currentId);
                  if (!current) return null;
                  return (
                    <>
                      <div className="space-y-1">
                        <div className="text-xs text-gray-500">Request</div>
                        <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-gray-700">
                          {current.username} · {formatDate(current.startDate)} – {formatDate(current.endDate)} ({current.type})
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs text-gray-500">Rejection reason</div>
                        <textarea
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          rows={3}
                          value={bulkReasons[currentId] || ''}
                          onChange={(e) =>
                            setBulkReasons((prev) => ({ ...prev, [currentId]: e.target.value }))
                          }
                        />
                      </div>
                    </>
                  );
                })()}
                <div className="flex justify-between pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={bulkIndex === 0}
                    className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition disabled:opacity-40"
                    onClick={() => setBulkIndex((i) => Math.max(0, i - 1))}
                  >
                    <i className="ri-arrow-left-s-line" /> Previous
                  </Button>
                  <div className="flex gap-2">
                    {bulkIndex < selectedIds.length - 1 ? (
                      <Button
                        type="button"
                        size="sm"
                        className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                        onClick={() => setBulkIndex((i) => Math.min(selectedIds.length - 1, i + 1))}
                      >
                        Next <i className="ri-arrow-right-s-line" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition inline-flex items-center gap-1"
                        onClick={handleBulkRejectConfirm}
                      >
                        <i className="ri-close-circle-line" /> Confirm reject
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default SupervisorLeaves;
