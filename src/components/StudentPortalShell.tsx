import React from 'react';
import { LogOut, Moon, Sun } from 'lucide-react';

interface StudentPortalShellProps {
  studentName: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSwitchToExaminer: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export const StudentPortalShell: React.FC<StudentPortalShellProps> = ({
  studentName,
  darkMode,
  onToggleDarkMode,
  onSwitchToExaminer,
  onSignOut,
  children,
}) => {
  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F8F6] dark:bg-[#051410] text-[#10231C] dark:text-[#ECF4F0] transition-colors duration-200">
      <header className="no-print sticky top-0 z-30 bg-white/90 dark:bg-[#081C16]/90 backdrop-blur-md border-b border-[#DFE7E2] dark:border-[#18372D] pt-safe">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xl font-bold text-[#0C5E44] dark:text-[#E8C97A] whitespace-nowrap shrink-0">
              إتقان
            </span>
            <span className="hidden sm:inline text-xs text-[#5A7268] dark:text-[#95B2A5] truncate">
              أرشيف الطالب · {studentName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSwitchToExaminer}
              className="hidden sm:inline-flex min-h-[38px] px-3 rounded-xl text-xs font-medium text-[#4C645A] dark:text-[#A6C1B5] hover:bg-[#EDF2EE] dark:hover:bg-[#133026] items-center cursor-pointer whitespace-nowrap"
            >
              وضع المُختبِر
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
              className="w-10 h-10 md:w-9 md:h-9 rounded-xl flex items-center justify-center text-[#4C645A] dark:text-[#A6C1B5] hover:bg-[#EDF2EE] dark:hover:bg-[#133026] cursor-pointer"
            >
              {darkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[40px] md:min-h-[38px] px-3 md:px-4 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-[#EDF2EE] dark:hover:bg-[#133026] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-12">
        {children}
      </main>
    </div>
  );
};
