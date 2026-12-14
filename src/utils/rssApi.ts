import { NewsArticle, Topic, Language } from '../App';
import { generateLightweightSummary } from './groqApi';
import { translateNewsContent } from './translator';

// Indian news RSS feeds (most reliable sources)
const RSS_FEEDS = {
  toi: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms',
  hindu: 'https://www.thehindu.com/news/national/feeder/default.rss',
  indianExpress: 'https://indianexpress.com/feed/',
  hindustanTimes: 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml',
  ndtv: 'https://feeds.feedburner.com/ndtvnews-top-stories',
  livemint: 'https://www.livemint.com/rss/news',
  wire: 'https://thewire.in/feed',
  indiaToday: 'https://www.indiatoday.in/rss/home',

  toiPolitics: 'https://timesofindia.indiatimes.com/rssfeeds/1898055.cms',
  toiEconomy: 'https://timesofindia.indiatimes.com/rssfeeds/1898056.cms',
  hinduPolitics: 'https://www.thehindu.com/news/national/feeder/default.rss',
  hinduBusiness: 'https://www.thehindu.com/business/feeder/default.rss',
  ieIndia: 'https://indianexpress.com/section/india/feed/',
  iePolitics: 'https://indianexpress.com/section/political-pulse/feed/',
  ndtvIndia: 'https://feeds.feedburner.com/ndtvnews-india-news',
  ndtvBusiness: 'https://feeds.feedburner.com/ndtvprofit-latest',
  mintPolitics: 'https://www.livemint.com/rss/politics',
  mintEconomy: 'https://www.livemint.com/rss/economy'
};

const RSS_PROXY_URL = import.meta.env.VITE_RSS_PROXY;

const CORS_PROXIES = [
  'https://corsproxy.io/?',
  RSS_PROXY_URL ? `${RSS_PROXY_URL}?url=` : null,
  'https://api.allorigins.win/raw?url='
].filter(Boolean) as string[];

function cleanHTML(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

function isEnglish(text: string): boolean {
  const hindiPattern = /[\u0900-\u097F]/;
  return !hindiPattern.test(text);
}

export async function fetchRSSNews(
  topics: Topic[],
  language: Language,
  dateRange?: { from: Date; to: Date },
  onArticlesFound?: (articles: NewsArticle[]) => void
): Promise<NewsArticle[]> {
  const articles: NewsArticle[] = [];

  for (const [source, feedUrl] of Object.entries(RSS_FEEDS)) {
    let success = false;

    for (const proxy of CORS_PROXIES) {
      try {
        const proxiedUrl = proxy + encodeURIComponent(feedUrl);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(proxiedUrl, {
          method: 'GET',
          headers: { 'Accept': 'application/xml, text/xml' },
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) continue;

        const text = await response.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');

        const items = xml.querySelectorAll('item');
        if (items.length === 0) continue;

        const sourceArticles: NewsArticle[] = [];

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const title = item.querySelector('title')?.textContent || 'Untitled';
          const description = item.querySelector('description')?.textContent || '';
          const contentEncoded = item.querySelector('content\\\\:encoded, encoded')?.textContent || '';
          const content = cleanHTML(contentEncoded || description || title);

          if (language === 'en' && !isEnglish(title + ' ' + content)) {
            continue;
          }

          const link = item.querySelector('link')?.textContent || '';
          const pubDate = item.querySelector('pubDate')?.textContent || '';
          const guid = item.querySelector('guid')?.textContent || '';

          let imageUrl: string | undefined;
          const mediaContent = item.querySelector('media\\\\:content, content');
          const mediaThumbnail = item.querySelector('media\\\\:thumbnail, thumbnail');
          imageUrl = mediaContent?.getAttribute('url') || mediaThumbnail?.getAttribute('url');

          if (!imageUrl) {
            const enclosure = item.querySelector('enclosure[type^="image"]');
            imageUrl = enclosure?.getAttribute('url') || undefined;
          }

          if (!imageUrl && description) {
            const imgMatch = description.match(/<img[^>]+src=[\"']([^\"']+)[\"']/i);
            imageUrl = imgMatch?.[1];
          }

          if (!imageUrl && contentEncoded) {
            const imgMatch = contentEncoded.match(/<img[^>]+src=[\"']([^\"']+)[\"']/i);
            imageUrl = imgMatch?.[1];
          }

          const { title: translatedTitle, content: translatedContent } =
            await translateNewsContent(title, content, language);

          const hasRealContent = content.length > title.length + 50;

          const article: NewsArticle = {
            id: `rss-${source}-${guid || link || Date.now()}-${i}`,
            title: translatedTitle,
            content: hasRealContent ? translatedContent : `${translatedTitle}. Click 'Generate Summary' for AI analysis or visit the article link for full content.`,
            summary: hasRealContent ? translatedContent.substring(0, 300) : 'Click Generate Summary for AI-powered analysis',
            source: { name: source.toUpperCase() },
            date: pubDate ? new Date(pubDate) : new Date(),
            topics: detectTopics(title + ' ' + content, topics),
            language,
            url: link,
            imageUrl,
            bookmarked: false,
            hasRealContent
          };

          sourceArticles.push(article);
        }

        articles.push(...sourceArticles);

        if (sourceArticles.length > 0 && onArticlesFound) {
          const filteredSourceArticles = sourceArticles.filter(article => {
            if (!dateRange) return true;
            const articleTime = article.date.getTime();
            return articleTime >= dateRange.from.getTime() && articleTime <= dateRange.to.getTime();
          });

          if (filteredSourceArticles.length > 0) {
            const uniqueFiltered = removeDuplicates(filteredSourceArticles);
            onArticlesFound(uniqueFiltered);
          }
        }

        success = true;
        console.log(`✅ RSS ${source}: Fetched ${items.length} items via ${proxy}`);
        break;
      } catch (error) {
        console.log(`⚠️ RSS ${source} failed with ${proxy}:`, error);
        continue;
      }
    }

    if (!success) {
      console.error(`❌ All proxies failed for ${source}`);
    }
  }

  const uniqueArticles = removeDuplicates(articles);

  const sortedArticles = uniqueArticles.sort((a, b) => {
    if (a.hasRealContent && !b.hasRealContent) return -1;
    if (!a.hasRealContent && b.hasRealContent) return 1;
    return b.date.getTime() - a.date.getTime();
  });

  if (dateRange) {
    const daysDiff = (dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24);
    if (daysDiff > 7) {
      console.log('⚠️ Custom range >7 days: returning all RSS articles (RSS only has recent news)');
      return sortedArticles;
    }
  }

  return sortedArticles.filter(article => {
    if (!dateRange) return true;
    const articleTime = article.date.getTime();
    return articleTime >= dateRange.from.getTime() && articleTime <= dateRange.to.getTime();
  });
}

function removeDuplicates(articles: NewsArticle[]): NewsArticle[] {
  const unique: NewsArticle[] = [];
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();

  for (const article of articles) {
    if (article.url && seenUrls.has(article.url)) {
      continue;
    }

    const titleToCheck = article.originalTitle || article.title;
    const normalizedTitle = titleToCheck
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const titleKey = normalizedTitle.substring(0, 40);

    let isDuplicate = false;
    for (const seenTitle of seenTitles) {
      if (titleKey === seenTitle ||
          (titleKey.length > 20 && seenTitle.includes(titleKey.substring(0, 30))) ||
          (seenTitle.length > 20 && titleKey.includes(seenTitle.substring(0, 30)))) {
        isDuplicate = true;
        break;
      }
    }

    if (!isDuplicate && normalizedTitle.length > 10) {
      if (article.url) seenUrls.add(article.url);
      seenTitles.add(titleKey);
      unique.push(article);
    }
  }

  console.log(`🔄 RSS: Removed ${articles.length - unique.length} duplicates (${articles.length} → ${unique.length})`);
  return unique;
}

export async function generateRSSSummary(
  article: NewsArticle,
  language: Language
): Promise<NewsArticle> {
  try {
    const summaryResult = await generateLightweightSummary(
      article.title,
      article.content,
      article.summary || '',
      language
    );

    return {
      ...article,
      summary: summaryResult.summary,
      analysis: {
        summary: summaryResult.summary,
        keyTakeaways: summaryResult.keyTakeaways,
        examRelevance: '',
        importantFacts: [],
        potentialQuestions: [],
        relatedTopics: article.topics
      }
    };
  } catch (error) {
    console.error('Error generating RSS summary:', error);
    return article;
  }
}

function detectTopics(content: string, selectedTopics: Topic[]): Topic[] {
  const lowerContent = content.toLowerCase();
  const keywords: Record<Topic, string[]> = {
    all: [],
    economy: ['economy', 'economic', 'gdp', 'rbi', 'budget', 'market', 'finance', 'financial', 'bank', 'banking', 'stock', 'trade', 'export', 'import', 'inflation', 'fiscal', 'monetary', 'investment', 'revenue', 'tax', 'rupee', 'dollar', 'currency', 'debt', 'loan', 'credit', 'nifty', 'sensex', 'sebi', 'reserve bank'],
    polity: ['government', 'parliament', 'politics', 'political', 'election', 'minister', 'ministry', 'prime minister', 'president', 'governor', 'chief minister', 'bjp', 'congress', 'party', 'coalition', 'lok sabha', 'rajya sabha', 'bill', 'law', 'constitution', 'supreme court', 'high court', 'judiciary', 'cabinet', 'policy', 'reform', 'governance', 'democracy', 'vote', 'campaign'],
    environment: ['environment', 'environmental', 'climate', 'pollution', 'green', 'carbon', 'emission', 'renewable', 'solar', 'wind', 'energy', 'forest', 'wildlife', 'conservation', 'biodiversity', 'ecosystem', 'global warming', 'sustainability', 'waste', 'recycle', 'clean', 'air quality', 'water', 'river', 'ocean', 'plastic', 'deforestation', 'endangered'],
    international: ['foreign', 'international', 'global', 'world', 'country', 'nation', 'bilateral', 'multilateral', 'united nations', 'un', 'usa', 'china', 'pakistan', 'russia', 'europe', 'asia', 'africa', 'america', 'treaty', 'agreement', 'diplomacy', 'ambassador', 'embassy', 'border', 'war', 'conflict', 'peace', 'trade deal', 'summit', 'g20', 'brics'],
    science: ['technology', 'tech', 'science', 'scientific', 'isro', 'research', 'innovation', 'space', 'satellite', 'rocket', 'ai', 'artificial intelligence', 'machine learning', 'digital', 'internet', 'cyber', 'data', 'computer', 'software', 'hardware', 'startup', 'innovation', 'patent', 'discovery', 'experiment', 'laboratory', 'scientist', 'engineer', 'quantum', '5g'],
    society: ['education', 'health', 'healthcare', 'society', 'social', 'welfare', 'poverty', 'unemployment', 'employment', 'job', 'skill', 'training', 'school', 'college', 'university', 'student', 'teacher', 'hospital', 'doctor', 'medicine', 'disease', 'vaccine', 'covid', 'pandemic', 'public health', 'ngo', 'charity', 'community', 'rural', 'urban', 'women', 'child'],
    history: ['history', 'historical', 'heritage', 'ancient', 'medieval', 'independence', 'freedom', 'struggle', 'monument', 'archaeological', 'museum', 'culture', 'tradition', 'legacy', 'civilization', 'empire', 'dynasty', 'king', 'queen', 'war', 'battle', 'revolution', 'colonial', 'british raj', 'partition'],
    geography: ['geography', 'geographical', 'natural', 'resources', 'region', 'state', 'district', 'city', 'village', 'mountain', 'river', 'valley', 'plateau', 'plain', 'coast', 'island', 'desert', 'forest', 'mineral', 'oil', 'gas', 'coal', 'water resources', 'irrigation', 'agriculture', 'farming', 'crop', 'monsoon', 'rainfall', 'drought', 'flood']
  };

  const topicScores: Record<string, number> = {};

  for (const [topic, words] of Object.entries(keywords)) {
    if (topic === 'all') continue;
    let score = 0;
    for (const word of words) {
      if (lowerContent.includes(word)) {
        score++;
      }
    }
    if (score > 0) {
      topicScores[topic] = score;
    }
  }

  const detected = Object.entries(topicScores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([topic]) => topic as Topic);

  return detected.length > 0 ? detected : ['all'];
}
