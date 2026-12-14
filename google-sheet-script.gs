// HumaninTechWorld · AI Career Check-up
// 1) Saves each check-up as a new row in this Google Sheet.
// 2) Emails the person their report from your Gmail, in their language (English, Spanish or Catalan).
//
// After pasting: Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
// The web app link stays the same. Google will ask once for permission to send email as you.

const BOOK_LINK = "https://calendly.com/catrinel_fratean/30min";
const SITE_URL = "";            // optional: your live site, e.g. https://YOUR-USERNAME.github.io/humanintechworld/
const SENDER_NAME = "HumaninTechWorld";
const SEND_EMAILS = true;       // set to false to stop sending report emails

const HEADERS = ["Time", "Event", "Email", "Wants updates", "Role", "Industry", "Seniority",
                 "Goal", "Worry", "Exposure", "Readiness", "Unlock method", "Language", "Report emailed"];

const T = {
  en: { subject: "Your AI Career Check-up report", hi: "Here is your personal report from the AI Career Check-up.",
        exp: "AI exposure", rdy: "Readiness", compare: "How you compare", you: "You", research: "Research",
        canDo: "What AI can already do in your job", yours: "What stays yours", skills: "Three skills to build",
        plan: "Your 30-day plan", today: "Start today:", ctaTitle: "Want help putting the plan into action?",
        ctaText: "Book a free 20-minute discovery call with Catrinel. We look at your report together and explore your next moves.",
        cta: "Book a free discovery call", site: "Take the check-up again",
        foot: "You received this email because you took the AI Career Check-up on HumaninTechWorld. Reply to this email with any questions or to ask us to delete your data." },
  es: { subject: "Tu informe del Diagnóstico de carrera e IA", hi: "Aquí tienes tu informe personal del Diagnóstico de carrera e IA.",
        exp: "Exposición a la IA", rdy: "Preparación", compare: "Cómo te comparas", you: "Tú", research: "Estudios",
        canDo: "Lo que la IA ya puede hacer en tu trabajo", yours: "Lo que sigue siendo tuyo", skills: "Tres habilidades que desarrollar",
        plan: "Tu plan de 30 días", today: "Empieza hoy:", ctaTitle: "¿Quieres ayuda para poner el plan en marcha?",
        ctaText: "Reserva una llamada gratuita de 20 minutos con Catrinel. Revisamos juntos tu informe y exploramos tus próximos pasos.",
        cta: "Reserva una llamada gratuita", site: "Repetir el diagnóstico",
        foot: "Recibes este email porque has hecho el Diagnóstico de carrera e IA de HumaninTechWorld. Responde a este email si tienes preguntas o quieres que eliminemos tus datos." },
  ca: { subject: "El teu informe del Diagnòstic de carrera i IA", hi: "Aquí tens el teu informe personal del Diagnòstic de carrera i IA.",
        exp: "Exposició a la IA", rdy: "Preparació", compare: "Com et compares", you: "Tu", research: "Estudis",
        canDo: "El que la IA ja pot fer a la teva feina", yours: "El que continua sent teu", skills: "Tres habilitats per desenvolupar",
        plan: "El teu pla de 30 dies", today: "Comença avui:", ctaTitle: "Vols ajuda per posar el pla en marxa?",
        ctaText: "Reserva una trucada gratuïta de 20 minuts amb la Catrinel. Revisem junts el teu informe i explorem els teus propers passos.",
        cta: "Reserva una trucada gratuïta", site: "Tornar a fer el diagnòstic",
        foot: "Reps aquest correu perquè has fet el Diagnòstic de carrera i IA d'HumaninTechWorld. Respon aquest correu si tens preguntes o vols que eliminem les teves dades." }
};

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  const d = JSON.parse(e.postData.contents);
  const clean = v => String(v == null ? "" : v).slice(0, 300).replace(/^[=+\-@]/, "'$&");
  const lang = T[d.lang] ? d.lang : "en";

  let emailed = "No";
  try {
    if (SEND_EMAILS && d.report && validEmail(d.email) && !sentToday(sheet, d.email) && MailApp.getRemainingDailyQuota() > 2) {
      MailApp.sendEmail({ to: d.email, subject: T[lang].subject, htmlBody: buildEmail(d, lang), name: SENDER_NAME });
      emailed = "Yes";
    }
  } catch (err) { emailed = "Error: " + String(err).slice(0, 100); }

  sheet.appendRow([
    new Date(), clean(d.event), clean(d.email), d.updates_optin ? "Yes" : "No",
    clean(d.role), clean(d.industry), clean(d.seniority), clean(d.goal), clean(d.worry),
    clean(d.exposure), clean(d.readiness), clean(d.unlock_method), lang, emailed
  ]);
  return ContentService.createTextOutput("ok");
}

function validEmail(s) { return typeof s === "string" && s.length < 200 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(s); }

// Sends at most one report per address per day, so the form can't be used to flood an inbox.
function sentToday(sheet, email) {
  const n = sheet.getLastRow();
  if (n < 2) return false;
  const start = Math.max(2, n - 300);
  const rows = sheet.getRange(start, 1, n - start + 1, 14).getValues();
  const dayAgo = Date.now() - 24 * 3600 * 1000;
  return rows.some(r => String(r[2]).toLowerCase() === email.toLowerCase() && r[13] === "Yes" && new Date(r[0]).getTime() > dayAgo);
}

function buildEmail(d, lang) {
  const t = T[lang], r = d.report || {};
  const esc = v => String(v == null ? "" : v).slice(0, 400)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const list = a => (Array.isArray(a) ? a.slice(0, 6) : []).map(x =>
    `<tr><td style="padding:8px 0;border-top:1px solid #e3e0e8"><b>${esc(x.task || x.name)}</b><br><span style="color:#5d5b63">${esc(x.why)}</span></td></tr>`).join("");
  const h = s => `<h2 style="font:700 19px Arial,sans-serif;color:#141414;margin:28px 0 8px">${s}</h2>`;
  const score = (label, n, band) => `<td width="50%" style="padding:14px;background:#f4f3f6;border-radius:6px">
      <div style="font-size:13px;color:#5d5b63">${label}</div>
      <div style="font:700 34px Arial,sans-serif;color:#141414">${esc(n)}<span style="font-size:15px;color:#5d5b63">/100</span></div>
      <div style="font-size:13px;color:#a63db8;font-weight:bold">${esc(band)}</div></td>`;
  const compare = (Array.isArray(d.compare) ? d.compare.slice(0, 6) : []).map(c =>
    `<tr><td style="padding:12px;background:#f4f3f6;border-top:3px solid #a63db8">
      <b>${esc(c.h)}</b><br>
      <span style="font-size:13px;color:#5d5b63">${t.you}:</span> ${esc(c.you)}<br>
      <span style="font-size:13px;color:#5d5b63">${t.research}:</span> <span style="color:#5d5b63">${esc(c.them)}</span><br>
      <b>${esc(c.v)}</b></td></tr><tr><td style="height:10px"></td></tr>`).join("");
  const plan = (Array.isArray(r.plan) ? r.plan.slice(0, 4) : []).map(w =>
    `<tr><td style="padding:10px 12px;border-top:3px solid #1e2c45;background:#f4f3f6"><b>${esc(w.week)} · ${esc(w.focus)}</b>
      <ul style="margin:6px 0 0;padding-left:18px">${(Array.isArray(w.actions) ? w.actions.slice(0, 4) : []).map(a => `<li>${esc(a)}</li>`).join("")}</ul></td></tr><tr><td style="height:8px"></td></tr>`).join("");
  const site = SITE_URL ? `<p style="margin:16px 0 0"><a href="${SITE_URL}" style="color:#141414">${t.site}</a></p>` : "";

  return `<!DOCTYPE html><html><body style="margin:0;background:#ffffff">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;font:15px/1.55 Arial,sans-serif;color:#141414;padding:24px 20px">
<tr><td style="padding-bottom:18px"><span style="display:inline-block;background:#a63db8;color:#fff;font:700 20px Arial;padding:0 6px">H</span><span style="font:700 20px Arial">umaninTechWorld</span></td></tr>
<tr><td><p style="margin:0 0 6px;color:#5d5b63">${t.hi}</p>
<h1 style="font:700 24px/1.2 Arial,sans-serif;margin:0 0 18px">${esc(d.title)}</h1></td></tr>
<tr><td><table width="100%" cellpadding="0" cellspacing="8"><tr>${score(t.exp, d.exposure, d.exp_band)}${score(t.rdy, d.readiness, d.rdy_band)}</tr></table></td></tr>
<tr><td><p style="font-size:17px;font-weight:bold;margin:20px 0 0">${esc(r.headline)}</p></td></tr>
<tr><td>${h(t.compare)}<table width="100%" cellpadding="0" cellspacing="0">${compare}</table></td></tr>
<tr><td>${h(t.canDo)}<table width="100%" cellpadding="0" cellspacing="0">${list(r.exposed)}</table></td></tr>
<tr><td>${h(t.yours)}<table width="100%" cellpadding="0" cellspacing="0">${list(r.safe)}</table></td></tr>
<tr><td>${h(t.skills)}<table width="100%" cellpadding="0" cellspacing="0">${list(r.skills)}</table></td></tr>
<tr><td>${h(t.plan)}<table width="100%" cellpadding="0" cellspacing="0">${plan}</table></td></tr>
<tr><td style="padding:16px;background:#a63db8;color:#fff;border-radius:6px"><b>${t.today}</b> ${esc(r.first_step)}</td></tr>
<tr><td style="padding:24px;background:#1e2c45;color:#fff;border-radius:6px;margin-top:20px">
<div style="height:4px"></div><b style="font-size:18px">${t.ctaTitle}</b><p style="margin:8px 0 16px;color:#dfe5ee">${t.ctaText}</p>
<a href="${BOOK_LINK}" style="display:inline-block;background:#a63db8;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:4px">${t.cta}</a></td></tr>
<tr><td style="padding-top:20px;font-size:12px;color:#5d5b63">${site}<p>${t.foot}</p><p>HumaninTechWorld · Barcelona</p></td></tr>
</table></td></tr></table></body></html>`;
}

// Run this once from the editor (select testEmail, then Run) to send yourself a sample report.
function testEmail() {
  const me = Session.getActiveUser().getEmail();
  const d = { lang: "en", email: me, title: "A lot of your work is exposed, but you're already moving",
    exposure: 78, readiness: 67, exp_band: "High", rdy_band: "Advanced",
    compare: [{ h: "How you use AI", you: "Weekly", them: "88% of employees use AI at work (EY 2025).", v: "In line with the majority." }],
    report: { headline: "Sample headline", exposed: [{ task: "Reports", why: "AI can draft them." }], safe: [{ task: "Deciding what matters", why: "Needs context." }],
      skills: [{ name: "Designing AI workflows", why: "Repeatable prompts and checks." }],
      plan: [{ week: "Week 1", focus: "Measure", actions: ["List five repetitive tasks", "Time each one"] }], first_step: "Write down one task to hand to AI." } };
  MailApp.sendEmail({ to: me, subject: T.en.subject, htmlBody: buildEmail(d, "en"), name: SENDER_NAME });
}
