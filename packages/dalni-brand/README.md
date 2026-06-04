# @dalni / brand

مصدر واحد للهوية بين **website** و **application**.

## ما يُستورد من هنا

- `tokens` — ألوان، زوايا، ظلال، مسافات، breakpoints
- `T` + `fontSans` — ألوان الواجهة حسب الثيم (dark/light)
- `BRAND` — اسم العلامة واللون الأساسي
- `PlatformProvider` / `usePlatform` — `web` | `app` (يُضبط في `main.jsx` لكل مشروع)

## قاعدة

**نفس البراند، ليس نفس التخطيط.**  
التخطيط والكثافة يفرّقها `layout-root--web` مقابل `layout-root--app` في `Layout.jsx` + قواعد في `GlobalStyles`.

## الربط في المشروع

- `dallni-website` → `PlatformProvider value="web"`
- `dallni-application` → `PlatformProvider value="app"`
