import { Component } from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Cafe Chaliye UI error", error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="grid min-h-screen place-items-center bg-[#0a0805] px-5 text-center text-[#fff9eb]">
        <section className="max-w-lg rounded-3xl border border-red-400/20 bg-[#13100b] p-10">
          <FiAlertTriangle className="mx-auto text-[#f7b928]" size={46} />
          <h1 className="mt-5 text-3xl font-black uppercase">Something went wrong</h1>
          <p className="mt-3 text-white/55">Your cart is saved. Refresh the page to continue safely.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#f7b928] px-6 py-3 font-black text-black">
            <FiRefreshCw /> Refresh page
          </button>
        </section>
      </main>
    );
  }
}

export default ErrorBoundary;
