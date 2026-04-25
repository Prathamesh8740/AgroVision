import { createContext, PropsWithChildren, useCallback, useContext, useMemo, useState } from 'react';

type AppFeedbackContextValue = {
  loading: boolean;
  error: string | null;
  setLoading: (value: boolean) => void;
  showError: (message: string) => void;
  clearError: () => void;
  withGlobalFeedback: <T>(action: () => Promise<T>) => Promise<T>;
};

const AppFeedbackContext = createContext<AppFeedbackContextValue | undefined>(undefined);

export function AppFeedbackProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showError = useCallback((message: string) => setError(message), []);
  const clearError = useCallback(() => setError(null), []);

  const withGlobalFeedback = useCallback(async <T,>(action: () => Promise<T>) => {
    try {
      setLoading(true);
      clearError();
      return await action();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error occurred.';
      showError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearError, showError]);

  const value = useMemo(
    () => ({ loading, error, setLoading, showError, clearError, withGlobalFeedback }),
    [loading, error, showError, clearError, withGlobalFeedback]
  );

  return <AppFeedbackContext.Provider value={value}>{children}</AppFeedbackContext.Provider>;
}

export function useAppFeedback() {
  const context = useContext(AppFeedbackContext);
  if (!context) {
    throw new Error('useAppFeedback must be used within AppFeedbackProvider');
  }
  return context;
}
