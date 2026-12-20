/**
 * Normalizes Arabic text for consistent name matching (removes diacritics,
 * unifies alef forms, ta marbuta, and alef maqsura).
 */
export function normalizeArabicName(input: string): string {
  return input
    .trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value * 2) / 2;
  return Math.min(10, Math.max(0, rounded));
}

export function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

export function roundTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeGradeLabel(percentage: number): string {
  if (percentage >= 95) return 'ممتاز مع مرتبة الشرف';
  if (percentage >= 90) return 'ممتاز';
  if (percentage >= 80) return 'جيد جداً';
  if (percentage >= 70) return 'جيد';
  if (percentage >= 60) return 'مقبول';
  return 'يحتاج مراجعة';
}

export function getGradeColorClass(percentage: number): string {
  if (percentage >= 90) return 'text-[#0C5E44] dark:text-[#4DD4A2]';
  if (percentage >= 75) return 'text-[#1D6B52] dark:text-[#6EE7B7]';
  if (percentage >= 60) return 'text-[#9E741E] dark:text-[#E5C168]';
  return 'text-[#B42318] dark:text-[#F97066]';
}

export function formatJuzListSummary(selectedJuz: number[]): string {
  if (!selectedJuz || selectedJuz.length === 0) return '—';
  const sorted = [...selectedJuz].sort((a, b) => a - b);
  if (sorted.length === 30) return 'القرآن الكريم كاملاً (30 جزءاً)';

  const ranges: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}–${prev}`);

  if (sorted.length === 1) {
    return `الجزء ${sorted[0]}`;
  }
  return `الأجزاء: ${ranges.join('، ')}`;
}

export function formatArabicDate(dateInput: Date | { toDate?: () => Date } | undefined): string {
  if (!dateInput) return 'الآن';
  const date =
    dateInput instanceof Date
      ? dateInput
      : typeof dateInput.toDate === 'function'
      ? dateInput.toDate()
      : new Date();
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function formatArabicDateTime(dateInput: Date | { toDate?: () => Date } | undefined): string {
  if (!dateInput) return 'الآن';
  const date =
    dateInput instanceof Date
      ? dateInput
      : typeof dateInput.toDate === 'function'
      ? dateInput.toDate()
      : new Date();
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function toArabicNumber(num: number): string {
  return num.toLocaleString('ar-EG', { useGrouping: false });
}
