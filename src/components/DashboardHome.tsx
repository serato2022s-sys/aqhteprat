import React from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  FileText,
  UserPlus,
  Users,
} from 'lucide-react';
import type { Exam, Student, UserProfile } from '../types/models';
import {
  formatArabicDate,
  formatJuzListSummary,
  getGradeColorClass,
  roundOne,
} from '../lib/arabic';

const ARCH_BANNER_SRC = '/src/assets/images/islamic_gold_arch_banner_1797797466020.jpg';

interface DashboardHomeProps {
  profile: UserProfile;
  students: Student[];
  exams: Exam[];
  loadingData: boolean;
  onStartNewExam: () => void;
  onGoToStudents: () => void;
  onGoToHistory: () => void;
  onOpenExam: (exam: Exam) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  profile,
  students,
  exams,
  loadingData,
  onStartNewExam,
  onGoToStudents,
  onGoToHistory,
  onOpenExam,
}) => {
  const avgMem =
    exams.length > 0
      ? roundOne(exams.reduce((sum, e) => sum + e.memorizationAvg, 0) / exams.length)
      : 0;
  const avgTaj =
    exams.length > 0
      ? roundOne(exams.reduce((sum, e) => sum + e.tajweedAvg, 0) / exams.length)
      : 0;
  const avgVoice =
    exams.length > 0
      ? roundOne(exams.reduce((sum, e) => sum + e.voiceAvg, 0) / exams.length)
      : 0;

  const recentExams = exams.slice(0, 6);

  return (
    <div className="space-y-6 sm:space-y-8 animate-enter">
      {/* Sanctuary Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#072B20] text-white border border-[#1E4A3B]">
        <img
          src={ARCH_BANNER_SRC}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(255deg, rgba(6, 40, 30, 0.94) 0%, rgba(7, 50, 37, 0.84) 55%, rgba(6, 30, 23, 0.7) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm text-[#E8C97A] mb-2">
              {profile.role === 'admin' ? 'المشرف العام على الاختبارات' : 'حساب مُختبِر معتمد'}
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold leading-snug mb-2.5" style={{ textWrap: 'balance' }}>
              أهلاً بك، {profile.fullName}
            </h1>
            <p className="text-sm sm:text-base text-[#CBE0D6] leading-relaxed">
              سجّل الطلاب، اختر عدد الأسئلة والأجزاء من القرآن الكريم كاملاً، وقيّم كل مقطع في الحفظ والتجويد والصوت من عشرة درجات.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartNewExam}
              className="min-h-[48px] px-6 rounded-xl bg-[#D4AF59] hover:bg-[#DFBE6E] text-[#051A13] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-md"
            >
              <BookOpenCheck className="w-5 h-5" />
              <span>ابدأ اختبار جديد</span>
            </button>
            <button
              type="button"
              onClick={onGoToStudents}
              className="min-h-[48px] px-5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>تسجيل طالب</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-2">الطلاب المسجلون</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#10231C] dark:text-[#ECF4F0]">
            {loadingData ? '—' : students.length}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-2">الاختبارات المكتملة</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#10231C] dark:text-[#ECF4F0]">
            {loadingData ? '—' : exams.length}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-2">متوسط الحفظ</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0C5E44] dark:text-[#4DD4A2]">
            {exams.length > 0 ? avgMem : '—'}
            {exams.length > 0 && (
              <span className="text-xs font-normal text-[#6B8278] dark:text-[#8FAEA1] mr-1">/10</span>
            )}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-4 sm:p-5">
          <p className="text-xs text-[#5B7369] dark:text-[#93B0A3] mb-2">متوسط التجويد · الصوت</p>
          <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#9E741E] dark:text-[#E8C97A]">
            {exams.length > 0 ? `${avgTaj} · ${avgVoice}` : '—'}
          </p>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent Exams */}
        <section className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-bold">آخر الاختبارات المسجلة</h2>
            {exams.length > 0 && (
              <button
                type="button"
                onClick={onGoToHistory}
                className="text-xs font-semibold text-[#0C5E44] dark:text-[#E8C97A] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>عرض السجل الكامل</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {loadingData ? (
            <div className="py-10 text-center text-sm text-[#5B7369] dark:text-[#93B0A3]">
              جارٍ تحميل السجل من قاعدة البيانات...
            </div>
          ) : recentExams.length === 0 ? (
            <div className="py-10 text-center">
              <FileText className="w-9 h-9 mx-auto text-[#8FA89C] mb-3 stroke-[1.5]" />
              <p className="text-sm font-medium text-[#304D42] dark:text-[#CBE0D6] mb-1">
                لا توجد اختبارات مسجلة حتى الآن
              </p>
              <p className="text-xs text-[#647B72] dark:text-[#8CA89C] mb-5">
                ابدأ بتسجيل أول طالب واختباره في الأجزاء التي تحددها
              </p>
              <button
                type="button"
                onClick={onStartNewExam}
                className="min-h-[44px] px-5 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                إجراء أول اختبار
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E7EFEA] dark:divide-[#18372D]">
              {recentExams.map((exam) => (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => onOpenExam(exam)}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-right hover:bg-[#F5F9F6] dark:hover:bg-[#0F2A21] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-[#10231C] dark:text-[#ECF4F0] truncate">
                      {exam.studentName}
                    </p>
                    <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-0.5 truncate">
                      {formatJuzListSummary(exam.selectedJuz)} · {exam.questionCount} أسئلة ·{' '}
                      {formatArabicDate(exam.createdAt)}
                    </p>
                  </div>
                  <div className="text-left shrink-0 tabular-nums">
                    <p className={`text-base font-bold font-mono ${getGradeColorClass(exam.percentage)}`}>
                      {exam.percentage}%
                    </p>
                    <p className="text-[11px] text-[#5E766C] dark:text-[#8FAEA1]">{exam.gradeLabel}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions & Overview */}
        <section className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold mb-1">آلية الاختبار في المنصة</h2>
            <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mb-5">
              ثلاث خطوات سريعة لإجراء اختبار قرآني متكامل
            </p>

            <ol className="space-y-4">
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#EBF3EE] dark:bg-[#133328] text-[#0C5E44] dark:text-[#E8C97A] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <p className="text-sm font-semibold">تسجيل اسم الطالب</p>
                  <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-0.5">
                    أضف اسمه وحلقته ليُحفظ سجله ونتائجه دائماً
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#EBF3EE] dark:bg-[#133328] text-[#0C5E44] dark:text-[#E8C97A] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <p className="text-sm font-semibold">تحديد الأسئلة والأجزاء</p>
                  <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-0.5">
                    اختر من جزء واحد إلى القرآن الكريم كاملاً (30 جزءاً)
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#EBF3EE] dark:bg-[#133328] text-[#0C5E44] dark:text-[#E8C97A] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <p className="text-sm font-semibold">تقييم المقاطع وإصدار النتيجة</p>
                  <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-0.5">
                    درجة الحفظ والتجويد والصوت من 10 لكل سؤال مع شهادة قابلة للطباعة
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E7EFEA] dark:border-[#18372D] grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onStartNewExam}
              className="min-h-[44px] px-3 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>اختبار جديد</span>
            </button>
            <button
              type="button"
              onClick={onGoToStudents}
              className="min-h-[44px] px-3 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-[#F2F6F3] dark:hover:bg-[#112D24] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>إدارة الطلاب</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
