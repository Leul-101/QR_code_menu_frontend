import { Component } from "react";

// Catches render-time crashes anywhere in the tree below it.
// This is NOT the same as the per-page loading/error states from useApi —
// those handle failed API calls. This catches actual JS errors so the whole
// app doesn't go white-screen.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("Uncaught error:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
          <span className="material-symbols-outlined text-5xl text-error">
            error
          </span>
          <h1 className="font-display text-headline-sm text-on-surface">
            Something went wrong
          </h1>
          <p className="text-body-md text-on-surface-variant">
            An unexpected error occurred. Please try reloading the page.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-lg bg-secondary px-6 py-3 text-body-md font-semibold text-on-secondary"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
