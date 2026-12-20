import React from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import { Language, PageId } from '../types';
import { PAGE_TITLES } from '../utils/i18n';

interface TopBarProps {
  currentPage: PageId;
  lang: Language;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  hasPendingTasks: boolean;
  onOpenNotifications: () => void;
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentPage,
  lang,
  searchQuery,
  onSearchChange,
  hasPendingTasks,
  onOpenNotifications,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 sm:px-7 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu"
          className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-bold truncate">{PAGE_TITLES[lang][currentPage]}</h1>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div className="hidden sm:flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 w-44 md:w-56">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={lang === 'vi' ? 'Tìm kiếm...' : 'Search...'}
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={onOpenNotifications}
          title={lang === 'vi' ? 'Thông báo' : 'Notifications'}
          className="relative w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          {hasPendingTasks && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-800" />
          )}
        </button>
      </div>
    </header>
  );
};
