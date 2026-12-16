// Dars tahlili PDF'ini Telegram bot orqali adminga yuboradi.
// Token va chat id Vercel'dagi Environment Variables ichida turadi,
// shuning uchun ular sahifa kodida ko'rinmaydi.
//
// Kerakli sozlamalar (Vercel -> Settings -> Environment Variables):
//   TELEGRAM_BOT_TOKEN  -> @BotFather bergan token
//   TELEGRAM_CHAT_ID    -> admin yoki guruh chat id

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) return JSON.parse(req.body);
  const chunks = [];
  for await (const c of req) chunks.push(c);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Faqat POST so'rovi qabul qilinadi." });
    return;
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    const yoq = [];
    if (!token) yoq.push("TELEGRAM_BOT_TOKEN");
    if (!chatId) yoq.push("TELEGRAM_CHAT_ID");
    res.status(500).json({
      ok: false,
      error: "Bot sozlanmagan. Vercel'da yo'q: " + yoq.join(", ")
        + ". Qo'shgandan keyin Deployments -> Redeploy qilish shart. Tekshirish: /api/telegram-status"
    });
    return;
  }

  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    res.status(400).json({ ok: false, error: "So'rov noto'g'ri formatda." });
    return;
  }

  const pdfBase64 = body.pdfBase64;
  if (!pdfBase64 || typeof pdfBase64 !== "string") {
    res.status(400).json({ ok: false, error: "PDF fayl yuborilmadi." });
    return;
  }

  let buf;
  try {
    buf = Buffer.from(pdfBase64, "base64");
  } catch (e) {
    res.status(400).json({ ok: false, error: "PDF faylni o'qib bo'lmadi." });
    return;
  }
  if (!buf.length) {
    res.status(400).json({ ok: false, error: "PDF fayl bo'sh." });
    return;
  }
  if (buf.length > MAX_BYTES) {
    res.status(413).json({ ok: false, error: "PDF juda katta (4 MB dan oshdi)." });
    return;
  }

  const safeName = String(body.filename || "dars-tahlili.pdf")
    .replace(/[^A-Za-z0-9_.\- ]/g, "")
    .slice(0, 120) || "dars-tahlili.pdf";
  const caption = String(body.caption || "").slice(0, 1000);

  try {
    const form = new FormData();
    form.append("chat_id", String(chatId));
    if (caption) form.append("caption", caption);
    form.append("document", new Blob([buf], { type: "application/pdf" }), safeName);

    const tg = await fetch("https://api.telegram.org/bot" + token + "/sendDocument", {
      method: "POST",
      body: form
    });
    const data = await tg.json().catch(function () { return {}; });

    if (!tg.ok || !data.ok) {
      res.status(502).json({
        ok: false,
        error: "Telegram qabul qilmadi: " + (data.description || tg.status)
      });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(502).json({ ok: false, error: "Telegramga ulanib bo'lmadi." });
  }
};
