'use client';

import { Suspense } from 'react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import MacroStatePanel from '@/components/dashboard/macro-state-panel';
import ForecastPanel from '@/components/dashboard/forecast-panel';
import PriceChart from '@/components/dashboard/price-chart';
import EconomicTimeline from '@/components/dashboard/economic-timeline';

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <DashboardLayout>
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Left Panel - Macro State */}
          <div className="lg:col-span-1">
            <Suspense fallback={<div className="animate-pulse h-96 bg-muted rounded-lg" />}>
              <MacroStatePanel />
            </Suspense>
          </div>

          {/* Center Panel - Forecasts & Charts */}
          <div className="lg:col-span-2 space-y-6">
            <Suspense fallback={<div className="animate-pulse h-40 bg-muted rounded-lg" />}>
              <ForecastPanel />
            </Suspense>

            <Suspense fallback={<div className="animate-pulse h-96 bg-muted rounded-lg" />}>
              <PriceChart />
            </Suspense>
          </div>

          {/* Right Panel - Economic Timeline */}
          <div className="lg:col-span-1">
            <Suspense fallback={<div className="animate-pulse h-96 bg-muted rounded-lg" />}>
              <EconomicTimeline />
            </Suspense>
          </div>
        </div>
      </DashboardLayout>
    </main>
  );
}
