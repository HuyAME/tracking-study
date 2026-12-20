import React, { useState } from 'react';
import { Check, GraduationCap, Zap } from 'lucide-react';
import { UserProfile } from '../types';
import { Store } from '../utils/storage';
import { signInWithGoogle } from '../lib/firebase';

interface AuthScreenProps {
  onAuthenticated: (user: UserProfile, isQuickDemo?: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('demo@11.1.edu');
  const [loginPassword, setLoginPassword] = useState('demo123');
  const [loginError, setLoginError] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regError, setRegError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const users = Store.get<UserProfile[]>('ts_users', []);
    const matched = users.find(
      (u) => u.email === loginEmail.trim() && u.password === loginPassword
    );
    if (matched) {
      setLoginError('');
      onAuthenticated(matched, false);
    } else {
      setLoginError('Email hoặc mật khẩu không đúng (Thử: demo@11.1.edu / demo123).');
    }
  };

  const handleQuickDemo = () => {
    const users = Store.get<UserProfile[]>('ts_users', []);
    const demo = users.find((u) => u.email === 'demo@11.1.edu');
    if (demo) {
      onAuthenticated(demo, true);
    }
  };

  const handleGoogleLogin = async () => {
    setLoginError('');
    setGoogleLoading(true);
    try {
      const cred = await signInWithGoogle();
      const fbUser = cred.user;
      const googleUser: UserProfile = {
        id: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Học sinh',
        email: fbUser.email || '',
        password: '',
        avatar: fbUser.photoURL || null,
        joinDate: new Date().toISOString(),
        streak: 0,
        authProvider: 'google',
      };
      onAuthenticated(googleUser, false);
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setLoginError('Không thể đăng nhập bằng Google. Vui lòng thử lại.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = regName.trim();
    const email = regEmail.trim();
    if (!name || !email.includes('@') || regPassword.length < 6 || regPassword !== regConfirm) {
      setRegError('Vui lòng kiểm tra lại họ tên, email và mật khẩu (>= 6 ký tự, khớp nhau).');
      return;
    }
    const users = Store.get<UserProfile[]>('ts_users', []);
    if (users.some((u) => u.email === email)) {
      setRegError('Email này đã được đăng ký.');
      return;
    }
    const newUser: UserProfile = {
      id: 'u-' + Date.now(),
      name,
      email,
      password: regPassword,
      avatar: null,
      joinDate: new Date().toISOString(),
      streak: 0,
    };
    users.push(newUser);
    Store.set('ts_users', users);
    setRegError('');
    onAuthenticated(newUser, false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Left Hero Panel */}
      <div className="hidden md:flex flex-1 flex-col justify-center p-14 bg-gradient-to-br from-indigo-600 to-violet-600 text-white relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 pointer-events-none" />
        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-3 mb-12 text-xl font-bold">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span>Tracking Study</span>
          </div>
          <h1 className="text-3xl font-bold leading-snug mb-3 text-balance">
            Học tập thông minh hơn mỗi ngày
          </h1>
          <p className="text-sm text-indigo-100 mb-9">
            Được phát triển bởi nhóm học sinh lớp 11
          </p>
          <ul className="space-y-3.5 text-sm font-medium">
            <li className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/20 inline-flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              Theo dõi deadline &amp; bài tập
            </li>
            <li className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/20 inline-flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              Chia sẻ tài liệu cộng đồng
            </li>
            <li className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/20 inline-flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              Phân tích tiến độ học tập &amp; Pomodoro
            </li>
          </ul>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="w-full md:w-[460px] bg-white dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700 px-6 py-10 sm:px-10 flex flex-col justify-center">
        <div className="w-full max-w-[360px] mx-auto">
          {mode === 'login' ? (
            <div>
              <div className="mb-6">
                <div className="flex md:hidden items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold mb-4">
                  <GraduationCap className="w-5 h-5" />
                  <span>Tracking Study</span>
                </div>
                <h2 className="text-2xl font-bold mb-1.5">Chào mừng trở lại!</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Đăng nhập để tiếp tục học tập
                </p>
              </div>

              {loginError && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 text-xs font-medium">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="login-email">
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="login-password">
                    Mật khẩu
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Đăng nhập
                </button>
              </form>

              <button
                type="button"
                onClick={handleQuickDemo}
                className="w-full mt-2.5 py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-600 hover:text-indigo-600 dark:hover:text-indigo-400 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-500" />
                Vào nhanh tài khoản Demo
              </button>

              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                <span className="text-xs text-slate-400">Hoặc</span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>{googleLoading ? 'Đang đăng nhập...' : 'Đăng nhập bằng Google'}</span>
              </button>

              <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-5">
                Chưa có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setLoginError('');
                    setMode('register');
                  }}
                  className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                >
                  Đăng ký ngay
                </button>
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-1.5">Tạo tài khoản mới</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Tham gia cùng lớp 11.1 ngay hôm nay
                </p>
              </div>

              {regError && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 text-xs font-medium">
                  {regError}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-name">
                    Họ tên
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-email">
                    Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    placeholder="example@email.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-password">
                    Mật khẩu (ít nhất 6 ký tự)
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-confirm">
                    Xác nhận mật khẩu
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Đăng ký
                </button>
              </form>

              <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-5">
                Đã có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setRegError('');
                    setMode('login');
                  }}
                  className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                >
                  Đăng nhập
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
