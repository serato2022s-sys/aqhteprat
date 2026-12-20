import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import { AyahMedallion, IslamicDivider } from './IslamicEmblem';
import { ScoreControl } from './ScoreControl';
import { computeGradeLabel, formatJuzListSummary, roundOne, roundTwo } from '../lib/arabic';
import { FIELD_LIMITS, type ActiveExamConfig, type DraftQuestion } from '../types/models';

interface ActiveExamViewProps {
  config: ActiveExamConfig;
  questions: DraftQuestion[];
  initialQuestionIndex?: number;
  initialGeneralNotes?: string;
  onQuestionIndexChange?: (index: number) => void;
  onGeneralNotesChange?: (notes: string) => void;
  onUpdateQuestion: (index: number, patch: Partial<DraftQuestion>) => void;
  onSwapQuestion: (index: number) => void;
  onSaveExam: (generalNotes: string) => Promise<void>;
  onCancelExam: () => void;
}

export const ActiveExamView: React.FC<ActiveExamViewProps> = ({
  config,
  questions,
  initialQuestionIndex = 0,
  initialGeneralNotes = '',
  onQuestionIndexChange,
  onGeneralNotesChange,
  onUpdateQuestion,
  onSwapQuestion,
  onSaveExam,
  onCancelExam,
}) => {
  const safeInitialIndex = Math.min(Math.max(0, initialQuestionIndex), Math.max(0, questions.length - 1));
  const [currentIndex, setCurrentIndexState] = useState(safeInitialIndex);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [generalNotes, setGeneralNotesState] = useState(initialGeneralNotes);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const setCurrentIndex = (next: number | ((prev: number) => number)) => {
    setCurrentIndexState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      const clamped = Math.min(Math.max(0, value), Math.max(0, questions.length - 1));
      onQuestionIndexChange?.(clamped);
      return clamped;
    });
  };

  const setGeneralNotes = (value: string) => {
    setGeneralNotesState(value);
    onGeneralNotesChange?.(value);
  };

  const current = questions[currentIndex];
  const currentTotal = useMemo(
    () =>
      roundTwo(current.memorizationScore + current.tajweedScore + current.voiceScore),
    [current]
  );

  const examTotals = useMemo(() => {
    const count = questions.length;
    const sumMem = questions.reduce((s, q) => s + q.memorizationScore, 0);
    const sumTaj = questions.reduce((s, q) => s + q.tajweedScore, 0);
    const sumVoice = questions.reduce((s, q) => s + q.voiceScore, 0);
    const totalScore = roundTwo(sumMem + sumTaj + sumVoice);
    const maxScore = count * 30;
    const percentage = roundOne((totalScore / maxScore) * 100);
    return {
      memAvg: roundOne(sumMem / count),
      tajAvg: roundOne(sumTaj / count),
      voiceAvg: roundOne(sumVoice / count),
      totalScore,
      maxScore,
      percentage,
      gradeLabel: computeGradeLabel(percentage),
    };
  }, [questions]);

  const visibleAyahs =
    current.promptMode === 'full'
      ? current.ayahs
      : current.ayahs.slice(0, Math.max(1, current.revealedCount));

  const hasHiddenAyahs = visibleAyahs.length < current.ayahs.length;

  const handleConfirmSave = async () => {
    setSaveError(null);
    setSaving(true);
    try {
      await onSaveExam(generalNotes);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'تعذّر حفظ الاختبار.');
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 animate-enter">
      {/* Compact Session Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">
            اختبار الطالب · {formatJuzListSummary(config.selectedJuz)}
          </p>
          <h1 className="text-xl sm:text-2xl font-bold truncate">{config.student.fullName}</h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-left tabular-nums font-mono">
            <span className="text-xs text-[#5E766C] dark:text-[#8FAEA1] block">المجموع الحالي</span>
            <span className="text-base font-bold text-[#0C5E44] dark:text-[#E8C97A]">
              {examTotals.totalScore} / {examTotals.maxScore}
            </span>
          </div>
          {showCancelConfirm ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onCancelExam}
                className="min-h-[40px] px-3 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                إنهاء بدون حفظ
              </button>
              <button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                className="min-h-[40px] px-2.5 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] text-xs cursor-pointer"
              >
                تراجع
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowCancelConfirm(true)}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] text-xs font-medium text-[#546D62] dark:text-[#A4C0B3] hover:bg-[#EDF2EE] dark:hover:bg-[#133328] cursor-pointer"
            >
              إلغاء
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Question Stepper */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {questions.map((q, idx) => {
          const active = idx === currentIndex;
          const qScore = roundOne(q.memorizationScore + q.tajweedScore + q.voiceScore);
          return (
            <button
              key={q.localId}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`min-h-[46px] px-3.5 rounded-xl border shrink-0 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0C5E44] border-[#0C5E44] text-white dark:bg-[#D4AF59] dark:border-[#D4AF59] dark:text-[#051A13]'
                  : 'bg-white dark:bg-[#0B201A] border-[#DFE7E2] dark:border-[#193A2F] text-[#284439] dark:text-[#C4DAD0]'
              }`}
            >
              <span className="text-xs font-bold whitespace-nowrap">سؤال {idx + 1}</span>
              <span className={`text-[10px] font-mono tabular-nums ${active ? 'opacity-90' : 'text-[#5E766C] dark:text-[#8FAEA1]'}`}>
                {qScore}/30
              </span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Exam Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left/Top Zone: Quran Passage Parchment Card */}
        <section className="lg:col-span-7 rounded-3xl bg-[#FBFAF6] dark:bg-[#091D17] border-2 border-[#B88A2E]/35 p-5 sm:p-8 shadow-sm">
          {/* Passage Unboxed Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#B88A2E]/25">
            <div className="text-xs sm:text-sm text-[#4A6157] dark:text-[#A4C0B3]">
              <span className="font-bold text-[#0C5E44] dark:text-[#E8C97A]">
                السؤال {currentIndex + 1} من {questions.length}
              </span>
              <span className="mx-2 opacity-50">·</span>
              <span>الجزء {current.juzNumber}</span>
              <span className="mx-2 opacity-50">·</span>
              <span className="font-semibold text-[#10231C] dark:text-[#F4FAF7]">
                {current.surahName}
              </span>
              <span className="mx-2 opacity-50">·</span>
              <span>
                الآيات {current.startAyah} – {current.endAyah}
              </span>
              <span className="mx-2 opacity-50">·</span>
              <span>ص {current.page}</span>
            </div>

            <button
              type="button"
              onClick={() => onSwapQuestion(currentIndex)}
              className="min-h-[38px] px-3 rounded-lg border border-[#B88A2E]/35 hover:bg-[#B88A2E]/10 text-xs font-semibold text-[#7A5B1A] dark:text-[#E8C97A] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تبديل المقطع</span>
            </button>
          </div>

          {/* Prompt Mode Segmented Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 mb-6">
            <div className="inline-flex p-1 rounded-xl bg-[#EFECE1] dark:bg-[#102B22]">
              <button
                type="button"
                onClick={() =>
                  onUpdateQuestion(currentIndex, {
                    promptMode: 'full',
                    revealedCount: current.ayahs.length,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  current.promptMode === 'full'
                    ? 'bg-white dark:bg-[#1A4033] text-[#0C5E44] dark:text-[#E8C97A] shadow-sm'
                    : 'text-[#5A6E65] dark:text-[#96B3A6]'
                }`}
              >
                عرض المقطع كاملاً
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateQuestion(currentIndex, {
                    promptMode: 'opening',
                    revealedCount: 1,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  current.promptMode === 'opening'
                    ? 'bg-white dark:bg-[#1A4033] text-[#0C5E44] dark:text-[#E8C97A] shadow-sm'
                    : 'text-[#5A6E65] dark:text-[#96B3A6]'
                }`}
              >
                إظهار الآية الأولى فقط
              </button>
            </div>

            {hasHiddenAyahs && (
              <button
                type="button"
                onClick={() =>
                  onUpdateQuestion(currentIndex, {
                    revealedCount: Math.min(current.ayahs.length, current.revealedCount + 1),
                  })
                }
                className="min-h-[38px] px-3.5 rounded-lg bg-[#0C5E44] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>إظهار الآية التالية</span>
              </button>
            )}
          </div>

          {/* Authentic Uthmani Quran Text */}
          <div className="py-2 sm:py-4 text-center">
            {current.hasLeadingBismillah && (
              <p className="font-quran text-xl sm:text-2xl text-[#0C5E44] dark:text-[#E8C97A] mb-5">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            )}

            <p
              dir="rtl"
              className="font-quran text-[26px] sm:text-[32px] leading-[2.45] text-[#11241C] dark:text-[#F4EFE0] text-center"
            >
              {visibleAyahs.map((ayah) => (
                <React.Fragment key={ayah.number}>
                  <span>{ayah.text}</span>
                  <AyahMedallion number={ayah.numberInSurah} />
                </React.Fragment>
              ))}
            </p>

            {hasHiddenAyahs && (
              <p className="mt-6 text-xs text-[#6B7F75] dark:text-[#93B0A3]">
                يُتبقى {current.ayahs.length - visibleAyahs.length} آيات مخفية لاختبار حفظ الطالب عن ظهر قلب
              </p>
            )}
          </div>

          <IslamicDivider className="mt-6" />
        </section>

        {/* Right/Bottom Zone: 3-Axis Evaluation Deck */}
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5ECE7] dark:border-[#193A2F]">
            <h2 className="text-base font-bold">تقييم السؤال {currentIndex + 1}</h2>
            <div className="font-mono tabular-nums text-left">
              <span className="text-xl font-bold text-[#0C5E44] dark:text-[#E8C97A]">
                {currentTotal}
              </span>
              <span className="text-xs text-[#6B8278] dark:text-[#8FAEA1] mr-1">/ 30</span>
            </div>
          </div>

          <div>
            <ScoreControl
              label="الحفظ"
              description="إتقان الحفظ وعدم التردد أو الخطأ في الكلمات"
              value={current.memorizationScore}
              onChange={(val) => onUpdateQuestion(currentIndex, { memorizationScore: val })}
              accentHex="#0C5E44"
            />
            <ScoreControl
              label="التجويد"
              description="تطبيق أحكام التجويد ومخارج الحروف والمدود والغُنن"
              value={current.tajweedScore}
              onChange={(val) => onUpdateQuestion(currentIndex, { tajweedScore: val })}
              accentHex="#B88A2E"
            />
            <ScoreControl
              label="الصوت والأداء"
              description="جودة الصوت وحسن التلاوة والوقف والابتداء"
              value={current.voiceScore}
              onChange={(val) => onUpdateQuestion(currentIndex, { voiceScore: val })}
              accentHex="#147D64"
            />
          </div>

          {/* Optional Note for this Question */}
          <div className="pt-4">
            <label
              htmlFor={`q-note-${currentIndex}`}
              className="block text-xs font-semibold text-[#4A6157] dark:text-[#A4C0B3] mb-1.5"
            >
              ملاحظات على هذا السؤال (اختياري)
            </label>
            <textarea
              id={`q-note-${currentIndex}`}
              rows={2}
              maxLength={FIELD_LIMITS.NOTES_MAX}
              value={current.note}
              onChange={(e) => onUpdateQuestion(currentIndex, { note: e.target.value })}
              placeholder="مثال: تردد خفيف في الآية الثالثة أو ملاحظة في الإخفاء"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm resize-none"
            />
          </div>
        </section>
      </div>

      {/* Bottom Question Navigation Actions */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          className="min-h-[48px] px-5 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] bg-white dark:bg-[#0B201A] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
        >
          <ArrowRight className="w-4 h-4" />
          <span>السؤال السابق</span>
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
            className="min-h-[48px] px-7 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <span>السؤال التالي</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowFinishModal(true)}
            className="min-h-[48px] px-7 rounded-xl bg-[#B88A2E] hover:bg-[#A67B25] text-[#051A13] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>إنهاء الاختبار وحفظ النتيجة</span>
          </button>
        )}
      </div>

      {/* Finish & Save Confirmation Modal */}
      {showFinishModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="اعتماد وحفظ نتيجة الاختبار"
        >
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">اعتماد وحفظ النتيجة</h3>
              <button
                type="button"
                onClick={() => setShowFinishModal(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-lg hover:bg-[#EDF2EE] dark:hover:bg-[#133328] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center py-4 rounded-2xl bg-[#F6F8F6] dark:bg-[#071A14]">
              <div>
                <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">الحفظ</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#0C5E44] dark:text-[#4DD4A2] mt-1">
                  {examTotals.memAvg}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">التجويد</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#9E741E] dark:text-[#E8C97A] mt-1">
                  {examTotals.tajAvg}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">الصوت</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#0C5E44] dark:text-[#4DD4A2] mt-1">
                  {examTotals.voiceAvg}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <div>
                <p className="text-sm font-bold">{config.student.fullName}</p>
                <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">{examTotals.gradeLabel}</p>
              </div>
              <div className="text-left font-mono tabular-nums">
                <p className="text-2xl font-bold text-[#0C5E44] dark:text-[#E8C97A]">
                  {examTotals.percentage}%
                </p>
                <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1]">
                  {examTotals.totalScore} / {examTotals.maxScore}
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="general-exam-notes" className="block text-sm font-medium mb-1.5">
                التوصيات والملاحظات العامة (اختياري)
              </label>
              <textarea
                id="general-exam-notes"
                rows={3}
                maxLength={FIELD_LIMITS.EXAM_NOTES_MAX}
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="ملاحظات ختامية وتوصيات للطالب في الحفظ والمراجعة..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] focus:outline-none text-sm resize-none"
              />
            </div>

            {saveError && (
              <p className="text-xs text-red-700 dark:text-red-400">{saveError}</p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowFinishModal(false)}
                disabled={saving}
                className="flex-1 min-h-[48px] rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] text-sm font-semibold cursor-pointer"
              >
                مراجعة الدرجات
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={saving}
                className="flex-[1.5] min-h-[48px] rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ الحفظ...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>حفظ في قاعدة البيانات</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
