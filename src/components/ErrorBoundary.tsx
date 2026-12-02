import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { ByngeLogo } from './ByngeLogo';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isPermissionError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, isPermissionError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const msg = error?.message || '';
    const isPermissionError =
      msg.includes('Missing or insufficient permissions') ||
      msg.includes('operationType');
    return { hasError: true, isPermissionError };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('BYNGE ErrorBoundary caught an error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, isPermissionError: false });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#07090D] text-[#F1F3F6] flex items-center justify-center p-6">
        <div className="glass-elevated rounded-3xl max-w-md w-full p-8 text-center space-y-6">
          <div className="flex justify-center">
            <ByngeLogo />
          </div>

          <div className="w-12 h-12 mx-auto rounded-2xl bg-white/[0.06] border border-white/[0.14] flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-[#E2E6ED]" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-[#F1F3F6]">
              {this.state.isPermissionError
                ? 'Cloud Sync Interrupted'
                : 'Something Went Unexpectedly'}
            </h1>
            <p className="text-sm text-[#9199A6] leading-relaxed">
              {this.state.isPermissionError
                ? 'Your account session could not complete a cloud sync action. Please refresh or sign in again to continue.'
                : 'BYNGE encountered a temporary display issue. Your saved data remains safe.'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleReset}
              className="h-10 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] text-xs font-medium text-[#E2E6ED] transition-colors cursor-pointer"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="h-10 px-5 rounded-xl bg-[#F1F3F6] hover:bg-white text-[#07090D] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reload BYNGE</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
