import {Component, ErrorInfo, ReactNode, StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends Component<{children: ReactNode}, ErrorBoundaryState> {
  state: ErrorBoundaryState = {hasError: false, message: ''};

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App render error:', error, info);
  }

  handleRecover = () => {
    try {
      localStorage.removeItem('amar_store_live_categories');
      localStorage.removeItem('amar_store_live_settings');
      localStorage.removeItem('amar_store_user_reviews');
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f4f6f9] text-gray-900 p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-6 text-center shadow-sm space-y-3">
            <h2 className="text-lg font-bold">ওয়েবসাইট লোড হতে সমস্যা হয়েছে</h2>
            <p className="text-xs text-gray-500 break-words">{this.state.message}</p>
            <button
              onClick={this.handleRecover}
              className="px-4 py-2 rounded-xl bg-black text-white text-sm font-semibold cursor-pointer"
            >
              ক্যাশ রিসেট ও রিলোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <RootErrorBoundary>
        <App />
      </RootErrorBoundary>
    </StrictMode>,
  );
}
