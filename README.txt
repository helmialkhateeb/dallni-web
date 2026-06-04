نسخة الويب فقط — للرفع على GitHub كمستودع مستقل.

المسار على جهازك:
  c:\Users\user\OneDrive\Desktop\html\dallni-web-github

من هنا:
  npm install
  npm run build

ثم:
  git init
  git add .
  git commit -m "Initial web"
  git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
  git push -u origin main

حدّث من المشروع الكبير (بعد أي تعديل على application أو website):

  powershell -File ..\scripts\sync-web-for-netlify.ps1
  npm install
  npm run build
  git add -A && git commit -m "..." && git push

Netlify: Build = npm ci && npm run build، Publish = dist (انظر netlify.toml).
