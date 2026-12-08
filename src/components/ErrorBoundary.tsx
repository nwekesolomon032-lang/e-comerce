import React from 'react';
import {AlertTriangle, RotateCcw} from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected storefront error occurred.',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Storefront ErrorBoundary caught:', error, info.componentStack);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F6F2] px-5 text-[#161513]">
          <div className="max-w-md border border-[#CFC8BA] bg-white p-8 text-center">
            <AlertTriangle className="mx-auto h-9 w-9 text-[#8B5E34]" />
            <h1 className="mt-4 font-serif text-3xl font-medium">
              Something Interrupted This View
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#59544C]">
              Please reload the page to restore your VEYORA session. Your shopping bag remains saved safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mt-6 inline-flex items-center gap-2 bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Return to Storefront</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
