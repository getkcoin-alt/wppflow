import { OTP_OFFER, OTP_QUOTA, OTP_FIT, OTP_SECURITY, OTP_USES, OTP_STEPS, OTP_REASONS, OTP_FAQS } from "@/content/otp";
import { GETTING_STARTED } from "@/content/getting-started";
import { SITE, absolute } from "@/lib/site";
import { FEATURES } from "@/content/features";
import { INDUSTRIES } from "@/content/industries";
import { CITIES } from "@/content/cities";
import { POSTS } from "@/content/blog";
import { COMPARISONS } from "@/content/compare";
import { GENERAL_FAQS } from "@/content/faqs";
import { yearlyOf } from "@/content/plans";
import { getCatalogue, taxNote } from "@/lib/catalogue";
import { RIWO, RIWO_ACTIONS, RIWO_AUTOMATIC, RIWO_FAQS, RIWO_STEPS } from "@/content/riwo";
import { PARTNERS, PARTNER_FAQS, PARTNER_STEPS, PARTNER_TOPICS } from "@/content/partners";
import { HOMES_MCP } from "@/content/homes";
import { CHAPTERS, EXPLAINER, SHORT, VIDEO_ANSWER, VIDEO_FAQS, VIDEO_NOTE, VIDEO_STEPS, clock, mp4Of } from "@/content/video";

// Prices come from the product and are looked at again every five minutes.
export const revalidate = 300;

// llms-full.txt: the whole site as plain text, so AI assistants can read every page in one fetch.
export async function GET() {
  const catalogue = await getCatalogue();
  const out: string[] = [
    `# ${SITE.name}: full site content`,
    "",
    `> ${SITE.description}`,
    "",
    `Website: ${SITE.url}. Short summary: ${absolute("/llms.txt")}.`,
    "Scriwo is independent and not affiliated with WhatsApp or Meta. It links WhatsApp numbers as linked devices (like WhatsApp Web); it is not the WhatsApp Business API.",
    "",
    "## Pricing",
    ...catalogue.plans.map((p) => {
      const aedYear = yearlyOf(p, "AED"),
        inrYear = yearlyOf(p, "INR");
      const year = aedYear && inrYear ? `, or AED ${aedYear.toLocaleString("en-US")} / ₹${inrYear.toLocaleString("en-IN")} a year${catalogue.yearlyMonths && catalogue.yearlyMonths < 12 ? ` (${catalogue.yearlyMonths} months for 12)` : ""}` : "";
      return `- ${p.name} (${p.numbers}): ${p.price.AED === 0 ? "free" : p.price.AED ? `AED ${p.price.AED.toLocaleString("en-US")} / ₹${p.price.INR?.toLocaleString("en-IN")} a month${year}` : "custom quote"}. ${p.for}.`;
    }),
    `- ${taxNote(catalogue, "AED")} ${taxNote(catalogue, "INR")}`,
    `- No per-message fees. ${GETTING_STARTED.payment}`,
    `- ${GETTING_STARTED.trial}`,
    `- ${GETTING_STARTED.free}`,
    "",
    "## Frequently asked questions",
    ...GENERAL_FAQS.flatMap((f) => [`### ${f.q}`, f.a, ""]),
  ];
  out.push(`## Riwo, the AI assistant`, `URL: ${absolute("/riwo")}`, "", RIWO.oneLine, `Included in the ${RIWO.plan}.`, "");
  out.push(...RIWO_ACTIONS.map((a) => `- ${a.title}: ${a.body}`), "", "How to use it:", ...RIWO_STEPS.map((s, i) => `${i + 1}. ${s}`), "");
  out.push("What Riwo can do on its own, when an owner switches it on:", ...RIWO_AUTOMATIC.map((a) => `- ${a.title}: ${a.body}`), "");
  out.push(...RIWO_FAQS.flatMap((q) => [`Q: ${q.q}`, `A: ${q.a}`]), "");
  out.push("## Free WhatsApp OTP", `URL: ${absolute("/free-whatsapp-otp")}`, "", OTP_OFFER, OTP_QUOTA, OTP_FIT, OTP_SECURITY, "",
    ...OTP_STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.body}`), "",
    ...OTP_USES.map((u) => `- ${u.title}: ${u.blurb}`), "",
    ...OTP_REASONS.map((r) => `- ${r.reason}: ${r.meaning}`), "",
    ...OTP_FAQS.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`]), "");
  for (const f of FEATURES) {
    out.push(`## ${f.title}`, `URL: ${absolute(`/features/${f.slug}`)}`, "", f.summary, "");
    out.push(...f.points.map((p) => `- ${p.title}: ${p.body}`), "", "How it works:", ...f.howTo.map((s, i) => `${i + 1}. ${s}`), "");
    out.push(...f.faqs.flatMap((q) => [`Q: ${q.q}`, `A: ${q.a}`]), "");
  }
  for (const i of INDUSTRIES) {
    out.push(`## ${i.title}`, `URL: ${absolute(`/industries/${i.slug}`)}`, "", i.intro, "", "Problems:", ...i.problems.map((p) => `- ${p}`), "");
    out.push("Workflow:", ...i.workflow.map((w) => `- ${w.title}: ${w.body}`), "", `Tip: ${i.tip}`, "");
  }
  for (const c of COMPARISONS) {
    out.push(`## ${c.title}`, `URL: ${absolute(`/compare/${c.slug}`)}`, "", c.intro, "");
    out.push(...c.rows.map((r) => `- ${r.label}: Scriwo: ${r.scriwo}. ${c.them}: ${r.them}.`), "", `Verdict: ${c.verdict}`, "");
  }
  for (const p of POSTS) {
    out.push(`## ${p.title}`, `URL: ${absolute(`/blog/${p.slug}`)}`, "", p.answer, "");
    for (const s of p.sections) out.push(`### ${s.heading}`, ...s.body, ...(s.list || []).map((l) => `- ${l}`), ...(s.links || []).map((l) => `- [${l.label}](${absolute(l.href)})`), "");
  }
  out.push(`## White-label and reseller partnerships`, `URL: ${absolute("/white-label")}`, "", PARTNERS.intro, "", ...PARTNER_STEPS.map(([t, b], i) => `${i + 1}. ${t}: ${b}`), "", "Agreed with our team:", ...PARTNER_TOPICS.map((t) => `- ${t}`), "", ...PARTNER_FAQS.flatMap((q) => [`Q: ${q.q}`, `A: ${q.a}`]), "");
  out.push(`## Scriwo Homes: ${HOMES_MCP.title}`, `URL: ${absolute("/homes#whatsapp-mcp")}`, "", HOMES_MCP.intro, HOMES_MCP.plan, "",
    ...HOMES_MCP.clients.map((client) => `- ${client.title}: ${client.body}`), "",
    ...HOMES_MCP.prompts.map((example) => `- ${example.title}: ${example.prompt}`), "",
    ...HOMES_MCP.steps.map((step, i) => `${i + 1}. ${step}`), "", HOMES_MCP.control, HOMES_MCP.scope, "");
  out.push(`## Video: ${EXPLAINER.name}`, `URL: ${absolute("/video")}`, `Video file: ${absolute(mp4Of(EXPLAINER))}. Captions: ${absolute(EXPLAINER.captions)}. Short vertical cut (${SHORT.seconds} seconds): ${absolute(mp4Of(SHORT))}.`, "", VIDEO_ANSWER, "",
    "Scenes:", ...CHAPTERS.map((c) => `- ${clock(c.start)} ${c.title}: ${c.summary}`), "",
    "How to connect an AI assistant:", ...VIDEO_STEPS.map((s, i) => `${i + 1}. ${s}`), "", VIDEO_NOTE, "",
    ...VIDEO_FAQS.flatMap((q) => [`Q: ${q.q}`, `A: ${q.a}`]), "");
  out.push("## Locations", ...CITIES.map((c) => `- WhatsApp CRM ${c.name} (${c.region}, ${c.country}): ${c.local} ${absolute(`/whatsapp-crm/${c.slug}`)}`), "");
  out.push("## Contact", `- Contact form: ${absolute("/contact")}`, `- Sales on WhatsApp: ${SITE.whatsappDisplay}`);
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
