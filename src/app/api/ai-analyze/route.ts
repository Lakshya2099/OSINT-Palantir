import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import CountryRisk from '@/models/CountryRisk';
import { getCountryRiskIntel } from '@/lib/reddit';
import { analyzeCountryRisk } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const { country } = await req.json();

    if (!country) {
      return NextResponse.json({ error: 'Country required' }, { status: 400 });
    }

    await dbConnect();

    // 1. Fetch fresh intel to ensure analysis is current
    const newsItems = await getCountryRiskIntel(country);

    // 2. Perform deep AI analysis
    const analysis: any = await analyzeCountryRisk(country, newsItems);

    // 3. Update DB with all AI-generated fields
    const result = await CountryRisk.findOneAndUpdate(
      { countryName: country },
      {
        summary: analysis.summary,
        riskLevel: analysis.riskLevel,
        score: analysis.score,
        riskFactors: analysis.riskFactors,
        recommendations: analysis.recommendations,
        lastUpdated: new Date()
      },
      { new: true }
    );

    return NextResponse.json(result);

  } catch (error: any) {
    console.error("AI_ANALYZE_ERROR:", error.message);
    return NextResponse.json({ error: 'AI Analysis Failed', details: error.message }, { status: 500 });
  }
}
