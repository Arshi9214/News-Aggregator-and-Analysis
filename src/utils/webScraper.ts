/**
 * Web Scraper for Full Article Content
 * Fetches complete article text from URLs for better AI analysis
 */

interface ScrapedContent {
  content: string;
  success: boolean;
  error?: string;
}

function extractTextFromHTML(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const scripts = doc.querySelectorAll('script, style, nav, header, footer, aside, .advertisement, .ads, .social-share');
  scripts.forEach(el => el.remove());

  const contentSelectors = [
    'article',
    '.article-content',
    '.post-content',
    '.entry-content',
    '.content',
    '.story-body',
    '.article-body',
    'main',
    '.main-content'
  ];

  let content = '';

  for (const selector of contentSelectors) {
    const element = doc.querySelector(selector);
    if (element) {
      content = element.textContent || '';
      if (content.length > 500) {
        break;
      }
    }
  }

  if (content.length < 500) {
    content = doc.body?.textContent || '';
  }

  return content
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n')
    .trim();
}

export async function scrapeArticleContent(url: string): Promise<ScrapedContent> {
  if (!url) {
    return { content: '', success: false, error: 'No URL provided' };
  }

  const scraperProxy = import.meta.env.VITE_API_URL?.replace('/api', '') + '/api/proxy/scrape';

  const corsProxies = [
    scraperProxy ? `${scraperProxy}?url=` : null,
    'https://corsproxy.io/?',
    'https://api.allorigins.win/raw?url='
  ].filter(Boolean) as string[];

  for (let i = 0; i < corsProxies.length; i++) {
    try {
      console.log(`🌐 Scraping article via proxy ${i + 1}: ${url}`);

      const proxyUrl = corsProxies[i] + encodeURIComponent(url);
      const response = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const html = await response.text();
      const content = extractTextFromHTML(html);

      if (content.length > 200) {
        console.log(`✅ Scraped ${content.length} characters from ${url}`);
        return {
          content: content.substring(0, 8000),
          success: true
        };
      } else {
        throw new Error('Insufficient content extracted');
      }

    } catch (error) {
      console.warn(`❌ Proxy ${i + 1} failed for ${url}:`, error);

      if (i === corsProxies.length - 1) {
        return {
          content: '',
          success: false,
          error: `All proxies failed: ${error}`
        };
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return { content: '', success: false, error: 'All proxies exhausted' };
}

export async function scrapeMultipleArticles(
  urls: string[],
  onProgress?: (completed: number, total: number) => void
): Promise<Map<string, ScrapedContent>> {
  const results = new Map<string, ScrapedContent>();
  const delay = 2000;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];

    try {
      const result = await scrapeArticleContent(url);
      results.set(url, result);

      if (onProgress) {
        onProgress(i + 1, urls.length);
      }

      if (i < urls.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }

    } catch (error) {
      console.error(`Failed to scrape ${url}:`, error);
      results.set(url, {
        content: '',
        success: false,
        error: String(error)
      });
    }
  }

  return results;
}
