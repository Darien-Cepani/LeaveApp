export interface User {
    id: number;
    username: string;
    email: string;
    role: 'USER' | 'SUPERVISOR' | 'ADMIN';
    joinDate: string;
}

export interface LeaveRequest {
    id: number;
    userId: number;
    username: string;
    startDate: string;
    endDate: string;
    type: 'VACATION' | 'COMPENSATION' | 'DAY_OFF';
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    role?: 'USER' | 'SUPERVISOR' | 'ADMIN';
    reason?: string;
    rejectionReason?: string;
    approvedBy?: string;
}

export interface AuthResponse {
    token: string;
    role: string;
}

export interface LeaveSummary {
    annualAllowance: number;
    usedDays: number;
    remainingDays: number;
    periodStart: string | null;
    periodEnd: string | null;
    nextLeaveStart: string | null;
    nextLeaveEnd: string | null;
}
