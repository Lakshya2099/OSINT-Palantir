import https from 'https';

export async function analyzeCountryRisk(countryName: string, intelItems: any[]) {
  const apiKey = (process.env.GOOGLE_API_KEY || "").split('\n')[0].split('\r')[0].trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(apiKey)}`;

  const postsText = intelItems.length > 0
    ? intelItems.map((p, i) => `${p.title.replace(/["']/g, "")}: ${p.content.substring(0, 150).replace(/["']/g, "")}`).join('\n')
    : "General global data.";

  const prompt = `You are a Senior Strategic Intelligence Analyst. Analyze the security risk for ${countryName} based on the following intercepted news intelligence:

INTERCEPTED_DATA:
${postsText}

Provide a high-fidelity tactical assessment.
Response MUST be valid JSON (NO MARKDOWN) with the following structure:
{
  "riskLevel": "Low" | "Medium" | "High" | "Critical",
  "score": <0-100 indicating intensity>,
  "summary": "<Concise tactical briefing, max 3 sentences.>",
  "riskFactors": ["<Specific threat 1>", "<Specific threat 2>", ...],
  "recommendations": ["<Actionable advice 1>", "<Actionable advice 2>", ...]
}

Focus on political stability, civil unrest, military activity, and immediate safety threats.`;

  const payload = JSON.stringify({
    contents: [{
      parts: [{ text: prompt }]
    }],
    generationConfig: {
      response_mime_type: "application/json"
    }
  });

  return new Promise((resolve, reject) => {
    const req = https.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          if (res.statusCode !== 200) {
            console.error("[AI_REST_ERROR]", res.statusCode, data);
            return resolve({
              riskLevel: "Medium",
              score: 55,
              summary: `STRATEGIC_SITREP_ENCRYPTED: SIGNAL_STRENGTH_LOW (${res.statusCode})`,
              riskFactors: ["Communication Interruption"],
              recommendations: ["Retry Uplink"]
            });
          }
          const json = JSON.parse(data);
          let text = json.candidates?.[0]?.content?.parts?.[0]?.text || "";

          // Clean the response if Gemini wraps it in markdown
          text = text.replace(/```json/g, '').replace(/```/g, '').trim();
          const firstBrace = text.indexOf('{');
          const lastBrace = text.lastIndexOf('}');
          if (firstBrace !== -1 && lastBrace !== -1) {
            text = text.substring(firstBrace, lastBrace + 1);
          }

          const parsed = JSON.parse(text);
          // Ensure arrays exist and are safe
          parsed.riskLevel = parsed.riskLevel || "Medium";
          parsed.score = typeof parsed.score === 'number' ? parsed.score : 50;
          parsed.summary = parsed.summary || "Tactical data unavailable.";
          parsed.riskFactors = Array.isArray(parsed.riskFactors) ? parsed.riskFactors : [];
          parsed.recommendations = Array.isArray(parsed.recommendations) ? parsed.recommendations : [];

          resolve(parsed);
        } catch (e: any) {
          console.error("ANALYSIS_PARSING_ERROR:", e.message, "RAW_TEXT:", data.substring(0, 100));
          resolve({
            riskLevel: "Medium",
            score: 55,
            summary: "STRATEGIC_SITREP_ENCRYPTED: PARSING_FAILURE IN SATELLITE DOWNLINK.",
            riskFactors: ["Data Corruption"],
            recommendations: ["Manual Intelligence Override"]
          });
        }
      });
    });

    req.on('error', (e) => {
      console.error("[AI_HTTPS_ERROR]", e.message);
      resolve({
        riskLevel: "Medium",
        score: 55,
        summary: `OSINT_LINK_FAILURE: ${e.message.toUpperCase()}`,
        riskFactors: ["Link Timeout"],
        recommendations: ["Re-establish Satellite Connection"]
      });
    });

    req.write(payload);
    req.end();
  });
}
