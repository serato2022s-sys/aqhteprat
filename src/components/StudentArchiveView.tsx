import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  Printer,
} from 'lucide-react';
import type { Exam, ExamQuestion, Student } from '../types/models';
import {
  formatArabicDateTime,
  formatJuzListSummary,
  getGradeColorClass,
  roundOne,
} from '../lib/arabic';

const ARCH_BANNER_SRC = '/src/assets/images/islamic_gold_arch_banner_1797797466020.jpg';

interface StudentArchiveViewProps {
  mode: 'admin' | 'student';
  student: Student | null;
  displayName: string;
  exams: Exam[];
  loadingExams: boolean;
  onLoadQuestions: (exam: Exam) => Promise<ExamQuestion[]>;
  onOpenCertificate: (exam: Exam, preloadedQuestions?: ExamQuestion[]) => void;
  onBack?: () => void;
  onStartExamForStudent?: () => void;
}

export const StudentArchiveView: React.FC<StudentArchiveViewProps> = ({
  mode,
  student,
  displayName,
  exams,
  loadingExams,
  onLoadQuestions,
  onOpenCertificate,
  onBack,
  onStartExamForStudent,
}) => {
  const [expandedExamId, setExpandedExamId] = useState<string | null>(null);
  const [questionsCache, setQuestionsCache] = useState<Record<string, ExamQuestion[]>>({});
  const [loadingExamId, setLoadingExamId] = useState<string | null>(null);
  const [errorByExam, setErrorByExam] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    if (exams.length === 0) {
      return { count: 0, avgPercent: 0, bestPercent: 0, memAvg: 0, tajAvg: 0, voiceAvg: 0 };
    }
    const count = exams.length;
    const avgPercent = roundOne(exams.reduce((s, e) => s + e.percentage, 0) / count);
    const bestPercent = Math.max(...exams.map((e) => e.percentage));
    const memAvg = roundOne(exams.reduce((s, e) => s + e.memorizationAvg, 0) / count);
    const tajAvg = roundOne(exams.reduce((s, e) => s + e.tajweedAvg, 0) / count);
    const voiceAvg = roundOne(exams.reduce((s, e) => s + e.voiceAvg, 0) / count);
    return { count, avgPercent, bestPercent, memAvg, tajAvg, voiceAvg };
  }, [exams]);

  // Chronological oldest->newest for progress bars
  const chronologicalExams = useMemo(() => [...exams].reverse(), [exams]);

  const handleToggleExpand = async (exam: Exam) => {
    if (expandedExamId === exam.id) {
      setExpandedExamId(null);
      return;
    }
    setExpandedExamId(exam.id);
    if (questionsCache[exam.id]) return;

    setLoadingExamId(exam.id);
    setErrorByExam((prev) => {
      const next = { ...prev };
      delete next[exam.id];
      return next;
    });
    try {
      const loaded = await onLoadQuestions(exam);
      setQuestionsCache((prev) => ({ ...prev, [exam.id]: loaded }));
    } catch {
      setErrorByExam((prev) => ({
        ...prev,
        [exam.id]: 'تعذّر تحميل تفاصيل أسئلة هذا الاختبار.',
      }));
    } finally {
      setLoadingExamId(null);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Top Action Row for Admin */}
      {mode === 'admin' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[42px] px-4 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] bg-white dark:bg-[#0B201A] text-sm font-medium flex items-center gap-2 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة لقائمة الطلاب</span>
            </button>
          )}
          {onStartExamForStudent && (
            <button
              type="button"
              onClick={onStartExamForStudent}
              className="min-h-[44px] px-5 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>اختبار جديد لهذا الطالب</span>
            </button>
          )}
        </div>
      )}

      {/* Archive Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#072B20] text-white border border-[#1E4A3B]">
        <img
          src={ARCH_BANNER_SRC}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(255deg, rgba(6, 40, 30, 0.94) 0%, rgba(7, 50, 37, 0.85) 60%, rgba(6, 30, 23, 0.72) 100%)',
          }}
        />
        <div className="relative z-10 p-6 sm:p-8">
          <p className="text-xs sm:text-sm text-[#E8C97A] mb-1.5">
            {mode === 'student' ? 'الأرشيف الشخصي للطالب' : 'سجل وأرشيف اختبارات الطالب'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">{displayName}</h1>
          <p className="text-xs sm:text-sm text-[#CBE0D6]">
            {student?.groupName ? `${student.groupName} · ` : ''}
            {stats.count} {stats.count === 1 ? 'اختبار محفوظ' : 'اختبارات محفوظة'}
            {student?.notes ? ` · ${student.notes}` : ''}
          </p>
        </div>
      </section>

      {/* Summary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-1.5">عدد الاختبارات</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">
            {loadingExams ? '—' : stats.count}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-1.5">المعدل العام</p>
          <p className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${stats.count ? getGradeColorClass(stats.avgPercent) : ''}`}>
            {stats.count ? `${stats.avgPercent}%` : '—'}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-1.5">أعلى نتيجة</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0C5E44] dark:text-[#4DD4A2]">
            {stats.count ? `${stats.bestPercent}%` : '—'}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-1.5">حفظ · تجويد · صوت</p>
          <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#9E741E] dark:text-[#E8C97A]">
            {stats.count ? `${stats.memAvg} · ${stats.tajAvg} · ${stats.voiceAvg}` : '—'}
          </p>
        </div>
      </section>

      {/* Progress Over Time (shown when >= 2 exams) */}
      {chronologicalExams.length >= 2 && (
        <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6">
          <h2 className="text-base font-bold mb-4">تطور مستوى الطالب عبر الاختبارات</h2>
          <div className="flex items-end gap-2 sm:gap-3 h-32 overflow-x-auto pb-1">
            {chronologicalExams.map((ex, idx) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => void handleToggleExpand(ex)}
                className="flex-1 min-w-[44px] h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer group"
                title={`اختبار ${idx + 1}: ${ex.percentage}%`}
              >
                <span className="text-[11px] font-mono tabular-nums font-semibold text-[#0C5E44] dark:text-[#E8C97A]">
                  {ex.percentage}%
                </span>
                <div className="w-full max-w-[48px] bg-[#EDF2EE] dark:bg-[#112E24] rounded-t-lg overflow-hidden h-[82px] flex items-end">
                  <div
                    className="w-full bg-gradient-to-t from-[#0C5E44] to-[#1D8664] dark:from-[#B88A2E] dark:to-[#E2BE67] rounded-t-lg transition-all duration-300 group-hover:brightness-110"
                    style={{ height: `${Math.max(8, ex.percentage)}%` }}
                  />
                </div>
                <span className="text-[10px] text-[#5E766C] dark:text-[#8FAEA1] whitespace-nowrap">
                  #{idx + 1}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Full Exam-by-Exam Archive */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">تفاصيل كل اختبار والأسئلة التي طُرحت</h2>
        </div>

        {loadingExams ? (
          <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-10 text-center text-sm text-[#5B7369] dark:text-[#93B0A3]">
            جارٍ تحميل أرشيف الاختبارات...
          </div>
        ) : exams.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-10 text-center">
            <FileText className="w-10 h-10 mx-auto text-[#8FA89C] mb-3 stroke-[1.5]" />
            <p className="text-sm font-medium mb-1">لا توجد اختبارات مسجلة بعد</p>
            <p className="text-xs text-[#647B72] dark:text-[#8CA89C]">
              {mode === 'student'
                ? 'ستظهر جميع اختباراتك وأسئلتك ودرجاتك هنا فور إتمام المشرف لأول اختبار لك.'
                : 'يمكنك بدء أول اختبار لهذا الطالب الآن ليُحفظ في أرشيفه الدائم.'}
            </p>
          </div>
        ) : (
          exams.map((exam, idx) => {
            const isExpanded = expandedExamId === exam.id;
            const cachedQuestions = questionsCache[exam.id];
            const isLoadingQs = loadingExamId === exam.id;
            const qErr = errorByExam[exam.id];
            const attemptNumber = exams.length - idx;

            return (
              <article
                key={exam.id}
                className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] overflow-hidden"
              >
                {/* Exam Summary Row */}
                <div className="p-4 sm:p-6 flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#9E741E] dark:text-[#E8C97A] mb-0.5">
                        الاختبار رقم {attemptNumber} · {formatArabicDateTime(exam.createdAt)}
                      </p>
                      <h3 className="text-base sm:text-lg font-bold">
                        {formatJuzListSummary(exam.selectedJuz)}
                      </h3>
                      <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-1">
                        {exam.questionCount} أسئلة · بإشراف: {exam.examinerName}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="text-left tabular-nums">
                        <p className={`text-2xl font-bold font-mono ${getGradeColorClass(exam.percentage)}`}>
                          {exam.percentage}%
                        </p>
                        <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">
                          {exam.totalScore}/{exam.maxScore} · {exam.gradeLabel}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 3-Axis Averages Line */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7EFEA] dark:border-[#18372D]">
                    <p className="text-xs sm:text-sm font-mono tabular-nums text-[#355246] dark:text-[#B9D3C7]">
                      حفظ {exam.memorizationAvg}/10 · تجويد {exam.tajweedAvg}/10 · صوت{' '}
                      {exam.voiceAvg}/10
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenCertificate(exam, cachedQuestions)}
                        className="min-h-[40px] px-3.5 rounded-xl border border-[#B88A2E]/40 hover:bg-[#B88A2E]/10 text-[#7A5B1A] dark:text-[#E8C97A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>الشهادة</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleToggleExpand(exam)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#EDF3EF] dark:bg-[#133328] hover:bg-[#E1ECE5] dark:hover:bg-[#194033] text-[#0C5E44] dark:text-[#E8C97A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>{isExpanded ? 'إخفاء الأسئلة' : 'عرض الأسئلة والدرجات'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Questions Breakdown */}
                {isExpanded && (
                  <div className="border-t border-[#E5ECE7] dark:border-[#193A2F] bg-[#F8FAF8] dark:bg-[#071A14] p-4 sm:p-6 space-y-4">
                    {exam.generalNotes && (
                      <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B201A] border border-[#E2EAE5] dark:border-[#1B3D32]">
                        <p className="text-xs font-bold text-[#0C5E44] dark:text-[#E8C97A] mb-1">
                          توصية المشرف للاختبار
                        </p>
                        <p className="text-sm text-[#284439] dark:text-[#CBE0D6] leading-relaxed">
                          {exam.generalNotes}
                        </p>
                      </div>
                    )}

                    {isLoadingQs ? (
                      <div className="py-6 flex items-center justify-center gap-2 text-sm text-[#5E766C] dark:text-[#8FAEA1]">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>جارٍ تحميل الأسئلة والمقاطع...</span>
                      </div>
                    ) : qErr ? (
                      <p className="text-sm text-red-700 dark:text-red-400 text-center py-4">
                        {qErr}
                      </p>
                    ) : !cachedQuestions || cachedQuestions.length === 0 ? (
                      <p className="text-sm text-[#5E766C] dark:text-[#8FAEA1] text-center py-4">
                        لا توجد تفاصيل أسئلة محفوظة لهذا الاختبار.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {cachedQuestions.map((q) => (
                          <div
                            key={q.id}
                            className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#E2EAE5] dark:border-[#1B3D32] p-4 sm:p-5 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-bold text-[#10231C] dark:text-[#ECF4F0]">
                                السؤال {q.orderIndex} · الجزء {q.juzNumber} · {q.surahName} · الآيات{' '}
                                {q.startAyah}–{q.endAyah}
                              </p>
                              <span className="font-mono text-sm font-bold tabular-nums text-[#0C5E44] dark:text-[#E8C97A]">
                                {q.questionTotal} / 30
                              </span>
                            </div>

                            <p className="font-quran text-xl leading-[2.2] text-[#172F25] dark:text-[#EDE8D9] bg-[#FBFAF6] dark:bg-[#091D17] rounded-xl p-3.5 sm:p-4 text-center">
                              {q.passageText}
                            </p>

                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="rounded-xl bg-[#F4F8F5] dark:bg-[#0D261F] py-2 px-2">
                                <span className="block text-[11px] text-[#5E766C] dark:text-[#8FAEA1]">
                                  الحفظ
                                </span>
                                <span className="font-mono text-sm font-bold tabular-nums text-[#0C5E44] dark:text-[#4DD4A2]">
                                  {q.memorizationScore}/10
                                </span>
                              </div>
                              <div className="rounded-xl bg-[#F4F8F5] dark:bg-[#0D261F] py-2 px-2">
                                <span className="block text-[11px] text-[#5E766C] dark:text-[#8FAEA1]">
                                  التجويد
                                </span>
                                <span className="font-mono text-sm font-bold tabular-nums text-[#9E741E] dark:text-[#E8C97A]">
                                  {q.tajweedScore}/10
                                </span>
                              </div>
                              <div className="rounded-xl bg-[#F4F8F5] dark:bg-[#0D261F] py-2 px-2">
                                <span className="block text-[11px] text-[#5E766C] dark:text-[#8FAEA1]">
                                  الصوت
                                </span>
                                <span className="font-mono text-sm font-bold tabular-nums text-[#0C5E44] dark:text-[#4DD4A2]">
                                  {q.voiceScore}/10
                                </span>
                              </div>
                            </div>

                            {q.note && (
                              <p className="text-xs text-[#546D62] dark:text-[#9CB8AC]">
                                ملاحظة المشرف: {q.note}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
};
