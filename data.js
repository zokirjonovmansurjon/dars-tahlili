// Dars tahlili — mezonlar, ro'yxatlar va hisoblash.
// Rasmiy "DARS TAHLILI" blankining (I–XXV) barcha bo'limlari shu ro'yxatlardan to'ldiriladi.

export const DEPTS = [
  { id: "ingliz", name: "Ingliz tili" },
  { id: "boshlangich", name: "Boshlang'ich sinf" },
  { id: "it", name: "IT (Informatika)" },
  { id: "matematika", name: "Matematika" },
  { id: "rus", name: "Rus tili" },
  { id: "umumiy", name: "Boshqa fanlar" },
];
export const deptName = (id) => (DEPTS.find((d) => d.id === id) || {}).name || "—";

export const FANLAR = [
  "Ingliz tili", "Rus tili", "Matematika", "Algebra", "Geometriya", "Informatika (IT)",
  "Ona tili", "O'qish savodxonligi", "Adabiyot", "Tabiiy fanlar", "Fizika", "Kimyo",
  "Biologiya", "Geografiya", "Tarix", "Tarbiya", "Huquq", "Texnologiya",
  "Tasviriy san'at", "Musiqa", "Jismoniy tarbiya", "Boshqa",
];

export function grade(sinf) {
  const m = String(sinf || "").match(/\d+/);
  return m ? +m[0] : 0;
}

// Fan va sinfga qarab qaysi metodist yo'nalishiga tegishli
export function suggestDept(fan, sinf) {
  const f = (fan || "").toLowerCase(), g = grade(sinf), small = g >= 1 && g <= 4;
  if (f.startsWith("ingliz")) return "ingliz";
  if (f.startsWith("rus")) return "rus";
  if (f.startsWith("informatika")) return "it";
  if (/^(matematika|algebra|geometriya)/.test(f)) return small ? "boshlangich" : "matematika";
  return small ? "boshlangich" : "umumiy";
}

// ---- Rasmiy blank ro'yxatlari ----
export const KIRISH = ["O'quv jarayonini nazorat qilish", "O'qituvchi metodikasi bilan tanishish", "So'rov", "Yangi mavzu bayoni", "BKMlarni mustahkamlash", "O'qitish sifati", "Tajriba almashish", "AKT qo'llash"];
export const DTS = ["Ta'limiy", "Rivojlantiruvchi", "Tarbiyaviy"];
export const TURI = ["Yangi mavzuni tushuntirish", "BKMlarni umumlashtirish va tizimlashtirish", "Aralash dars", "Nostandart dars", "BKMlarni tekshirish va nazorat qilish"];
export const KORINISH = ["Suhbat", "Amaliy (laboratoriya ishi)", "Ma'ruza", "Sharh", "Uchrashuv", "Sayohat", "Dialog", "Tadqiqot", "Noan'anaviy dars", "Musobaqa", "Bilimlar auksioni", "Seminar", "Bahs", "Konferensiya", "Praktikum", "Mustaqil ish", "Nazorat ishi", "Test", "AKT asosidagi dars", "Ekskursiya"];
export const METOD1 = ["Klaster", "Sinkveyn", "Baliq skeleti", "Guruhda ishlash", "Juftlikda ishlash", "Venn diagrammasi", "«6 shlyapa» metodi", "Propp kartalari"];
export const METOD2 = ["Namoyish", "Modellashtirish", "Sxemalashtirish", "Og'zaki", "Tadqiqot", "Algoritm metodi", "Evristik"];
export const JIHOZ = ["Doska", "Darslik", "Tarqatma material", "Proyektor / multimedia", "Interaktiv doska", "Kompyuter", "Ko'rgazmali qurollar", "Audio", "Robototexnika to'plami"];
export const FAOLL = ["O'qituvchining ravon so'zlashi", "Doskadan foydalanish", "Ko'rgazmali qurollardan foydalanish", "Multimediadan unumli foydalanish"];
export const SOROV = ["Frontal", "Individual", "Yozma", "Aralash", "Test", "Ko'chirish", "Diktant", "Nazorat ishi", "O'z-o'zini nazorat", "O'zaro tekshiruv"];
export const UYV_SHAKL = ["Individual", "Frontal", "Atroflicha"];
export const AMALIY = ["Matematik diktant", "Chiroyli yozuv daqiqasi", "Og'zaki hisob", "Laboratoriya ishi", "Kompyuterda amaliy ish"];
export const MUST_USUL = ["Praktikum", "Laboratoriya", "Diktant", "Interfaol muhokama"];
export const ISH_KOR = ["Frontal", "Individual", "Guruh", "Juftlikda", "O'yin"];
export const NAZORAT = ["Test", "Yozma ish", "Savol-javob", "Sinov"];
export const YAKUN_USUL = ["Jadvaldan foydalanish", "Algoritm tuzish", "Lug'at bilan ishlash", "Ko'rgazmali qurollar bilan ishlash", "Muammoli savollar", "Namuna bo'yicha modellashtirish"];
export const ODOB = ["Muomala madaniyati", "Qulay muhit tashkil etishi", "Darsning samaradorligi", "Haqqoniylik", "O'quvchining yutug'ini ko'rsata bilish"];
export const TASHKILIY = [["tayyor", "O'quvchilarning ishga tayyorgarligi"], ["qurol", "O'quv qurollarining mavjudligi"], ["diqqat", "O'quvchilar diqqatining jamlanishi"]];

// ---- Sifat mezonlari (0 = Yo'q, 1 = Qisman, 2 = Ha) ----
export const LV = ["Yo'q", "Qisman", "Ha"];

export const GENERAL = [
  { id: "maqsad", ph: "Dars boshi", t: "Maqsad va dars boshlanishi",
    look: "Dars tez boshlandimi? O'quvchilar bugun nima o'rganishini va nima qila olishini bildimi?",
    d: ["Maqsad aytilmadi, boshlanish 5 daqiqadan ko'p cho'zildi.", "Mavzu aytildi, lekin maqsad aniq emas yoki boshlanish sust.", "Maqsad o'quvchiga tushunarli tilda aytildi, sinf 2–3 daqiqada ishga kirishdi."],
    good: "Dars aniq maqsad bilan, tez boshlandi",
    tip: "Dars boshida maqsadni bitta jumlada aytish: «Bugun ... ni o'rganamiz va ... qila olasiz»." },
  { id: "bayon", ph: "Asosiy qism", t: "Fanni bilish va tushuntirish",
    look: "Mavzu ilmiy jihatdan xatosiz, mantiqiy ketma-ketlikda va misollar bilan bayon qilindimi?",
    d: ["Faktik xato bor yoki tushuntirish chalkash.", "Xatosiz, lekin quruq: misol va bog'lanishlar kam.", "Xatosiz, bosqichma-bosqich, hayotiy misollar bilan; savollarga ishonchli javob berildi."],
    good: "Mavzu xatosiz, tushunarli va misollar bilan bayon qilindi",
    tip: "Har bir yangi tushunchaga kamida bitta hayotiy misol; oddiydan murakkabga ketma-ketlik." },
  { id: "faollik", ph: "Asosiy qism", t: "O'quvchilar faolligi",
    look: "Darsning ko'p qismida kim ishladi: o'qituvchimi yoki o'quvchilarmi?",
    d: ["Asosan o'qituvchi gapirdi, sinf tingladi.", "Faqat bir nechta faol o'quvchi qatnashdi.", "Sinfning ko'pchiligi yozdi, gapirdi, topshiriq bajardi."],
    good: "Sinfning ko'pchiligi darsda faol ishladi",
    tip: "Juftlik yoki guruh ishi orqali hammani jalb qilish; faqat qo'l ko'targanlardan so'ramaslik." },
  { id: "metod", ph: "Asosiy qism", t: "Metod va vositalar",
    look: "Tanlangan usul, ko'rgazma yoki AKT dars maqsadiga xizmat qildimi?",
    d: ["Faqat og'zaki bayon, vosita ishlatilmadi yoki maqsadga mos emas.", "Vosita bor edi, lekin shunchaki ko'rsatish uchun.", "Usul va vositalar o'rganishga aniq yordam berdi."],
    good: "Metod va vositalar maqsadga mos tanlandi",
    tip: "Mavzuga mos bitta interfaol usul (klaster, Venn diagrammasi, juftlikda ishlash) rejalashtirish." },
  { id: "diff", ph: "Asosiy qism", t: "Har bir o'quvchini hisobga olish",
    look: "Kuchli va qiynalayotgan o'quvchilarga mos topshiriq yoki yordam berildimi?",
    d: ["Hammaga bir xil topshiriq, qiynalganlarga yordam berilmadi.", "Ba'zi o'quvchilarga alohida yordam berildi.", "Turli darajadagi topshiriqlar bor: kuchlilarga qo'shimcha, qiynalganlarga yordam."],
    good: "Turli darajadagi o'quvchilar hisobga olindi",
    tip: "Asosiy topshiriqqa qo'shimcha «yulduzcha» topshiriq va qiynalganlar uchun namuna tayyorlash." },
  { id: "tekshir", ph: "Asosiy qism", t: "Tushunganini tekshirish va fikr-mulohaza",
    look: "O'qituvchi sinf tushunganini tekshirdimi va xatolar ustida ishladimi?",
    d: ["«Tushundingizmi?» bilan cheklandi, xatolar tuzatilmadi.", "Bir-ikki o'quvchidan so'raldi.", "Topshiriq orqali butun sinf tekshirildi, xatolar tushuntirib tuzatildi."],
    good: "Tushunish butun sinf bo'yicha tekshirildi, xatolar tuzatildi",
    tip: "«Tushundingizmi?» o'rniga 2–3 daqiqalik qisqa topshiriq bilan butun sinfni tekshirish." },
  { id: "vaqt", ph: "Butun dars", t: "Vaqt va sinf boshqaruvi",
    look: "Vaqt bosqichlarga to'g'ri taqsimlandimi? Sinfda tartib saqlandimi?",
    look90: "2 soatlik darsda ikki qism mantiqan bog'landimi, vaqt bosqichlarga to'g'ri taqsimlandimi, tartib saqlandimi?",
    d: ["Vaqt yetmadi yoki sinf boshqarilmadi.", "Ba'zi bosqichlar cho'zildi, kichik chalg'ishlar bo'ldi.", "Barcha bosqichlarga vaqt yetdi, sinf tartibli."],
    good: "Vaqt va sinf yaxshi boshqarildi",
    tip: "Dars rejasida har bir bosqichga daqiqalarni oldindan belgilash." },
  { id: "muhit", ph: "Butun dars", t: "Muhit va muomala",
    look: "O'qituvchi o'quvchilarga hurmat bilan munosabatda bo'ldimi, rag'batlantirdimi?",
    d: ["Qo'pol munosabat yoki o'quvchilar qo'rqib turdi.", "Betaraf muhit, rag'bat kam.", "Do'stona muhit, xato qilgan o'quvchi ham qo'llab-quvvatlandi."],
    good: "Darsda do'stona va xavfsiz muhit bor edi",
    tip: "To'g'ri javoblarni aniq maqtash, xatoni o'rganish imkoniyati sifatida ko'rsatish." },
  { id: "baho", ph: "Dars yakuni", t: "Baholashning obyektivligi",
    look: "Qo'yilgan baholar izohlandimi, mezonlari o'quvchilarga ma'lummi?",
    d: ["Baho izohsiz yoki adolatsiz qo'yildi.", "Baholar qo'yildi, qisman izohlandi.", "Har bir baho mezon asosida izohlandi."],
    good: "Baholar obyektiv va izoh bilan qo'yildi",
    tip: "Baho qo'yganda «nima uchun shu baho va keyingi safar nimani yaxshilash kerak»ni bir jumlada aytish." },
  { id: "yakun", ph: "Dars yakuni", t: "Yakun va o'rganish natijasi",
    look: "Dars xulosa qilindimi? O'quvchilar maqsadga erishganini ko'rsatdimi? Uy vazifasi tushuntirildimi?",
    d: ["Xulosa yo'q, uy vazifasi qo'ng'iroqdan keyin aytildi.", "Xulosa yoki uy vazifasini tushuntirishdan biri qilinmadi.", "Xulosa qilindi, natija qisqa savol yoki topshiriq bilan tekshirildi, uy vazifasi tushuntirildi."],
    good: "Dars to'liq yakunlandi, natija tekshirildi",
    tip: "Oxirgi 5 daqiqani xulosa, qisqa yakuniy savol va uy vazifasini tushuntirishga ajratish." },
];

export const SUBJ = {
  til: { id: "til", ph: "Fanga xos", t: "Til muhiti va nutq ko'nikmalari",
    look: "Darsning qancha qismi o'rganilayotgan tilda o'tdi? O'quvchilar gapirish, tinglash, o'qish va yozishda mashq qildimi?",
    d: ["Asosan ona tilida o'tdi, o'quvchilar deyarli gapirmadi.", "Aralash tilda, gapirish yoki yozish mashqi kam.", "Asosan o'rganilayotgan tilda, har bir o'quvchi gapirdi yoki yozdi."],
    good: "Darsda til muhiti yaratildi, o'quvchilar nutq mashq qildi",
    tip: "Ko'rsatmalarni o'rganilayotgan tilda berish va har bir o'quvchiga kamida bitta og'zaki vazifa." },
  it: { id: "it", ph: "Fanga xos", t: "Kompyuterda amaliy ish",
    look: "O'quvchilar kompyuterda mustaqil ishladimi? Texnika xavfsizligi qoidalari saqlandimi?",
    d: ["Faqat nazariya yoki o'qituvchi ekranini kuzatish.", "Amaliy ish bor, lekin namunani ko'chirish bilan cheklandi.", "Har bir o'quvchi mustaqil topshiriq bajardi, xatolarini o'zi topib tuzatdi."],
    good: "O'quvchilar kompyuterda mustaqil amaliy ish bajardi",
    tip: "Darsning kamida yarmini kompyuterda mustaqil amaliy topshiriqqa ajratish." },
  matem: { id: "matem", ph: "Fanga xos", t: "Masala yechish va mantiqiy fikrlash",
    look: "O'quvchilar yechim yo'lini tushuntirdimi? Turli usullar muhokama qilindimi?",
    d: ["Namuna bo'yicha mexanik hisoblash.", "Masalalar yechildi, lekin yechim yo'li muhokama qilinmadi.", "O'quvchilar yechimni asosladi, turli usullar solishtirildi."],
    good: "O'quvchilar yechim yo'lini asoslab berdi",
    tip: "Javobdan tashqari «qanday topding?» deb so'rash va kamida ikki usulni solishtirish." },
  boshl: { id: "boshl", ph: "Fanga xos", t: "Yoshga moslik",
    look: "Faoliyat har 10–15 daqiqada almashdimi? O'yin, ko'rgazma va harakat elementlari bormi?",
    d: ["Uzoq vaqt bir xil faoliyat, bolalar charchadi.", "Bir-ikki o'yin yoki ko'rgazma bor.", "Faoliyat muntazam almashdi, o'yin va ko'rgazma maqsadga xizmat qildi."],
    good: "Dars kichik yoshdagi o'quvchilarga mos tashkil etildi",
    tip: "Har 10–15 daqiqada faoliyat turini almashtirish, bitta harakatli o'yin qo'shish." },
};

export function critsFor(r) {
  const f = (r.fan || "").toLowerCase(), g = grade(r.sinf), x = [];
  if (f.startsWith("ingliz") || f.startsWith("rus")) x.push(SUBJ.til);
  else if (f.startsWith("informatika")) x.push(SUBJ.it);
  else if (/^(matematika|algebra|geometriya)/.test(f)) x.push(SUBJ.matem);
  if (g >= 1 && g <= 4) x.push(SUBJ.boshl);
  return GENERAL.concat(x);
}

export function scoreOf(r) {
  const v = (r.data && r.data.v) || {}, cs = critsFor(r);
  let s = 0, n = 0;
  cs.forEach((c) => { if (v[c.id] != null) { s += v[c.id]; n++; } });
  return { n, total: cs.length, p: n ? Math.round((s / (2 * n)) * 100) : 0 };
}

export function gradeOf(p, n) {
  if (!n) return ["Baholanmagan", "muted"];
  return p >= 85 ? ["A'lo dars", "good"] : p >= 70 ? ["Yaxshi dars", "accent"] : p >= 50 ? ["Qoniqarli dars", "mid"] : ["Yordam kerak", "bad"];
}

// ---- Namuna rejimi uchun ma'lumotlar ----
export const DEMO_USERS = [
  { id: "u0", full_name: "Bosh metodist", role: "admin", dept: null, email: "bosh@maktab.uz" },
  { id: "u1", full_name: "Ingliz tili metodisti", role: "metodist", dept: "ingliz", email: "ingliz@maktab.uz" },
  { id: "u2", full_name: "Boshlang'ich sinf metodisti", role: "metodist", dept: "boshlangich", email: "boshlangich@maktab.uz" },
  { id: "u3", full_name: "IT metodisti", role: "metodist", dept: "it", email: "it@maktab.uz" },
  { id: "u4", full_name: "Matematika metodisti", role: "metodist", dept: "matematika", email: "matematika@maktab.uz" },
  { id: "u5", full_name: "Rus tili metodisti", role: "metodist", dept: "rus", email: "rus@maktab.uz" },
];

export function makeSeed() {
  const T = [
    ["Karimova Dilnoza", "Matematika", "7-B", "matematika", "u4", ["Kasrlarni qo'shish", "Proporsiya", "Tenglamalar"]],
    ["Aliyev Jasur", "Ingliz tili", "8-A", "ingliz", "u1", ["Present Perfect", "Travel vocabulary", "Writing an email"]],
    ["Tursunova Malika", "O'qish savodxonligi", "3-A", "boshlangich", "u2", ["Ertak tahlili", "Ifodali o'qish"]],
    ["Rahimov Sardor", "Informatika (IT)", "9-A", "it", "u3", ["Python: sikllar", "HTML jadvallar"]],
    ["Ismoilova Nodira", "Rus tili", "6-B", "rus", "u5", ["Падежи", "Глаголы движения"]],
    ["Yusupova Gulnora", "Tarix", "8-B", "umumiy", "u0", ["Amir Temur davlati"]],
  ];
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const rows = [];
  const now = new Date("2026-11-28");
  T.forEach(([teacher, fan, sinf, dept, obs, topics], ti) => {
    topics.forEach((topic, k) => {
      const d = new Date(now); d.setDate(d.getDate() - (topics.length - k) * 21 - ti * 2);
      const base = 0.35 + ti * 0.06 + k * 0.12;
      const r = {
        id: "s" + ti + k, dept, fan, teacher, sinf, topic,
        lesson_date: d.toISOString().slice(0, 10), observer_id: obs,
        observer_name: DEMO_USERS.find((u) => u.id === obs).full_name,
        created_at: d.toISOString(), updated_at: d.toISOString(),
        data: { maktab: "Najot Ta'lim Maktabi", tuman: "", soni: 24, qatnashgan: 22 - (k % 3), davom: ["ingliz", "it", "matematika", "rus"].includes(dept) ? 90 : 45,
          kirish: ["O'quv jarayonini nazorat qilish", "O'qitish sifati"], dts: ["Ta'limiy", "Rivojlantiruvchi"], turi: ["Aralash dars"],
          korinish: ["Suhbat", "Amaliy (laboratoriya ishi)"], metod1: ["Juftlikda ishlash"], metod2: ["Namoyish"], jihoz: ["Doska", "Proyektor / multimedia"],
          chk: { tayyor: 1, qurol: 1, diqqat: 1, mavzu_berildi: 1, maqsad_elon: k ? 1 : 0, uyv_tekshirildi: 1, yakunlandi: 1, uyv_berildi: 1, tarbiya: 1 },
          v: {}, note: {}, xulosa: "", taklif: "" },
      };
      critsFor(r).forEach((c) => { const x = base + rnd() * 0.5; r.data.v[c.id] = x > 0.85 ? 2 : x > 0.5 ? 1 : 0; });
      const s = scoreOf(r); r.score = s.p; r.n = s.n;
      rows.push(r);
    });
  });
  return rows;
}
