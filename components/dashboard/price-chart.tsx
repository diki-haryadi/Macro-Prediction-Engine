'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from 'recharts';

interface PriceData {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface ChartData {
  date: string;
  price: number;
  fppi?: number;
}

export default function PriceChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const response = await fetch('/api/macro-data');
        if (response.ok) {
          const result = await response.json();
          const { priceData, macroFeatures } = result;

          // For now, create simple demo data
          const mockData: ChartData[] = [];
          const basePrice = priceData.close || 2350;

          for (let i = 60; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            // Simulate price movements
            const noise = (Math.random() - 0.5) * 50;
            const trend = (60 - i) * 2;
            const price = basePrice + trend + noise;

            mockData.push({
              date: dateStr,
              price: Math.round(price * 100) / 100,
              fppi: macroFeatures?.fppi || 0
            });
          }

          setData(mockData);
          setCurrentPrice(priceData.close);
        }
      } catch (error) {
        console.error('Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, []);

  if (loading) {
    return <div className="animate-pulse h-96 bg-muted rounded-lg" />;
  }

  const latestPrice = data.length > 0 ? data[data.length - 1].price : currentPrice || 2350;
  const previousPrice = data.length > 1 ? data[data.length - 2].price : latestPrice;
  const change = latestPrice - previousPrice;
  const changePercent = ((change / previousPrice) * 100).toFixed(2);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">XAUUSD Price Action</CardTitle>
            <CardDescription>Daily candlestick view with macro overlay</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{latestPrice.toFixed(2)}</div>
            <div className={`text-sm font-semibold ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '+' : ''}{change.toFixed(2)} ({changePercent}%)
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            No price data available. Please seed the database.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 30, left: 0, bottom: 10 }}
            >
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                stroke="var(--color-muted-foreground)"
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 12 }}
                stroke="var(--color-muted-foreground)"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 12 }}
                stroke="var(--color-muted-foreground)"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-background)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                fillOpacity={1}
                fill="url(#colorPrice)"
                name="XAUUSD Price"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="fppi"
                stroke="#8b5cf6"
                dot={false}
                name="FPPI"
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
