import { useSettings } from "../context/SettingsContext.jsx";
import { LegalDocLayout } from "./LegalDocLayout.jsx";

export function PrivacyPage() {
  const { lang } = useSettings();
  const ar = lang === "ar";

  return (
    <LegalDocLayout title={ar ? "سياسة الخصوصية" : "Privacy Policy"}>
      {ar ? (
        <>
          <p style={{ marginBottom: 14, fontWeight: 700 }}>آخر تحديث: يُحدَّث تاريخ السريان عند نشر نسخة جديدة.</p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            1. من نحن
          </h2>
          <p style={{ marginBottom: 14 }}>
            تطبيق <strong>دلّني</strong> يقدّم دليل أماكن داخل الأردن. مشغّل الخدمة («نحن») هو الجهة التي تنشر
            التطبيق وتتحمّل إدارته؛ يمكن إدراج اسمها وبيانات التواصل الرسمية في صفحة «عن التطبيق» أو خارج التطبيق.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            2. البيانات التي قد نجمعها
          </h2>
          <ul style={{ paddingInlineStart: 20, marginBottom: 14 }}>
            <li style={{ marginBottom: 8 }}>
              <strong>حساب المستخدم:</strong> عند التسجيل ببريد إلكتروني قد نعالج البريد واسم العرض وكلمة مرور
              مشفّرة (محلياً أو على خادم إن وُجد).
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong>تسجيل الدخول الاجتماعي:</strong> عند استخدام Google أو Apple قد نستلم معرفاً ثابتاً
              للمستخدم وبريداً عند توفره، وفق سياسات المزوّد.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong>المفضلة:</strong> قائمة المعرفات التي تحفظها كمفضلة مرتبطة بحسابك.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong>إعدادات التطبيق:</strong> مثل اللغة والثيم محلياً على جهازك.
            </li>
          </ul>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            3. أين تُخزَّن البيانات
          </h2>
          <p style={{ marginBottom: 14 }}>
            دون ربط بخادم: قد تُخزَّن بيانات الحساب والمفضلة <strong>على جهازك</strong> (متصفح أو تطبيق). عند
            تفعيل خادم يديره مشغّل الخدمة: تُرسل البيانات إلى ذلك الخادم وتُعالج وفق أمان مناسب (مثل الاتصال
            المشفّر HTTPS عند التوفر).
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            4. الاستخدام
          </h2>
          <p style={{ marginBottom: 14 }}>
            نستخدم البيانات لتشغيل الحساب والمفضلة وتحسين الخدمة ضمن الغرض المعلن. لا نبيع بياناتك الشخصية؛ قد
            نستعين بمزوّدي بنية تحتية وفق عقود وحدود ضرورة المعالجة.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            5. حقوقك
          </h2>
          <p style={{ marginBottom: 14 }}>
            يمكنك طلب تصحيح أو حذف بيانات حسابك أو سحب موافقات معيّنة حيث ينطبق القانون، عبر قنوات التواصل
            الرسمية لمشغّل الخدمة. قد تحتاج هوية للتحقق قبل تنفيذ الطلب.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            6. الاحتفاظ
          </h2>
          <p style={{ marginBottom: 14 }}>
            نحتفظ بالبيانات للمدة اللازمة لتقديم الخدمة أو الالتزام القانوني، ثم نحذفها أو ننكّهها حسب الإمكان.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            7. التواصل
          </h2>
          <p>للاستفسارات المتعلقة بالخصوصية، راسل مشغّل الخدمة عبر القناة الرسمية المعتمدة عند نشرها.</p>
        </>
      ) : (
        <>
          <p style={{ marginBottom: 14, fontWeight: 700 }}>Last updated: the effective date is set when a new version is published.</p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            1. Who we are
          </h2>
          <p style={{ marginBottom: 14 }}>
            <strong>Dallni</strong> is a places guide for Jordan. The operator (“we”) is the entity that publishes
            and administers the app; its legal name and contact may appear on the About page or outside the app.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            2. Data we may collect
          </h2>
          <ul style={{ paddingInlineStart: 20, marginBottom: 14 }}>
            <li style={{ marginBottom: 8 }}>
              <strong>Account:</strong> email, display name, and a password hash (locally and/or on a server if enabled).
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong>Social sign-in:</strong> stable user id and email when provided by Google or Apple.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong>Favorites:</strong> place ids you save.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong>App settings:</strong> e.g. language and theme stored on your device.
            </li>
          </ul>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            3. Where data is stored
          </h2>
          <p style={{ marginBottom: 14 }}>
            Without a backend, account and favorites may stay <strong>on your device</strong>. With an operator-managed
            server, data is sent to and processed on that server using appropriate safeguards (e.g. HTTPS when available).
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            4. Use
          </h2>
          <p style={{ marginBottom: 14 }}>
            We use data to run accounts and favorites and to improve the service. We do not sell your personal data;
            subprocessors may be used under contract and necessity.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            5. Your rights
          </h2>
          <p style={{ marginBottom: 14 }}>
            You may request correction or deletion of account data or withdraw certain consents where the law applies,
            via the operator’s official channels. We may verify your identity first.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            6. Retention
          </h2>
          <p style={{ marginBottom: 14 }}>
            We keep data as long as needed to provide the service or meet legal obligations, then delete or anonymise where possible.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            7. Contact
          </h2>
          <p>For privacy questions, contact the operator through the official channel when published.</p>
        </>
      )}
    </LegalDocLayout>
  );
}
