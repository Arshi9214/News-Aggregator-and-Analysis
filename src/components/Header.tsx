import { Moon, Sun, Globe, Newspaper, LogOut, User } from 'lucide-react';
import { Language, ThemeMode } from '../App';
import { User as UserType } from '../utils/userManager';
import UserDropdown from './UserDropdown';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (mode: boolean) => void;
  themeMode?: ThemeMode;
  setThemeMode?: (mode: ThemeMode) => void;
  currentUser?: UserType;
  onLogout?: () => void;
}

const LANGUAGES = {
  en: 'English',
  hi: 'हिंदी',
  ta: 'தமிழ்',
  bn: 'বাংলা',
  te: 'తెలుగు',
  mr: 'मराठी',
  gu: 'ગુજરાતી',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
  pa: 'ਪੰਜਾਬੀ',
  ur: 'اردو'
};

const TRANSLATIONS = {
  en: {
    title: 'Ninja News',
    subtitle: 'Read latest news & current affairs — no login, no AI gimmicks, just news'
  },
  hi: {
    title: 'निंजा न्यूज़',
    subtitle: 'ताज़ा समाचार और करंट अफेयर्स पढ़ें — कोई लॉगिन नहीं, कोई AI नहीं, सिर्फ समाचार'
  },
  ta: {
    title: 'நింజா நியூஸ்',
    subtitle: 'புதிய செய்திகள் மற்றும் தற்போதைய விவகாரங்களைப் படிக்கவும் — لوگின் இல்லை, AI இல்லை, மட்டுமே செய்திகள்'
  },
  bn: {
    title: 'নিংজা নিউজ',
    subtitle: 'নবীনতম সংবাদ এবং কারেন্ট অ্যাফেয়ার্স পড়ুন — কোন লগইন নেই, কোন AI নেই, শুধু সংবাদ'
  },
  te: {
    title: 'నింజా న్యూస్',
    subtitle: 'లేటెస్ట్ వార్తలు మరియు ప్రస్తుత వివరాలను చదవండి — లాగ్ இన్ లేదు, AI లేదు, మட்டுமే వార్తలు'
  },
  mr: {
    title: 'निंजा न्यूज',
    subtitle: 'नवीं बातम्या आणि चालू घडामोडी वाचा — कोणता लॉगिन नाही, कोणता AI नाही, फक्त बातम्या'
  },
  gu: {
    title: 'નિંજા ન્યૂઝ',
    subtitle: 'નવીનતમ સમાચાર અને વર્તમાન બાબતો વાંચો — કોઈ લોગઇન નથી, કોઈ AI નથી, ફક્ત સમાચાર'
  },
  kn: {
    title: 'ನಿಂಜಾ ನ್ಯೂಸ್',
    subtitle: 'ಹೊಸ ಸುದ್ದಿಗಳು ಮತ್ತು ಕರೆಂಟ್ ಅಫೇರ್ಸ್ ಓದсолютಿ — ಲಾಗಿನ್ ಇಲ್ಲ, AI ಇಲ್ಲ, ಮಾತ್ರ ಸುದ್ದಿಗಳು'
  },
  ml: {
    title: 'നിംഗജா নিউസ്',
    subtitle: 'പുതിയ വാർത്തകൾ Kerala കറന്റ് അഫയേഴ്സ് വായിക്കുക — لوگിൻ ഇല്ല, AI ഇല്ല, മാത്രം വാർത്തകൾ'
  },
  pa: {
    title: 'ਨਿੰਜਾ ਨਿਊਜ਼',
    subtitle: 'ਤਾਜ਼ੀ ਖ਼ਬਰਾਂ ਅਤੇ ਕਰੰਟ ਅਫੇਅਰਜ਼ ਪੜੋ — ਕੋਈ ਲਾਗਇਨ ਨਹੀਂ, ਕੋਈ AI ਨਹੀਂ, ਸਿਰਫ ਖ਼ਬਰਾਂ'
  },
  ur: {
    title: 'نinja نیوز',
    subtitle: 'تازہ ترین خبروں اور کرنٹ افیئرز پڑھیے — کوئی لاگ ان نہیں، کوئی AI نہیں، صرف خبریں'
  }
};

export function Header({ language, setLanguage, darkMode, setDarkMode, themeMode, setThemeMode, currentUser, onLogout }: HeaderProps) {
  const t = TRANSLATIONS[language];

  return (
    <header className={`shadow-sm border-b transition-colors ${themeMode === 'newspaper' ? 'bg-[#f9f3e8] border-[#8b7355]' : themeMode === 'stealth' ? 'bg-[#0a0a0a] border-gray-800' : themeMode === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
      <div className="px-3 sm:px-6 py-3 sm:py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0 flex-shrink">
            <h1 className={`text-lg sm:text-2xl font-bold truncate ${themeMode === 'newspaper' ? 'text-[#2c1810] font-serif' : themeMode === 'stealth' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
              {t.title}
            </h1>
            <p className={`text-xs sm:text-sm mt-1 line-clamp-1 ${themeMode === 'newspaper' ? 'text-[#5a4a3a]' : themeMode === 'stealth' ? 'text-gray-400' : 'text-gray-600 dark:text-gray-400'}`}>
              {t.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            <div className="relative hidden sm:block">
              <Globe className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${themeMode === 'stealth' ? 'text-gray-400' : themeMode === 'newspaper' ? 'text-[#5a4a3a]' : 'text-gray-500 dark:text-gray-400'}`} />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className={`pl-10 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:border-transparent ${themeMode === 'stealth' ? 'bg-[#0a0a0a] border-gray-700 text-gray-300 focus:ring-blue-500' : themeMode === 'newspaper' ? 'bg-[#f4e8d0] border-[#8b7355] text-[#2c1810]' : 'bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white'}`}
              >
                {Object.entries(LANGUAGES).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {currentUser && (
              <div className="relative hidden sm:block">
                <UserDropdown
                  currentUser={currentUser}
                  onLogout={onLogout!}
                  themeMode={themeMode}
                  language={language}
                />
              </div>
            )}

            <div className="flex gap-1 sm:gap-2">
              <button
                onClick={() => setThemeMode?.('light')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors ${themeMode === 'light' ? 'bg-blue-100 text-blue-600' : themeMode === 'stealth' ? 'bg-gray-800 text-white' : themeMode === 'newspaper' ? 'bg-[#c9b896] hover:bg-[#b8a785] text-[#3d2817]' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                aria-label="Light mode"
              >
                <Sun className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <button
                onClick={() => setThemeMode?.('dark')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors ${themeMode === 'dark' ? 'bg-gray-700 text-yellow-500' : themeMode === 'stealth' ? 'bg-gray-800 text-white' : themeMode === 'newspaper' ? 'bg-[#c9b896] hover:bg-[#b8a785] text-[#3d2817]' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                aria-label="Dark mode"
              >
                <Moon className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <button
                onClick={() => setThemeMode?.('newspaper')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors ${themeMode === 'newspaper' ? 'bg-[#6b5744] text-[#f9f3e8]' : themeMode === 'stealth' ? 'bg-gray-800 text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                aria-label="Newspaper mode"
              >
                <Newspaper className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <button
                onClick={() => setThemeMode?.('stealth')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors ${themeMode === 'stealth' ? 'bg-[#1a1a1a] text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                aria-label="Stealth mode"
              >
                <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
