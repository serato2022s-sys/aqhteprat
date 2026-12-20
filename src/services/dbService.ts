import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  clampScore,
  computeGradeLabel,
  normalizeArabicName,
  roundOne,
  roundTwo,
} from '../lib/arabic';
import { formatPassagePlainText } from './quranService';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIELD_LIMITS,
  type DraftQuestion,
  type Exam,
  type ExamQuestion,
  type Student,
  type UserProfile,
} from '../types/models';

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfileOnLogin(
  uid: string,
  email: string | null | undefined,
  emailVerified: boolean,
  enteredFullName: string
): Promise<UserProfile> {
  const cleanName = enteredFullName.trim().slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  const normalizedName = normalizeArabicName(cleanName).slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  if (cleanName.length < FIELD_LIMITS.FULL_NAME_MIN) {
    throw new Error('يرجى إدخال الاسم الكامل بشكل صحيح.');
  }

  const isBootstrapped =
    emailVerified && email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  const existing = await getUserProfile(uid);
  const userRef = doc(db, 'users', uid);

  if (existing) {
    // If name changed by owner, update fullName & normalizedName while keeping role immutable
    if (existing.normalizedName !== normalizedName) {
      try {
        await updateDoc(userRef, {
          fullName: cleanName,
          normalizedName,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    }
    return {
      ...existing,
      fullName: cleanName,
      normalizedName,
    };
  }

  const role = isBootstrapped ? 'admin' : 'examiner';
  const payload = {
    uid,
    fullName: cleanName,
    normalizedName,
    role,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
  }

  if (isBootstrapped) {
    try {
      const adminDoc = await getDoc(doc(db, 'admins', uid));
      if (!adminDoc.exists()) {
        await setDoc(doc(db, 'admins', uid), {
          uid,
          fullName: cleanName,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `admins/${uid}`);
    }
  }

  return {
    uid,
    fullName: cleanName,
    normalizedName,
    role,
  };
}

export async function listStudents(uid: string, isAdmin: boolean): Promise<Student[]> {
  const path = 'students';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(150))
      : query(collection(db, path), where('ownerId', '==', uid), limit(150));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Student, 'id'>) }));
    return items.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStudent(
  ownerId: string,
  fullName: string,
  groupName = '',
  notes = ''
): Promise<Student> {
  const cleanName = fullName.trim().slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  const cleanGroup = groupName.trim().slice(0, FIELD_LIMITS.GROUP_NAME_MAX);
  const cleanNotes = notes.trim().slice(0, FIELD_LIMITS.NOTES_MAX);
  const normalizedName = normalizeArabicName(cleanName).slice(0, FIELD_LIMITS.FULL_NAME_MAX);

  if (cleanName.length < FIELD_LIMITS.FULL_NAME_MIN) {
    throw new Error('يرجى إدخال اسم الطالب بشكل صحيح.');
  }

  const ref = doc(collection(db, 'students'));
  try {
    await setDoc(ref, {
      ownerId,
      fullName: cleanName,
      normalizedName,
      groupName: cleanGroup,
      notes: cleanNotes,
      examsCount: 0,
      lastScorePercent: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `students/${ref.id}`);
  }

  return {
    id: ref.id,
    ownerId,
    fullName: cleanName,
    normalizedName,
    groupName: cleanGroup,
    notes: cleanNotes,
    examsCount: 0,
    lastScorePercent: 0,
  };
}

export async function updateStudentInfo(
  studentId: string,
  fullName: string,
  groupName: string,
  notes: string
): Promise<void> {
  const cleanName = fullName.trim().slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  const normalizedName = normalizeArabicName(cleanName).slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  const cleanGroup = groupName.trim().slice(0, FIELD_LIMITS.GROUP_NAME_MAX);
  const cleanNotes = notes.trim().slice(0, FIELD_LIMITS.NOTES_MAX);

  try {
    await updateDoc(doc(db, 'students', studentId), {
      fullName: cleanName,
      normalizedName,
      groupName: cleanGroup,
      notes: cleanNotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `students/${studentId}`);
  }
}

export async function deleteStudentRecord(studentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `students/${studentId}`);
  }
}

export async function listExams(uid: string, isAdmin: boolean): Promise<Exam[]> {
  const path = 'exams';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(150))
      : query(collection(db, path), where('ownerId', '==', uid), limit(150));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Exam, 'id'>) }));
    return items.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function findStudentsByNormalizedName(
  normalizedName: string
): Promise<Student[]> {
  const cleanNorm = normalizedName.trim().slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  if (!cleanNorm) return [];
  const path = 'students';
  try {
    const q = query(
      collection(db, path),
      where('normalizedName', '==', cleanNorm),
      limit(10)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Student, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listExamsForStudentArchive(
  normalizedName: string
): Promise<Exam[]> {
  const cleanNorm = normalizedName.trim().slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  if (!cleanNorm) return [];
  const path = 'exams';
  try {
    const q = query(
      collection(db, path),
      where('studentNormalizedName', '==', cleanNorm),
      limit(100)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Exam, 'id'>) }));
    return items.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getExamQuestionsForStudentArchive(
  examId: string,
  normalizedName: string
): Promise<ExamQuestion[]> {
  const cleanNorm = normalizedName.trim().slice(0, FIELD_LIMITS.FULL_NAME_MAX);
  if (!cleanNorm) return [];
  const path = `exams/${examId}/questions`;
  try {
    const q = query(
      collection(db, 'exams', examId, 'questions'),
      where('studentNormalizedName', '==', cleanNorm),
      limit(30)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExamQuestion, 'id'>) }));
    return items.sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getExamQuestions(
  examId: string,
  uid: string,
  isAdmin: boolean
): Promise<ExamQuestion[]> {
  const path = `exams/${examId}/questions`;
  try {
    const q = isAdmin
      ? query(collection(db, 'exams', examId, 'questions'), limit(30))
      : query(
          collection(db, 'exams', examId, 'questions'),
          where('ownerId', '==', uid),
          limit(30)
        );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExamQuestion, 'id'>) }));
    return items.sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCompletedExam(params: {
  ownerId: string;
  student: Student;
  examinerName: string;
  selectedJuz: number[];
  passageLength: number;
  questions: DraftQuestion[];
  generalNotes: string;
}): Promise<{ exam: Exam; savedQuestions: ExamQuestion[] }> {
  const { ownerId, student, examinerName, selectedJuz, passageLength, questions, generalNotes } =
    params;

  if (questions.length === 0) {
    throw new Error('لا توجد أسئلة لحفظ الاختبار.');
  }

  const questionCount = questions.length;
  const maxScore = questionCount * 30;
  const studentNormalizedName = (
    student.normalizedName || normalizeArabicName(student.fullName)
  ).slice(0, FIELD_LIMITS.FULL_NAME_MAX);

  let sumMem = 0;
  let sumTaj = 0;
  let sumVoice = 0;

  const preparedQuestions = questions.map((q, idx) => {
    const mem = clampScore(q.memorizationScore);
    const taj = clampScore(q.tajweedScore);
    const voi = clampScore(q.voiceScore);
    const qTotal = roundTwo(mem + taj + voi);
    sumMem += mem;
    sumTaj += taj;
    sumVoice += voi;
    return {
      studentNormalizedName,
      orderIndex: idx + 1,
      juzNumber: q.juzNumber,
      surahNumber: q.surahNumber,
      surahName: q.surahName.slice(0, FIELD_LIMITS.SURAH_NAME_MAX),
      startAyah: q.startAyah,
      endAyah: q.endAyah,
      passageText: formatPassagePlainText(q.ayahs).slice(0, FIELD_LIMITS.PASSAGE_TEXT_MAX),
      memorizationScore: mem,
      tajweedScore: taj,
      voiceScore: voi,
      questionTotal: qTotal,
      note: q.note.trim().slice(0, FIELD_LIMITS.NOTES_MAX),
    };
  });

  const memorizationAvg = roundTwo(sumMem / questionCount);
  const tajweedAvg = roundTwo(sumTaj / questionCount);
  const voiceAvg = roundTwo(sumVoice / questionCount);
  const totalScore = roundTwo(sumMem + sumTaj + sumVoice);
  const percentage = Math.min(100, Math.max(0, roundOne((totalScore / maxScore) * 100)));
  const gradeLabel = computeGradeLabel(percentage).slice(0, FIELD_LIMITS.GRADE_LABEL_MAX);
  const cleanJuz = Array.from(new Set(selectedJuz))
    .filter((n) => n >= 1 && n <= 30)
    .sort((a, b) => a - b)
    .slice(0, 30);

  const examRef = doc(collection(db, 'exams'));
  const studentRef = doc(db, 'students', student.id);
  const batch = writeBatch(db);

  batch.set(examRef, {
    ownerId,
    studentId: student.id,
    studentName: student.fullName.slice(0, FIELD_LIMITS.FULL_NAME_MAX),
    studentNormalizedName,
    examinerName: examinerName.trim().slice(0, FIELD_LIMITS.FULL_NAME_MAX),
    selectedJuz: cleanJuz,
    questionCount,
    passageLength: Math.min(15, Math.max(1, Math.floor(passageLength))),
    status: 'completed',
    memorizationAvg,
    tajweedAvg,
    voiceAvg,
    totalScore,
    maxScore,
    percentage,
    gradeLabel,
    generalNotes: generalNotes.trim().slice(0, FIELD_LIMITS.EXAM_NOTES_MAX),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const savedQuestions: ExamQuestion[] = [];
  for (const pq of preparedQuestions) {
    const qRef = doc(collection(db, 'exams', examRef.id, 'questions'));
    batch.set(qRef, {
      ownerId,
      examId: examRef.id,
      ...pq,
      createdAt: serverTimestamp(),
    });
    savedQuestions.push({
      id: qRef.id,
      ownerId,
      examId: examRef.id,
      ...pq,
    });
  }

  // Atomically update student stats in the same batch
  batch.update(studentRef, {
    examsCount: (student.examsCount || 0) + 1,
    lastScorePercent: percentage,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `exams/${examRef.id}`);
  }

  const exam: Exam = {
    id: examRef.id,
    ownerId,
    studentId: student.id,
    studentName: student.fullName,
    studentNormalizedName,
    examinerName,
    selectedJuz: cleanJuz,
    questionCount,
    passageLength,
    status: 'completed',
    memorizationAvg,
    tajweedAvg,
    voiceAvg,
    totalScore,
    maxScore,
    percentage,
    gradeLabel,
    generalNotes: generalNotes.trim(),
  };

  return { exam, savedQuestions };
}

export async function deleteExamWithQuestions(
  examId: string,
  uid: string,
  isAdmin: boolean
): Promise<void> {
  try {
    const questions = await getExamQuestions(examId, uid, isAdmin);
    const batch = writeBatch(db);
    for (const q of questions) {
      batch.delete(doc(db, 'exams', examId, 'questions', q.id));
    }
    batch.delete(doc(db, 'exams', examId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `exams/${examId}`);
  }
}
