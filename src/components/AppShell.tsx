import React from 'react';
import {
  BookOpenCheck,
  History,
  Home,
  LogOut,
  Moon,
  Sun,
  Users,
} from 'lucide-react';

export type NavTab = 'home' | 'new-exam' | 'students' | 'history';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userName: string;
  isAdmin: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSignOut: () => void;
  hideBottomNav?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'new-exam', label: 'اختبار جديد', icon: BookOpenCheck },
  { id: 'students', label: 'الطلاب', icon: Users },
  { id: 'history', label: 'السجل', icon: History },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  userName,
  isAdmin,
  darkMode,
  onToggleDarkMode,
  onSignOut,
  hideBottomNav = false,
  children,
}) => {
  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F8F6] dark:bg-[#051410] text-[#10231C] dark:text-[#ECF4F0] transition-colors duration-200">
      {/* Desktop & Mobile Top Navigation Header */}
      <header className="no-print sticky top-0 z-30 bg-white/90 dark:bg-[#081C16]/90 backdrop-blur-md border-b border-[#DFE7E2] dark:border-[#18372D] pt-safe">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="text-xl font-bold text-[#0C5E44] dark:text-[#E8C97A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C5E44] rounded-md px-1"
          >
            إتقان
          </button>

          {/* Zone 2: Desktop Single-line Nav Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[#0C5E44] dark:text-[#E8C97A] font-semibold'
                      : 'text-[#4C645A] dark:text-[#9BB5A9] hover:text-[#10231C] dark:hover:text-[#ECF4F0]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-[-20px] right-0 left-0 h-0.5 bg-[#0C5E44] dark:bg-[#D4AF59]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden lg:inline text-xs text-[#5A7268] dark:text-[#95B2A5] truncate max-w-[180px] ml-2">
              {isAdmin ? 'المشرف · ' : ''}
              {userName}
            </span>
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
              className="w-10 h-10 md:w-9 md:h-9 rounded-xl flex items-center justify-center text-[#4C645A] dark:text-[#A6C1B5] hover:bg-[#EDF2EE] dark:hover:bg-[#133026] transition-colors cursor-pointer shrink-0"
            >
              {darkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[40px] md:min-h-[38px] px-3 md:px-4 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-[#EDF2EE] dark:hover:bg-[#133026] text-xs font-semibold text-[#233E34] dark:text-[#DDEBE4] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 ${
          hideBottomNav ? 'pb-8' : 'pb-24 md:pb-10'
        }`}
      >
        {children}
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Tab Bar (64px <= 15% viewport height) */}
      {!hideBottomNav && (
        <nav
          aria-label="شريط التنقل للهاتف"
          className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#081C16]/95 backdrop-blur-md border-t border-[#DFE7E2] dark:border-[#18372D] pb-safe"
        >
          <div className="grid grid-cols-4 h-16 items-center">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-1 min-h-[48px] cursor-pointer transition-colors ${
                    active
                      ? 'text-[#0C5E44] dark:text-[#E8C97A]'
                      : 'text-[#5C7369] dark:text-[#8CA89C]'
                  }`}
                >
                  <Icon className={`w-[22px] h-[22px] ${active ? 'stroke-[2.3]' : 'stroke-[1.75]'}`} />
                  <span className="text-[11px] font-medium whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
