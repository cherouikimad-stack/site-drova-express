import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in UI component tree:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-[#0C0C0C] text-white flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-[#171717] border border-white/10 rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#FF0000]/10 border border-[#FF0000]/30 flex items-center justify-center text-[#FF0000]">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <h2 className="text-xl font-bold mb-2">DROVA Express</h2>
            <p className="text-sm text-neutral-400 mb-6">
              حدث خطأ مؤقت في تحميل الواجهة. يمكنك إعادة تحديث الصفحة أو العودة إلى الصفحة الرئيسية.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReload}
                className="px-5 py-2.5 bg-[#FF0000] text-white rounded-xl font-semibold text-sm hover:bg-[#d60000] transition-colors"
              >
                تحديث الصفحة
              </button>
              <button
                onClick={this.handleGoHome}
                className="px-5 py-2.5 bg-neutral-800 text-neutral-300 rounded-xl font-semibold text-sm hover:bg-neutral-700 transition-colors"
              >
                الصفحة الرئيسية
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
