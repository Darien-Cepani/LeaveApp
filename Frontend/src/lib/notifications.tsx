import { toast } from 'sonner';
import type { ReactNode } from 'react';

const defaultSuccessIcon = <i className="ri-checkbox-circle-line text-emerald-500" />;
const defaultErrorIcon = <i className="ri-error-warning-line text-red-500" />;
const defaultInfoIcon = <i className="ri-information-line text-sky-500" />;

interface NotifyOptions {
  description?: string;
  icon?: ReactNode;
}

export const notify = {
  success(message: string, options?: NotifyOptions) {
    return toast.success(message, {
      description: options?.description,
      icon: options?.icon ?? defaultSuccessIcon,
    });
  },
  error(message: string, options?: NotifyOptions) {
    return toast.error(message, {
      description: options?.description,
      icon: options?.icon ?? defaultErrorIcon,
    });
  },
  info(message: string, options?: NotifyOptions) {
    return toast(message, {
      description: options?.description,
      icon: options?.icon ?? defaultInfoIcon,
    });
  },
};
