ملفات مصدر موقع تحدي 90

يحتوي هذا الأرشيف على واجهة الموقع، خادم API، الحزم المشتركة، الأصول المستخدمة في الموقع، وملفات إعداد المشروع.

التشغيل: ثبّت Node.js 24 وpnpm، ثم نفّذ pnpm install. شغّل فحص الأنواع عبر pnpm run typecheck.
واجهة الموقع: pnpm --filter @workspace/tahaddi-90 run dev
خادم API: pnpm --filter @workspace/api-server run dev

للتشغيل الكامل يلزم إعداد قاعدة البيانات ومتغير SESSION_SECRET في Replit Secrets أو بيئة آمنة. لم تُضمّن أي أسرار أو ملفات .env أو node_modules أو ملفات بناء. أُدرجت الصورة التي يعتمد عليها الموقع، واستُبعدت ملفات PDF الأصلية لأنها غير مطلوبة لتشغيله.
