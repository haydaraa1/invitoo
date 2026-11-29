لوحة تحكم INVITO
================
وضع الإنترنت (الأساسي): افتح  https://موقعك/admin  وادخل بكلمة المرور (ADMIN_PASSWORD).
تعمل من أي هاتف أو متصفح، والحفظ فوري ويظهر للجميع بدون GitHub.

التهيئة مرة واحدة:
1) Supabase > SQL Editor: شغّل محتوى supabase-setup.sql
2) Supabase > Project Settings > API: انسخ Project URL ومفتاح service_role
3) Vercel > Project > Settings > Environment Variables أضف:
     SUPABASE_URL                = Project URL
     SUPABASE_SERVICE_ROLE_KEY   = مفتاح service_role  (سرّي، لا تضعه في أي ملف)
     ADMIN_PASSWORD              = كلمة مرور قوية تختارها
   ثم Deployments > Redeploy
4) افتح /admin وادخل، واضغط حفظ مرة واحدة لنقل بيانات الموقع إلى قاعدة البيانات.

ماذا تعدّل من الإنترنت:  القوالب (نصوصها/صورها/فيديوها/صوتها/روابطها)، الدعوات وروابط الزبائن،
صفحات الموقع، معلومات الموقع، وصور القوالب المصغّرة.
إضافة قالب جديد (مجلد ملفات) تتم عبر GitHub ثم يظهر في اللوحة.

الوضع المحلي (اختياري): start-windows.bat ثم admin.html واختيار المجلد.
