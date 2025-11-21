import React, { useMemo } from 'react';
import type { LeaveRequest, LeaveSummary } from '../../types';
import { formatDate } from '../../utils/date';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';

interface SummaryCardProps {
  summary: LeaveSummary;
  leaves: LeaveRequest[];
}

const SummaryCard: React.FC<SummaryCardProps> = ({ summary, leaves }) => {
  const { upcomingApproved, currentApproved, allowanceFinished } = useMemo(() => {
    const today = new Date();
    const approved = leaves.filter((l) => l.status === 'APPROVED');

    const mapWithDates = (l: LeaveRequest) => ({
      ...l,
      start: new Date(l.startDate),
      end: new Date(l.endDate),
    });

    const upcoming = approved
      .map(mapWithDates)
      .filter((l) => l.start > today)
      .sort((a, b) => a.start.getTime() - b.start.getTime())[0];

    const current = approved
      .map(mapWithDates)
      .find((l) => l.start <= today && l.end >= today);

    const allowanceDone =
      summary.remainingDays !== undefined && summary.remainingDays <= 0;

    return {
      upcomingApproved: upcoming,
      currentApproved: current,
      allowanceFinished: allowanceDone,
    };
  }, [leaves, summary]);
  const today = new Date();

  return (
    <Card className="border-border flex-1 h-full bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-md font-semibold flex items-center gap-2">
          <i className="ri-rest-time-line text-blue-500" />
          Time off summary
        </CardTitle>
        <CardDescription className="text-xs flex items-center gap-1 text-gray-500">
          <i className="ri-calendar-line text-[13px]" />
          Period {formatDate(summary.periodStart)} - {formatDate(summary.periodEnd)}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-0 text-sm">
        
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Remaining days</span>
              <i className="ri-sun-line text-yellow-500" />
            </div>
            <div className="mt-1 text-xl font-semibold text-gray-900">
              {summary.remainingDays}
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Used / Allowance</span>
              <i className="ri-wallet-line text-blue-500" />
            </div>
            <div className="mt-1 text-xl font-semibold text-gray-900">
              {summary.usedDays} / {summary.annualAllowance}
            </div>
          </div>
        </div>
        
        {currentApproved && (() => {
          const end = new Date(currentApproved.endDate);
          const timeDiff = end.getTime() - today.getTime();
          const rawDaysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;
          const daysLeft = Math.max(rawDaysLeft, 0);
          const bgClass =
            daysLeft <= 1
              ? 'bg-red-50 border-red-100 text-red-700'
              : daysLeft <= 4
              ? 'bg-orange-50 border-orange-100 text-orange-700'
              : 'bg-emerald-50 border-emerald-100 text-emerald-700';

          return (
            <div
              className={`mt-2 rounded-lg border px-3 py-3 text-xs flex flex-col gap-1 shadow-sm ${bgClass}`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <i className="ri-flight-takeoff-line text-[16px]" />
                  <span className="text-sm font-semibold uppercase tracking-wide">
                    Active Leave
                  </span>
                </div>
                <span className="text-xs font-semibold">
                  {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
                </span>
              </div>
              <div className="text-[11px] text-gray-600">
                From {formatDate(currentApproved.startDate)} to{' '}
                {formatDate(currentApproved.endDate)}
              </div>
            </div>
          );
        })()}

        {upcomingApproved && (
          <div className="rounded-lg border border-slate-100 bg-white px-3 py-2">
            <div className="flex items-center gap-2 text-md font-medium text-blue-500 mb-1">
              <i className="ri-time-line text-[14px] text-blue-500" />
              Next time off
            </div>
            <div className="text-md text-gray-700 leading-relaxed">
              {(() => {
                const daysUntil = Math.ceil(
                  (new Date(upcomingApproved.startDate).getTime() - today.getTime()) /
                    (1000 * 60 * 60 * 24)
                );
                return `${daysUntil} day${daysUntil !== 1 ? 's' : ''} until your approved leave from ${formatDate(
                  upcomingApproved.startDate,
                )} to ${formatDate(upcomingApproved.endDate)} starts.`;
              })()}
            </div>
          </div>
        )}

        {allowanceFinished && !currentApproved && !upcomingApproved && (
          <div className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Your allowance is used up. You can still request extra only by asking your supervisor.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SummaryCard;
