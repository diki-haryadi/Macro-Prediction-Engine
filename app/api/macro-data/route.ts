import { NextRequest, NextResponse } from 'next/server';
import { getLatestMacroFeatures, getLatestPrice } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const macroFeatures = getLatestMacroFeatures();
    const priceData = getLatestPrice('D1');

    if (!macroFeatures || !priceData) {
      return NextResponse.json(
        {
          error: 'No data available',
          message: 'Unable to load price and macro data',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        timestamp: macroFeatures.timestamp,
        price: priceData.close,
        priceChange60Day: macroFeatures.priceChange60Day,
        macroFeatures: {
          msi: macroFeatures.msi,
          its: macroFeatures.its,
          lds: macroFeatures.lds,
          fppi: macroFeatures.fppi,
          pcf: macroFeatures.pcf,
          ema12: macroFeatures.ema12,
          atr12: macroFeatures.atr12,
        },
        priceData: {
          timestamp: priceData.timestamp,
          close: priceData.close,
          high: priceData.high,
          low: priceData.low,
          open: priceData.open,
          volume: priceData.volume,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching macro data:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
