# Dars tahlili — Najot Ta'lim Maktabi

Metodistlar uchun elektron dars tahlili. Rasmiy 25 bo'limli "DARS TAHLILI" blanki va 0–2 ballik sifat mezonlari bitta formada to'ldiriladi. Natijada:

- foiz ball va daraja (A'lo / Yaxshi / Qoniqarli / Yordam kerak) chiqadi,
- kuchli tomonlar, tavsiyalar, xulosa va takliflar avtomatik yoziladi,
- rasmiy blank A4 shaklida chop etiladi yoki PDF qilinadi,
- har bir o'qituvchining tahlillar tarixi va o'sishi ko'rinadi,
- statistikada eng zaif mezonlar, yo'nalishlar va metodistlar faolligi ko'rinadi,
- ro'yxatni Excel (CSV) ga yuklab olish mumkin.

**Rollar**

| Kim | Nimani ko'radi | Nimani tahrirlaydi |
|---|---|---|
| Bosh metodist | Barcha yo'nalishlarni | Hamma tahlilni, metodistlar ro'yxatini |
| Metodist (Ingliz tili, Boshlang'ich sinf, IT, Matematika, Rus tili) | Faqat o'z yo'nalishini | Faqat o'zi yozgan tahlillarni |

Bu cheklovlar baza darajasida (Supabase RLS) qo'yilgan, ya'ni brauzerda chetlab o'tib bo'lmaydi.

---

## O'rnatish (taxminan 20 daqiqa, bir marta)

### 1. Supabase (bepul baza)
1. https://supabase.com saytida ro'yxatdan o'ting → **New project**. Region: **Frankfurt (eu-central-1)**. Baza parolini saqlab qo'ying.
2. Chap menyuda **SQL Editor → New query** ni oching. `supabase/schema.sql` faylining hammasini nusxalab joylang va **Run** bosing.
3. **Authentication → Sign In / Providers → Email** bo'limida **"Allow new users to sign up"** ni **o'chiring**. Shunda faqat siz qo'shgan odamlar kira oladi.

### 2. Foydalanuvchilarni qo'shish
1. **Authentication → Users → Add user → Create new user**. Har bir metodist uchun email va parol yozing, **Auto Confirm User** belgilansin. O'zingizni ham shu yerda qo'shing.
2. O'zingizni bosh metodist qiling: **SQL Editor**da quyidagini ishga tushiring (emailni almashtiring):
   ```sql
   update public.profiles set role = 'admin', full_name = 'Bosh metodist' where email = 'sizning@email.uz';
   ```
3. Ilovaga kirib, **Metodistlar** sahifasida har bir metodistning ismini yozing va yo'nalishini tanlang.

### 3. Kalitlarni ulash
Supabase → **Project Settings → API** sahifasidan quyidagilarni oling:
- **Project URL**
- **anon public** kaliti (bu kalitni ochiq joylash xavfsiz, himoyani RLS qoidalari beradi)

Ularni `config.js` fayliga yozing:
```js
SUPABASE_URL: "https://xxxx.supabase.co",
SUPABASE_ANON_KEY: "eyJhbGciOi...",
```

### 4. Vercel'ga joylash
1. https://github.com da yangi repository oching va shu papkadagi barcha fayllarni yuklang (**Add file → Upload files**).
2. https://vercel.com ga GitHub orqali kiring → **Add New → Project** → repository'ni tanlang → **Deploy**. Build sozlamalari kerak emas, bu oddiy statik sayt.
3. Bir daqiqadan keyin `https://...vercel.app` manzili tayyor bo'ladi. Uni metodistlarga yuboring, telefonda ham ishlaydi.

Keyinchalik o'zgartirish kiritsangiz, GitHub'dagi faylni yangilash kifoya: Vercel saytni o'zi yangilaydi.

---

## Namuna rejimi
`config.js`dagi ikkala kalit bo'sh bo'lsa, ilova namuna rejimida ishlaydi. Bunda tayyor misollar ko'rsatiladi, rollar orasida almashish mumkin, lekin ma'lumotlar faqat shu brauzerda saqlanadi. Sinab ko'rish uchun mo'ljallangan.

## Fayllar
- `index.html`, `styles.css` — sahifa va dizayn
- `app.js` — ilova (forma, ro'yxat, statistika, rasmiy blank)
- `data.js` — mezonlar, darajalar tavsifi, blank ro'yxatlari. Mezon matnini shu yerda o'zgartirasiz
- `store.js` — Supabase bilan ishlash
- `config.js` — sozlamalar
- `supabase/schema.sql` — baza jadvallari va ruxsat qoidalari

## Qisqacha mantiq
- Har bir umumiy mezon 0 (Yo'q), 1 (Qisman) yoki 2 (Ha) ball oladi. Ball = yig'indi / (2 × baholangan mezonlar) × 100%.
- 10 ta umumiy mezonga fanga xos mezon qo'shiladi: Ingliz/Rus tili uchun "Til muhiti", Informatika uchun "Kompyuterda amaliy ish", Matematika uchun "Masala yechish", 1–4-sinflar uchun "Yoshga moslik".
- Rasmiy blankdagi IX, XIV, XV, XVII, XIX, XX, XXI bo'limlari baholashdan avtomatik to'ldiriladi. Qolganlari "Tavsif" va "Borishi" qadamlarida belgilanadi.
- Daraja chegaralari: 85%+ A'lo, 70%+ Yaxshi, 50%+ Qoniqarli, undan past bo'lsa "Yordam kerak".
