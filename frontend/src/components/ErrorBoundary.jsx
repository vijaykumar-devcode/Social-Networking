import React from 'react';

/**
 * ErrorBoundary — catches any runtime JS crash and shows a readable error
 * screen instead of a blank white page. Provides a "Clear Cache & Reload"
 * button that wipes localStorage (stale/corrupt data is the #1 cause of
 * blank pages in localStorage-driven apps) and hard-reloads.
 */
export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });
        console.error('[ErrorBoundary] Caught error:', error, errorInfo);
    }

    handleClearAndReload = () => {
        // Keep theme preference, wipe everything else
        const theme = localStorage.getItem('theme');
        localStorage.clear();
        if (theme) localStorage.setItem('theme', theme);
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    minHeight: '100vh',
                    background: '#0f0f1a',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'system-ui, sans-serif',
                    padding: '24px',
                }}>
                    <div style={{ maxWidth: 520, width: '100%', textAlign: 'center' }}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
                        <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 8 }}>
                            Something went wrong
                        </h1>
                        <p style={{ color: '#888', marginBottom: 24, lineHeight: 1.6 }}>
                            The app crashed unexpectedly. This is usually caused by stale or
                            corrupted cached data. Clearing the cache almost always fixes it.
                        </p>

                        {/* Error detail (collapsed by default) */}
                        {this.state.error && (
                            <details style={{
                                background: '#1a1a2e',
                                border: '1px solid #333',
                                borderRadius: 12,
                                padding: '12px 16px',
                                marginBottom: 24,
                                textAlign: 'left',
                                cursor: 'pointer',
                            }}>
                                <summary style={{ color: '#f87171', fontWeight: 700, fontSize: 13 }}>
                                    Error Details (click to expand)
                                </summary>
                                <pre style={{
                                    marginTop: 12,
                                    fontSize: 11,
                                    color: '#fca5a5',
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                }}>
                                    {this.state.error.toString()}
                                    {'\n\n'}
                                    {this.state.errorInfo?.componentStack}
                                </pre>
                            </details>
                        )}

                        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                                onClick={this.handleClearAndReload}
                                style={{
                                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 12,
                                    padding: '12px 24px',
                                    fontWeight: 700,
                                    fontSize: 14,
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
                                }}
                            >
                                🔄 Clear Cache &amp; Reload
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                style={{
                                    background: 'transparent',
                                    color: '#888',
                                    border: '1px solid #333',
                                    borderRadius: 12,
                                    padding: '12px 24px',
                                    fontWeight: 600,
                                    fontSize: 14,
                                    cursor: 'pointer',
                                }}
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
