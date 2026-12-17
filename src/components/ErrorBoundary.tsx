import { Component, ErrorInfo, ReactNode } from 'react';
import { DISPLAY_PHONE } from '../lib/whatsapp';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2DDD3] p-8">
            <p className="text-xs font-medium tracking-widest text-[#8C6214] uppercase mb-2">
              ANANTHA DEVELOPERS &amp; REALTY
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#0B172A] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed mb-6">
              We encountered an application error while processing your request. Please reload the
              page or contact our Karimnagar office on {DISPLAY_PHONE}.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0B172A] text-white text-sm font-medium hover:bg-[#162947] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
