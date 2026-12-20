import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'examiner';

export interface UserProfile {
  uid: string;
  fullName: string;
  normalizedName: string;
  role: UserRole;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Student {
  id: string;
  ownerId: string;
  fullName: string;
  normalizedName: string;
  groupName: string;
  notes: string;
  examsCount: number;
  lastScorePercent: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Exam {
  id: string;
  ownerId: string;
  studentId: string;
  studentName: string;
  studentNormalizedName: string;
  examinerName: string;
  selectedJuz: number[];
  questionCount: number;
  passageLength: number;
  status: 'completed';
  memorizationAvg: number;
  tajweedAvg: number;
  voiceAvg: number;
  totalScore: number;
  maxScore: number;
  percentage: number;
  gradeLabel: string;
  generalNotes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ExamQuestion {
  id: string;
  ownerId: string;
  examId: string;
  studentNormalizedName: string;
  orderIndex: number;
  juzNumber: number;
  surahNumber: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
  passageText: string;
  memorizationScore: number;
  tajweedScore: number;
  voiceScore: number;
  questionTotal: number;
  note: string;
  createdAt?: Timestamp;
}

export interface QuranAyah {
  number: number; // global ayah number 1..6236
  numberInSurah: number;
  text: string;
  surahNumber: number;
  surahName: string;
  surahTotalAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  juz: number;
  page: number;
  hasBismillahPrefix: boolean;
}

export interface DraftQuestion {
  localId: string;
  orderIndex: number;
  juzNumber: number;
  surahNumber: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
  page: number;
  ayahs: QuranAyah[];
  hasLeadingBismillah: boolean;
  memorizationScore: number;
  tajweedScore: number;
  voiceScore: number;
  note: string;
  promptMode: 'full' | 'opening';
  revealedCount: number;
}

export interface ActiveExamConfig {
  student: Student;
  selectedJuz: number[];
  questionCount: number;
  passageLength: number;
}

export const FIELD_LIMITS = {
  FULL_NAME_MIN: 2,
  FULL_NAME_MAX: 120,
  GROUP_NAME_MAX: 100,
  NOTES_MAX: 500,
  EXAM_NOTES_MAX: 800,
  PASSAGE_TEXT_MAX: 8000,
  SURAH_NAME_MAX: 80,
  GRADE_LABEL_MAX: 40,
  MAX_QUESTIONS: 30,
  MIN_QUESTIONS: 1,
  MAX_PASSAGE_LENGTH: 15,
  MIN_PASSAGE_LENGTH: 1,
} as const;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'serato2022s@gmail.com';
export const DEFAULT_ADMIN_NAME = 'محمد منتصر محمد يونس';
