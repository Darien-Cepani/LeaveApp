import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import StatusBadge from '../components/custom/StatusBadge';
import { formatDate, formatDateTime } from '../utils/date';
import { notify } from '../lib/notifications';

interface ReportExport {
  id: number;
  createdAt: string;
  periodStart: string | null;
  periodEnd: string | null;
  totalApplications: number;
  approvedCount: number;
  rejectedCount: number;
  pendingCount: number;
  exportedBy: string | null;
}

const Reports = () => {
  const [reports, setReports] = useState<ReportExport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get<ReportExport[]>('/reports');
        setReports(res.data);
      } catch (e) {
        console.error('Failed to fetch reports', e);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleDownload = async (id: number) => {
    try {
      const response = await api.get(`/reports/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leaves_report_${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      notify.success('Report download started');
    } catch (error) {
      console.error('Failed to download report', error);
      notify.error('Failed to download report');
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
          <i className="ri-bar-chart-2-line text-blue-600" />
          Reports
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Export history</CardTitle>
          <CardDescription>Download previous leave reports with their original data snapshots.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-4 md:mx-0">
            <Table className="min-w-[820px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Exported at</TableHead>
                  <TableHead>Exported by</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Total applications</TableHead>
                  <TableHead>Breakdown</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{formatDateTime(r.createdAt)}</TableCell>
                    <TableCell>{r.exportedBy ?? '-'}</TableCell>
                    <TableCell>
                      {formatDate(r.periodStart)} – {formatDate(r.periodEnd)}
                    </TableCell>
                    <TableCell>{r.totalApplications}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <div className="flex items-center gap-1">
                          <StatusBadge status="APPROVED">{r.approvedCount} APPROVED</StatusBadge>
                        </div>
                        <div className="flex items-center gap-1">
                          <StatusBadge status="REJECTED">{r.rejectedCount} REJECTED</StatusBadge>
                        </div>
                        <div className="flex items-center gap-1">
                          <StatusBadge status="PENDING">{r.pendingCount} PENDING</StatusBadge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="inline-flex items-center gap-2"
                        onClick={() => handleDownload(r.id)}
                      >
                        <i className="ri-download-2-line" />
                        Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {reports.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-sm text-gray-500">
                      No reports generated yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default Reports;
