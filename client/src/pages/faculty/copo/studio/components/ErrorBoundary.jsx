import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to an error reporting service
    console.error("Global Error Caught by ErrorBoundary:", error, errorInfo);
    const msg = String(error?.message || error || '');
    const isChunkError =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('ChunkLoadError');
    if (isChunkError && typeof window !== 'undefined') {
      const key = `copo_eb_reload_${window.location.pathname}`;
      try {
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, '1');
          window.location.reload();
          return;
        }
      } catch {}
    }
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleClearCacheAndReload = () => {
    try {
      localStorage.removeItem('cached_copo_courses');
      localStorage.removeItem('active_course_id');
      localStorage.removeItem('app_academic_years');
      localStorage.removeItem('app_active_academic_year');
      localStorage.removeItem('app_active_academic_year_id');
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith('obc_saved_')) {
          localStorage.removeItem(k);
        }
      });
    } catch {}
    window.location.href = window.location.pathname;
  };

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minHeight: '70vh', width: '100%', background: 'var(--bg-app, #f8fafc)', color: 'var(--text-main, #0f172a)', padding: '24px'
        }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" style={{ marginBottom: 16 }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <h1 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px', color: '#0f172a' }}>Something went wrong.</h1>
          <p style={{ color: '#64748b', marginBottom: '24px', textAlign: 'center', maxWidth: '440px', fontSize: '13.5px' }}>
            We encountered an unexpected error. Please reload the application or reset the studio session to continue.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button 
              onClick={this.handleReload}
              style={{
                padding: '10px 22px', background: '#2563eb', color: 'white', 
                border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13.5px', fontWeight: 700
              }}
            >
              Reload Application
            </button>
            <button 
              onClick={this.handleClearCacheAndReload}
              style={{
                padding: '10px 20px', background: '#f1f5f9', color: '#334155', 
                border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontSize: '13.5px', fontWeight: 600
              }}
            >
              Clear Cache &amp; Reset
            </button>
          </div>
          
          {this.state.error && (
            <details open style={{ marginTop: '26px', whiteSpace: 'pre-wrap', color: '#b91c1c', fontSize: '12px', maxWidth: '85%', overflowX: 'auto', background: '#fef2f2', border: '1px solid #fecaca', padding: '16px', borderRadius: '8px' }}>
              <summary style={{ fontWeight: 600, cursor: 'pointer', marginBottom: '8px' }}>Runtime Error Stack Trace</summary>
              <strong>{this.state.error.toString()}</strong>
              <br />
              <div style={{ marginTop: '8px', color: '#4b5563' }}>{this.state.errorInfo?.componentStack}</div>
            </details>
          )}
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;
