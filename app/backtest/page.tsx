'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';

export default function BacktestPage() {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  const handleAnalyze = () => {
    setLoading(true);
    // Simulate analysis
    setTimeout(() => setLoading(false), 1000);
  };

  return (
    <main className="min-h-screen bg-background">
      <DashboardLayout>
        <div className="space-y-6 max-w-4xl">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Historical Analysis</h2>
            <p className="text-muted-foreground">
              Select a date to view macro state and gold reaction
            </p>
          </div>

          {/* Date Picker */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Select Analysis Date
              </CardTitle>
              <CardDescription>
                View the macro environment and XAUUSD price action on a specific date
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                type="date"
                value={selectedDate}
                onChange={handleDateChange}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
              />
              <Button onClick={handleAnalyze} disabled={loading} className="w-full">
                {loading ? 'Analyzing...' : 'Analyze'}
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card>
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Select a date and click Analyze to view historical macro state and gold reaction.
              </p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </main>
  );
}
