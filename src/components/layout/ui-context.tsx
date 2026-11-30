import { createContext, useContext, useState, type ReactNode } from 'react';

export type DialogKind = 'masterclass' | 'bonus' | 'upgrade' | 'zoom' | null;

interface UIState {
  dialog: DialogKind;
  upgradeItem: string | null;
  openDialog: (kind: Exclude<DialogKind, null>, item?: string) => void;
  closeDialog: () => void;
  supportOpen: boolean;
  setSupportOpen: (open: boolean) => void;
}

const UIContext = createContext<UIState | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [upgradeItem, setUpgradeItem] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  return (
    <UIContext.Provider
      value={{
        dialog,
        upgradeItem,
        openDialog: (kind, item) => {
          setUpgradeItem(item ?? null);
          setDialog(kind);
        },
        closeDialog: () => setDialog(null),
        supportOpen,
        setSupportOpen,
      }}
    >
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside UIProvider');
  return ctx;
}
