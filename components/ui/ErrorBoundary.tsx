import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw, RotateCcw, AlertTriangle, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetDataAndReload = () => {
    try {
      // Clear non-critical caches while preserving core identity if possible
      sessionStorage.clear();
      window.location.reload();
    } catch {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-6 bg-[#050505] text-white text-center font-sans select-none overflow-y-auto">
          <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-6 shadow-xl">
            <AlertTriangle size={36} />
          </div>

          <h1 className="text-xl font-bold font-kufi text-white mb-2">
            حدث خطأ غير متوقع أثناء تشغيل التطبيق
          </h1>
          
          <p className="text-xs text-zinc-400 max-w-md leading-relaxed mb-6">
            نعتذر منك، حدث استثناء برمجي غير متوقع. اضغط على زر إعادة التشغيل أدناه لاستئناف العمل فوراً وبأمان.
          </p>

          {this.state.error && (
            <div className="w-full max-w-md p-3 mb-6 rounded-2xl bg-zinc-900/80 border border-white/10 text-left font-mono text-[11px] text-zinc-400 max-h-32 overflow-y-auto custom-scroll" dir="ltr">
              <span className="text-rose-400 font-semibold">{this.state.error.name}: </span>
              {this.state.error.message}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
            <button
              onClick={this.handleReload}
              className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw size={16} />
              <span>إعادة تشغيل التطبيق</span>
            </button>

            <button
              onClick={this.handleResetDataAndReload}
              className="w-full py-3 px-6 rounded-2xl bg-white/10 hover:bg-white/15 text-zinc-300 font-medium text-xs flex items-center justify-center gap-2 transition-all"
            >
              <RotateCcw size={14} />
              <span>تحديث الجلسة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
