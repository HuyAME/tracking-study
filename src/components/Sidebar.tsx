import React from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Globe,
  GraduationCap,
  LogOut,
  Moon,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { Language, PageId, UserProfile } from '../types';
import { NAV_LABELS } from '../utils/i18n';
import { getInitials } from '../utils/storage';

interface SidebarProps {
  currentPage: PageId;
  onSelectPage: (page: PageId) => void;
  user: UserProfile;
  darkMode: boolean;
  onToggleDark: () => void;
  lang: Language;
  onToggleLang: () => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: PageId; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'planner', icon: CalendarDays },
  { id: 'library', icon: BookOpen },
  { id: 'community', icon: Users },
  { id: 'progress', icon: BarChart3 },
  { id: 'profile', icon: User },
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onSelectPage,
  user,
  darkMode,
  onToggleDark,
  lang,
  onToggleLang,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) => {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/45 z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-[248px] bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            onSelectPage('planner');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-200 dark:border-slate-700 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-base leading-tight whitespace-nowrap truncate">
              Tracking Study
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Lớp 11.1</div>
          </div>
        </button>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ id, icon: Icon }) => {
            const active = currentPage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectPage(id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-50 text-indigo-600 font-semibold dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{NAV_LABELS[lang][id]}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer Controls & User */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={onToggleDark}
              className="flex-1 py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>{lang === 'vi' ? 'Sáng' : 'Light'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-500" />
                  <span>{lang === 'vi' ? 'Tối' : 'Dark'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onToggleLang}
              className="flex-1 py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              <span>{lang.toUpperCase()}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-900">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                getInitials(user.name)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{user.name || 'Học sinh'}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.email}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title={lang === 'vi' ? 'Đăng xuất' : 'Log out'}
              className="p-1.5 rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
