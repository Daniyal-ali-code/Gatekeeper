import { Suspense, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { FullPageLoader } from '@/components/common/FullPageLoader';
import { AppRoutes } from '@/routes';
import { ApiRequestError } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { useThemeStore } from '@/store/theme.store';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // Auth/permission/not-found failures will not succeed on a retry.
        if (error instanceof ApiRequestError) {
          if ([401, 403, 404, 422].includes(error.status)) return false;
        }
        return failureCount < 2;
      },
    },
    mutations: { retry: false },
  },
});

export default function App() {
  const initializeAuth = useAuthStore((state) => state.initialize);
  const initializeTheme = useThemeStore((state) => state.initialize);
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);

  // Restore the session from the httpOnly cookie on first paint.
  useEffect(() => {
    void initializeAuth();
  }, [initializeAuth]);

  // Apply the persisted theme and follow the OS while set to "system".
  useEffect(() => initializeTheme(), [initializeTheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ErrorBoundary>
          <Suspense fallback={<FullPageLoader />}>
            <AppRoutes />
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>

      <Toaster
        position="top-right"
        richColors
        closeButton
        theme={resolvedTheme}
        toastOptions={{ duration: 4000 }}
      />
    </QueryClientProvider>
  );
}
