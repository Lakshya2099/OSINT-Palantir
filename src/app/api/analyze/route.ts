import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import CountryRisk from '@/models/CountryRisk';
import { getCountryRiskIntel } from '@/lib/reddit';
import { analyzeCountryRisk } from '@/lib/ai';
import { getCoordinates } from '@/lib/countries';

export async function POST(req: Request) {
  try {
    let country;
    try {
      const body = await req.json();
      country = body.country;
    } catch {
      return NextResponse.json({ error: 'Valid JSON required' }, { status: 400 });
    }

    if (!country || typeof country !== 'string' || country.length > 50) {
      return NextResponse.json({ error: 'Valid country name required (max 50 chars)' }, { status: 400 });
    }

    await dbConnect();

    const existing = await CountryRisk.findOne({ countryName: country });
    if (existing) {
      // Shorten cache to 1 hour for better "real-time" experience
      const isFresh = (new Date().getTime() - new Date(existing.lastUpdated).getTime()) < (60 * 60 * 1000);
      if (isFresh) {
        return NextResponse.json(existing);
      }
    }

    // 1. Fetch intel
    const newsItems = await getCountryRiskIntel(country);

    // 2. Quick Keyword-Based Risk Assessment (No AI)
    const calculateQuickRisk = (items: any[]) => {
      const dangerWords = ['bomb', 'terror', 'shooting', 'dead', 'killed', 'war', 'conflict', 'evacuation', 'critical', 'alert', 'protest', 'riot', 'clash'];
      const warningWords = ['warning', 'safety', 'unrest', 'crime', 'threat', 'unsafe', 'avoid', 'risk'];

      let dangerCount = 0;
      let warningCount = 0;

      const allText = items.map(i => (i.title + " " + i.content).toLowerCase()).join(" ");

      dangerWords.forEach(w => { if (allText.includes(w)) dangerCount++; });
      warningWords.forEach(w => { if (allText.includes(w)) warningCount++; });

      if (dangerCount > 2) return { riskLevel: 'Critical', score: 85 + (dangerCount * 2) };
      if (dangerCount > 0 || warningCount > 3) return { riskLevel: 'High', score: 70 + (warningCount * 2) };
      if (warningCount > 0) return { riskLevel: 'Medium', score: 40 + (warningCount * 5) };
      return { riskLevel: 'Low', score: 15 };
    };

    const quickAssessment = calculateQuickRisk(newsItems);

    // 3. Update DB (AI Summary is pending)
    const coords = getCoordinates(country);

    const riskData = {
      countryName: country,
      riskLevel: quickAssessment.riskLevel,
      score: Math.min(quickAssessment.score, 100),
      summary: existing?.summary || "STRATEGIC_SITREP_PENDING // INITIATE_AI_UPLINK_FOR_TACTICAL_BRIEF",
      sources: newsItems.slice(0, 10).map((p: any) => ({
        title: p.title,
        url: p.url,
        sentiment: 'Neutral'
      })),
      coordinates: coords,
      lastUpdated: new Date()
    };

    const result = await CountryRisk.findOneAndUpdate(
      { countryName: country },
      riskData,
      { upsert: true, new: true }
    );

    return NextResponse.json(result);

  } catch (error: any) {
    console.error("ANALYSIS_API_EXCEPTION:", error.message);
    return NextResponse.json({
      error: 'Internal Server Error',
      details: error.message || String(error)
    }, { status: 500 });
  }
}
