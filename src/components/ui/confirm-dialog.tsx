import { useEffect, useRef, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';

export interface ConfirmOptions {
  title: string;
  /** What the action will actually do. Rendered with line breaks preserved. */
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Styles the confirm button as destructive. */
  destructive?: boolean;
}

type ConfirmRequest = ConfirmOptions & { resolve: (confirmed: boolean) => void };

let emit: ((request: ConfirmRequest) => void) | null = null;

/**
 * Styled stand-in for window.confirm, called the same way the toast helpers are:
 *
 *   if (!(await confirmDialog({ title: 'Delete X?', destructive: true }))) return;
 *
 * Resolves false on Cancel, Escape and clicking away. Falls back to the browser
 * dialog if <ConfirmDialogHost /> is not mounted, so a caller can never hang.
 */
export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  if (!emit) {
    const fallback = [options.title, options.description].filter(Boolean).join('\n\n');
    return Promise.resolve(window.confirm(fallback));
  }
  return new Promise<boolean>((resolve) => {
    emit?.({ ...options, resolve });
  });
}

/** Mount once, near the Toaster. */
export function ConfirmDialogHost() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const [open, setOpen] = useState(false);
  // Radix fires onOpenChange again after a button has already settled the
  // request; this keeps the promise from being resolved twice.
  const settled = useRef(true);

  useEffect(() => {
    emit = (next) => {
      settled.current = false;
      setRequest(next);
      setOpen(true);
    };
    return () => {
      emit = null;
    };
  }, []);

  // The request is deliberately left in place while the dialog animates out, so
  // its text does not blank to the defaults on the way.
  const settle = (confirmed: boolean) => {
    if (!settled.current) {
      settled.current = true;
      request?.resolve(confirmed);
    }
    setOpen(false);
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(open) => {
        if (!open) settle(false);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{request?.title}</AlertDialogTitle>
          {request?.description ? (
            <AlertDialogDescription className="whitespace-pre-line">
              {request.description}
            </AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => settle(false)}>
            {request?.cancelLabel ?? 'Cancel'}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={() => settle(true)}
            className={cn(
              request?.destructive &&
                'bg-destructive text-destructive-foreground hover:bg-destructive/90',
            )}
          >
            {request?.confirmLabel ?? 'Confirm'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
