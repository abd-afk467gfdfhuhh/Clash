import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'full' }> = ({
  variant = 'full',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'compact'
            ? 'min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-sm font-bold text-[#090807] transition-colors hover:bg-[#F0CE6E] whitespace-nowrap shrink-0'
            : 'min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#090807] transition-colors hover:bg-[#F0CE6E]'
        }
      >
        <Download className="w-4 h-4" />
        <span>تثبيت التطبيق على الهاتف</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          variant === 'compact'
            ? 'min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#1B1713] px-3.5 py-2 text-sm font-semibold text-[#F0CE6E] transition-colors hover:bg-[#D4AF37]/10 whitespace-nowrap shrink-0'
            : 'min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#1B1713] px-5 py-3 text-sm font-semibold text-[#F0CE6E] transition-colors hover:bg-[#D4AF37]/10'
        }
      >
        <Download className="w-4 h-4" />
        <span>{isIOS ? 'إضافة إلى الشاشة الرئيسية (آيفون)' : 'تثبيت على الأندرويد والآيفون'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#14110E] border border-[#D4AF37]/25 p-6 pb-safe text-right shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#F5EFE0]">تثبيت تطبيق ملوك كلاش</h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#B8A88A] hover:text-[#F5EFE0] hover:bg-white/5"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-[#B8A88A] leading-relaxed">
              <div className="p-4 rounded-xl bg-[#0D0B09] border border-[#D4AF37]/15">
                <p className="font-bold text-[#F0CE6E] mb-2">على آيفون (Safari)</p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li className="flex items-center gap-2">
                    <span>اضغط زر المشاركة</span>
                    <Share className="w-4 h-4 text-[#D4AF37] inline" />
                    <span>في شريط Safari.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>اختر</span>
                    <PlusSquare className="w-4 h-4 text-[#D4AF37] inline" />
                    <span className="text-[#F5EFE0] font-semibold">إضافة إلى الشاشة الرئيسية</span>
                  </li>
                  <li>اضغط «إضافة» وسيعمل التطبيق بملء الشاشة وبدون إنترنت.</li>
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-[#0D0B09] border border-[#D4AF37]/15">
                <p className="font-bold text-[#F0CE6E] mb-2">على أندرويد (Chrome)</p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li>افتح قائمة المتصفح (النقاط الثلاث أعلى الشاشة).</li>
                  <li>
                    اضغط <span className="text-[#F5EFE0] font-semibold">تثبيت التطبيق</span> أو{' '}
                    <span className="text-[#F5EFE0] font-semibold">الإضافة إلى الشاشة الرئيسية</span>.
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#090807] font-bold text-sm hover:bg-[#F0CE6E] transition-colors"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
};
