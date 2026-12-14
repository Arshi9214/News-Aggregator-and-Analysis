import { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, Newspaper, LayoutDashboard, Globe } from 'lucide-react';
import { Language, ThemeMode } from '../App';

interface MobileMenuProps {
  language: Language;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLanguageChange: (lang: Language) => void;
  bookmarkCount: number;
  onNavigate: (section: 'dashboard' | 'news' | 'pdf' | 'bookmarks') => void;
  currentSection: string;
  currentUser?: any;
  onLogout?: () => void;
}

export function MobileMenu({ language, darkMode, onToggleDarkMode, onLanguageChange, bookmarkCount, onNavigate, currentSection, currentUser, onLogout }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const LANGUAGES = {
    en: 'English', hi: 'हिंदी', ta: 'தமிழ்', bn: 'বাংলা', te: 'తెలుగు',
    mr: 'मराठी', gu: 'ગુજરાતી', kn: 'ಕನ್ನಡ', ml: 'മലയാളം', pa: 'ਪੰਜਾਬੀ', ur: 'اردو'
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'news', label: 'News Feed', icon: Newspaper },
    { id: 'pdf', label: 'PDF Processor', icon: Globe },
    { id: 'bookmarks', label: 'Bookmarks', icon: LayoutDashboard, badge: bookmarkCount },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-4 right-4 z-40 p-3 bg-gray-900 rounded-lg shadow-lg border border-gray-700 hover:bg-gray-800 text-white"
        aria-label="Menu"
      >
        <Menu className="h-6 w-6" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden animate-in fade-in duration-200" onClick={() => setIsOpen(false)} />
      )}

      <div className={`fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-gray-900 shadow-2xl z-50 transform transition-transform duration-300 lg:hidden overflow-y-auto ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">N</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Ninja News</h2>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 text-gray-400 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id as any); setIsOpen(false); }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-blue-900/30 text-blue-400 font-semibold' : 'text-gray-400 hover:bg-gray-800'}`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-1 bg-yellow-500 text-gray-900 text-xs font-bold rounded-full">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mx-4 my-2 border-t border-gray-800" />

        <div className="p-4">
          <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-300">Language</span>
            </div>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="bg-gray-800 border-gray-700 text-gray-300 rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500"
            >
              {Object.entries(LANGUAGES).map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="h-5 w-5 text-gray-400" /> : <Sun className="h-5 w-5 text-gray-400" />}
              <span className="text-sm font-medium text-gray-300">Dark Mode</span>
            </div>
            <button
              onClick={onToggleDarkMode}
              className="relative w-12 h-6 rounded-full transition-colors bg-gray-600"
            >
              <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {currentUser && onLogout && (
          <div className="p-4 border-t border-gray-800">
            <button
              onClick={() => { onLogout(); setIsOpen(false); }}
              className="w-full px-4 py-2 text-left text-sm flex items-center gap-2 text-red-600 hover:bg-red-900/20 transition-colors"
            >
              <X className="h-4 w-4" />
              Logout
            </button>
          </div>
        )}

        <div className="p-4 border-t border-gray-800 bg-gray-900/50">
          <p className="text-xs text-center text-gray-500">Ninja News — No AI gimmicks. Just news.</p>
        </div>
      </div>
    </>
  );
}
