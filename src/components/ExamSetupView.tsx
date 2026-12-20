import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Loader2,
  Minus,
  Plus,
  UserPlus,
} from 'lucide-react';
import { JUZ_METADATA } from '../data/quranMeta';
import { formatJuzListSummary } from '../lib/arabic';
import { FIELD_LIMITS, type ActiveExamConfig, type Student } from '../types/models';

interface ExamSetupViewProps {
  students: Student[];
  preselectedStudent: Student | null;
  onCreateStudent: (fullName: string, groupName: string) => Promise<Student>;
  onStartExam: (config: ActiveExamConfig) => Promise<void>;
  loadingProgress: { loaded: number; total: number } | null;
}

const QUESTION_PRESETS = [3, 5, 7, 10];
const PASSAGE_OPTIONS = [
  { value: 3, label: '3 آيات' },
  { value: 5, label: '5 آيات' },
  { value: 7, label: '7 آيات' },
  { value: 10, label: '10 آيات' },
];

export const ExamSetupView: React.FC<ExamSetupViewProps> = ({
  students,
  preselectedStudent,
  onCreateStudent,
  onStartExam,
  loadingProgress,
}) => {
  const [studentMode, setStudentMode] = useState<'new' | 'existing'>(
    preselectedStudent || students.length > 0 ? 'existing' : 'new'
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    preselectedStudent?.id ?? students[0]?.id ?? ''
  );
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentGroup, setNewStudentGroup] = useState('');

  const [questionCount, setQuestionCount] = useState(5);
  const [passageLength, setPassageLength] = useState(5);
  const [selectedJuz, setSelectedJuz] = useState<number[]>([30]);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(5);

  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolvedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? preselectedStudent ?? null,
    [students, selectedStudentId, preselectedStudent]
  );

  const toggleJuz = (juzNum: number) => {
    setSelectedJuz((prev) =>
      prev.includes(juzNum)
        ? prev.filter((n) => n !== juzNum)
        : [...prev, juzNum].sort((a, b) => a - b)
    );
  };

  const applyRange = () => {
    const start = Math.min(rangeStart, rangeEnd);
    const end = Math.max(rangeStart, rangeEnd);
    const list: number[] = [];
    for (let i = start; i <= end; i++) list.push(i);
    setSelectedJuz(list);
  };

  const selectAllQuran = () => {
    setSelectedJuz(Array.from({ length: 30 }, (_, i) => i + 1));
  };

  const handleStart = async () => {
    setError(null);

    if (selectedJuz.length === 0) {
      setError('يرجى اختيار جزء واحد على الأقل للاختبار.');
      return;
    }

    let studentToTest: Student | null = null;
    if (studentMode === 'new') {
      const cleanName = newStudentName.trim();
      if (cleanName.length < FIELD_LIMITS.FULL_NAME_MIN) {
        setError('يرجى إدخال اسم الطالب الكامل قبل بدء الاختبار.');
        return;
      }
      setStarting(true);
      try {
        studentToTest = await onCreateStudent(cleanName, newStudentGroup.trim());
      } catch (err) {
        setStarting(false);
        setError(err instanceof Error ? err.message : 'تعذّر تسجيل الطالب.');
        return;
      }
    } else {
      studentToTest = resolvedStudent;
      if (!studentToTest) {
        setError('يرجى اختيار طالب من القائمة أو تسجيل طالب جديد.');
        return;
      }
      setStarting(true);
    }

    try {
      await onStartExam({
        student: studentToTest,
        selectedJuz,
        questionCount,
        passageLength,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر بدء الاختبار. يرجى المحاولة مجدداً.');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="text-2xl font-bold">إعداد اختبار قرآني جديد</h1>
        <p className="text-sm text-[#5B7369] dark:text-[#93B0A3] mt-1">
          سجّل الطالب أو اختره، ثم حدد عدد الأسئلة والأجزاء من القرآن الكريم كاملاً
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Config Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Student Selection or Instant Registration */}
          <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <h2 className="text-base font-bold">1. بيانات الطالب</h2>

              <div className="inline-flex p-1 rounded-xl bg-[#F0F4F1] dark:bg-[#0F2A21] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setStudentMode('new')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    studentMode === 'new'
                      ? 'bg-white dark:bg-[#194033] text-[#0C5E44] dark:text-[#E8C97A] shadow-sm'
                      : 'text-[#546D62] dark:text-[#94B2A5]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5 inline-block ml-1.5 -mt-0.5" />
                  تسجيل طالب جديد
                </button>
                <button
                  type="button"
                  onClick={() => setStudentMode('existing')}
                  disabled={students.length === 0}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap disabled:opacity-45 ${
                    studentMode === 'existing'
                      ? 'bg-white dark:bg-[#194033] text-[#0C5E44] dark:text-[#E8C97A] shadow-sm'
                      : 'text-[#546D62] dark:text-[#94B2A5]'
                  }`}
                >
                  اختيار طالب مسجل ({students.length})
                </button>
              </div>
            </div>

            {studentMode === 'new' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="setup-student-name" className="block text-sm font-medium mb-1.5">
                    اسم الطالب الكامل
                  </label>
                  <input
                    id="setup-student-name"
                    type="text"
                    maxLength={FIELD_LIMITS.FULL_NAME_MAX}
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="اكتب اسم الطالب"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="setup-student-group" className="block text-sm font-medium mb-1.5">
                    الحلقة (اختياري)
                  </label>
                  <input
                    id="setup-student-group"
                    type="text"
                    maxLength={FIELD_LIMITS.GROUP_NAME_MAX}
                    value={newStudentGroup}
                    onChange={(e) => setNewStudentGroup(e.target.value)}
                    placeholder="مثال: حلقة النور"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="setup-student-select" className="block text-sm font-medium mb-1.5">
                  اختر الطالب من السجل
                </label>
                <select
                  id="setup-student-select"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName}
                      {s.groupName ? ` — ${s.groupName}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </section>

          {/* Step 2: Question Count & Passage Length */}
          <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold">2. عدد الأسئلة وطول المقطع</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Question Count */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">عدد الأسئلة</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-[#0C5E44] dark:text-[#E8C97A]">
                    {questionCount} {questionCount === 1 ? 'سؤال' : 'أسئلة'}
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-3">
                  <button
                    type="button"
                    onClick={() => setQuestionCount((c) => Math.max(1, c - 1))}
                    aria-label="إنقاص عدد الأسئلة"
                    className="w-11 h-11 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-[#EDF2EE] dark:hover:bg-[#133328] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="score-slider flex-1"
                    style={{
                      background: `linear-gradient(to left, #0C5E44 0%, #0C5E44 ${((questionCount - 1) / 19) * 100}%, rgba(128,150,140,0.22) ${((questionCount - 1) / 19) * 100}%, rgba(128,150,140,0.22) 100%)`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setQuestionCount((c) => Math.min(20, c + 1))}
                    aria-label="زيادة عدد الأسئلة"
                    className="w-11 h-11 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-[#EDF2EE] dark:hover:bg-[#133328] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {QUESTION_PRESETS.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setQuestionCount(num)}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold font-mono cursor-pointer transition-colors ${
                        questionCount === num
                          ? 'bg-[#0C5E44] text-white dark:bg-[#D4AF59] dark:text-[#051A13]'
                          : 'bg-[#F0F4F1] dark:bg-[#0F2A21] text-[#355246] dark:text-[#B4CEC3]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Passage Length */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">طول المقطع لكل سؤال</span>
                  <span className="text-sm font-semibold text-[#0C5E44] dark:text-[#E8C97A]">
                    {passageLength} آيات
                  </span>
                </div>
                <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mb-3">
                  يمكنك أثناء الاختبار إظهار الآية الأولى فقط أو المقطع كاملاً
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {PASSAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPassageLength(opt.value)}
                      className={`min-h-[44px] rounded-xl text-sm font-semibold cursor-pointer transition-colors border ${
                        passageLength === opt.value
                          ? 'bg-[#0C5E44] text-white border-[#0C5E44] dark:bg-[#D4AF59] dark:text-[#051A13] dark:border-[#D4AF59]'
                          : 'bg-[#F6F8F6] dark:bg-[#071A14] border-[#D4DFD8] dark:border-[#244B3D] text-[#2B483D] dark:text-[#C4DAD0]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Step 3: Juz Selector (All 30 Juz) */}
          <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold">3. اختيار الأجزاء من القرآن الكريم (1 – 30)</h2>
                <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-0.5">
                  المحدد حالياً: {selectedJuz.length} {selectedJuz.length === 1 ? 'جزء' : 'أجزاء'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={selectAllQuran}
                  className="min-h-[38px] px-3 rounded-lg bg-[#EBF3EE] dark:bg-[#133328] text-[#0C5E44] dark:text-[#E8C97A] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  القرآن كاملاً
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedJuz([30])}
                  className="min-h-[38px] px-3 rounded-lg bg-[#F0F4F1] dark:bg-[#0F2A21] text-[#355246] dark:text-[#B4CEC3] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  جزء عمّ
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedJuz([])}
                  className="min-h-[38px] px-3 rounded-lg border border-[#D4DFD8] dark:border-[#244B3D] text-xs text-[#5B7369] dark:text-[#93B0A3] cursor-pointer whitespace-nowrap"
                >
                  مسح
                </button>
              </div>
            </div>

            {/* Quick range selector */}
            <div className="flex flex-wrap items-center gap-2.5 p-3.5 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#E5ECE7] dark:border-[#193A2F] mb-5">
              <span className="text-xs font-semibold text-[#3B574C] dark:text-[#A9C4B8]">
                اختيار سريع لنطاق:
              </span>
              <label className="flex items-center gap-1.5 text-xs">
                <span>من جزء</span>
                <select
                  value={rangeStart}
                  onChange={(e) => setRangeStart(Number(e.target.value))}
                  className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#0D261F] border border-[#CFDAD3] dark:border-[#234A3C] font-mono"
                >
                  {JUZ_METADATA.map((j) => (
                    <option key={j.number} value={j.number}>
                      {j.number}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1.5 text-xs">
                <span>إلى جزء</span>
                <select
                  value={rangeEnd}
                  onChange={(e) => setRangeEnd(Number(e.target.value))}
                  className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#0D261F] border border-[#CFDAD3] dark:border-[#234A3C] font-mono"
                >
                  {JUZ_METADATA.map((j) => (
                    <option key={j.number} value={j.number}>
                      {j.number}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={applyRange}
                className="min-h-[36px] px-3.5 rounded-lg bg-[#0C5E44] hover:bg-[#084733] text-white text-xs font-semibold cursor-pointer"
              >
                تطبيق النطاق
              </button>
            </div>

            {/* 30 Juz Responsive Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 sm:gap-2.5">
              {JUZ_METADATA.map((juz) => {
                const isSelected = selectedJuz.includes(juz.number);
                return (
                  <button
                    key={juz.number}
                    type="button"
                    onClick={() => toggleJuz(juz.number)}
                    aria-pressed={isSelected}
                    className={`relative min-h-[60px] px-2 py-2 rounded-xl border text-center cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#0C5E44] border-[#0C5E44] text-white dark:bg-[#D4AF59] dark:border-[#D4AF59] dark:text-[#051A13] shadow-sm'
                        : 'bg-[#F8FAF8] dark:bg-[#081D17] border-[#DCE5DF] dark:border-[#1B3D32] text-[#1E3B30] dark:text-[#CBE0D6] hover:border-[#0C5E44]/50 dark:hover:border-[#D4AF59]/50'
                    }`}
                  >
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 absolute top-1.5 left-1.5 opacity-90" />
                    )}
                    <span className="block font-mono text-sm font-bold tabular-nums">
                      {juz.number}
                    </span>
                    <span
                      className={`block text-[10px] truncate mt-0.5 ${
                        isSelected ? 'opacity-90' : 'text-[#5E766C] dark:text-[#8FAEA1]'
                      }`}
                    >
                      {juz.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Exam Summary Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-bold pb-3 border-b border-[#E7EFEA] dark:border-[#18372D]">
            ملخص الاختبار
          </h2>

          <dl className="space-y-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#5E766C] dark:text-[#8FAEA1]">الطالب</dt>
              <dd className="font-semibold text-left truncate max-w-[180px]">
                {studentMode === 'new'
                  ? newStudentName.trim() || 'لم يُكتب بعد'
                  : resolvedStudent?.fullName || 'لم يُختر بعد'}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#5E766C] dark:text-[#8FAEA1]">عدد الأسئلة</dt>
              <dd className="font-mono font-bold tabular-nums">{questionCount}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#5E766C] dark:text-[#8FAEA1]">طول المقطع</dt>
              <dd className="font-medium">{passageLength} آيات</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#5E766C] dark:text-[#8FAEA1] shrink-0">الأجزاء</dt>
              <dd className="font-medium text-left text-xs leading-relaxed">
                {formatJuzListSummary(selectedJuz)}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 pt-3 border-t border-[#E7EFEA] dark:border-[#18372D]">
              <dt className="text-[#5E766C] dark:text-[#8FAEA1]">الدرجة الكلية</dt>
              <dd className="font-mono font-bold tabular-nums text-[#0C5E44] dark:text-[#E8C97A]">
                {questionCount * 30} درجة
              </dd>
            </div>
          </dl>

          <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] leading-relaxed">
            يُقيَّم كل سؤال من 30 درجة موزّعة على: الحفظ (10) · التجويد (10) · الصوت والأداء (10).
          </p>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 leading-relaxed"
            >
              {error}
            </div>
          )}

          {loadingProgress && starting && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#5E766C] dark:text-[#8FAEA1]">
                <span>جارٍ تجهيز آيات المصحف الشريف...</span>
                <span className="font-mono tabular-nums">
                  {loadingProgress.loaded}/{loadingProgress.total}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#E6EEE9] dark:bg-[#133328] overflow-hidden">
                <div
                  className="h-full bg-[#0C5E44] dark:bg-[#D4AF59] transition-all duration-200"
                  style={{
                    width: `${Math.round((loadingProgress.loaded / Math.max(1, loadingProgress.total)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleStart}
            disabled={starting}
            className="w-full min-h-[52px] px-6 rounded-xl bg-[#0C5E44] hover:bg-[#084733] dark:bg-[#D4AF59] dark:hover:bg-[#E0BF6E] text-white dark:text-[#051A13] font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65 shadow-md"
          >
            {starting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جارٍ تجهيز الاختبار...</span>
              </>
            ) : (
              <>
                <BookOpenCheck className="w-5 h-5" />
                <span>ابدأ الاختبار</span>
              </>
            )}
          </button>
        </aside>
      </div>
    </div>
  );
};
