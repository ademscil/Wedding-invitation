import { toast } from 'sonner';

/**
 * Standardized editorial notification facade wrapping Sonner so every
 * feedback message across dashboard, admin, and CRUD forms shares uniform
 * behavior and duration.
 */
export const notify = {
  success: (message: string, description?: string) =>
    toast.success(message, { description, duration: 3500 }),
  error: (message: string, description?: string) =>
    toast.error(message, { description, duration: 5000 }),
  info: (message: string, description?: string) =>
    toast.info(message, { description, duration: 3500 }),
  warning: (message: string, description?: string) =>
    toast.warning(message, { description, duration: 4000 }),
};
