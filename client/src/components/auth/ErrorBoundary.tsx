'use client';

import React from 'react';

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
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-8 space-y-4 text-zinc-900 dark:text-zinc-100 shadow-sm dark:shadow-none">
            <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
              Application Error
            </div>
            <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
              Something went wrong
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
