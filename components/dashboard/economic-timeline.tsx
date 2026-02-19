'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, AlertCircle } from 'lucide-react';

interface EconomicEvent {
  id: string;
  event_name: string;
  event_date: string;
  country: string;
  category: string;
  forecast_value?: number;
  actual_value?: number;
  surprise_percent?: number;
  importance: number;
}

export default function EconomicTimeline() {
  const [events, setEvents] = useState<EconomicEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // For now, use mock data
    const mockEvents: EconomicEvent[] = [
      {
        id: 'cpi-2024-01',
        event_name: 'CPI YoY',
        event_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        country: 'US',
        category: 'Inflation',
        forecast_value: 3.1,
        importance: 3
      },
      {
        id: 'nfp-2024-01',
        event_name: 'Non-Farm Payroll',
        event_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        country: 'US',
        category: 'Employment',
        forecast_value: 200000,
        importance: 3
      },
      {
        id: 'pce-2024-02',
        event_name: 'PCE YoY',
        event_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
        country: 'US',
        category: 'Inflation',
        forecast_value: 2.8,
        importance: 2
      },
      {
        id: 'fomc-2024-01',
        event_name: 'FOMC Meeting',
        event_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        country: 'US',
        category: 'Central Bank',
        importance: 3
      },
      {
        id: 'claims-2024-01',
        event_name: 'Initial Claims',
        event_date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
        country: 'US',
        category: 'Employment',
        forecast_value: 210000,
        importance: 2
      }
    ];

    setEvents(mockEvents);
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="animate-pulse h-96 bg-muted rounded-lg" />;
  }

  const getImportanceBadge = (importance: number) => {
    if (importance === 3) return 'bg-red-500/20 text-red-700 border-red-300';
    if (importance === 2) return 'bg-yellow-500/20 text-yellow-700 border-yellow-300';
    return 'bg-blue-500/20 text-blue-700 border-blue-300';
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Economic Events
        </CardTitle>
        <CardDescription>Upcoming releases</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No events available</p>
          ) : (
            events.map((event) => (
              <div
                key={event.id}
                className="border border-border rounded-lg p-3 hover:bg-muted/50 transition cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{event.event_name}</p>
                    <p className="text-xs text-muted-foreground">{event.country} • {event.category}</p>
                  </div>
                  <Badge
                    className={`${getImportanceBadge(event.importance)} border uppercase text-xs`}
                    variant="outline"
                  >
                    {event.importance === 3 ? 'High' : event.importance === 2 ? 'Medium' : 'Low'}
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground">
                  📅 {formatDate(event.event_date)}
                </div>

                {event.forecast_value !== undefined && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Forecast: {event.forecast_value}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
