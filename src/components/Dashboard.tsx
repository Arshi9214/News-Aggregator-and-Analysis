import { BookMarked, TrendingUp, Calendar, FileText } from 'lucide-react';
import { NewsArticle, ProcessedPDF, ThemeMode } from '../App';

interface DashboardProps {
  articles: NewsArticle[];
  processedPDFs: ProcessedPDF[];
  language: string;
  onViewAnalysis: (article: NewsArticle) => void;
  onToggleBookmark: (id: string) => void;
  onTogglePDFBookmark: (id: string) => void;
  themeMode?: ThemeMode;
}

export function Dashboard({ articles, processedPDFs, language, onViewAnalysis, onToggleBookmark, onTogglePDFBookmark, themeMode }: DashboardProps) {
  const isStealth = themeMode === 'stealth';
  const isDark = themeMode === 'dark';
  const cardBg = isStealth ? 'bg-[#0a0a0a] border-gray-800' : isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const textMuted = isStealth || isDark ? 'text-gray-400' : 'text-gray-500';
  const textMain = isStealth || isDark ? 'text-white' : 'text-gray-900';

  const bookmarkedArticles = articles.filter(a => a.bookmarked);
  const bookmarkedPDFs = processedPDFs.filter(p => p.bookmarked);
  const recentItems = articles.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="px-1">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`rounded-xl p-5 border ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs ${textMuted}`}>Total Articles</p>
              <p className="text-2xl font-bold mt-1">{articles.length}</p>
            </div>
            <div className="p-2 rounded-lg bg-gray-700/30">
              <TrendingUp className="h-5 w-5 text-blue-400" />
            </div>
          </div>
        </div>
        <div className={`rounded-xl p-5 border ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs ${textMuted}`}>Bookmarks</p>
              <p className="text-2xl font-bold mt-1">{bookmarkedArticles.length + bookmarkedPDFs.length}</p>
            </div>
            <div className="p-2 rounded-lg bg-green-700/20">
              <BookMarked className="h-5 w-5 text-green-400" />
            </div>
          </div>
        </div>
        <div className={`rounded-xl p-5 border ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs ${textMuted}`}>PDFs</p>
              <p className="text-2xl font-bold mt-1">{processedPDFs.length}</p>
            </div>
            <div className="p-2 rounded-lg bg-purple-700/20">
              <FileText className="h-5 w-5 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      <div className={`rounded-xl p-5 border ${cardBg}`}>
        <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Recent Articles</h3>
        {recentItems.length === 0 ? (
          <p className={`text-center py-8 ${textMuted}`}>No articles yet. Fetch some news to get started.</p>
        ) : (
          <div className="space-y-3">
            {recentItems.map(article => (
              <div key={article.id} className="flex items-start gap-3 p-3 rounded-lg border border-transparent hover:border-gray-700/50 transition-colors cursor-pointer" onClick={() => onViewAnalysis(article)}>
                <span className="text-gray-500 mt-0.5">•</span>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-medium ${textMain} truncate`}>{article.title}</h4>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                    <span>{typeof article.source === 'string' ? article.source : article.source?.name || 'Unknown'}</span>
                    <span>•</span>
                    <span>{article.date.toLocaleDateString()}</span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); onToggleBookmark(article.id); }} className="p-1.5 rounded hover:bg-gray-700/30 text-gray-400">
                  <BookMarked className={`h-4 w-4 ${article.bookmarked ? 'text-yellow-400 fill-yellow-400' : ''}`} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
