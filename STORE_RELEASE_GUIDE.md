# دليل نشر «ملوك كلاش» رسمياً على Google Play و Apple App Store

تم تجهيز هذا المشروع بملف `capacitor.config.json`، وجسر بيانات الويدجت (`src/lib/nativeWidgetBridge.ts`)، وأكواد الويدجت الأصلية الأولية للأندرويد والآيفون داخل `native-widgets/`.

> **ملاحظة مهمة:** لا يمكن إنشاء ملف `.aab` أو `.ipa` موقّع أو رفعه مباشرة إلى المتاجر من داخل المتصفح؛ يجب تنفيذ خطوات البناء على جهازك (أندرويد على Windows/Mac، والآيفون يتطلب Mac + Xcode).

---

## 1. المتطلبات الرسمية والقانونية (قبل الرفع)

1. **حساب مطوّر Google Play** (رسوم مرة واحدة: 25$).
2. **حساب مطوّر Apple Developer** (رسوم سنوية: 99$).
3. **الالتزام بسياسة Supercell للمحتوى الجماهيري (Fan Content Policy):**
   - التطبيق **مجاني بالكامل، غير تجاري، وبدون إعلانات أو مشتريات داخل التطبيق أو اشتراكات**، وهو ما يتماشى تماماً مع سياسة Supercell لأدوات المعجبين.
   - تم وضع نص الإخلاء القانوني المطلوب (بالعربية والإنجليزية) داخل صفحة «الإعدادات».
   - لا تستخدم شعار Clash of Clans الرسمي أو اسماً يوحي بأن التطبيق رسمي من الشركة.
4. **سياسة الخصوصية وأمان البيانات (Google Play / App Store):**
   - البيانات تُحفظ محلياً على جهاز المستخدم فقط (`localStorage`) ولا تُرسل إلى أي خادم.
   - عند ملء نموذج **Data Safety** في Google Play أو **App Privacy** في App Store يمكنك اختيار: **لا نجمع أي بيانات مستخدمين**، والتطبيق **بدون إعلانات (Contains Ads: No)**.

---

## 2. تحويل المشروع إلى تطبيق Android و iOS باستخدام Capacitor

نفّذ الأوامر التالية على جهازك داخل مجلد المشروع بعد تنزيله:

```bash
npm install
npm run build

npm install @capacitor/core @capacitor/cli
npm install @capacitor/android @capacitor/ios

npx cap add android
npx cap add ios
npx cap sync
```

كلما عدّلت كود التطبيق لاحقاً، شغّل:

```bash
npm run build && npx cap sync
```

---

## 3. تفعيل الويدجت الأصلي على الشاشة الرئيسية

### أ. على Android (Android Studio)
1. افتح المشروع: `npx cap open android`
2. انسخ الملف `native-widgets/android/VillageWidgetProvider.kt` داخل حزمة التطبيق (`com.molookclash.app.widget`).
3. أضف ملف التصميم `res/layout/village_widget.xml` وملف التعريف `res/xml/village_widget_info.xml` وسجّل الـ `<receiver>` في `AndroidManifest.xml`.
4. أنشئ Plugin بسيط باسم `WidgetBridge` يحفظ JSON القادم من `syncNativeWidgetSnapshot` في `SharedPreferences("MolookClashWidget")` تحت المفتاح `coc_native_widget_payload_v1` ثم يرسل بث تحديث للويدجت.
5. استخرج حزمة **Signed App Bundle (`.aab`)** من قائمة `Build > Generate Signed Bundle / APK` وارفعها إلى Google Play Console.

### ب. على iPhone (Xcode على macOS)
1. افتح المشروع: `npx cap open ios`
2. فعّل ميزة **App Groups** بنفس المعرّف `group.com.molookclash.app` على التطبيق الأساسي وعلى هدف الويدجت.
3. أضف هدفاً جديداً: `File > New > Target > Widget Extension`.
4. استبدل محتوى ملف الويدجت بمحتوى `native-widgets/ios/VillageWidget.swift`.
5. اربط `WidgetBridge` لحفظ JSON في `UserDefaults(suiteName: "group.com.molookclash.app")` تحت المفتاح `coc_native_widget_payload_v1` واستدعاء `WidgetCenter.shared.reloadAllTimelines()`.
6. اعمل **Archive** وارفع التطبيق عبر **TestFlight** ثم إلى **App Store Connect**.
