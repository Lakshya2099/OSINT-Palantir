import Parser from 'rss-parser';

const parser = new Parser();

export interface NewsItem {
  title: string;
  url: string;
  content: string;
  date: string;
  source: string;
}

// Keeping the function name compatible with existing imports
export async function getCountryRiskIntel(countryName: string): Promise<NewsItem[]> {
  try {
    const query = countryName + " breaking conflict safety unrest";
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;

    console.log(`[OSINT_UPLINK] Initiating Request: ${rssUrl}`);

    let response;
    try {
      response = await fetch(rssUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/rss+xml, application/xml, text/xml, */*'
        },
        cache: 'no-store'
      });
    } catch (fetchError: any) {
      console.error("[OSINT_UPLINK_CRITICAL_FAILURE]:", fetchError.message);
      throw new Error(`NETWORK_FETCH_FAILED: ${fetchError.message}`);
    }

    if (!response.ok) {
      throw new Error(`HTTP_ERROR: ${response.status} ${response.statusText}`);
    }

    const xml = await response.text();
    if (!xml) throw new Error("EMPTY_RSS_RESPONSE");

    const feed = await parser.parseString(xml);

    return feed.items.slice(0, 15).map(item => {
      // Google News content is often HTML. simple clean.
      const rawContent = item.contentSnippet || item.content || "";
      const cleanContent = rawContent.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ');

      return {
        title: item.title || "No Title",
        url: item.link || "",
        content: cleanContent.substring(0, 500),
        date: item.pubDate || "",
        source: item.source || "Google News"
      };
    });

  } catch (error) {
    console.error("News Scraping Failed:", error);
    return [];
  }
}
