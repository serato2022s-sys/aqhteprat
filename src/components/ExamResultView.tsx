import React from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Loader2,
  Printer,
} from 'lucide-react';
import { IslamicDivider, IslamicStarMark } from './IslamicEmblem';
import {
  formatArabicDateTime,
  formatJuzListSummary,
  getGradeColorClass,
} from '../lib/arabic';
import type { Exam, ExamQuestion } from '../types/models';

interface ExamResultViewProps {
  exam: Exam;
  questions: ExamQuestion[];
  loadingQuestions: boolean;
  onBackToHistory: () => void;
  backLabel?: string;
  onStartAnother?: () => void;
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({
  exam,
  questions,
  loadingQuestions,
  onBackToHistory,
  backLabel = 'العودة',
  onStartAnother,
}) => {
  return (
    <div className="space-y-6 animate-enter">
      {/* Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHistory}
          className="min-h-[42px] px-4 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] bg-white dark:bg-[#0B201A] text-sm font-medium flex items-center gap-2 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{backLabel}</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-4 rounded-xl border border-[#B88A2E]/45 hover:bg-[#B88A2E]/10 text-[#7A5B1A] dark:text-[#E8C97A] text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الشهادة</span>
          </button>
          {onStartAnother && (
            <button
              type="button"
              onClick={onStartAnother}
              className="min-h-[42px] px-4 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>اختبار جديد</span>
            </button>
          )}
        </div>
      </div>

      {/* Printable Certificate Card */}
      <article className="print-card rounded-3xl bg-[#FBFAF6] dark:bg-[#091D17] border-2 border-[#B88A2E]/45 p-6 sm:p-10 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0C5E44]/10 dark:bg-[#D4AF59]/15 text-[#0C5E44] dark:text-[#E8C97A] mb-3">
          <IslamicStarMark className="w-10 h-10" />
        </div>

        <p className="font-quran text-xl text-[#0C5E44] dark:text-[#E8C97A] mb-1">
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold mt-2">شهادة تقييم اختبار القرآن الكريم</h1>
        <p className="text-xs sm:text-sm text-[#5E766C] dark:text-[#93B0A3] mt-1">
          منصة إتقان · {formatArabicDateTime(exam.createdAt)}
        </p>

        <IslamicDivider className="my-6 max-w-md mx-auto" />

        <p className="text-sm text-[#546D62] dark:text-[#A4C0B3]">تُمنح هذه النتيجة للطالب</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0C5E44] dark:text-[#E8C97A] mt-1.5 mb-2">
          {exam.studentName}
        </h2>
        <p className="text-sm text-[#4A6157] dark:text-[#9FBAB0]">
          {formatJuzListSummary(exam.selectedJuz)} · {exam.questionCount} أسئلة · بإشراف الأستاذ{' '}
          <span className="font-semibold text-[#10231C] dark:text-[#ECF4F0]">
            {exam.examinerName}
          </span>
        </p>

        {/* Big Overall Score */}
        <div className="mt-7 mb-7 inline-flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 px-8 py-5 rounded-2xl bg-white dark:bg-[#0C251D] border border-[#E2E8E4] dark:border-[#1D4034]">
          <div className="tabular-nums">
            <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">النسبة المئوية</p>
            <p className={`text-4xl font-bold font-mono mt-1 ${getGradeColorClass(exam.percentage)}`}>
              {exam.percentage}%
            </p>
          </div>
          <span className="hidden sm:block h-10 w-px bg-[#DFE7E2] dark:bg-[#1E4235]" />
          <div className="tabular-nums">
            <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">المجموع الكلي</p>
            <p className="text-2xl font-bold font-mono mt-1">
              {exam.totalScore} / {exam.maxScore}
            </p>
          </div>
          <span className="hidden sm:block h-10 w-px bg-[#DFE7E2] dark:bg-[#1E4235]" />
          <div>
            <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">التقدير</p>
            <p className="text-xl font-bold text-[#9E741E] dark:text-[#E8C97A] mt-1">
              {exam.gradeLabel}
            </p>
          </div>
        </div>

        {/* 3-Axis Averages */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-xl mx-auto pt-2">
          <div className="p-3 sm:p-4 rounded-xl bg-white/80 dark:bg-[#0C251D] border border-[#E4EBE6] dark:border-[#1B3D32]">
            <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">الحفظ</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#0C5E44] dark:text-[#4DD4A2] mt-1">
              {exam.memorizationAvg}
              <span className="text-xs font-normal text-[#6B8278]">/10</span>
            </p>
          </div>
          <div className="p-3 sm:p-4 rounded-xl bg-white/80 dark:bg-[#0C251D] border border-[#E4EBE6] dark:border-[#1B3D32]">
            <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">التجويد</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#9E741E] dark:text-[#E8C97A] mt-1">
              {exam.tajweedAvg}
              <span className="text-xs font-normal text-[#6B8278]">/10</span>
            </p>
          </div>
          <div className="p-3 sm:p-4 rounded-xl bg-white/80 dark:bg-[#0C251D] border border-[#E4EBE6] dark:border-[#1B3D32]">
            <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">الصوت والأداء</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#0C5E44] dark:text-[#4DD4A2] mt-1">
              {exam.voiceAvg}
              <span className="text-xs font-normal text-[#6B8278]">/10</span>
            </p>
          </div>
        </div>

        {exam.generalNotes && (
          <div className="mt-6 max-w-2xl mx-auto p-4 rounded-xl bg-white/75 dark:bg-[#0C251D] border border-[#E2E8E4] dark:border-[#1D4034] text-right">
            <p className="text-xs font-bold text-[#0C5E44] dark:text-[#E8C97A] mb-1">
              توصيات المُختبِر
            </p>
            <p className="text-sm text-[#284439] dark:text-[#CFE3DA] leading-relaxed">
              {exam.generalNotes}
            </p>
          </div>
        )}
      </article>

      {/* Detailed Questions Breakdown */}
      <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6">
        <h3 className="text-lg font-bold mb-4">تفاصيل الأسئلة والمقاطع</h3>

        {loadingQuestions ? (
          <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#5E766C] dark:text-[#8FAEA1]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>جارٍ تحميل تفاصيل الأسئلة...</span>
          </div>
        ) : (
          <div className="divide-y divide-[#E7EFEA] dark:divide-[#18372D]">
            {questions.map((q) => (
              <div key={q.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">
                    السؤال {q.orderIndex} · الجزء {q.juzNumber} · {q.surahName} · الآيات{' '}
                    {q.startAyah}–{q.endAyah}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[#4A6157] dark:text-[#A4C0B3]">
                    حفظ {q.memorizationScore}/10 · تجويد {q.tajweedScore}/10 · صوت {q.voiceScore}/10{' '}
                    <span className="font-bold text-[#0C5E44] dark:text-[#E8C97A] mr-1">
                      ({q.questionTotal}/30)
                    </span>
                  </p>
                </div>

                <p className="font-quran text-xl leading-[2.2] text-[#172F25] dark:text-[#EAE6D8] bg-[#FAF9F4] dark:bg-[#071A14] rounded-xl p-4">
                  {q.passageText}
                </p>

                {q.note && (
                  <p className="text-xs text-[#5E766C] dark:text-[#93B0A3]">
                    ملاحظة: {q.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
