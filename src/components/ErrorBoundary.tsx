import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let readable = 'حدث خطأ غير متوقع في المنصة. يرجى المحاولة مرة أخرى.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error?.includes('Missing or insufficient permissions')) {
        readable = 'تعذّر إتمام العملية بسبب صلاحيات الوصول إلى قاعدة البيانات.';
      } else if (parsed?.error?.includes('Quota exceeded')) {
        readable = 'تم بلوغ الحد اليومي لقاعدة البيانات. يرجى المحاولة غداً.';
      }
    } catch {
      if (error.message && error.message.length < 180) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('Unhandled UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-dvh flex items-center justify-center p-6 bg-[#F6F8F6] dark:bg-[#051410] text-[#10231C] dark:text-[#ECF4F0]"
        >
          <div className="max-w-md w-full bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#1B3D32] rounded-2xl p-8 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-400 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold mb-2">عذراً، تعذّر عرض الصفحة</h2>
            <p className="text-sm text-[#4F665D] dark:text-[#A3BEB3] mb-6 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-semibold transition-colors min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
