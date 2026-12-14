import { ArrowLeft, Download, Share2, ExternalLink } from 'lucide-react';
import { NewsArticle, ProcessedPDF, ThemeMode } from '../App';

interface AnalysisViewerProps {
  item: NewsArticle | ProcessedPDF;
  language: string;
  onBack: () => void;
  themeMode?: ThemeMode;
}

export function AnalysisViewer({ item, language, onBack, themeMode }: AnalysisViewerProps) {
  const isStealth = themeMode === 'stealth';
  const isDark = themeMode === 'dark';
  const cardBg = isStealth ? 'bg-[#0a0a0a] border-gray-800' : isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const textMain = isStealth || isDark ? 'text-white' : 'text-gray-900';
  const textMuted = isStealth || isDark ? 'text-gray-400' : 'text-gray-500';

  const sourceName = 'source' in item && typeof item.source === 'string'
    ? item.source
    : 'source' in item && item.source?.name
      ? item.source.name
      : 'Unknown';

  const title = 'title' in item ? item.title : item.name;
  const content = 'content' in item ? item.content : '';
  const summary = 'summary' in item ? item.summary : '';
  const analysis = 'analysis' in item ? item.analysis : undefined;
  const date = item.date ? new Date(item.date) : new Date();
  const url = 'url' in item ? item.url : undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-gray-700/30 transition-colors text-gray-400"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h2 className={`text-2xl font-bold ${textMain}`}>{title}</h2>
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
            <span>{sourceName}</span>
            <span>•</span>
            <span>{date.toLocaleDateString()}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors text-blue-400 hover:text-blue-300 dark:text-blue-400 dark:hover:text-blue-300 border border-blue-500/30 hover:bg-blue-500/10"
            >
              <ExternalLink className="h-4 w-4 mr-1" />
              Read Original
            </a>
          )}
          <button
            onClick={() => {
              const text = `${title}\n\n${summary || content.substring(0, 500)}\n\nSource: ${sourceName}\n${url}`;
              navigator.clipboard.writeText(text);
            }}
            className="p-2 rounded-lg hover:bg-gray-700/30 transition-colors text-gray-400"
          >
            <Share2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className={`rounded-xl p-6 border ${cardBg}`}>
        <h3 className="font-semibold mb-3 text-gray-300">Summary</h3>
        <p className={`text-gray-300 dark:text-gray-400 leading-relaxed`}>
          {summary || (analysis?.summary) || content.substring(0, 600)}
        </p>
      </div>

      {analysis?.keyTakeaways && analysis.keyTakeaways.length > 0 && (
        <div className={`rounded-xl p-6 border ${cardBg}`}>
          <h3 className="font-semibold mb-3 text-gray-300">Key Points</h3>
          <ul className="space-y-2 text-sm text-gray-300 dark:text-gray-400">
            {analysis.keyTakeaways.map((takeaway, i) => (
              <li key={i} className="flex items-start gap-2 line-clamp-1">
                <span className="flex-shrink-0 mt-1 h-1.5 w-1.5 rounded-full bg-yellow-500" />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {content && (
        <div className={`rounded-xl p-6 border ${cardBg}`}>
          <h3 className="font-semibold mb-3 text-gray-300">Full Content</h3>
          <div className={`text-gray-300 dark:text-gray-400 leading-relaxed prose max-w-none`}>
            {content}
          </div>
        </div>
      )}
    </div>
  );
}
