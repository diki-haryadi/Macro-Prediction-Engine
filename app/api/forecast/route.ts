import { NextRequest, NextResponse } from 'next/server';
import { getLatestForecast, getLatestMacroFeatures } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const forecast = getLatestForecast();

    if (!forecast) {
      return NextResponse.json(
        {
          error: 'Unable to generate forecast - no price data available',
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        timestamp: forecast.timestamp,
        forecast: {
          weekly: forecast.weekly,
          monthly: forecast.monthly,
          yearly: forecast.yearly,
        },
        metrics: {
          fppi: forecast.fppi,
          msi: forecast.msi,
        },
        explanation: 'Forecast generated from XAUUSD price data and macro metrics',
      },
      {
        headers: {
          'Cache-Control': 'no-store, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching forecast:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
