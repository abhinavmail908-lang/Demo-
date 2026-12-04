import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type UIStyleMode = 'classic' | 'cushion';

interface UIStyleContextValue {
  uiStyle: UIStyleMode;
  isCushion: boolean;
  setUIStyle: (mode: UIStyleMode) => void;
  toggleUIStyle: () => void;
}

const STORAGE_KEY = 'demo-resto-ui-style';

const UIStyleContext = createContext<UIStyleContextValue | null>(null);

function getInitialStyle(): UIStyleMode {
  if (typeof window === 'undefined') return 'cushion';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'classic' || saved === 'cushion') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'cushion';
}

export function UIStyleProvider({ children }: { children: ReactNode }) {
  const [uiStyle, setUIStyleState] = useState<UIStyleMode>(getInitialStyle);

  useEffect(() => {
    document.documentElement.dataset.uiStyle = uiStyle;
    try {
      window.localStorage.setItem(STORAGE_KEY, uiStyle);
    } catch {
      // Ignore storage access restrictions
    }
  }, [uiStyle]);

  const value = useMemo<UIStyleContextValue>(
    () => ({
      uiStyle,
      isCushion: uiStyle === 'cushion',
      setUIStyle: setUIStyleState,
      toggleUIStyle: () =>
        setUIStyleState((prev) => (prev === 'cushion' ? 'classic' : 'cushion')),
    }),
    [uiStyle]
  );

  return (
    <UIStyleContext.Provider value={value}>{children}</UIStyleContext.Provider>
  );
}

export function useUIStyle(): UIStyleContextValue {
  const ctx = useContext(UIStyleContext);
  if (!ctx) {
    throw new Error('useUIStyle must be used within a UIStyleProvider');
  }
  return ctx;
}
