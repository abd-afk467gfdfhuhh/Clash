import React, { useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone, Minimize2, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  isNativeWidgetBridgeAvailable,
  requestPinNativeWidget,
} from '../lib/nativeWidgetBridge';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full' | 'hero';
  onOpenWidget?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'full',
  onOpenWidget,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [pinNotice, setPinNotice] = useState<string | null>(null);
  const nativeWidgetReady = isNativeWidgetBridgeAvailable();

  const buttonClass =
    variant === 'hero'
      ? 'min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#34D399]/35 bg-[#34D399]/15 px-4 py-2 text-xs font-bold text-[#6EE7B7] hover:bg-[#34D399]/25 transition-colors whitespace-nowrap shrink-0 backdrop-blur-sm'
      : variant === 'compact'
        ? 'min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/35 bg-[#18223A] px-3.5 py-2 text-xs font-bold text-[#7DD3FC] transition-colors hover:bg-[#38BDF8]/15 whitespace-nowrap shrink-0'
        : 'min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#38BDF8] to-[#6366F1] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90';

  const handleClick = async () => {
    setPinNotice(null);

    if (nativeWidgetReady) {
      const result = await requestPinNativeWidget();
      if (result === 'requested') {
        setPinNotice('تم فتح نافذة تثبيت الويدجت على الشاشة الرئيسية.');
        return;
      }
      setShowGuide(true);
      return;
    }

    if (isInstallable) {
      await install();
      return;
    }

    setShowGuide(true);
  };

  return (
    <>
      <button type="button" onClick={() => void handleClick()} className={buttonClass}>
        {variant === 'hero' ? (
          <Smartphone className="w-4 h-4" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span>
          {nativeWidgetReady
            ? 'إضافة ويدجت للشاشة الرئيسية'
            : variant === 'hero'
              ? 'إضافة للشاشة الرئيسية'
              : isInstalled
                ? 'خيارات الشاشة الرئيسية والويدجت'
                : isInstallable
                  ? 'إضافة إلى الشاشة الرئيسية'
                  : isIOS
                    ? 'إضافة إلى الشاشة الرئيسية (آيفون)'
                    : 'إضافة إلى الشاشة الرئيسية (أندرويد وآيفون)'}
        </span>
      </button>

      {pinNotice && (
        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{pinNotice}</span>
        </div>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060912]/80 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-home-screen-title"
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#131B2E] border border-[#24324E] p-6 pb-safe text-right shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#34D399]/15 border border-[#34D399]/35 flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4 text-[#34D399]" />
                </div>
                <h3 id="add-home-screen-title" className="text-lg font-bold text-[#F8FAFC]">
                  إضافة إلى الشاشة الرئيسية
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInstalled && !nativeWidgetReady && (
              <div className="mb-3 rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-3 text-xs text-[#6EE7B7] font-semibold">
                التطبيق مضاف بالفعل على جهازك. يمكنك إضافة الويدجت الحي أو فتح النافذة المصغّرة بالأسفل.
              </div>
            )}

            <div className="space-y-3 text-sm text-[#94A3B8] leading-relaxed">
              <div className="p-4 rounded-xl bg-[#0B0F1A] border border-[#24324E]">
                <p className="font-bold text-[#7DD3FC] mb-2">ويدجت حي على شاشة الأندرويد</p>
                <ol className="space-y-1.5 list-decimal list-inside text-xs sm:text-sm">
                  <li>اضغط مطولاً على مكان فارغ في الشاشة الرئيسية للهاتف.</li>
                  <li>اختر <span className="text-[#F8FAFC] font-semibold">الأدوات / Widgets</span>.</li>
                  <li>ابحث عن <span className="text-[#F8FAFC] font-semibold">ملوك كلاش</span> واسحب الويدجت إلى شاشتك.</li>
                </ol>
              </div>

              {!nativeWidgetReady && (
                <>
                  <div className="p-4 rounded-xl bg-[#0B0F1A] border border-[#24324E]">
                    <p className="font-bold text-[#7DD3FC] mb-2">تثبيت التطبيق على أندرويد (Chrome)</p>
                    <ol className="space-y-1.5 list-decimal list-inside text-xs sm:text-sm">
                      <li>افتح قائمة المتصفح (النقاط الثلاث أعلى الشاشة).</li>
                      <li>
                        اضغط <span className="text-[#F8FAFC] font-semibold">تثبيت التطبيق</span> أو{' '}
                        <span className="text-[#F8FAFC] font-semibold">الإضافة إلى الشاشة الرئيسية</span>.
                      </li>
                    </ol>
                  </div>

                  <div className="p-4 rounded-xl bg-[#0B0F1A] border border-[#24324E]">
                    <p className="font-bold text-[#7DD3FC] mb-2">تثبيت التطبيق على آيفون (Safari)</p>
                    <ol className="space-y-1.5 list-decimal list-inside text-xs sm:text-sm">
                      <li className="flex items-center gap-1.5 flex-wrap">
                        <span>اضغط زر المشاركة</span>
                        <Share className="w-4 h-4 text-[#38BDF8] inline" />
                        <span>ثم اختر</span>
                        <PlusSquare className="w-4 h-4 text-[#38BDF8] inline" />
                        <span className="text-[#F8FAFC] font-semibold">إضافة إلى الشاشة الرئيسية</span>.
                      </li>
                    </ol>
                  </div>
                </>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              {onOpenWidget && (
                <button
                  type="button"
                  onClick={() => {
                    setShowGuide(false);
                    onOpenWidget();
                  }}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/35 bg-[#18223A] text-[#7DD3FC] font-bold text-sm hover:bg-[#38BDF8]/15 transition-colors"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>فتح نافذة التطويرات المصغّرة (الويدجت)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full min-h-[46px] rounded-xl bg-gradient-to-l from-[#38BDF8] to-[#6366F1] text-white font-bold text-sm hover:opacity-90 transition-opacity"
              >
                حسناً
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
