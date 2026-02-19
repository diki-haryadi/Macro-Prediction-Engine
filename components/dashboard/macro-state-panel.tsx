'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, TrendingUp, AlertTriangle, Zap } from 'lucide-react';

interface MacroFeatures {
  msi?: number;
  its?: number;
  lds?: number;
  fppi?: number;
  ryp?: number;
  pcf?: number;
}

export default function MacroStatePanel() {
  const [features, setFeatures] = useState<MacroFeatures | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMacroData = async () => {
      try {
        const response = await fetch('/api/macro-data');
        if (response.ok) {
          const data = await response.json();
          setFeatures(data.macroFeatures);
        }
      } catch (error) {
        console.error('Error fetching macro data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMacroData();
    const interval = setInterval(fetchMacroData, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="animate-pulse h-96 bg-muted rounded-lg" />;
  }

  if (!features) {
    return (
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="w-4 h-4" />
            Macro Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No macro data available. Please seed the database.</p>
        </CardContent>
      </Card>
    );
  }

  const getFPPIColor = (fppi: number) => {
    if (fppi > 0.5) return 'text-destructive';
    if (fppi < -0.5) return 'text-green-600';
    return 'text-yellow-600';
  };

  const getFPPILabel = (fppi: number) => {
    if (fppi > 0.5) return 'Hawkish';
    if (fppi < -0.5) return 'Dovish';
    return 'Neutral';
  };

  return (
    <div className="space-y-4">
      {/* FPPI Gauge */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="w-4 h-4" />
            FPPI
          </CardTitle>
          <CardDescription>Fed Policy Pressure Index</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-3xl font-bold text-primary">
              {(features.fppi ?? 0).toFixed(3)}
            </div>
            <div className={`text-sm font-semibold ${getFPPIColor(features.fppi ?? 0)}`}>
              {getFPPILabel(features.fppi ?? 0)}
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{
                  width: `${Math.max(0, Math.min(100, 50 + (features.fppi ?? 0) * 50))}%`
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Lower = More Dovish (Gold Bullish)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ITS Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            ITS
          </CardTitle>
          <CardDescription>Inflation Trend Score</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-primary">
            {(features.its ?? 0).toFixed(3)}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {(features.its ?? 0) > 0 ? 'Inflation Rising' : 'Inflation Falling'}
          </p>
        </CardContent>
      </Card>

      {/* LDS Score */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            LDS
          </CardTitle>
          <CardDescription>Labor Deterioration Score</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-primary">
            {(features.lds ?? 0).toFixed(3)}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {(features.lds ?? 0) > 0 ? 'Labor Weakening' : 'Labor Stable'}
          </p>
        </CardContent>
      </Card>

      {/* Real Yield Proxy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">RYP</CardTitle>
          <CardDescription>Real Yield Proxy</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-primary">
            {(features.ryp ?? 0).toFixed(3)}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Negative = Gold Bullish
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
