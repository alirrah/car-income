# درآمد خودروها (Cars Income)

سامانه مدیریت کارکرد رانندگان و مالکین خودرو با Next.js، PostgreSQL و Auth.js.

## امکانات

- ورود با نام کاربری و رمز عبور
- دسترسی‌های تکی برای هر کاربر
- ثبت بار (وزن، نرخ، انعام، بارنامه)
- هزینه خودرو و انتقال بین افراد
- چند خودرو با سهام تاریخ‌دار مالکین
- کارکرد ماهانه (تقویم شمسی، ریال) و چاپ/PDF مرورگر

## پیش‌نیاز

- Node.js 20+
- PostgreSQL (لوکال یا Neon/Supabase)

## راه‌اندازی لوکال

```bash
cp .env.example .env
# در صورت نیاز DATABASE_URL و AUTH_SECRET را تنظیم کنید

# دیتابیس لوکال (اختیاری)
docker compose up -d

npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

ورود پیش‌فرض پس از seed:

- نام کاربری: `admin`
- رمز عبور: `admin123`

## اسکریپت‌ها

| دستور | توضیح |
|--------|--------|
| `npm run dev` | اجرای توسعه |
| `npm run build` | بیلد production |
| `npm run start` | اجرای بیلد |
| `npm test` | تست‌های محاسبه کارکرد |
| `npm run db:migrate` | اعمال migration |
| `npm run db:seed` | ساخت کاربر مدیر |

## استقرار روی Vercel

1. دیتابیس PostgreSQL بسازید (Neon یا Supabase).
2. پروژه را به Vercel وصل کنید.
3. متغیرهای محیطی را تنظیم کنید:
   - `DATABASE_URL`
   - `AUTH_SECRET` (با `openssl rand -base64 32`)
   - `AUTH_URL` (آدرس دامنه production)
4. در Build Command از این استفاده کنید:

```bash
prisma migrate deploy && next build
```

5. یک‌بار seed را از ماشین خود روی دیتابیس production اجرا کنید:

```bash
DATABASE_URL="..." npx prisma db seed
```

## فرمول‌ها

- درآمد ناخالص بار: `وزن × نرخ + انعام`
- سهم راننده: `ناخالص × درصد راننده`
- خالص بار برای مالکین: `ناخالص − سهم راننده − بارنامه`
- استخر خودرو: `جمع خالص بارها − جمع هزینه‌های خودرو`
- سهم مالک: `استخر × درصد سهام + هزینه‌هایی که خودش پرداخته`
