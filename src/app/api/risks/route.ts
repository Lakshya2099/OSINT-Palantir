import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import CountryRisk from '@/models/CountryRisk';

export async function GET() {
  try {
    await dbConnect();
    const risks = await CountryRisk.find({}).sort({ score: -1 }); // Highest risk first
    return NextResponse.json(risks);
  } catch (error: any) {
    console.error('RISKS_API_ERROR:', error.message || error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}
