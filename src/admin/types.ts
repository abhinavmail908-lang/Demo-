export type AdminSectionId =
  | 'overview'
  | 'menu'
  | 'categories'
  | 'gallery'
  | 'info'
  | 'hours'
  | 'promotions'
  | 'reviews'
  | 'appearance'
  | 'preview'
  | 'settings';

export type ToastTone = 'success' | 'error' | 'info';

export interface AdminToast {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

export type NotifyFn = (
  title: string,
  tone?: ToastTone,
  description?: string
) => void;
