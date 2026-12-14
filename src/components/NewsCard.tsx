import { useState } from 'react';
import { Bookmark, ExternalLink, ChevronDown, ChevronUp, Lightbulb, Loader2, Translate, Globe } from 'lucide-react';
import { NewsArticle } from '../App';

interface NewsCardProps {
  article: NewsArticle;
  onToggleBookmark: (id: string) => void;
  onViewAnalysis: (article: NewsArticle) => void;
  isSummarizing?: boolean;
  isAnalyzing?: Set<string>;
  setIsAnalyzing?: (s: Set<string>) => void;
  themeMode?: 'light' | 'dark' | 'stealth' | 'newspaper';
}

export function NewsCard({ article, onToggleBookmark, onViewAnalysis, isSummarizing = false, isAnalyzing, setIsAnalyzing, themeMode }: NewsCardProps) {
  const isStealth = themeMode === 'stealth';
  const isDark = themeMode === 'dark';
  const cardBg = isStealth ? 'bg-[#0a0a0a] border-gray-800' : isDark ? 'bg-gray-900 border-gray-800' : themeMode === 'newspaper' ? 'bg-[#f9f3e8] border-[#8b7355]' : 'bg-white border-gray-200';
  const textMain = isStealth || isDark ? 'text-white' : themeMode === 'newspaper' ? 'text-[#2c1810]' : 'text-gray-900';
  const textMuted = isStealth || isDark ? 'text-gray-400' : themeMode === 'newspaper' ? 'text-[#5a4a3a]' : 'text-gray-500';

  const sourceName = typeof article.source === 'string'
    ? article.source
    : article.source?.name || (article.url ? new URL(article.url).hostname.replace('www.', '').replace('.com', '') : 'Unknown');

  const [showTakeaways, setShowTakeaways] = useState(false);
  const isAnalyzingNow = isAnalyzing?.has(article.id) || false;
  const hasAnalysis = article.analysis?.summary && article.analysis.summary.length > 20;
  const hasSummary = article.summary && article.summary.length > 20;

  const handleSummarize = async () => {
    if (!setIsAnalyzing) return;
    setIsAnalyzing(prev => new Set([...prev, article.id]));
    try {
      onViewAnalysis(article);
    } finally {
      setIsAnalyzing(prev => {
        const next = new Set(prev);
        next.delete(article.id);
        return next;
      });
    }
  };

  return (
    <div className={`rounded-xl border overflow-hidden hover:shadow-xl transition-shadow ${cardBg}`}>
      {article.imageUrl && (
        <div className="relative h-48 sm:h-56 overflow-hidden bg-gray-800/50">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>
      )}
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className={`text-lg font-semibold ${textMain} mb-2`}>{article.title}</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <span className="font-medium">{sourceName}</span>
              <span>•</span>
              <span>{article.date.toLocaleDateString()}</span>
            </div>
          </div>
          <button
            onClick={() => onToggleBookmark(article.id)}
            className="flex-shrink-0 p-2 rounded-lg hover:bg-gray-700/30 transition-colors text-gray-400"
            aria-label="Bookmark"
          >
            <Bookmark className={`h-5 w-5 ${article.bookmarked ? 'text-yellow-400 fill-yellow-400' : ''}`} />
          </button>
        </div>
        {hasSummary && (
          <p className={`text-sm text-gray-300 dark:text-gray-400 mb-4 line-clamp-2`}>{article.summary}</p>
        )}
        {hasAnalysis && (
          <div className="mb-4">
            <button
              onClick={() => setShowTakeaways(!showTakeaways)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-gray-700/50 text-left transition-colors text-sm font-medium"
              style={{ minHeight: '44px' }}
            >
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                <span>Key Points</span>
              </div>
              {showTakeaways ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            {showTakeaways && (
              <div className="mt-2 p-3 rounded-lg border border-gray-700/30 bg-gray-800/30">
                <ul className="space-y-2 text-sm text-gray-300">
                  {(article.analysis?.keyTakeaways || []).slice(0, 3).map((takeaway, i) => (
                    <li key={i} className="flex items-start gap-2 line-clamp-1">
                      <span className="flex-shrink-0 mt-1 h-1.5 w-1.5 rounded-full bg-yellow-500" />
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          {!hasAnalysis && !isSummarizing && (
            <button
              onClick={handleSummarize}
              disabled={isAnalyzingNow}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors text-sm font-medium ${isStealth ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : themeMode === 'newspaper' ? 'bg-[#8b7355] text-white hover:bg-[#6b5744]' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              style={{ minHeight: '44px' }}
            >
              {isAnalyzingNow ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />}
              <span>Get Summary</span>
            </button>
          )}
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors text-sm font-medium ${isStealth ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700' : themeMode === 'newspaper' ? 'bg-[#8b7355] text-white hover:bg-[#6b5744] border-[#6b5744]' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
            style={{ minHeight: '44px' }}
          >
            <ExternalLink className="h-4 w-4" />
            Read Full
          </a>
        </div>
      </div>
    </div>
  );
}
