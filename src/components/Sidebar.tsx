import { LayoutDashboard, Newspaper, Filter } from 'lucide-react';
import { ViewMode, Topic, ThemeMode } from '../App';

interface SidebarProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  selectedTopics: Topic[];
  setSelectedTopics: (topics: Topic[]) => void;
  themeMode?: ThemeMode;
}

const TOPICS: { value: Topic; label: string; icon: string }[] = [
  { value: 'all', label: 'All Topics', icon: '📚' },
  { value: 'economy', label: 'Economy', icon: '💰' },
  { value: 'polity', label: 'Polity & Governance', icon: '🏛️' },
  { value: 'environment', label: 'Environment', icon: '🌍' },
  { value: 'international', label: 'International', icon: '🌐' },
  { value: 'science', label: 'Science & Tech', icon: '🔬' },
  { value: 'society', label: 'Society & Culture', icon: '👥' },
  { value: 'history', label: 'History', icon: '📜' },
  { value: 'geography', label: 'Geography', icon: '🗺️' },
];

const NAV_ITEMS = [
  { id: 'dashboard' as ViewMode, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'news' as ViewMode, label: 'News Feed', icon: Newspaper },
];

export function Sidebar({ viewMode, setViewMode, selectedTopics, setSelectedTopics, themeMode }: SidebarProps) {
  const isStealth = themeMode === 'stealth';
  const isDark = themeMode === 'dark';

  const getBg = (active: boolean) => {
    if (isStealth) return active ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-900/50';
    if (isDark) return active ? 'bg-blue-900/20 text-blue-400' : 'text-gray-400 hover:bg-gray-800';
    return active ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100';
  };

  const toggleTopic = (topic: Topic) => {
    if (topic === 'all') {
      setSelectedTopics(['all']);
    } else {
      const withoutAll = selectedTopics.filter(t => t !== 'all');
      if (withoutAll.includes(topic)) {
        const newTopics = withoutAll.filter(t => t !== topic);
        setSelectedTopics(newTopics.length === 0 ? ['all'] : newTopics);
      } else {
        setSelectedTopics([...withoutAll, topic]);
      }
    }
  };

  return (
    <aside className={`hidden lg:flex w-64 flex-col ${isStealth ? 'bg-[#0a0a0a] border-r border-gray-800' : isDark ? 'bg-gray-900 border-r border-gray-800' : 'bg-white border-r border-gray-200'}`}>
      <nav className="space-y-1 mb-6">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = viewMode === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setViewMode(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${getBg(isActive)}`}
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t pt-4 border-gray-700/50">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4 w-4 text-gray-500" />
          <h3 className="font-semibold text-sm">Filters</h3>
        </div>
        <div className="mb-6">
          <label className="block text-xs font-medium mb-3 text-gray-500">Topics</label>
          <div className="space-y-1">
            {TOPICS.map(topic => (
              <button
                key={topic.value}
                onClick={() => toggleTopic(topic.value)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${selectedTopics.includes(topic.value) ? getBg(true) : 'text-gray-400 hover:bg-gray-800/50'}`}
              >
                <span>{topic.icon}</span>
                <span className="flex-1 text-left">{topic.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
