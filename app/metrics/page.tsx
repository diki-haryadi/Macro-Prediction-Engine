'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface MetricHistory {
  date: string;
  msi: number;
  its: number;
  lds: number;
  fppi: number;
}

export default function MetricsPage() {
  const [metricData, setMetricData] = useState<MetricHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch('/api/macro-data');
        if (response.ok) {
          const result = await response.json();
          
          // Generate mock historical data
          const mockData: MetricHistory[] = [];
          const { macroFeatures } = result;

          for (let i = 30; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            mockData.push({
              date: dateStr,
              msi: (macroFeatures.msi || 0) + (Math.random() - 0.5) * 2,
              its: (macroFeatures.its || 0) + (Math.random() - 0.5) * 0.5,
              lds: (macroFeatures.lds || 0) + (Math.random() - 0.5) * 1,
              fppi: (macroFeatures.fppi || 0) + (Math.random() - 0.5) * 0.3
            });
          }

          setMetricData(mockData);
        }
      } catch (error) {
        console.error('Error fetching metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <DashboardLayout>
          <div className="animate-pulse h-96 bg-muted rounded-lg" />
        </DashboardLayout>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Macro Metrics</h2>
            <p className="text-muted-foreground">
              30-day history of key economic indicators and calculated indices
            </p>
          </div>

          {/* MSI Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Macro Surprise Index (MSI)</CardTitle>
              <CardDescription>
                Weighted average of economic surprises (CPI, NFP, PCE, Claims, Unemployment)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metricData.length === 0 ? (
                <p className="text-muted-foreground">No data available</p>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={metricData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="msi"
                      stroke="#3b82f6"
                      dot={false}
                      name="MSI"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* ITS Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Inflation Trend Score (ITS)</CardTitle>
              <CardDescription>
                Directional trend of inflation based on 3-month regression
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metricData.length === 0 ? (
                <p className="text-muted-foreground">No data available</p>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={metricData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="its"
                      stroke="#8b5cf6"
                      dot={false}
                      name="ITS"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* FPPI Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Fed Policy Pressure Index (FPPI)</CardTitle>
              <CardDescription>
                Composite measure of policy pressure (0.5·ITS + 0.3·MSI + 0.2·LDS)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metricData.length === 0 ? (
                <p className="text-muted-foreground">No data available</p>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={metricData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="fppi" fill="#f97316" name="FPPI" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Composite View */}
          <Card>
            <CardHeader>
              <CardTitle>All Metrics Composite</CardTitle>
            </CardHeader>
            <CardContent>
              {metricData.length === 0 ? (
                <p className="text-muted-foreground">No data available</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={metricData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="msi" stroke="#3b82f6" dot={false} />
                    <Line yAxisId="left" type="monotone" dataKey="its" stroke="#8b5cf6" dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="lds" stroke="#ef4444" dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="fppi" stroke="#f97316" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Metric Definitions */}
          <Card>
            <CardHeader>
              <CardTitle>Metric Definitions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-semibold text-foreground">MSI (Macro Surprise Index)</p>
                <p className="text-sm text-muted-foreground">
                  0.35·CPI + 0.25·NFP + 0.20·PCE + 0.10·Claims + 0.10·Unemployment
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground">ITS (Inflation Trend Score)</p>
                <p className="text-sm text-muted-foreground">
                  Linear regression slope of CPI over 3 months. Positive = Inflation rising.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground">LDS (Labor Deterioration Score)</p>
                <p className="text-sm text-muted-foreground">
                  z(Claims) + z(Unemployment) - z(NFP). Positive = Labor weakening.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground">FPPI (Fed Policy Pressure Index)</p>
                <p className="text-sm text-muted-foreground">
                  0.5·ITS + 0.3·MSI + 0.2·LDS. Higher = More hawkish policy = Bearish for gold.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </main>
  );
}
