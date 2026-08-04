import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled error rendering the app:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0E0C0B", padding: "24px", textAlign: "center" }}>
        <div>
          <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Sablefire</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "32px", margin: "0 0 14px", color: "#F4EEE3" }}>Something went wrong.</h1>
          <p style={{ fontSize: "14px", color: "#9C9285", margin: "0 0 22px" }}>Please reload the page. If this keeps happening, try a different browser.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ minHeight: "48px", padding: "0 28px", background: "#C6522A", border: "none", color: "#FFFFFF", fontSize: "12px", letterSpacing: ".2em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" }}
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
