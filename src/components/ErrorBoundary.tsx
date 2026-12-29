import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex flex-col items-center justify-center px-6 text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#A8A8A2] mb-4">
            Sahabaclub
          </p>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Something interrupted this view.
          </h1>
          <p className="text-sm text-[#A8A8A2] max-w-md mb-8">
            Please return to the homepage or reload to continue.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#F2F0EB] text-[#080909] text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-white transition-colors"
            >
              Reload Page
            </button>
            <Link
              to="/"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-6 py-3 border border-[#F2F0EB]/40 text-[#F2F0EB] text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:border-[#F2F0EB] transition-colors"
            >
              Back Home
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
