import {
  Component,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  FallbackComponent?: ComponentType<ErrorFallbackProps>;
  /** Changing this clears a caught error. Pass the route to recover on navigation. */
  resetKey?: unknown;
}

interface ErrorBoundaryState {
  error: Error | null;
}

function toError(value: unknown): Error {
  if (value instanceof Error) {
    return value;
  }
  if (typeof value === 'string') {
    return new Error(value);
  }
  try {
    return new Error(JSON.stringify(value));
  } catch {
    return new Error(String(value));
  }
}

function DefaultFallback({ error, resetError }: ErrorFallbackProps) {
  const { language, t } = useLanguage();
  return (
    <section
      role="alert"
      className="panel panel-gold mx-auto flex min-h-[40vh] w-full max-w-xl flex-col items-center justify-center p-5 text-center sm:p-8"
      data-testid="error-boundary-fallback"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-destructive/15 text-destructive">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="font-display text-2xl font-black sm:text-3xl">{t("حدث خطأ غير متوقع")}</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
        {t("تعذر عرض هذه الصفحة. أعد المحاولة، أو انتقل إلى صفحة أخرى من القائمة.")}
      </p>
      {/* Dev only: messages can carry API responses and other internals. */}
        {import.meta.env.DEV ? (
          <pre className="mt-4 max-h-40 w-full max-w-full overflow-auto rounded-xl border border-white/10 bg-black/30 p-3 text-start text-xs text-muted-foreground" dir="ltr">
            {error.message || String(error)}
          </pre>
        ) : null}
      <button
        type="button"
        onClick={resetError}
        className="btn-gold mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-2.5 font-bold"
        data-testid="button-retry-render"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        {t("إعادة المحاولة")}
      </button>
    </section>
  );
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: toError(error) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error(
      'ErrorBoundary caught an error:',
      toError(error),
      info.componentStack,
    );
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (
      this.state.error !== null &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.resetError();
    }
  }

  resetError = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (error === null) {
      return this.props.children;
    }
    const Fallback = this.props.FallbackComponent ?? DefaultFallback;
    return <Fallback error={error} resetError={this.resetError} />;
  }
}
