import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import type { ReactNode } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive';
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  children?: ReactNode;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  loading,
  onConfirm,
  onCancel,
  children,
}) => {
  if (!open) return null;

  const handleBackdropClick = () => {
    onCancel();
  };

  const handleContentClick: React.MouseEventHandler<HTMLDivElement> = (event) => {
    event.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40"
      onClick={handleBackdropClick}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 6 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg px-4"
        onClick={handleContentClick}
      >
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <i className="ri-alert-line text-red-500" />
                {title}
              </span>
              <button
                type="button"
                className="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                onClick={onCancel}
              >
                <i className="ri-close-line" />
              </button>
            </CardTitle>
            {description && (
                          <CardDescription className="text-xs text-gray-500 wrap-break-words whitespace-normal">
              {description}
            </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {children}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                onClick={onCancel}
                disabled={loading}
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={variant === 'destructive' ? 'destructive' : 'default'}
                className="inline-flex items-center gap-1 cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? (
                  <i className="ri-loader-4-line animate-spin" />
                ) : (
                  <i className="ri-check-line" />
                )}
                {confirmLabel}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ConfirmDialog;
