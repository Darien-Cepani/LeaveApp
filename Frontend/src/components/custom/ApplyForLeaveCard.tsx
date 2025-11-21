import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface ApplyForLeaveCardProps {
  startDate: string;
  endDate: string;
  type: 'VACATION' | 'COMPENSATION' | 'DAY_OFF';
  reason: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onTypeChange: (value: 'VACATION' | 'COMPENSATION' | 'DAY_OFF') => void;
  onReasonChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
}

const ApplyForLeaveCard: React.FC<ApplyForLeaveCardProps> = ({
  startDate,
  endDate,
  type,
  reason,
  onStartChange,
  onEndChange,
  onTypeChange,
  onReasonChange,
  onSubmit,
  submitting,
}) => {
  return (
    <Card className="border-border flex-1 h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-md font-semibold flex items-center gap-2">
          <i className="ri-ticket-line text-blue-500" />
          Apply for Leave
        </CardTitle>
        <CardDescription>Request time off quickly</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              required
              value={startDate}
              onChange={(e) => onStartChange(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              required
              value={endDate}
              onChange={(e) => onEndChange(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select
              id="type"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={type}
              onChange={(e) =>
                onTypeChange(
                  e.target.value as 'VACATION' | 'COMPENSATION' | 'DAY_OFF',
                )
              }
            >
              <option value="VACATION">Vacation</option>
              <option value="COMPENSATION">Compensation</option>
              <option value="DAY_OFF">Day off</option>
            </select>
          </div>
          <div className="sm:col-span-3 space-y-2">
            <Label htmlFor="reason">Reason / Justification</Label>
            <textarea
              id="reason"
              rows={2}
              className="w-full rounded-md border border-input bg-background p-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Explain briefly why you need this time off"
            />
          </div>
          <div className="sm:col-span-3">
            <Button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2"
            >
              {submitting ? (
                <i className="ri-loader-4-line animate-spin" />
              ) : (
                <i className="ri-send-plane-2-line" />
              )}
              {submitting ? 'Sending' : 'Apply for Leave'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ApplyForLeaveCard;
