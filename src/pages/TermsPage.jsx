import { useSettings } from "../context/SettingsContext.jsx";
import { LegalDocLayout } from "./LegalDocLayout.jsx";

export function TermsPage() {
  const { lang } = useSettings();
  const ar = lang === "ar";

  return (
    <LegalDocLayout title={ar ? "شروط الاستخدام" : "Terms of Use"}>
      {ar ? (
        <>
          <p style={{ marginBottom: 14, fontWeight: 700 }}>باستخدامك لتطبيق دلّني فإنك توافق على ما يلي.</p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            1. الترخيص والاستخدام
          </h2>
          <p style={{ marginBottom: 14 }}>
            يمنحك مشغّل الخدمة ترخيصاً شخصياً غير حصري وغير قابل للتحويل لاستخدام التطبيق وفق هذه الشروط. يُحظر
            إعادة إنتاج التطبيق أو محتواه بطريقة تخالف القانون أو حقوق الغير.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            2. طبيعة المعلومات
          </h2>
          <p style={{ marginBottom: 14 }}>
            الأوصاف والمواقع والتصنيفات تقدّم كما هي («كما هي») لأغراض إرشادية. لا نضمن دقة أو اكتمال أو حداثة كل
            معلومة. القرار بالزيارة أو الدفع أو الحجز يقع على عاتقك بعد التحقق من الجهة المعنية.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            3. الحساب
          </h2>
          <p style={{ marginBottom: 14 }}>
            أنت مسؤول عن سرية بيانات الدخول. أي نشاط يتم عبر حسابك قد يُعزى إليك. يجوز إيقاف الحساب عند مخالفة
            الشروط أو إساءة الاستخدام.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            4. الملكية الفكرية
          </h2>
          <p style={{ marginBottom: 14 }}>
            العلامة والتصميم والمحتوى المُنتَج من قبل مشغّل الخدمة يخضع لحقوق الملكية. أسماء الأماكن وعلامات الغير
            تبقى لأصحابها.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            5. حدود المسؤولية
          </h2>
          <p style={{ marginBottom: 14 }}>
            إلى أقصى حد يسمح به القانون، لا نتحمل المسؤولية عن أي أضرار مباشرة أو غير مباشرة ناتجة عن استخدام
            التطبيق أو الاعتماد على المعلومات المعروضة، بما في ذلك تعطّل الخدمة أو أخطاء البيانات.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            6. التعديلات
          </h2>
          <p style={{ marginBottom: 14 }}>
            قد نحدّث الشروط أو الخصوصية؛ يُشعر المستخدمون عند الاقتضاء داخل التطبيق أو بالتاريخ أعلاه. الاستمرار
            بالاستخدام بعد التحديث يعني الموافقة ما لم يُنص على خلاف ذلك.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Cairo',sans-serif" }}>
            7. القانون الواجب التطبيق
          </h2>
          <p>
            تخضع هذه الشروط للقوانين المعمول بها في المملكة الأردنية الهاشمية، مع مراعاة أي نص إلزامي لا يجوز
            الاتفاق على خلافه.
          </p>
        </>
      ) : (
        <>
          <p style={{ marginBottom: 14, fontWeight: 700 }}>By using Dallni you agree to the following.</p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            1. Licence
          </h2>
          <p style={{ marginBottom: 14 }}>
            The operator grants you a personal, non-exclusive, non-transferable licence to use the app under these terms.
            Copying or misusing the app or its content beyond fair use may be prohibited.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            2. Nature of information
          </h2>
          <p style={{ marginBottom: 14 }}>
            Listings are provided for guidance (“as is”). We do not warrant that all information is complete, accurate,
            or up to date. You are responsible for confirming details with venues before visiting or paying.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            3. Account
          </h2>
          <p style={{ marginBottom: 14 }}>
            You are responsible for your login credentials. Activity under your account may be attributed to you.
            Accounts may be suspended for abuse or breach of these terms.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            4. Intellectual property
          </h2>
          <p style={{ marginBottom: 14 }}>
            Branding and original content produced by the operator remain protected. Third-party names and marks belong to their owners.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            5. Limitation of liability
          </h2>
          <p style={{ marginBottom: 14 }}>
            To the fullest extent permitted by law, we are not liable for direct or indirect damages arising from use of
            the app or reliance on displayed information, including outages or data errors.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            6. Changes
          </h2>
          <p style={{ marginBottom: 14 }}>
            We may update these terms or the privacy policy; we will indicate updates in-app or by date where appropriate.
            Continued use may constitute acceptance unless otherwise required by law.
          </p>
          <h2 style={{ fontSize: "1.05rem", margin: "20px 0 10px", fontFamily: "'Outfit',sans-serif" }}>
            7. Governing law
          </h2>
          <p>
            These terms are governed by the laws of the Hashemite Kingdom of Jordan, subject to any mandatory consumer rules.
          </p>
        </>
      )}
    </LegalDocLayout>
  );
}
