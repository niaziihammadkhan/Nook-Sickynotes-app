import React from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  override componentDidCatch(error: Error): void {
    console.error('Nook UI boundary caught error:', error.message);
  }

  handleRecover = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[320px] items-center justify-center bg-[#F8F5EF] dark:bg-[#161923] p-8 text-[#202432] dark:text-[#F5F2EB]">
          <div className="max-w-md rounded-[20px] border border-black/10 dark:border-white/10 bg-[#FFFDF9] dark:bg-[#202432] p-7 nook-shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#F5B9C8]/40 text-[#532131] dark:bg-[#F5B9C8]/20 dark:text-[#F9CED9]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold">Something in this view tripped up</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5B6172] dark:text-[#A2A9BD]">
              Your notes and tasks are safe. Reload this panel to continue working.
            </p>
            <p className="mt-3 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.05] px-3 py-2 font-mono text-xs text-[#5B6172] dark:text-[#A2A9BD]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="mt-5 inline-flex items-center gap-2 rounded-[14px] bg-[#202432] dark:bg-[#F6D88B] px-4 py-2 text-sm font-medium text-[#F8F5EF] dark:text-[#202432] transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Restore view
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
