import { useState, useEffect } from 'react';
import { UserManager, User as UserType } from '../utils/userManager';
import { Language } from '../App';
import { validatePassword } from '../utils/passwordValidator';

interface UserAuthProps {
  language: Language;
  onUserLogin: (user: UserType) => void;
  themeMode?: 'light' | 'dark' | 'newspaper';
}

export function UserAuth({ language, onUserLogin, themeMode }: UserAuthProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong'>('weak');

  useEffect(() => { setMode('login'); }, []);

  const t = {
    en: {
      loginTitle: 'Welcome back',
      signupTitle: 'Create account',
      forgotTitle: 'Reset password',
      loginSub: 'Sign in to continue',
      signupSub: 'Start analyzing news today',
      forgotSub: 'Enter your details to reset',
      name: 'Full name',
      email: 'Email (optional)',
      password: 'Password',
      newPassword: 'New password',
      nameOrEmail: 'Name or email',
      securityQuestion: 'Security question',
      securityAnswer: 'Answer',
      selectQuestion: 'Select a question',
      loginBtn: 'Sign in',
      signupBtn: 'Create account',
      resetBtn: 'Reset password',
      toSignup: "Don't have an account? Sign up",
      toLogin: 'Already have an account? Sign in',
      forgotLink: 'Forgot password?',
      backToLogin: '← Back to sign in',
      questions: {
        pet: "First pet's name",
        city: 'City you were born in',
        school: "Mother's maiden name",
        teacher: "First teacher's name",
      },
    },
    hi: {
      loginTitle: 'वापस आपका स्वागत है',
      signupTitle: 'खाता बनाएं',
      forgotTitle: 'पासवर्ड रीसेट करें',
      loginSub: 'जारी रखने के लिए साइन इन करें',
      signupSub: 'आज से समाचार विश्लेषण शुरू करें',
      forgotSub: 'रीसेट के लिए विवरण दर्ज करें',
      name: 'पूरा नाम',
      email: 'ईमेल (वैकल्पिक)',
      password: 'पासवर्ड',
      newPassword: 'नया पासवर्ड',
      nameOrEmail: 'नाम या ईमेल',
      securityQuestion: 'सुरक्षा प्रश्न',
      securityAnswer: 'उत्तर',
      selectQuestion: 'प्रश्न चुनें',
      loginBtn: 'साइन इन',
      signupBtn: 'खाता बनाएं',
      resetBtn: 'पासवर्ड रीसेट करें',
      toSignup: 'खाता नहीं है? साइन अप करें',
      toLogin: 'पहले से खाता है? साइन इन करें',
      forgotLink: 'पासवर्ड भूल गए?',
      backToLogin: '← साइन इन पर वापस',
      questions: {
        pet: 'पहले पालतू जानवर का नाम',
        city: 'जन्म शहर',
        school: 'माँ का पहला नाम',
        teacher: 'पहले शिक्षक का नाम',
      },
    },
  };

  const tr = t[language as keyof typeof t] || t.en;

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (mode !== 'login') {
      const v = validatePassword(value);
      setPasswordStrength(v.strength);
      setPasswordErrors(v.errors);
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (!name.trim()) { setError('Name or email is required'); return; }
    if (!password.trim()) { setError('Password is required'); return; }

    if (mode === 'signup') {
      const v = validatePassword(password);
      if (!v.isValid) { setError('Password does not meet requirements'); return; }
      if (!securityQuestion || !securityAnswer.trim()) { setError('Security question and answer are required'); return; }
    }
    if (mode === 'forgot') {
      const v = validatePassword(password);
      if (!v.isValid) { setError('Password does not meet requirements'); return; }
      if (!securityAnswer.trim()) { setError('Security answer is required'); return; }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await UserManager.loginUser(name.trim(), password.trim());
        onUserLogin(user);
      } else if (mode === 'signup') {
        const user = await UserManager.createUser(name.trim(), password.trim(), email.trim() || undefined, securityQuestion, securityAnswer.trim().toLowerCase());
        onUserLogin(user);
      } else {
        await UserManager.resetPassword(name.trim(), securityAnswer.trim().toLowerCase(), password.trim());
        setMode('login');
        setPassword('');
        setSecurityAnswer('');
        setError('Password reset! Please sign in.');
      }
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const strengthColor = { weak: 'bg-red-400', medium: 'bg-amber-400', strong: 'bg-green-500' }[passwordStrength];
  const strengthWidth = { weak: 'w-1/3', medium: 'w-2/3', strong: 'w-full' }[passwordStrength];

  const isNewspaper = themeMode === 'newspaper';
  const isDark = themeMode === 'dark';

  const bg = isNewspaper ? 'bg-[#f0e6d0]' : isDark ? 'bg-gray-950' : 'bg-gray-50';
  const card = isNewspaper ? 'bg-[#faf5eb] border-[#c9a96e]' : isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const label = isNewspaper ? 'text-[#5a3e28]' : isDark ? 'text-gray-400' : 'text-gray-500';
  const input = isNewspaper
    ? 'bg-[#f5edd8] border-[#c9a96e] text-[#2c1810] placeholder-[#a08060] focus:border-[#8b6914] focus:ring-[#8b6914]/20'
    : isDark
    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20'
    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20';
  const heading = isNewspaper ? 'text-[#2c1810]' : isDark ? 'text-white' : 'text-gray-900';
  const sub = isNewspaper ? 'text-[#7a5c3a]' : isDark ? 'text-gray-500' : 'text-gray-400';
  const btnPrimary = isNewspaper
    ? 'bg-[#8b6914] hover:bg-[#6b5210] text-white'
    : 'bg-gray-900 hover:bg-gray-800 text-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100';
  const link = isNewspaper ? 'text-[#8b6914] hover:text-[#6b5210]' : isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700';
  const divider = isNewspaper ? 'border-[#d4b896]' : isDark ? 'border-gray-800' : 'border-gray-100';
  const errBox = 'bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400';

  const title = mode === 'login' ? tr.loginTitle : mode === 'signup' ? tr.signupTitle : tr.forgotTitle;
  const subtitle = mode === 'login' ? tr.loginSub : mode === 'signup' ? tr.signupSub : tr.forgotSub;

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${bg}`}>
      <div className="w-full max-w-sm">
        {/* Logo / Brand */}
        <div className="mb-8 text-center">
          <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-4 ${isNewspaper ? 'bg-[#8b6914]' : isDark ? 'bg-white' : 'bg-gray-900'}`}>
            <svg className={`w-5 h-5 ${isNewspaper || !isDark ? 'text-white' : 'text-gray-900'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
          </div>
          <h1 className={`text-2xl font-semibold tracking-tight ${heading}`}>{title}</h1>
          <p className={`mt-1 text-sm ${sub}`}>{subtitle}</p>
        </div>

        {/* Card */}
        <div className={`rounded-2xl border p-6 ${card}`}>
          <div className="space-y-4">

            {/* Name / Name-or-email field */}
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${label}`}>
                {mode === 'login' || mode === 'forgot' ? tr.nameOrEmail : tr.name}
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                autoComplete={mode === 'signup' ? 'name' : 'username'}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm transition-all outline-none focus:ring-2 ${input}`}
                disabled={loading}
              />
            </div>

            {/* Email (signup only) */}
            {mode === 'signup' && (
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${label}`}>{tr.email}</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm transition-all outline-none focus:ring-2 ${input}`}
                  disabled={loading}
                />
              </div>
            )}

            {/* Security question (signup only) */}
            {mode === 'signup' && (
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${label}`}>{tr.securityQuestion}</label>
                <select
                  value={securityQuestion}
                  onChange={e => setSecurityQuestion(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm transition-all outline-none focus:ring-2 ${input}`}
                  disabled={loading}
                >
                  <option value="">{tr.selectQuestion}</option>
                  <option value="pet">{tr.questions.pet}</option>
                  <option value="city">{tr.questions.city}</option>
                  <option value="school">{tr.questions.school}</option>
                  <option value="teacher">{tr.questions.teacher}</option>
                </select>
              </div>
            )}

            {/* Security answer (signup + forgot) */}
            {(mode === 'signup' || mode === 'forgot') && (
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${label}`}>{tr.securityAnswer}</label>
                <input
                  type="text"
                  value={securityAnswer}
                  onChange={e => setSecurityAnswer(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm transition-all outline-none focus:ring-2 ${input}`}
                  disabled={loading}
                />
              </div>
            )}

            {/* Password */}
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${label}`}>
                {mode === 'forgot' ? tr.newPassword : tr.password}
              </label>
              <input
                type="password"
                value={password}
                onChange={e => handlePasswordChange(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm transition-all outline-none focus:ring-2 ${input}`}
                disabled={loading}
              />
              {/* Strength bar */}
              {mode !== 'login' && password && (
                <div className="mt-2 space-y-1">
                  <div className={`h-1 rounded-full w-full ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <div className={`h-1 rounded-full transition-all duration-300 ${strengthColor} ${strengthWidth}`} />
                  </div>
                  {passwordErrors.length > 0 && (
                    <p className={`text-xs ${sub}`}>{passwordErrors[0]}</p>
                  )}
                </div>
              )}
            </div>

            {/* Forgot password link (login only) */}
            {mode === 'login' && (
              <div className="flex justify-end -mt-1">
                <button
                  onClick={() => { setMode('forgot'); setError(''); }}
                  className={`text-xs ${link} transition-colors`}
                >
                  {tr.forgotLink}
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className={`text-xs px-3 py-2.5 rounded-lg ${errBox}`}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50 ${btnPrimary}`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Please wait…
                </span>
              ) : mode === 'login' ? tr.loginBtn : mode === 'signup' ? tr.signupBtn : tr.resetBtn}
            </button>
          </div>

          {/* Divider + switch */}
          <div className={`mt-5 pt-5 border-t text-center ${divider}`}>
            {mode === 'forgot' ? (
              <button onClick={() => { setMode('login'); setError(''); setPassword(''); setSecurityAnswer(''); }} className={`text-sm ${link} transition-colors`}>
                {tr.backToLogin}
              </button>
            ) : mode === 'login' ? (
              <button onClick={() => { setMode('signup'); setError(''); }} className={`text-sm ${link} transition-colors`}>
                {tr.toSignup}
              </button>
            ) : (
              <button onClick={() => { setMode('login'); setError(''); }} className={`text-sm ${link} transition-colors`}>
                {tr.toLogin}
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className={`mt-6 text-center text-xs ${sub}`}>
          AI News Analyzer · Made for competitive exam aspirants
        </p>
      </div>
    </div>
  );
}
