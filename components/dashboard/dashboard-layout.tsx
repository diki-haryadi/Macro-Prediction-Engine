import Link from 'next/link';
import { ChartCandlestick } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <ChartCandlestick className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">XAUUSD Macro Engine</h1>
              <p className="text-sm text-muted-foreground">Macro Analysis & Prediction</p>
            </div>
          </div>

          <nav className="flex items-center gap-6">
            <Link
              href="/"
              className="text-sm font-medium text-foreground hover:text-primary transition"
            >
              Dashboard
            </Link>
            <Link
              href="/backtest"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition"
            >
              Backtest
            </Link>
            <Link
              href="/event-impact"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition"
            >
              Events
            </Link>
            <Link
              href="/metrics"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition"
            >
              Metrics
            </Link>
          </nav>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {children}
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 text-sm text-muted-foreground text-center">
          <p>XAUUSD Macro Prediction Engine v1.0 | Institutional Grade Analysis</p>
        </div>
      </footer>
    </div>
  );
}
