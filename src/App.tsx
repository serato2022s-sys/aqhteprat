import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import { normalizeArabicName } from './lib/arabic';
import {
  createStudent,
  deleteExamWithQuestions,
  deleteStudentRecord,
  findStudentsByNormalizedName,
  getExamQuestions,
  getExamQuestionsForStudentArchive,
  getUserProfile,
  listExams,
  listExamsForStudentArchive,
  listStudents,
  saveCompletedExam,
  updateStudentInfo,
  upsertUserProfileOnLogin,
} from './services/dbService';
import {
  generateExamQuestions,
  loadSelectedJuzes,
  pickRandomPassageFromJuz,
} from './services/quranService';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  DEFAULT_ADMIN_NAME,
  type ActiveExamConfig,
  type DraftQuestion,
  type Exam,
  type ExamQuestion,
  type QuranAyah,
  type Student,
  type UserProfile,
} from './types/models';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { AppShell, type NavTab } from './components/AppShell';
import { StudentPortalShell } from './components/StudentPortalShell';
import { DashboardHome } from './components/DashboardHome';
import { StudentsView } from './components/StudentsView';
import { ExamSetupView } from './components/ExamSetupView';
import { ActiveExamView } from './components/ActiveExamView';
import { ExamResultView } from './components/ExamResultView';
import { HistoryView } from './components/HistoryView';
import { StudentArchiveView } from './components/StudentArchiveView';

type WorkspaceMode = 'tabs' | 'active-exam' | 'exam-result' | 'student-archive';
type PortalMode = 'examiner' | 'student';

const SESSION_NAME_KEY = 'itqan_session_entered_name';
const SESSION_PORTAL_KEY = 'itqan_session_portal_mode';
const ACTIVE_TAB_KEY = 'itqan_active_tab';
const EXAM_DRAFT_KEY = 'itqan_active_exam_draft_v1';

interface StoredExamDraft {
  ownerId: string;
  config: ActiveExamConfig;
  questions: DraftQuestion[];
  currentIndex: number;
  generalNotes: string;
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors
  }
}

function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function clearExamDraft(): void {
  removeStorage(EXAM_DRAFT_KEY);
}

function readExamDraft(uid: string): StoredExamDraft | null {
  const raw = readStorage(EXAM_DRAFT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredExamDraft;
    if (
      parsed &&
      parsed.ownerId === uid &&
      parsed.config?.student?.id &&
      Array.isArray(parsed.questions) &&
      parsed.questions.length > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function QuranExamApp() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sessionUnlocked, setSessionUnlocked] = useState(false);
  const [portalMode, setPortalMode] = useState<PortalMode>('examiner');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('itqan_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    const saved = readStorage(ACTIVE_TAB_KEY);
    if (saved === 'home' || saved === 'new-exam' || saved === 'students' || saved === 'history') {
      return saved;
    }
    return 'home';
  });
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('tabs');

  // Admin / Examiner state
  const [students, setStudents] = useState<Student[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Student Archive state (shared by Admin inspecting a student AND Student Portal)
  const [archiveStudent, setArchiveStudent] = useState<Student | null>(null);
  const [archiveExams, setArchiveExams] = useState<Exam[]>([]);
  const [loadingArchive, setLoadingArchive] = useState(false);

  // Exam setup & active session
  const [preselectedStudent, setPreselectedStudent] = useState<Student | null>(null);
  const [examConfig, setExamConfig] = useState<ActiveExamConfig | null>(null);
  const [loadedJuzMap, setLoadedJuzMap] = useState<Map<number, QuranAyah[]>>(new Map());
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([]);
  const [draftQuestionIndex, setDraftQuestionIndex] = useState(0);
  const [draftGeneralNotes, setDraftGeneralNotes] = useState('');
  const [loadingProgress, setLoadingProgress] = useState<{
    loaded: number;
    total: number;
  } | null>(null);

  // Certificate view
  const [viewedExam, setViewedExam] = useState<Exam | null>(null);
  const [viewedQuestions, setViewedQuestions] = useState<ExamQuestion[]>([]);
  const [loadingResultQuestions, setLoadingResultQuestions] = useState(false);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('itqan_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const loadStudentPortalArchive = useCallback(async (normalizedName: string) => {
    setLoadingArchive(true);
    try {
      const [matchedStudents, matchedExams] = await Promise.all([
        findStudentsByNormalizedName(normalizedName),
        listExamsForStudentArchive(normalizedName),
      ]);
      setArchiveStudent(matchedStudents[0] ?? null);
      setArchiveExams(matchedExams);
    } catch (err) {
      console.error('Failed to load student archive:', err);
    } finally {
      setLoadingArchive(false);
    }
  }, []);

  const refreshData = useCallback(async (userProfile: UserProfile) => {
    setLoadingData(true);
    const isAdmin = userProfile.role === 'admin';
    try {
      const [fetchedStudents, fetchedExams] = await Promise.all([
        listStudents(userProfile.uid, isAdmin),
        listExams(userProfile.uid, isAdmin),
      ]);
      setStudents(fetchedStudents);
      setExams(fetchedExams);
    } catch (err) {
      console.error('Failed to refresh data:', err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Persist active tab across refreshes
  useEffect(() => {
    writeStorage(ACTIVE_TAB_KEY, activeTab);
  }, [activeTab]);

  // Persist in-progress exam draft locally so refreshes/reopens never lose work
  useEffect(() => {
    if (!profile || workspaceMode !== 'active-exam' || !examConfig || draftQuestions.length === 0) {
      return;
    }
    const payload: StoredExamDraft = {
      ownerId: profile.uid,
      config: examConfig,
      questions: draftQuestions,
      currentIndex: draftQuestionIndex,
      generalNotes: draftGeneralNotes,
    };
    writeStorage(EXAM_DRAFT_KEY, JSON.stringify(payload));
  }, [profile, workspaceMode, examConfig, draftQuestions, draftQuestionIndex, draftGeneralNotes]);

  // Listen to Firebase Auth readiness
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const existingProfile = await getUserProfile(user.uid);
          if (existingProfile) {
            setProfile(existingProfile);
            const savedSessionName = readStorage(SESSION_NAME_KEY);
            const savedPortal = readStorage(SESSION_PORTAL_KEY) as PortalMode | null;
            if (
              savedSessionName &&
              normalizeArabicName(savedSessionName) === existingProfile.normalizedName
            ) {
              const mode: PortalMode =
                existingProfile.role === 'admin'
                  ? 'examiner'
                  : savedPortal === 'student'
                  ? 'student'
                  : 'examiner';
              setPortalMode(mode);
              setSessionUnlocked(true);

              // Restore any in-progress exam draft belonging to this signed-in user
              if (mode === 'examiner') {
                const draft = readExamDraft(existingProfile.uid);
                if (draft) {
                  setExamConfig(draft.config);
                  setDraftQuestions(draft.questions);
                  setDraftQuestionIndex(draft.currentIndex ?? 0);
                  setDraftGeneralNotes(draft.generalNotes ?? '');
                  setWorkspaceMode('active-exam');
                }
              }
            }
          }
        } catch (err) {
          console.error('Failed to load profile:', err);
        }
      } else {
        setProfile(null);
        setSessionUnlocked(false);
        setStudents([]);
        setExams([]);
        setArchiveStudent(null);
        setArchiveExams([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!sessionUnlocked || !profile) return;
    if (portalMode === 'student') {
      void loadStudentPortalArchive(profile.normalizedName);
    } else {
      void refreshData(profile);
    }
  }, [sessionUnlocked, profile, portalMode, refreshData, loadStudentPortalArchive]);

  const handleLoginByName = async (enteredName: string) => {
    setLoginError(null);
    let currentUser = auth.currentUser;

    if (!currentUser) {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        currentUser = result.user;
      } catch (err) {
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/popup-closed-by-user') {
          throw new Error('تم إغلاق نافذة التحقق قبل إتمام الدخول. يرجى المحاولة مجدداً.');
        }
        if (code === 'auth/popup-blocked') {
          throw new Error('قام المتصفح بحظر نافذة التحقق. يرجى السماح بالنوافذ المنبثقة ثم المحاولة.');
        }
        throw new Error('تعذّر توثيق الحساب. يرجى المحاولة مرة أخرى.');
      }
    }

    if (!currentUser.emailVerified) {
      throw new Error('يجب أن يكون البريد الإلكتروني للحساب موثّقاً للمتابعة.');
    }

    const isBootstrapped =
      currentUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    const existing = await getUserProfile(currentUser.uid);
    const normalizedInput = normalizeArabicName(enteredName);

    // Bootstrapped admin account validates against registered admin full name
    if (isBootstrapped) {
      const expectedAdminName = existing?.normalizedName || normalizeArabicName(DEFAULT_ADMIN_NAME);
      if (normalizedInput !== expectedAdminName) {
        throw new Error('الاسم المُدخل لا يطابق اسم المشرف المسجّل لهذا الحساب.');
      }
    }

    const resolvedProfile = await upsertUserProfileOnLogin(
      currentUser.uid,
      currentUser.email,
      currentUser.emailVerified,
      enteredName
    );

    let nextPortal: PortalMode = 'examiner';
    if (!isBootstrapped) {
      // Check if entered name matches any student added by admin/examiner
      const [matchedStudents, matchedExams] = await Promise.all([
        findStudentsByNormalizedName(resolvedProfile.normalizedName),
        listExamsForStudentArchive(resolvedProfile.normalizedName),
      ]);
      if (matchedStudents.length > 0 || matchedExams.length > 0) {
        nextPortal = 'student';
        setArchiveStudent(matchedStudents[0] ?? null);
        setArchiveExams(matchedExams);
      }
    }

    writeStorage(SESSION_NAME_KEY, resolvedProfile.fullName);
    writeStorage(SESSION_PORTAL_KEY, nextPortal);
    setFirebaseUser(currentUser);
    setProfile(resolvedProfile);
    setPortalMode(nextPortal);
    setSessionUnlocked(true);
    setWorkspaceMode('tabs');
    setActiveTab('home');
  };

  const handleSignOut = async () => {
    removeStorage(SESSION_NAME_KEY);
    removeStorage(SESSION_PORTAL_KEY);
    removeStorage(ACTIVE_TAB_KEY);
    clearExamDraft();
    setSessionUnlocked(false);
    setPortalMode('examiner');
    setExamConfig(null);
    setDraftQuestions([]);
    setDraftQuestionIndex(0);
    setDraftGeneralNotes('');
    setViewedExam(null);
    setArchiveStudent(null);
    setArchiveExams([]);
    setWorkspaceMode('tabs');
    setActiveTab('home');
    await signOut(auth);
  };

  const handleSwitchToExaminerMode = () => {
    writeStorage(SESSION_PORTAL_KEY, 'examiner');
    setPortalMode('examiner');
    setViewedExam(null);
    setWorkspaceMode('tabs');
    setActiveTab('home');
  };

  const handleAddStudent = async (
    fullName: string,
    groupName = '',
    notes = ''
  ): Promise<Student> => {
    if (!profile) throw new Error('يرجى تسجيل الدخول أولاً.');
    const created = await createStudent(profile.uid, fullName, groupName, notes);
    setStudents((prev) => [created, ...prev]);
    return created;
  };

  const handleUpdateStudent = async (
    studentId: string,
    fullName: string,
    groupName: string,
    notes: string
  ) => {
    await updateStudentInfo(studentId, fullName, groupName, notes);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              fullName: fullName.trim(),
              normalizedName: normalizeArabicName(fullName),
              groupName: groupName.trim(),
              notes: notes.trim(),
            }
          : s
      )
    );
  };

  const handleDeleteStudent = async (studentId: string) => {
    await deleteStudentRecord(studentId);
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  const handleOpenStudentArchiveForAdmin = (student: Student) => {
    const studentExams = exams.filter((e) => e.studentId === student.id);
    setArchiveStudent(student);
    setArchiveExams(studentExams);
    setWorkspaceMode('student-archive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = async (config: ActiveExamConfig) => {
    setLoadingProgress({ loaded: 0, total: config.selectedJuz.length });
    try {
      const juzMap = await loadSelectedJuzes(config.selectedJuz, (loaded, total) => {
        setLoadingProgress({ loaded, total });
      });
      const generated = generateExamQuestions(
        juzMap,
        config.selectedJuz,
        config.questionCount,
        config.passageLength
      );
      setExamConfig(config);
      setLoadedJuzMap(juzMap);
      setDraftQuestions(generated);
      setDraftQuestionIndex(0);
      setDraftGeneralNotes('');
      setWorkspaceMode('active-exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoadingProgress(null);
    }
  };

  const handleUpdateDraftQuestion = (index: number, patch: Partial<DraftQuestion>) => {
    setDraftQuestions((prev) =>
      prev.map((q, idx) => (idx === index ? { ...q, ...patch } : q))
    );
  };

  const handleSwapQuestion = async (index: number) => {
    if (!examConfig) return;
    const current = draftQuestions[index];
    let juzAyahs = loadedJuzMap.get(current.juzNumber);
    if (!juzAyahs) {
      // After a page refresh, reload just the needed Juz seamlessly from cache/API
      const fetched = await loadSelectedJuzes([current.juzNumber]);
      juzAyahs = fetched.get(current.juzNumber);
      if (juzAyahs) {
        setLoadedJuzMap((prev) => {
          const next = new Map(prev);
          next.set(current.juzNumber, juzAyahs!);
          return next;
        });
      }
    }
    if (!juzAyahs) return;

    const used = new Set(draftQuestions.map((q) => `${q.surahNumber}:${q.startAyah}`));
    const replacement = pickRandomPassageFromJuz(
      current.juzNumber,
      juzAyahs,
      examConfig.passageLength,
      used,
      current.orderIndex
    );

    setDraftQuestions((prev) =>
      prev.map((q, idx) =>
        idx === index
          ? {
              ...replacement,
              memorizationScore: q.memorizationScore,
              tajweedScore: q.tajweedScore,
              voiceScore: q.voiceScore,
              note: q.note,
            }
          : q
      )
    );
  };

  const handleSaveExam = async (generalNotes: string) => {
    if (!profile || !examConfig) return;
    const { exam, savedQuestions } = await saveCompletedExam({
      ownerId: profile.uid,
      student: examConfig.student,
      examinerName: profile.fullName,
      selectedJuz: examConfig.selectedJuz,
      passageLength: examConfig.passageLength,
      questions: draftQuestions,
      generalNotes,
    });

    clearExamDraft();
    setExams((prev) => [exam, ...prev]);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === exam.studentId
          ? { ...s, examsCount: (s.examsCount || 0) + 1, lastScorePercent: exam.percentage }
          : s
      )
    );

    setViewedExam(exam);
    setViewedQuestions(savedQuestions);
    setExamConfig(null);
    setDraftQuestions([]);
    setDraftQuestionIndex(0);
    setDraftGeneralNotes('');
    setWorkspaceMode('exam-result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExamResult = async (exam: Exam, preloaded?: ExamQuestion[]) => {
    if (!profile) return;
    setViewedExam(exam);
    setViewedQuestions(preloaded ?? []);
    if (portalMode === 'examiner') {
      setWorkspaceMode('exam-result');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (preloaded && preloaded.length > 0) return;

    setLoadingResultQuestions(true);
    try {
      const qs =
        portalMode === 'student'
          ? await getExamQuestionsForStudentArchive(exam.id, profile.normalizedName)
          : await getExamQuestions(exam.id, profile.uid, profile.role === 'admin');
      setViewedQuestions(qs);
    } finally {
      setLoadingResultQuestions(false);
    }
  };

  const handleDeleteExam = async (examId: string) => {
    if (!profile) return;
    await deleteExamWithQuestions(examId, profile.uid, profile.role === 'admin');
    setExams((prev) => prev.filter((e) => e.id !== examId));
  };

  if (!authReady) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[#041812] text-[#E8C97A] gap-3">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm">جارٍ تجهيز منصة إتقان...</p>
      </div>
    );
  }

  if (!sessionUnlocked || !profile) {
    return (
      <LoginView
        isAuthenticated={Boolean(firebaseUser)}
        onSubmitName={handleLoginByName}
        errorMessage={loginError}
      />
    );
  }

  // Dedicated Read-Only Student Portal (when a registered student logs in by name)
  if (portalMode === 'student') {
    return (
      <StudentPortalShell
        studentName={archiveStudent?.fullName || profile.fullName}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onSwitchToExaminer={handleSwitchToExaminerMode}
        onSignOut={handleSignOut}
      >
        {viewedExam ? (
          <ExamResultView
            exam={viewedExam}
            questions={viewedQuestions}
            loadingQuestions={loadingResultQuestions}
            backLabel="العودة للأرشيف"
            onBackToHistory={() => setViewedExam(null)}
          />
        ) : (
          <StudentArchiveView
            mode="student"
            student={archiveStudent}
            displayName={archiveStudent?.fullName || profile.fullName}
            exams={archiveExams}
            loadingExams={loadingArchive}
            onLoadQuestions={(exam) =>
              getExamQuestionsForStudentArchive(exam.id, profile.normalizedName)
            }
            onOpenCertificate={(exam, preloaded) => void handleOpenExamResult(exam, preloaded)}
          />
        )}
      </StudentPortalShell>
    );
  }

  // Full Admin / Examiner Workspace
  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        setWorkspaceMode('tabs');
        if (tab !== 'new-exam') setPreselectedStudent(null);
      }}
      userName={profile.fullName}
      isAdmin={profile.role === 'admin'}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      onSignOut={handleSignOut}
      hideBottomNav={workspaceMode === 'active-exam'}
    >
      {workspaceMode === 'active-exam' && examConfig && draftQuestions.length > 0 ? (
        <ActiveExamView
          config={examConfig}
          questions={draftQuestions}
          initialQuestionIndex={draftQuestionIndex}
          initialGeneralNotes={draftGeneralNotes}
          onQuestionIndexChange={setDraftQuestionIndex}
          onGeneralNotesChange={setDraftGeneralNotes}
          onUpdateQuestion={handleUpdateDraftQuestion}
          onSwapQuestion={(index) => void handleSwapQuestion(index)}
          onSaveExam={handleSaveExam}
          onCancelExam={() => {
            clearExamDraft();
            setExamConfig(null);
            setDraftQuestions([]);
            setDraftQuestionIndex(0);
            setDraftGeneralNotes('');
            setWorkspaceMode('tabs');
          }}
        />
      ) : workspaceMode === 'student-archive' && archiveStudent ? (
        <StudentArchiveView
          mode="admin"
          student={archiveStudent}
          displayName={archiveStudent.fullName}
          exams={archiveExams}
          loadingExams={false}
          onLoadQuestions={(exam) =>
            getExamQuestions(exam.id, profile.uid, profile.role === 'admin')
          }
          onOpenCertificate={(exam, preloaded) => void handleOpenExamResult(exam, preloaded)}
          onBack={() => {
            setWorkspaceMode('tabs');
            setActiveTab('students');
          }}
          onStartExamForStudent={() => {
            setPreselectedStudent(archiveStudent);
            setWorkspaceMode('tabs');
            setActiveTab('new-exam');
          }}
        />
      ) : workspaceMode === 'exam-result' && viewedExam ? (
        <ExamResultView
          exam={viewedExam}
          questions={viewedQuestions}
          loadingQuestions={loadingResultQuestions}
          backLabel={archiveStudent && archiveStudent.id === viewedExam.studentId ? 'العودة لأرشيف الطالب' : 'العودة'}
          onBackToHistory={() => {
            if (archiveStudent && archiveStudent.id === viewedExam.studentId) {
              setArchiveExams(exams.filter((e) => e.studentId === archiveStudent.id));
              setWorkspaceMode('student-archive');
            } else {
              setWorkspaceMode('tabs');
              setActiveTab('history');
            }
          }}
          onStartAnother={() => {
            const stu = students.find((s) => s.id === viewedExam.studentId) ?? null;
            setPreselectedStudent(stu);
            setWorkspaceMode('tabs');
            setActiveTab('new-exam');
          }}
        />
      ) : activeTab === 'home' ? (
        <DashboardHome
          profile={profile}
          students={students}
          exams={exams}
          loadingData={loadingData}
          onStartNewExam={() => {
            setPreselectedStudent(null);
            setActiveTab('new-exam');
          }}
          onGoToStudents={() => setActiveTab('students')}
          onGoToHistory={() => setActiveTab('history')}
          onOpenExam={(exam) => void handleOpenExamResult(exam)}
        />
      ) : activeTab === 'new-exam' ? (
        <ExamSetupView
          students={students}
          preselectedStudent={preselectedStudent}
          onCreateStudent={(name, group) => handleAddStudent(name, group, '')}
          onStartExam={handleStartExam}
          loadingProgress={loadingProgress}
        />
      ) : activeTab === 'students' ? (
        <StudentsView
          students={students}
          loading={loadingData}
          onAddStudent={handleAddStudent}
          onUpdateStudent={handleUpdateStudent}
          onDeleteStudent={handleDeleteStudent}
          onStartExamForStudent={(student) => {
            setPreselectedStudent(student);
            setActiveTab('new-exam');
          }}
          onOpenStudentArchive={handleOpenStudentArchiveForAdmin}
        />
      ) : (
        <HistoryView
          exams={exams}
          loading={loadingData}
          onOpenExam={(exam) => void handleOpenExamResult(exam)}
          onDeleteExam={handleDeleteExam}
        />
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QuranExamApp />
    </ErrorBoundary>
  );
}
