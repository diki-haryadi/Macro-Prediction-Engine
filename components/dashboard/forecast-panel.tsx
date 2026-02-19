'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Calendar, Clock } from 'lucide-react';

interface Forecast {
  weekly: { bias: string; confidence: number };
  monthly: { trend: string; strength: number };
  yearly: { regime: string; probability: number };
  explanation: string;
}

export default function ForecastPanel() {
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const response = await fetch('/api/forecast');
        if (response.ok) {
          const data = await response.json();
          setForecast(data.forecast);
        }
      } catch (error) {
        console.error('Error fetching forecast:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchForecast();
    const interval = setInterval(fetchForecast, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="animate-pulse h-40 bg-muted rounded-lg" />;
  }

  if (!forecast) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Forecasts</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Unable to load forecast data</p>
        </CardContent>
      </Card>
    );
  }

  const getBiasColor = (bias: string) => {
    switch (bias.toLowerCase()) {
      case 'bullish':
        return 'bg-green-500/20 text-green-700 border-green-300';
      case 'bearish':
        return 'bg-red-500/20 text-red-700 border-red-300';
      default:
        return 'bg-yellow-500/20 text-yellow-700 border-yellow-300';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend.toLowerCase()) {
      case 'uptrend':
        return 'bg-green-500/20 text-green-700 border-green-300';
      case 'downtrend':
        return 'bg-red-500/20 text-red-700 border-red-300';
      default:
        return 'bg-blue-500/20 text-blue-700 border-blue-300';
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        {/* Weekly Forecast */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Weekly
            </CardTitle>
            <CardDescription>Next 7 days</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Badge className={`${getBiasColor(forecast.weekly.bias)} border uppercase text-xs`}>
              {forecast.weekly.bias}
            </Badge>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Confidence</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold">{forecast.weekly.confidence}%</div>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: `${forecast.weekly.confidence}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Forecast */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Monthly
            </CardTitle>
            <CardDescription>Next 30 days</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Badge className={`${getTrendColor(forecast.monthly.trend)} border uppercase text-xs`}>
              {forecast.monthly.trend}
            </Badge>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Strength</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold">{forecast.monthly.strength}%</div>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: `${forecast.monthly.strength}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Yearly Forecast */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Yearly
            </CardTitle>
            <CardDescription>12+ months</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Badge variant="outline" className="uppercase text-xs">
              {forecast.yearly.regime.replace(/_/g, ' ')}
            </Badge>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Probability</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold">{forecast.yearly.probability}%</div>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: `${forecast.yearly.probability}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Explanation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Macro Narrative</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground leading-relaxed">
            {forecast.explanation}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
