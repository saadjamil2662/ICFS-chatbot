import { Printer } from "lucide-react";
import { useLang, useT } from "./i18n.jsx";

function printJourneySheet({ item, categoryLabel, readiness, t, lang }) {
  const rtl = lang === "ur";
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tr = (s) => esc(t(s));

  const printedOn = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  const missing = readiness && readiness.allAnswered ? readiness.missing : [];
  const extraNotes = readiness ? readiness.infoNotes : [];

  // 1. Documents, numbered so the customer can collect them in order.
  const docsHtml = item.documents
    .map((d, i) => `<li><span class="num">${i + 1}</span><span>${tr(d)}</span></li>`)
    .join("");

  // 2. Counter sequence, with each counter's own document/requirement list.
  const stepsHtml = item.flow
    .map((s, i) => {
      const bullets = s.bullets && s.bullets.length
        ? `<ul class="bullets">${s.bullets.map((b) => `<li>${tr(b)}</li>`).join("")}</ul>`
        : "";
      return `<div class="step">
          <div class="step-no">${i + 1}</div>
          <div class="step-body">
            <div class="chip">${tr(s.counter)}</div>
            <div class="step-title">${tr(s.title)}</div>
            <div class="step-desc">${tr(s.desc)}</div>
            ${bullets}
          </div>
        </div>`;
    })
    .join("");

  const sequenceHtml = item.flow.map((s) => tr(s.counter)).join(' <span class="arrow">&rarr;</span> ');

  const missingHtml = missing.length
    ? `<section class="block warn">
        <h2>${tr("Still needed before your visit")}</h2>
        <ul class="plain">${missing
          .map((m) => `<li>&#9744; <strong>${tr(m.label)}.</strong> ${m.unanswered ? "" : tr(m.note)}</li>`)
          .join("")}</ul>
      </section>`
    : "";

  const statusHtml = readiness
    ? `<div class="status ${readiness.isReady ? "ok" : "warn"}">${
        readiness.isReady
          ? tr("Readiness check passed — you're set to visit an SBP-BSC field office.")
          : `${missing.length} ${tr("item(s) still need attention before your visit — see below.")}`
      }</div>`
    : "";

  const notes = [...item.notes, ...extraNotes];
  const notesHtml = notes.length
    ? `<section class="block">
        <h2>${tr("Good to know")}</h2>
        <ul class="plain">${notes.map((n) => `<li>${tr(n)}</li>`).join("")}</ul>
      </section>`
    : "";

  const html = `<!doctype html>
<html lang="${lang === "roman" ? "ur-Latn" : lang}" dir="${lang === "ur" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8" />
<title>${tr("ICFS Visit Pack")} — ${tr(item.title)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; color: #1f2937; margin: 0; padding: 28px 32px; }
  header { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #0b5d3b; padding-bottom: 14px; }
  header img { height: 42px; }
  .brand h1 { font-size: 17px; margin: 0; color: #0b3b26; }
  .brand p { font-size: 11px; margin: 2px 0 0; color: #64748b; }
  .title { margin: 20px 0 4px; font-size: 22px; color: #0b3b26; }
  .eyebrow { font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: #0f8a52; font-weight: 700; margin: 0; }
  .meta { font-size: 11px; color: #64748b; margin-top: 4px; }
  .intro { font-size: 12.5px; line-height: 1.6; color: #374151; margin-top: 12px; }
  .status { margin-top: 14px; padding: 10px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 600; }
  .status.ok { background: #ecfdf5; border: 1.5px solid #6ee7b7; color: #065f46; }
  .status.warn { background: #fffbeb; border: 1.5px solid #fcd34d; color: #92400e; }
  .block { margin-top: 22px; page-break-inside: avoid; }
  .block.warn { background: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 12px 14px; }
  h2 { font-size: 14px; color: #0b3b26; border-bottom: 1px solid #d1fae5; padding-bottom: 6px; margin: 0 0 10px; }
  ol.docs { list-style: none; padding: 0; margin: 0; }
  ol.docs li { display: flex; gap: 10px; align-items: flex-start; font-size: 12.5px; line-height: 1.55; padding: 5px 0; border-bottom: 1px dotted #e2e8f0; }
  .num { flex: 0 0 20px; height: 20px; border-radius: 50%; background: #0b5d3b; color: #fff; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
  ul.plain { margin: 0; padding-${rtl ? "right" : "left"}: 18px; font-size: 12.5px; line-height: 1.6; }
  ul.plain li { margin-bottom: 5px; }
  .seq { font-size: 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 12px; line-height: 2; color: #065f46; }
  .arrow { color: #34d399; }
  .step { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f1f5f9; page-break-inside: avoid; }
  .step-no { flex: 0 0 24px; height: 24px; border-radius: 50%; background: #0b5d3b; color: #fff; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .step-body { flex: 1; }
  .chip { display: inline-block; font-size: 10.5px; font-weight: 700; color: #065f46; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 999px; padding: 2px 9px; }
  .step-title { font-size: 13px; font-weight: 700; color: #0b3b26; margin-top: 4px; }
  .step-desc { font-size: 12px; color: #475569; line-height: 1.55; margin-top: 2px; }
  ul.bullets { margin: 6px 0 0; padding-${rtl ? "right" : "left"}: 18px; font-size: 12px; color: #475569; line-height: 1.5; }
  ul.bullets li { margin-bottom: 3px; }
  footer { margin-top: 26px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #94a3b8; line-height: 1.5; }
  .print-action { margin: 12px 0 0; padding: 8px 14px; border: 1px solid #0b3b26; border-radius: 6px; background: white; color: #0b3b26; cursor: pointer; }
  @media print { body { padding: 0; } .print-action { display: none; } @page { margin: 14mm; } }
</style>
</head>
<body>
  <header>
    <img src="${window.location.origin}/sbp-logo.png" alt="" />
    <div class="brand">
      <h1>${tr("Intelligent Customer Facilitation System")}</h1>
      <p>${tr("SBP Banking Services Corporation")}</p>
    </div>
  </header>
  <button type="button" id="print-visit-pack" class="print-action">${tr("Print / Save as PDF")}</button>

  <p class="eyebrow" style="margin-top:18px">${tr(categoryLabel)}</p>
  <h1 class="title">${tr(item.title)}</h1>
  <p class="meta">${tr("Printed on")} ${esc(printedOn)}</p>
  <p class="intro">${tr(item.intro)}</p>
  ${statusHtml}
  ${missingHtml}

  ${docsHtml && `<section class="block">
    <h2>${tr("Documents to bring, in order")}</h2>
    <ol class="docs">${docsHtml}</ol>
  </section>`}

  ${stepsHtml && `<section class="block">
    <h2>${tr("Counter sequence")}</h2>
    <div class="seq">${sequenceHtml}</div>
  </section>

  <section class="block">
    <h2>${tr("Your counter journey, step by step")}</h2>
    ${stepsHtml}
  </section>`}

  ${notesHtml}

  <footer>
    ${tr("This website is an informational reference and is not an official SBP-BSC portal. Procedures, forms, and tax rates are subject to change; please confirm current requirements with your nearest SBP-BSC field office or the FBR before acting.")}
  </footer>
</body>
</html>`;

  const w = window.open("", "_blank", "width=900,height=1000");
  if (!w) {
    window.alert(t("Please allow pop-ups for this site to print your visit pack."));
    return;
  }
  w.document.open();
  w.document.write(html);
  const startPrint = () => {
    w.focus();
    w.print();
  };
  w.document.getElementById("print-visit-pack").addEventListener("click", startPrint);
  w.addEventListener("load", startPrint, { once: true });
  w.document.close();
}

// Shared "Print / Save as PDF" button used across every customer journey.
export default function PrintJourneyButton({ item, categoryLabel, readiness, primary }) {
  const t = useT();
  const { lang } = useLang();
  return (
    <button
      onClick={() => printJourneySheet({ item, categoryLabel, readiness, t, lang })}
      className={
        "inline-flex items-center gap-2 font-medium rounded-lg px-5 py-2.5 text-sm transition-colors " +
        (primary
          ? "bg-[#0b5d3b] hover:bg-[#08432a] text-white"
          : "text-emerald-700 border border-emerald-200 hover:bg-emerald-50")
      }
    >
      <Printer className="w-4 h-4" /> {t("Print / Save as PDF")}
    </button>
  );
}
