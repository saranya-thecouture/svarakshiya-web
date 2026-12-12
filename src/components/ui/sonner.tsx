import { useEffect, useState, type CSSProperties } from 'react';
import { Toaster as Sonner } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

function useDocumentTheme(): 'light' | 'dark' {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light',
  );

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setTheme(root.classList.contains('dark') ? 'dark' : 'light');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

const TOASTER_VARS = {
  '--normal-bg': 'var(--card)',
  '--normal-text': 'var(--card-foreground)',
  '--normal-border': 'var(--border)',
  '--success-bg': 'var(--card)',
  '--success-text': 'var(--card-foreground)',
  '--success-border': 'var(--border)',
  '--info-bg': 'var(--card)',
  '--info-text': 'var(--card-foreground)',
  '--info-border': 'var(--border)',
  '--warning-bg': 'var(--card)',
  '--warning-text': 'var(--card-foreground)',
  '--warning-border': 'var(--border)',
  '--error-bg': 'var(--card)',
  '--error-text': 'var(--card-foreground)',
  '--error-border': 'var(--destructive)',
} as CSSProperties;

const Toaster = ({ style, ...props }: ToasterProps) => {
  const theme = useDocumentTheme();

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      style={{ ...TOASTER_VARS, ...style }}
      toastOptions={{
        classNames: {
          toast: 'group toast !bg-card !text-card-foreground !border-border shadow-lg font-sans',
          title: 'font-medium text-card-foreground',
          description: '!text-muted-foreground',
          actionButton: '!bg-primary !text-primary-foreground',
          cancelButton: '!bg-surface-2 !text-foreground',
          closeButton: '!bg-card !text-muted-foreground !border-border hover:!text-foreground',
          success: '[&_[data-icon]]:text-success',
          error: '!border-destructive/50 [&_[data-icon]]:text-destructive',
          info: '[&_[data-icon]]:text-brand',
          warning: '[&_[data-icon]]:text-brass',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
