'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, TrendingUp } from 'lucide-react';

interface EventImpact {
  eventName: string;
  surprise: number;
  priceMove: number;
  volatility: string;
}

export default function EventImpactPage() {
  const [impacts, setImpacts] = useState<EventImpact[]>([]);

  useEffect(() => {
    // Mock data for event impacts
    const mockImpacts: EventImpact[] = [
      {
        eventName: 'CPI Release',
        surprise: 15.5,
        priceMove: -22,
        volatility: 'High'
      },
      {
        eventName: 'NFP Report',
        surprise: 8.2,
        priceMove: 15,
        volatility: 'Medium'
      },
      {
        eventName: 'PCE Data',
        surprise: -5.3,
        priceMove: 8,
        volatility: 'Low'
      }
    ];
    setImpacts(mockImpacts);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <DashboardLayout>
        <div className="space-y-6 max-w-4xl">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Event Impact Analysis</h2>
            <p className="text-muted-foreground">
              View how economic surprises move gold prices
            </p>
          </div>

          {/* Event Grid */}
          <div className="grid gap-4">
            {impacts.map((impact, idx) => (
              <Card key={idx} className="hover:border-primary/50 transition cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      {impact.eventName}
                    </CardTitle>
                    <Badge
                      variant={
                        impact.volatility === 'High'
                          ? 'destructive'
                          : impact.volatility === 'Medium'
                          ? 'default'
                          : 'secondary'
                      }
                    >
                      {impact.volatility} Vol
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Economic Surprise</p>
                    <p className="text-2xl font-bold">{impact.surprise > 0 ? '+' : ''}{impact.surprise}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Gold Price Move</p>
                    <div className={`text-2xl font-bold ${impact.priceMove > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {impact.priceMove > 0 ? '+' : ''}{impact.priceMove} pts
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Explanation */}
          <Card>
            <CardHeader>
              <CardTitle>How Economic Events Impact Gold</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-semibold text-foreground mb-2">Higher Than Expected Inflation Data</p>
                <p className="text-sm text-muted-foreground">
                  Surprises inflation risks → Central banks may tighten more → Higher real yields → Lower gold.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground mb-2">Weaker Employment Report</p>
                <p className="text-sm text-muted-foreground">
                  Recession concerns rise → Safe-haven demand increases → Higher gold prices.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground mb-2">Central Bank Easing Signals</p>
                <p className="text-sm text-muted-foreground">
                  Lower rate expectations → Negative real yields → Gold becomes attractive as hedge.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </main>
  );
}
