import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  History,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { FIELD_LIMITS, type Student } from '../types/models';
import { getGradeColorClass, normalizeArabicName } from '../lib/arabic';

interface StudentsViewProps {
  students: Student[];
  loading: boolean;
  onAddStudent: (fullName: string, groupName: string, notes: string) => Promise<Student>;
  onUpdateStudent: (
    studentId: string,
    fullName: string,
    groupName: string,
    notes: string
  ) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
  onStartExamForStudent: (student: Student) => void;
  onOpenStudentArchive: (student: Student) => void;
}

export const StudentsView: React.FC<StudentsViewProps> = ({
  students,
  loading,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onStartExamForStudent,
  onOpenStudentArchive,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [fullName, setFullName] = useState('');
  const [groupName, setGroupName] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredStudents = useMemo(() => {
    const q = normalizeArabicName(searchQuery);
    if (!q) return students;
    return students.filter(
      (s) =>
        s.normalizedName.includes(q) ||
        normalizeArabicName(s.groupName || '').includes(q)
    );
  }, [students, searchQuery]);

  const openCreateForm = () => {
    setEditingStudent(null);
    setFullName('');
    setGroupName('');
    setNotes('');
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (student: Student) => {
    setEditingStudent(student);
    setFullName(student.fullName);
    setGroupName(student.groupName);
    setNotes(student.notes);
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (fullName.trim().length < FIELD_LIMITS.FULL_NAME_MIN) {
      setFormError('يرجى إدخال اسم الطالب كاملاً.');
      return;
    }
    setSaving(true);
    try {
      if (editingStudent) {
        await onUpdateStudent(editingStudent.id, fullName, groupName, notes);
      } else {
        await onAddStudent(fullName, groupName, notes);
      }
      setShowForm(false);
      setEditingStudent(null);
      setFullName('');
      setGroupName('');
      setNotes('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'تعذّر حفظ بيانات الطالب.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">سجل الطلاب</h1>
          <p className="text-sm text-[#5B7369] dark:text-[#93B0A3] mt-0.5">
            {students.length} طالب مسجل في قاعدة البيانات
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="min-h-[46px] px-5 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" />
          <span>تسجيل طالب جديد</span>
        </button>
      </div>

      {/* Add / Edit Inline Panel */}
      {showForm && (
        <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#0C5E44]/35 dark:border-[#D4AF59]/35 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold">
              {editingStudent ? 'تعديل بيانات الطالب' : 'إضافة طالب جديد'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="إغلاق النموذج"
              className="w-9 h-9 rounded-lg hover:bg-[#EDF2EE] dark:hover:bg-[#133328] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="student-name" className="block text-sm font-medium mb-1.5">
                اسم الطالب الكامل
              </label>
              <input
                id="student-name"
                type="text"
                maxLength={FIELD_LIMITS.FULL_NAME_MAX}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثال: عبد الله أحمد محمود"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="student-group" className="block text-sm font-medium mb-1.5">
                الحلقة أو المجموعة (اختياري)
              </label>
              <input
                id="student-group"
                type="text"
                maxLength={FIELD_LIMITS.GROUP_NAME_MAX}
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="مثال: حلقة الفجر · المستوى الثاني"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="student-notes" className="block text-sm font-medium mb-1.5">
                ملاحظات (اختياري)
              </label>
              <input
                id="student-notes"
                type="text"
                maxLength={FIELD_LIMITS.NOTES_MAX}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أي ملاحظات حول خطة الحفظ أو المراجعة"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F8F6] dark:bg-[#071A14] border border-[#D4DFD8] dark:border-[#244B3D] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
              />
            </div>

            {formError && (
              <p className="md:col-span-2 text-sm text-red-700 dark:text-red-400">{formError}</p>
            )}

            <div className="md:col-span-2 flex flex-wrap gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[44px] px-5 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] text-sm font-medium cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-65"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{editingStudent ? 'حفظ التعديلات' : 'حفظ الطالب'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B8278] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث باسم الطالب أو الحلقة..."
          className="w-full min-h-[48px] pr-11 pl-4 rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] focus:border-[#0C5E44] dark:focus:border-[#D4AF59] focus:outline-none text-sm"
        />
      </div>

      {/* Students List */}
      <section className="rounded-2xl bg-white dark:bg-[#0B201A] border border-[#DFE7E2] dark:border-[#193A2F] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#5B7369] dark:text-[#93B0A3]">
            جارٍ تحميل قائمة الطلاب...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="w-10 h-10 mx-auto text-[#8FA89C] mb-3 stroke-[1.5]" />
            <p className="text-sm font-medium mb-1">
              {searchQuery ? 'لم يتم العثور على طلاب مطابقين للبحث' : 'لا يوجد طلاب مسجلون بعد'}
            </p>
            <p className="text-xs text-[#647B72] dark:text-[#8CA89C]">
              اضغط على زر «تسجيل طالب جديد» لإضافة أول طالب.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E7EFEA] dark:divide-[#18372D]">
            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => onOpenStudentArchive(student)}
                  className="min-w-0 text-right cursor-pointer group"
                >
                  <h3 className="text-base font-bold text-[#10231C] dark:text-[#ECF4F0] group-hover:text-[#0C5E44] dark:group-hover:text-[#E8C97A] transition-colors truncate">
                    {student.fullName}
                  </h3>
                  <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-1">
                    {student.groupName ? `${student.groupName} · ` : ''}
                    {student.examsCount} اختبار مكتمل
                    {student.examsCount > 0 && (
                      <>
                        {' · '}
                        <span className={`font-mono font-semibold tabular-nums ${getGradeColorClass(student.lastScorePercent)}`}>
                          آخر نتيجة {student.lastScorePercent}%
                        </span>
                      </>
                    )}
                  </p>
                  {student.notes && (
                    <p className="text-xs text-[#6B8278] dark:text-[#82A094] mt-1 truncate">
                      {student.notes}
                    </p>
                  )}
                </button>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onOpenStudentArchive(student)}
                    className="min-h-[42px] px-3.5 rounded-xl border border-[#B88A2E]/40 hover:bg-[#B88A2E]/10 text-[#7A5B1A] dark:text-[#E8C97A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>الأرشيف</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartExamForStudent(student)}
                    className="min-h-[42px] px-4 rounded-xl bg-[#0C5E44] hover:bg-[#084733] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <BookOpenCheck className="w-3.5 h-3.5" />
                    <span>بدء اختبار</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(student)}
                    aria-label={`تعديل ${student.fullName}`}
                    className="w-[42px] h-[42px] rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-[#F2F6F3] dark:hover:bg-[#133328] flex items-center justify-center text-[#355246] dark:text-[#B4CEC3] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {confirmDeleteId === student.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteStudent(student.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[42px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        تأكيد الحذف
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[42px] px-2.5 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] text-xs cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(student.id)}
                      aria-label={`حذف ${student.fullName}`}
                      className="w-[42px] h-[42px] rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-400 flex items-center justify-center text-[#5B7369] dark:text-[#8FAEA1] cursor-pointer"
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
