import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import type { LeaveRequest, LeaveSummary } from '../types';
import { notify } from '../lib/notifications';
import { formatDate } from '../utils/date';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import SummaryCard from '../components/custom/SummaryCard';
import ApplyForLeaveCard from '../components/custom/ApplyForLeaveCard';
import SearchNFilter from '../components/custom/SearchNFilter';
import EditLeaveModal from '../components/custom/EditLeaveModal';
import LeaveDetailsModal from '../components/custom/LeaveDetailsModal';
import ConfirmDialog from '../components/custom/ConfirmDialog';

const Dashboard = () => {
    const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
    const [summary, setSummary] = useState<LeaveSummary | null>(null);
    const [loading, setLoading] = useState(true);
    // inline apply form
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [type, setType] = useState<'VACATION' | 'COMPENSATION' | 'DAY_OFF'>('VACATION');
    const [reason, setReason] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
    const [mySearch, setMySearch] = useState('');
    const [myStatusFilter, setMyStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
    const [myTypeFilter, setMyTypeFilter] = useState<'ALL' | 'VACATION' | 'COMPENSATION' | 'DAY_OFF'>('ALL');
    const [mySortKey, setMySortKey] = useState<'applied' | 'start' | 'status' | 'type'>('applied');
    const [mySortDir, setMySortDir] = useState<'asc' | 'desc'>('desc');
    const [submitting, setSubmitting] = useState(false);
    const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
    const [withdrawId, setWithdrawId] = useState<number | null>(null);

    useEffect(() => {
        const fetchLeaves = async () => {
            try {
                const [leavesRes, summaryRes] = await Promise.all([
                  api.get<LeaveRequest[]>('/leaves/my'),
                  api.get<LeaveSummary>('/leaves/summary'),
                ]);
                setLeaves(leavesRes.data);
                setSummary(summaryRes.data);
            } catch (error) {
                console.error("Failed to fetch leaves", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaves();
    }, []);

    const confirmWithdraw = async () => {
      if (!withdrawId) return;
      try {
        await api.delete(`/leaves/${withdrawId}`);
        notify.success('Request withdrawn');
        const res = await api.get<LeaveRequest[]>('/leaves/my');
        setLeaves(res.data);
      } catch (err) {
        console.error(err);
        notify.error('Failed to withdraw request');
      } finally {
        setWithdrawDialogOpen(false);
        setWithdrawId(null);
      }
    };

    const filteredMyLeaves = useMemo(() => {
      // use the original order from the API as the applied-date order
      const indexMap = new Map(leaves.map((l, i) => [l.id, i]));

      let list = [...leaves];

      if (myStatusFilter !== 'ALL') {
        list = list.filter((l) => l.status === myStatusFilter);
      }
      if (myTypeFilter !== 'ALL') {
        list = list.filter((l) => l.type === myTypeFilter);
      }
      if (mySearch.trim()) {
        const q = mySearch.trim().toLowerCase();
        list = list.filter((l) =>
          (l.reason ?? '').toLowerCase().includes(q) ||
          (l.rejectionReason ?? '').toLowerCase().includes(q) ||
          l.type.toLowerCase().includes(q) ||
          l.status.toLowerCase().includes(q)
        );
      }

      list.sort((a, b) => {
        if (mySortKey === 'applied') {
          const aIdx = indexMap.get(a.id) ?? 0;
          const bIdx = indexMap.get(b.id) ?? 0;
          return mySortDir === 'asc' ? aIdx - bIdx : bIdx - aIdx;
        }
        if (mySortKey === 'start') {
          const aTime = new Date(a.startDate).getTime();
          const bTime = new Date(b.startDate).getTime();
          return mySortDir === 'asc' ? aTime - bTime : bTime - aTime;
        }
        if (mySortKey === 'status') {
          const order: Record<string, number> = { PENDING: 0, APPROVED: 1, REJECTED: 2 };
          const cmp = (order[a.status] ?? 9) - (order[b.status] ?? 9);
          return mySortDir === 'asc' ? cmp : -cmp;
        }
        if (mySortKey === 'type') {
          const cmp = a.type.localeCompare(b.type);
          return mySortDir === 'asc' ? cmp : -cmp;
        }
        return 0;
      });

      return list;
    }, [leaves, mySearch, myStatusFilter, myTypeFilter, mySortKey, mySortDir]);

    if (loading) return <div className="p-4">Loading...</div>;

    const submitLeave = async (e: FormEvent) => {
      e.preventDefault();

      // prevent applying for more days than remaining allocation from summary
      if (summary) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffMs = end.getTime() - start.getTime();
        const days = diffMs >= 0 ? diffMs / (1000 * 60 * 60 * 24) + 1 : 0;
        const requestedDays = Math.round(days);
        if (requestedDays > summary.remainingDays) {
          notify.error(
            `You only have ${summary.remainingDays} day(s) remaining. Reduce the requested days before applying.`,
          );
          return;
        }
      }

      setSubmitting(true);
      try {
        if (editingId) {
          await api.put(`/leaves/${editingId}`, { startDate, endDate, type, reason });
          notify.success('Leave request updated');
        } else {
          await api.post('/leaves', { startDate, endDate, type, reason });
          notify.success('Leave request submitted');
        }
        setStartDate('');
        setEndDate('');
        setType('VACATION');
        setReason('');
        setEditingId(null);
        setEditModalOpen(false);
        // refresh list
        const res = await api.get<LeaveRequest[]>('/leaves/my');
        setLeaves(res.data);
      } catch (err: unknown) {
        let msg = 'Failed to submit request';
        if (typeof err === 'object' && err !== null && 'response' in err) {
          const anyErr = err as { response?: { data?: unknown } };
          if (anyErr.response?.data) msg = String(anyErr.response.data);
        }
        notify.error(msg);
      } finally {
        setSubmitting(false);
      }
    };

    return (
        <motion.div className="space-y-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="space-y-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                    <i className="ri-calendar-event-line text-blue-600" />
                    My Leaves
                  </h1>
              </div>
            </div>
          <div className="flex flex-col flex-1 md:h-88 gap-6 md:flex-row md:items-stretch md:justify-center">
          
          {summary && (
            <SummaryCard summary={summary} leaves={leaves} />
          )}

          <ApplyForLeaveCard
            startDate={startDate}
            endDate={endDate}
            type={type}
            reason={reason}
            onStartChange={setStartDate}
            onEndChange={setEndDate}
            onTypeChange={setType}
            onReasonChange={setReason}
            onSubmit={submitLeave}
            submitting={submitting}
          />
            
          </div>
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-center">

            <Card className="w-full">
              <CardHeader>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <CardTitle className="text-md font-semibold flex items-center gap-2">
                      <i className="ri-history-line text-blue-500" />
                      My Leaves
                    </CardTitle>
                    <CardDescription>Your submitted leave requests</CardDescription>
                  </div>
                  <SearchNFilter
                    search={mySearch}
                    onSearchChange={setMySearch}
                    statusFilter={myStatusFilter}
                    onStatusFilterChange={setMyStatusFilter}
                    typeFilter={myTypeFilter}
                    onTypeFilterChange={setMyTypeFilter}
                    sortKey={mySortKey}
                    onSortKeyChange={(v) =>
                      setMySortKey(v as 'applied' | 'start' | 'status' | 'type')
                    }
                    sortDir={mySortDir}
                    onSortDirChange={setMySortDir}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto -mx-4 md:mx-0">
                <Table className="min-w-[640px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Responded by</TableHead>
                      <TableHead>Your reason</TableHead>
                      <TableHead>Reason (if rejected)</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMyLeaves.map((leave) => (
                      <TableRow
                        key={leave.id}
                        className="cursor-pointer hover:bg-slate-50/80 transition-colors"
                        onClick={() => {
                          setSelectedLeave(leave);
                          setDetailModalOpen(true);
                        }}
                      >
                        <TableCell className="font-medium">
                          <span className={`${
                            leave.type === 'VACATION'
                              ? 'text-blue-600'
                              : leave.type === 'COMPENSATION'
                              ? 'text-yellow-600'
                              : leave.type === 'DAY_OFF'
                              ? 'text-green-600'
                              : ''
                          }`}>{leave.type}</span>
                        </TableCell>
                        <TableCell>{formatDate(leave.startDate)}</TableCell>
                        <TableCell>{formatDate(leave.endDate)}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              leave.status === 'APPROVED'
                                ? 'bg-green-100 text-green-700 border-green-200'
                                : leave.status === 'REJECTED'
                                ? 'bg-red-100 text-red-700 border-red-200'
                                : 'bg-orange-100 text-orange-700 border-orange-200'
                            }
                          >
                            {leave.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-700 text-sm">{leave.approvedBy || '—'}</TableCell>
                        <TableCell className="text-gray-600 text-sm max-w-xs truncate" title={leave.reason || ''}>
                          {leave.reason || '—'}
                        </TableCell>
                        <TableCell className="text-gray-500" onClick={(e) => e.stopPropagation()}>
                          {leave.rejectionReason ? (
                            <button
                              type="button"
                              className="text-xs inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-red-700 hover:bg-red-50 active:scale-95 cursor-pointer transition"
                              onClick={() => {
                                setSelectedLeave(leave);
                                setDetailModalOpen(true);
                              }}
                            >
                              <i className="ri-error-warning-line" /> View reason
                            </button>
                          ) : (
                            <span>-</span>
                          )}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          {leave.status === 'PENDING' ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                className="text-xs inline-flex items-center gap-1 rounded border border-gray-300 px-2 py-1 text-gray-700 hover:bg-gray-50 active:scale-95 cursor-pointer transition"
                                onClick={() => {
                                  setEditingId(leave.id);
                                  setStartDate(leave.startDate);
                                  setEndDate(leave.endDate);
                                  setType(leave.type);
                                  setReason(leave.reason || '');
                                  setEditModalOpen(true);
                                }}
                              >
                                <i className="ri-edit-line" /> Edit
                              </button>
                              <button
                                type="button"
                                className="text-xs inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-red-700 hover:bg-red-50 active:scale-95 cursor-pointer transition"
                                onClick={() => {
                                  setWithdrawId(leave.id);
                                  setWithdrawDialogOpen(true);
                                }}
                              >
                                <i className="ri-close-circle-line" /> Withdraw
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredMyLeaves.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-sm text-gray-500">No leave requests found.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                </div>
              </CardContent>
            </Card>
            </div>

            <EditLeaveModal
              open={editModalOpen}
              startDate={startDate}
              endDate={endDate}
              type={type}
              reason={reason}
              submitting={submitting}
              onStartChange={setStartDate}
              onEndChange={setEndDate}
              onTypeChange={setType}
              onReasonChange={setReason}
              onClose={() => {
                setEditModalOpen(false);
                setEditingId(null);
              }}
              onSubmit={submitLeave}
            />
            <LeaveDetailsModal
              open={detailModalOpen}
              leave={selectedLeave}
              onClose={() => {
                setDetailModalOpen(false);
                setSelectedLeave(null);
              }}
              footer={
                selectedLeave?.status === 'PENDING' ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      className="inline-flex items-center gap-1 cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                      onClick={() => {
                        if (!selectedLeave) return;
                        setEditingId(selectedLeave.id);
                        setStartDate(selectedLeave.startDate);
                        setEndDate(selectedLeave.endDate);
                        setType(selectedLeave.type);
                        setReason(selectedLeave.reason || '');
                        setEditModalOpen(true);
                        setDetailModalOpen(false);
                      }}
                    >
                      <i className="ri-edit-line" /> Edit
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      className="inline-flex items-center gap-1 cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                      onClick={() => {
                        if (!selectedLeave) return;
                        setWithdrawId(selectedLeave.id);
                        setDetailModalOpen(false);
                        setWithdrawDialogOpen(true);
                      }}
                    >
                      <i className="ri-close-circle-line" /> Withdraw
                    </Button>
                  </>
                ) : undefined
              }
            />

            <ConfirmDialog
              open={withdrawDialogOpen}
              title="Withdraw leave request"
              description="Are you sure you want to withdraw this pending leave request?"
              confirmLabel="Withdraw"
              cancelLabel="Cancel"
              variant="destructive"
              onConfirm={confirmWithdraw}
              onCancel={() => {
                setWithdrawDialogOpen(false);
                setWithdrawId(null);
              }}
            />

        </motion.div>
    );
};

export default Dashboard;
