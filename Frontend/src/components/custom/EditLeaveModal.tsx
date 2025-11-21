import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface EditLeaveModalProps {
  open: boolean;
  startDate: string;
  endDate: string;
  type: 'VACATION' | 'COMPENSATION' | 'DAY_OFF';
  reason: string;
  submitting: boolean;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onTypeChange: (value: 'VACATION' | 'COMPENSATION' | 'DAY_OFF') => void;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const EditLeaveModal: React.FC<EditLeaveModalProps> = ({
  open,
  startDate,
  endDate,
  type,
  reason,
  submitting,
  onStartChange,
  onEndChange,
  onTypeChange,
  onReasonChange,
  onClose,
  onSubmit,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg px-4"
      >
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span>Edit Leave Request</span>
              <button
                type="button"
                className="text-xs text-gray-500 hover:text-gray-700"
                onClick={onClose}
              >
                <i className="ri-close-line" />
              </button>
            </CardTitle>
            <CardDescription>
              Update the dates, type or reason for your pending request.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-startDate">Start Date</Label>
                <Input
                  id="edit-startDate"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => onStartChange(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-endDate">End Date</Label>
                <Input
                  id="edit-endDate"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => onEndChange(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-type">Type</Label>
                <select
                  id="edit-type"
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
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="edit-reason">Reason / Justification</Label>
                <textarea
                  id="edit-reason"
                  rows={3}
                  className="w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={reason}
                  onChange={(e) => onReasonChange(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2"
                >
                  {submitting ? (
                    <i className="ri-loader-4-line animate-spin" />
                  ) : (
                    <i className="ri-save-3-line" />
                  )}
                  {submitting ? 'Saving' : 'Save changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default EditLeaveModal;
