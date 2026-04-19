import { useSettings } from "../context/SettingsContext.jsx";
import { LegalDocLayout } from "./LegalDocLayout.jsx";

export function AboutPage() {
  const { lang } = useSettings();
  const ar = lang === "ar";

  return (
    <LegalDocLayout title={ar ? "عن تطبيق دلّني" : "About Dallni"}>
      {ar ? (
        <>
          <p style={{ marginBottom: 16 }}>
            <strong>دلّني</strong> تطبيق دليل يساعدك على اكتشاف أماكن في <strong>الأردن</strong> (مطاعم، مقاهي،
            أنشطة، وغيرها)، عرضها على الخريطة والقوائم، وحفظ ما يعجبك في المفضلة عند تسجيل الدخول.
          </p>
          <p style={{ marginBottom: 16 }}>
            المعلومات المعروضة (الأسماء، التصنيفات، المواقع التقريبية، إلخ) تهدف إلى التسهيل والإرشاد. قد تتغير
            أوقات العمل، الأسعار، والتوفر دون إشعار مسبق؛ يُفضّل التحقق من صاحب المكان قبل الزيارة.
          </p>
          <p style={{ marginBottom: 16 }}>
            عند استخدامك لحساب أو تسجيل الدخول عبر البريد أو مزوّدي خارجيين، تخضع معالجة البيانات لـ{" "}
            <strong>سياسة الخصوصية</strong> المعروضة في التطبيق. عند ربط التطبيق بخادم يختاره مشغّل الخدمة، قد
            تُخزَّن بيانات الحساب والمفضلة على ذلك الخادم وفق الإعدادات الفنية المعتمدة.
          </p>
          <p style={{ marginBottom: 16 }}>
            تابعنا على إنستغرام:{" "}
            <a
              href="https://www.instagram.com/dalni.jo/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#00c896", fontWeight: 700 }}
            >
              @dalni.jo
            </a>
          </p>
          <p style={{ color: "inherit", opacity: 0.92 }}>
            لأي استفسار رسمي حول التطبيق أو المحتوى، يُرجى التواصل عبر القنوات التي يعلن عنها مشغّل الخدمة
            (البريد أو الصفحة الرسمية) عند توفرها.
          </p>
        </>
      ) : (
        <>
          <p style={{ marginBottom: 16 }}>
            <strong>Dallni</strong> helps you discover places in <strong>Jordan</strong> (restaurants, cafés,
            activities, and more), view them on the map and in lists, and save favorites when you sign in.
          </p>
          <p style={{ marginBottom: 16 }}>
            Information shown (names, categories, approximate locations, etc.) is for guidance. Opening hours,
            prices, and availability may change without notice; please confirm with the venue before visiting.
          </p>
          <p style={{ marginBottom: 16 }}>
            When you use an account or sign in via email or third-party providers, data processing follows our{" "}
            <strong>Privacy Policy</strong>. If the app is connected to a server operated by the service
            provider, account and favorite data may be stored on that server as configured.
          </p>
          <p style={{ marginBottom: 16 }}>
            Follow us on Instagram:{" "}
            <a
              href="https://www.instagram.com/dalni.jo/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#00c896", fontWeight: 700 }}
            >
              @dalni.jo
            </a>
          </p>
          <p style={{ color: "inherit", opacity: 0.92 }}>
            For official questions about the app or content, please use the contact channels published by the
            operator (email or official page) when available.
          </p>
        </>
      )}
    </LegalDocLayout>
  );
}
