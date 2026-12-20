import React, { useState } from 'react';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { IslamicLiveBackground } from './IslamicLiveBackground';
import { IslamicDivider, IslamicStarMark } from './IslamicEmblem';
import { FIELD_LIMITS } from '../types/models';

interface LoginViewProps {
  isAuthenticated: boolean;
  existingProfileName?: string;
  onSubmitName: (fullName: string) => Promise<void>;
  errorMessage: string | null;
}

export const LoginView: React.FC<LoginViewProps> = ({
  isAuthenticated,
  existingProfileName,
  onSubmitName,
  errorMessage,
}) => {
  const [fullName, setFullName] = useState(existingProfileName ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const trimmed = fullName.trim();
    if (trimmed.length < FIELD_LIMITS.FULL_NAME_MIN) {
      setLocalError('يرجى كتابة الاسم الكامل للمتابعة.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitName(trimmed);
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : 'تعذّر إتمام تسجيل الدخول. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || errorMessage;

  return (
    <main className="relative min-h-dvh w-full flex flex-col items-center justify-center px-4 py-10 sm:px-6">
      <IslamicLiveBackground />

      <div className="relative z-10 w-full max-w-[440px] animate-enter">
        {/* Top Sacred Quote */}
        <div className="text-center mb-6 sm:mb-7">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0C382B]/70 border border-[#D4AF59]/35 text-[#E8C97A] shadow-lg shadow-black/25 backdrop-blur-md mb-4">
            <IslamicStarMark className="w-11 h-11" />
          </div>
          <p className="font-quran text-2xl sm:text-[26px] text-[#F4E7C1] leading-relaxed mb-1">
            ﴿وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا﴾
          </p>
          <p className="text-xs text-[#9AB8AA] tracking-wide">سورة المزمل · الآية 4</p>
        </div>

        {/* Main Dignified Login Card — Zero shortcut buttons */}
        <section className="rounded-3xl bg-[#08241C]/82 border border-[#D4AF59]/25 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/45">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-[#F5FAF7] mb-1.5" style={{ textWrap: 'balance' }}>
              منصة إتقان لاختبار القرآن الكريم
            </h1>
            <p className="text-sm text-[#A5C0B4]">
              سجّل دخولك باسمك الكامل كمشرف أو كطالب لعرض الاختبارات والأرشيف
            </p>
          </div>

          <IslamicDivider className="mb-6" />

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-full-name"
                className="block text-sm font-medium text-[#E5F1EB] mb-2"
              >
                الاسم الكامل
              </label>
              <input
                id="login-full-name"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                maxLength={FIELD_LIMITS.FULL_NAME_MAX}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="اكتب اسمك الكامل هنا"
                className="w-full min-h-[52px] px-4 rounded-xl bg-[#051812]/90 border border-[#2B5949] focus:border-[#D4AF59] focus:outline-none focus:ring-2 focus:ring-[#D4AF59]/30 text-[#F4FAF7] placeholder:text-[#6B8C7E] text-base transition-colors"
                disabled={submitting}
              />
            </div>

            {displayError && (
              <div
                role="alert"
                className="rounded-xl bg-red-950/60 border border-red-400/35 px-4 py-3 text-sm text-red-100 leading-relaxed"
              >
                {displayError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[52px] px-6 rounded-xl bg-gradient-to-l from-[#B88A2E] via-[#C99A3B] to-[#B88A2E] hover:brightness-110 active:scale-[0.99] text-[#051A13] font-bold text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed shadow-lg shadow-[#B88A2E]/15"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>جارٍ التحقق والدخول...</span>
                </>
              ) : (
                <>
                  <span>دخول إلى المنصة</span>
                  <ArrowLeft className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#1C4236] flex items-center justify-center gap-2 text-xs text-[#8EAE9F]">
            <Lock className="w-3.5 h-3.5 text-[#D4AF59]/80 shrink-0" />
            <span>
              {isAuthenticated
                ? 'تم توثيق الجلسة بأمان — أدخل اسمك للمتابعة'
                : 'تسجيل دخول موثّق ومرتبط بقاعدة البيانات السحابية'}
            </span>
          </div>
        </section>

        <p className="text-center text-xs text-[#7FA092] mt-6">
          المصحف الشريف كاملاً · ثلاثون جزءاً · تقييم الحفظ والتجويد والصوت
        </p>
      </div>
    </main>
  );
};
