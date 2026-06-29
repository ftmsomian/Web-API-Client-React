# تمرین دوم – پیاده‌سازی Postman

درس برنامه‌سازی وب | دانشگاه صنعتی شریف | نیم‌سال بهار ۱۴۰۵

---

## قابلیت‌های پیاده‌سازی شده

- [x] رابط کاربری (dark mode، طراحی واکنش‌گرا، loading state)
- [x] انتخاب متد HTTP (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS)
- [x] درج و اعتبارسنجی URL
- [x] مدیریت پارامترها (sync دوطرفه با URL)
- [x] مدیریت هدرها
- [x] بدنه درخواست (Raw / JSON)
- [x] نمایش کد وضعیت پاسخ
- [x] مدیریت خطاها
- [x] پاک کردن همه فیلدها
- [x] ذخیره تاریخچه و مجموعه‌ها در Local Storage
- [x] import/export مجموعه‌ها با فرمت JSON
- [x] چند تب همزمان

---

## راه‌اندازی

**پیش‌نیاز:** Node.js نسخه ۱۸ یا بالاتر

```bash
# ۱. خارج کردن فایل zip
unzip WP-HW2-402106529.zip

# ۲. رفتن به پوشه پروژه
cd postman-clone

# ۳. نصب پکیج‌ها (یه بار کافیه)
npm install

# ۴. اجرا
npm run dev
```

بعد مرورگر را باز کنید:
```
http://localhost:3000
```

---

## تست با فایل نمونه

یه فایل `test.json` در کنار همین README هست که چند تا درخواست آماده داره.
برای import کردنش:

۱. اپلیکیشن را اجرا کنید
۲. در sidebar سمت چپ روی **⬆ Import JSON** کلیک کنید
۳. فایل `test.json` را انتخاب کنید
۴. یه collection جدید با اسم همون فایل اضافه میشه
۵. روی اسم collection کلیک کنید تا درخواست‌ها نشون داده بشن
۶. روی هر درخواست کلیک کنید تا لود بشه، بعد Send بزنید

> توجه: چون همه داده‌ها در Local Storage مرورگر ذخیره میشن، هر بار که صفحه رو باز می‌کنید collection‌ها و تاریخچه سر جاشونه — ولی نتیجه‌ی آخرین درخواست نمایش داده نمیشه و باید دوباره Send بزنید (این رفتار طبیعیه، Postman اصلی هم همینطوره).

---

## ساختار پروژه

```
src/
├── app/
│   ├── layout.tsx          # layout اصلی
│   └── page.tsx            # صفحه اصلی و مدیریت state
├── components/
│   ├── RequestEditor.tsx   # بخش URL، params، headers، body
│   ├── ResponsePanel.tsx   # نمایش پاسخ سرور
│   ├── KeyValueEditor.tsx  # ویرایشگر key-value
│   └── Sidebar.tsx         # collections و history
├── types/index.ts          # تایپ‌های TypeScript
└── utils/
    ├── request.ts          # ارسال درخواست و validation
    └── storage.ts          # کار با Local Storage
```

---

## نکات استفاده

- **rename تب:** دابل‌کلیک روی اسم تب
- **save درخواست:** روی آیکون 💾 کنار collection کلیک کنید
- **export collection:** روی آیکون ⬇ کلیک کنید
- **تست پیشنهادی:** از `https://jsonplaceholder.typicode.com` استفاده کنید چون CORS داره
