import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { APP_ERROR_EVENT, reportAppError, type AppErrorEventDetail } from '../services/errorReporting';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    reportAppError(error, `Application render failed: ${errorInfo.componentStack ?? 'unknown component'}`);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-theme-bg p-6 text-theme-ink">
          <section className="max-w-lg rounded-2xl border border-theme bg-theme-surface p-8 text-center shadow-sm">
            <h1 className="text-xl font-semibold">This page could not be displayed</h1>
            <p className="mt-2 text-sm text-theme-secondary">Try reloading the application. If the problem continues, contact your administrator.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Reload application
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

export function GlobalErrorNotice() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleReportedError = (event: Event) => {
      const { detail } = event as CustomEvent<AppErrorEventDetail>;
      setMessage(detail.message);
    };
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      reportAppError(event.reason, 'Unhandled promise rejection');
    };
    const handleWindowError = (event: ErrorEvent) => {
      reportAppError(event.error ?? event.message, 'Uncaught browser error');
    };

    window.addEventListener(APP_ERROR_EVENT, handleReportedError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleWindowError);
    return () => {
      window.removeEventListener(APP_ERROR_EVENT, handleReportedError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleWindowError);
    };
  }, []);

  if (!message) return null;

  return (
    <div role="alert" className="fixed bottom-4 right-4 z-[100] flex max-w-md items-start gap-4 rounded-xl border border-red-200 bg-theme-surface p-4 text-sm text-theme-ink shadow-lg">
      <p className="flex-1">{message}</p>
      <button type="button" onClick={() => setMessage(null)} className="font-semibold text-red-700 hover:text-red-900">
        Dismiss
      </button>
    </div>
  );
}
