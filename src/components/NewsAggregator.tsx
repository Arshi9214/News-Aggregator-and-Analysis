import { useState, useCallback, useEffect } from 'react';
import { RefreshCw, Search, Download, Loader2, ArrowUp, Plus, ExternalLink, Translate } from 'lucide-react';
import { NewsArticle, Topic, ThemeMode } from '../App';
import { NewsCard } from './NewsCard';
import { fetchNews, getDateRange } from '../utils/multiNewsApi';
import { toast } from 'sonner';

interface NewsAggregatorProps {
  language: string;
  selectedTopics: Topic[];
  onArticlesLoaded: (articles: NewsArticle[] | ((prev: NewsArticle[]) => NewsArticle[])) => void;
  articles: NewsArticle[];
  onToggleBookmark: (id: string) => void;
  onViewAnalysis: (article: NewsArticle) => void;
  themeMode?: ThemeMode;
  isAnalyzing?: Set<string>;
  setIsAnalyzing?: (s: Set<string>) => void;
}

export function NewsAggregator({ language, selectedTopics, onArticlesLoaded, articles, onToggleBookmark, onViewAnalysis, themeMode, isAnalyzing, setIsAnalyzing }: NewsAggregatorProps) {
  const isStealth = themeMode === 'stealth';
  const isDark = themeMode === 'dark';
  const cardBg = isStealth ? 'bg-[#0a0a0a] border-gray-800' : isDark ? 'bg-gray-900 border-gray-800' : themeMode === 'newspaper' ? 'bg-[#f9f3e8] border-[#8b7355]' : 'bg-white border-gray-200';
  const textMain = isStealth || isDark ? 'text-white' : themeMode === 'newspaper' ? 'text-[#2c1810]' : 'text-gray-900';
  const textMuted = isStealth || isDark ? 'text-gray-400' : themeMode === 'newspaper' ? 'text-[#5a4a3a]' : 'text-gray-500';

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<'24h' | 'week' | 'month'>('24h');
  const [displayCount, setDisplayCount] = useState(20);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleFetchNews = async () => {
    setLoading(true);
    try {
      const dates = getDateRange(dateRange);
      const fetched = await fetchNews(selectedTopics, dates, language as any, (newArticles) => {
        onArticlesLoaded((prev) => {
          const combined = [...prev, ...newArticles];
          const seen = new Set<string>();
          return combined.filter(a => {
            if (seen.has(a.url)) return false;
            seen.add(a.url);
            return true;
          });
        });
      });
      onArticlesLoaded(fetched);
      setDisplayCount(20);
      toast.success(`Loaded ${fetched.length} articles`);
    } catch (e: any) {
      toast.error(e.message || 'Failed to fetch news');
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter(a => {
    const q = searchQuery.toLowerCase();
    return q === '' || a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q);
  }).sort((a, b) => sortOrder === 'newest' ? b.date.getTime() - a.date.getTime() : a.date.getTime() - b.date.getTime());

  const displayedArticles = filteredArticles.slice(0, displayCount);

  return (
    <div className="space-y-6">
      <div>
        <h2 className={`text-2xl font-bold ${textMain}`}>News Feed</h2>
        <p className={`text-sm ${textMuted} mt-1`}>Latest headlines from trusted sources</p>
      </div>

      {loading && (
        <div className="fixed top-24 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg border bg-gray-900 text-white">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Fetching news...</span>
        </div>
      )}

      <div className={`rounded-xl p-4 border ${cardBg}`}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:border-transparent ${isStealth ? 'bg-[#0a0a0a] border-gray-700 text-gray-300 focus:ring-blue-500' : themeMode === 'newspaper' ? 'bg-[#f4e8d0] border-[#8b7355] text-[#2c1810]' : 'bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:ring-blue-500'}`}
            />
          </div>
          <div>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className={`w-full px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:border-transparent ${isStealth ? 'bg-[#0a0a0a] border-gray-700 text-gray-300 focus:ring-blue-500' : themeMode === 'newspaper' ? 'bg-[#f4e8d0] border-[#8b7355] text-[#2c1810]' : 'bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:ring-blue-500'}`}
            >
              <option value="24h">Last 24 Hours</option>
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
            </select>
          </div>
          <div>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className={`w-full px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:border-transparent ${isStealth ? 'bg-[#0a0a0a] border-gray-700 text-gray-300 focus:ring-blue-500' : themeMode === 'newspaper' ? 'bg-[#f4e8d0] border-[#8b7355] text-[#2c1810]' : 'bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:ring-blue-500'}`}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleFetchNews}
              disabled={loading}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${isStealth ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700' : themeMode === 'newspaper' ? 'bg-[#8b7355] text-white hover:bg-[#6b5744]' : 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400'}`}
            >
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Fetching...</> : <><RefreshCw className="h-4 w-4" /> Fetch News</>}
            </button>
            <button
              onClick={() => {
                const data = displayedArticles.map(a => ({ title: a.title, source: typeof a.source === 'string' ? a.source : a.source?.name, date: a.date.toISOString(), summary: a.summary || '' }));
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `ninja-news-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              disabled={displayedArticles.length === 0}
              className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium disabled:opacity-50 ${isStealth ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700' : themeMode === 'newspaper' ? 'bg-[#8b7355] text-white hover:bg-[#6b5744] border-[#6b5744]' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {displayedArticles.length === 0 ? (
        <div className={`rounded-xl p-16 border text-center ${cardBg}`}>
          <p className={`${textMuted}`}>No articles found. Click "Fetch News" to load latest headlines.</p>
        </div>
      ) : (
        <>
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {displayedArticles.map(article => (
              <div key={article.id} className="break-inside-avoid">
                <NewsCard
                  article={article}
                  onToggleBookmark={onToggleBookmark}
                  onViewAnalysis={onViewAnalysis}
                  isSummarizing={loading}
                  isAnalyzing={isAnalyzing}
                  setIsAnalyzing={setIsAnalyzing}
                  themeMode={themeMode}
                />
              </div>
            ))}
          </div>
          {displayCount < filteredArticles.length && (
            <div className="flex justify-center pt-4">
              <button
                onClick={() => setDisplayCount(prev => prev + 20)}
                className={`px-6 py-3 rounded-lg transition-colors text-sm font-medium ${isStealth ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700' : themeMode === 'newspaper' ? 'bg-[#8b7355] text-white hover:bg-[#6b5744] border-[#6b5744]' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                <Plus className="h-5 w-5" /> Show More
              </button>
            </div>
          )}
        </>
      )}

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 left-8 p-3 bg-gray-900/80 hover:bg-gray-900 text-white rounded-full shadow-lg backdrop-blur-sm"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
