// Sozlamalarni tekshirish uchun: /api/telegram-status
// Hech qanday maxfiy qiymat ko'rsatilmaydi — faqat "bor / yo'q" va bot nomi.

module.exports = async function handler(req, res) {
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const chatId = process.env.TELEGRAM_CHAT_ID || "";

  const out = {
    TELEGRAM_BOT_TOKEN: token ? "bor (" + token.length + " belgi)" : "YO'Q",
    TELEGRAM_CHAT_ID: chatId ? "bor (" + chatId + ")" : "YO'Q",
    muhit: process.env.VERCEL_ENV || "noma'lum",
    node: process.version,
    fetchBor: typeof fetch === "function",
    formDataBor: typeof FormData === "function",
    deploy: (process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 7) || "noma'lum"
  };

  if (!token || !chatId) {
    out.xulosa = "Vercel -> Settings -> Environment Variables ga qo'shing, keyin Deployments -> Redeploy qiling.";
    res.status(200).json(out);
    return;
  }

  try {
    const me = await fetch("https://api.telegram.org/bot" + token + "/getMe");
    const data = await me.json().catch(function () { return {}; });
    if (!data.ok) {
      out.bot = "TOKEN NOTO'G'RI: " + (data.description || me.status);
      out.xulosa = "@BotFather dan yangi token oling va Vercel'dagi qiymatni almashtiring.";
      res.status(200).json(out);
      return;
    }
    out.bot = "@" + data.result.username;

    const chat = await fetch("https://api.telegram.org/bot" + token + "/getChat?chat_id=" + encodeURIComponent(chatId));
    const cd = await chat.json().catch(function () { return {}; });
    if (!cd.ok) {
      out.chat = "CHAT TOPILMADI: " + (cd.description || chat.status);
      out.xulosa = "Chat id noto'g'ri, yoki botga hali /start yozilmagan.";
      res.status(200).json(out);
      return;
    }
    out.chat = (cd.result.title || cd.result.first_name || "") + " (" + cd.result.type + ")";
    out.xulosa = "Hammasi joyida — «Telegramga yuborish» tugmasi ishlashi kerak.";
    res.status(200).json(out);
  } catch (e) {
    out.xulosa = "Telegramga ulanib bo'lmadi: " + (e && e.message ? e.message : String(e));
    res.status(200).json(out);
  }
};
