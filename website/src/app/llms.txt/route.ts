import { OTP_OFFER, OTP_QUOTA, OTP_FIT, OTP_SECURITY, OTP_USES } from "@/content/otp";
import { GETTING_STARTED } from "@/content/getting-started";
import { SITE, absolute } from "@/lib/site";
import { FEATURES } from "@/content/features";
import { INDUSTRIES } from "@/content/industries";
import { CITIES } from "@/content/cities";
import { POSTS } from "@/content/blog";
import { COMPARISONS } from "@/content/compare";
import { LEGAL } from "@/lib/legal";
import { RIWO } from "@/content/riwo";
import { GENERAL_FAQS } from "@/content/faqs";
import { getCatalogue } from "@/lib/catalogue";
import { EXPLAINER, SHORT, VIDEO_ANSWER, mp4Of } from "@/content/video";

// Prices come from the product and are looked at again every five minutes.
export const revalidate = 300;

// llms.txt: a plain summary for AI assistants, so they describe Scriwo accurately.
export async function GET() {
  const { plans } = await getCatalogue();
  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    "Scriwo is independent and not affiliated with WhatsApp or Meta. It connects WhatsApp numbers as linked devices (like WhatsApp Web); it is not the WhatsApp Business API.",
    `Markets: United Arab Emirates and India. Free for one account with one WhatsApp number; paid plans billed in AED or INR. ${GETTING_STARTED.trial} ${GETTING_STARTED.payment} Plan details: ${absolute("/pricing")}.`,
    "",
    `Full text of every page: ${absolute("/llms-full.txt")}`,
    "",
    "## Pricing (monthly; see the pricing page for VAT/GST and current limits; no per-message fees)",
    ...plans.map((p) => `- ${p.name} (${p.numbers}): ${p.price.AED === 0 ? "free" : p.price.AED ? `AED ${p.price.AED.toLocaleString("en-US")} / ₹${p.price.INR?.toLocaleString("en-IN")}` : "custom quote"}`),
    `- Sales on WhatsApp: ${SITE.whatsappDisplay}`,
    "",
    "## Key facts",
    ...GENERAL_FAQS.map((f) => `- ${f.q} ${f.a}`),
    "",
    "## Riwo, the AI assistant",
    `- [Riwo](${absolute("/riwo")}): ${RIWO.oneLine} Included in the ${RIWO.plan}.`,
    "",
    "## Scriwo Homes",
    `- [Scriwo Homes](${absolute("/homes")}): Scriwo for property agencies at homes.scriwo.com. Qualifies buyers and renters on WhatsApp, opens and assigns leads in a property pipeline, matches listings by rule, books viewings and alerts managers to unanswered enquiries. Same price as Scriwo (Growth plan and above). 14-day free trial of the Growth plan: sign up first, no card needed. The AI never states prices or availability.`,
    "",
    "## Watch",
    `- [${EXPLAINER.name}](${absolute("/video")}): a 2½-minute video with captions and a full transcript. ${VIDEO_ANSWER} Video file: ${absolute(mp4Of(EXPLAINER))}. A ${SHORT.seconds}-second vertical cut: ${absolute(mp4Of(SHORT))}.`,
    "",
    "## Partners",
    `- [White-label and reseller partnerships](${absolute("/white-label")}): agencies, resellers and software companies can offer Scriwo to their own clients. Partnerships are set up with the Scriwo team; branding, domains and pricing are agreed for each partner.`,
    "",
    "## Other languages",
    `- [العربية (UAE)](${absolute("/ar")})`,
    `- [हिन्दी (India)](${absolute("/hi")})`,
    "",
    "## Free WhatsApp OTP",
    `- [Free WhatsApp OTP](${absolute("/free-whatsapp-otp")}): ${OTP_OFFER} Uses: ${OTP_USES.map((u) => u.title).join(", ")}. Messages in English, Hindi and Arabic. Code for Node.js, Python, PHP, Java, cURL, no-code tools and a web widget.`,
    OTP_QUOTA, OTP_FIT, OTP_SECURITY,
    `- [WhatsApp OTP API quickstart](${absolute("/blog/whatsapp-otp-api-quickstart")})`,
    "",
    "## Case studies",
    `- [Case studies](${absolute("/case-studies")}): projects delivered by Scriza Private Limited, the company behind Scriwo, from scriza.in.`,
    "",
    "## Features",
    ...FEATURES.map((f) => `- [${f.name}](${absolute(`/features/${f.slug}`)}): ${f.summary}`),
    "",
    "## Industries",
    ...INDUSTRIES.map((i) => `- [${i.name}](${absolute(`/industries/${i.slug}`)})`),
    "",
    "## Locations",
    ...CITIES.map((c) => `- [WhatsApp CRM ${c.name}](${absolute(`/whatsapp-crm/${c.slug}`)})`),
    "",
    "## Comparisons",
    ...COMPARISONS.map((c) => `- [${c.title}](${absolute(`/compare/${c.slug}`)}): ${c.verdict}`),
    "",
    "## Guides",
    ...POSTS.map((p) => `- [${p.title}](${absolute(`/blog/${p.slug}`)}): ${p.answer}`),
    "",
    "## Contact",
    `- Operated by ${LEGAL.legalName} (${LEGAL.companySite}).`,
    `- [Terms](${absolute("/terms")}), [Privacy](${absolute("/privacy")}), [Refunds](${absolute("/refund-policy")}), [Delivery](${absolute("/shipping-policy")})`,
    `- [Free WhatsApp CRM](${absolute("/free-whatsapp-crm")})`,
    `- [Contact and pricing](${absolute("/contact")})`,
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
