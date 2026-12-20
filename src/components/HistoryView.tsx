import React, { useMemo, useState } from 'react';
import { FileText, Search, Trash2 } from 'lucide-react';
import type { Exam } from '../types/models';
import {
  formatArabicDateTime,
  formatJuzListSummary,
  getGradeColorClass,
  normalizeArabicName,
} from '../lib/arabic';

interface HistoryViewProps {
  exams: Exam[];
  loading: boolean;
  onOpenExam: (exam: Exam) => void;
  onDeleteExam: (examId: string) => Promise<void>;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  exams,
  loading,
  onOpenExam,
  onDeleteExam,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = normalizeArabicName(searchQuery);
    if (!q) return exams;
    return exams.filter(
      (e) =>
        normalizeArabicName(e.studentName).includes(q) ||
        normalizeArabicName(e.examinerName).includes(q) ||
        normalizeArabicName(e.gradeLabel).includes(q)
    );
  }, [exams, searchQuery]);

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="text-2xl font-bold">سجل الاختبارات والنتائج</h1>
        <p className="text-sm text-[#5B7369] dark:text-[#93B0A3] mt-0.5">
          {exams.length} اختبار محفوظ في قاعدة البيانات السحابية
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#6B8278] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث باسم الطالب أو التقدير..."
          className="w-full min-h-[48px] pr-11 pl-4 rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
        />
      </div>

      <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#5B7369] dark:text-[#93B0A3]">
            جارٍ تحميل السجل...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="w-10 h-10 mx-auto text-[#8FA89C] mb-3 stroke-[1.5]" />
            <p className="text-sm font-medium mb-1">
              {searchQuery ? 'لا توجد نتائج مطابقة للبحث' : 'لا توجد اختبارات محفوظة بعد'}
            </p>
            <p className="text-xs text-[#647B72] dark:text-[#8CA89C]">
              ستظهر جميع نتائج الاختبارات المكتملة والشهادات هنا.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E7EFEA] dark:divide-[#18372D]">
            {filtered.map((exam) => (
              <div
                key={exam.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-[#F7FAF8] dark:hover:bg-[#0D251E] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenExam(exam)}
                  className="flex-1 text-right min-w-0 cursor-pointer"
                >
                  <h3 className="text-base font-bold text-[#10231C] dark:text-[#ECF4F0] truncate">
                    {exam.studentName}
                  </h3>
                  <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-1">
                    {formatJuzListSummary(exam.selectedJuz)} · {exam.questionCount} أسئلة ·{' '}
                    {formatArabicDateTime(exam.createdAt)}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[#4A6157] dark:text-[#A4C0B3] mt-1">
                    حفظ {exam.memorizationAvg}/10 · تجويد {exam.tajweedAvg}/10 · صوت {exam.voiceAvg}/10
                  </p>
                </button>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenExam(exam)}
                    className="text-left tabular-nums cursor-pointer"
                  >
                    <span className={`block text-lg font-bold font-mono ${getGradeColorClass(exam.percentage)}`}>
                      {exam.percentage}%
                    </span>
                    <span className="block text-[11px] text-[#5E766C] dark:text-[#8FAEA1]">
                      {exam.gradeLabel}
                    </span>
                  </button>

                  {confirmDeleteId === exam.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteExam(exam.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[38px] px-3 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        تأكيد
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[38px] px-2.5 rounded-lg border border-[#D4DFD8] dark:border-[#244B3D] text-xs cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(exam.id)}
                      aria-label={`حذف اختبار ${exam.studentName}`}
                      className="w-10 h-10 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-400 flex items-center justify-center text-[#5E766C] dark:text-[#8FAEA1] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
