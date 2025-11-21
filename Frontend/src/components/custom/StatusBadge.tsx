import React, { type ReactNode } from 'react';
import { Badge } from '../ui/badge';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

interface StatusBadgeProps {
  status: LeaveStatus;
  children?: ReactNode;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, children }) => {
  let className = 'bg-orange-100 text-orange-700 border-orange-200';
  if (status === 'APPROVED') {
    className = 'bg-green-100 text-green-700 border-green-200';
  } else if (status === 'REJECTED') {
    className = 'bg-red-100 text-red-700 border-red-200';
  }
  return <Badge className={className}>{children ?? status}</Badge>;
};

export default StatusBadge;
