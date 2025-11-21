import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import type { LeaveRequest } from '../../types';
import { formatDate } from '../../utils/date';
import StatusBadge from './StatusBadge';

interface LeaveDetailsModalProps {
  open: boolean;
  leave: LeaveRequest | null;
  title?: string;
  description?: string;
  extraRows?: React.ReactNode;
  footer?: React.ReactNode;
  onClose: () => void;
}

const LeaveDetailsModal: React.FC<LeaveDetailsModalProps> = ({
  open,
  leave,
  title = 'Leave details',
  description = 'Review the details of this request.',
  extraRows,
  footer,
  onClose,
}) => {
  if (!open || !leave) return null;

  return (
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
                <i className="ri-clipboard-line text-blue-600" />
                {title}
              </span>
              <button
                type="button"
                className="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                onClick={onClose}
              >
                <i className="ri-close-line" />
              </button>
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-gray-500">Type</div>
                <div>{leave.type}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Status</div>
                <StatusBadge status={leave.status as any} />
              </div>
              <div>
                <div className="text-xs text-gray-500">Start date</div>
                <div>{formatDate(leave.startDate)}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">End date</div>
                <div>{formatDate(leave.endDate)}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Responded by</div>
                <div>{leave.approvedBy || '—'}</div>
              </div>
            </div>
            {extraRows}
            <div>
              <div className="text-xs text-gray-500 mb-1">Reason</div>
              <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-gray-700 min-h-[44px]">
                {leave.reason || 'No reason provided.'}
              </div>
            </div>
            {leave.rejectionReason && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Rejection reason</div>
                <div className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {leave.rejectionReason}
                </div>
              </div>
            )}
            {footer && <div className="pt-2 flex justify-end gap-2">{footer}</div>}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default LeaveDetailsModal;
