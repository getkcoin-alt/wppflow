import { SITE, absolute } from "./site";
import type { Faq } from "@/content/faqs";
import { PLANS, type Plan } from "@/content/plans";
import { LEGAL } from "./legal";
import { CHAPTERS, EXPLAINER, VIDEO_ANSWER, mp4Of, type VideoAsset } from "@/content/video";

export const organization = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": absolute("/#organization"),
  name: SITE.name,
  url: SITE.url,
  logo: absolute("/brand/scriwo-mark-512.png"),
  image: absolute("/brand/riwo-chats.webp"),
  description: SITE.description,
  parentOrganization: { "@type": "Organization", name: LEGAL.legalName, url: LEGAL.companySite },
  ...(LEGAL.supportEmail ? { email: LEGAL.supportEmail } : {}),
  ...(LEGAL.registeredAddress ? { address: { "@type": "PostalAddress", streetAddress: "488, Pandit Plaza, Sector-9, Savina", addressLocality: "Udaipur", addressRegion: "Rajasthan", postalCode: "313001", addressCountry: "IN" } } : {}),
  legalName: LEGAL.legalName,
  ...(LEGAL.cin ? { identifier: [{ "@type": "PropertyValue", propertyID: "CIN", value: LEGAL.cin }, { "@type": "PropertyValue", propertyID: "GSTIN", value: LEGAL.gstin }] } : {}),
  slogan: "Every WhatsApp chat your team has, in one calm place.",
  knowsAbout: ["WhatsApp CRM", "Shared WhatsApp inbox", "WhatsApp team inbox", "WhatsApp broadcast", "WhatsApp automation", "AI reply assistant", "Customer support on WhatsApp"],
  areaServed: [
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "India" },
  ],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    url: absolute("/contact"),
    telephone: "+91-9119112999",
    availableLanguage: ["English"],
    areaServed: ["AE", "IN"],
  },
});

export const website = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": absolute("/#website"),
  name: SITE.name,
  url: SITE.url,
  publisher: { "@id": absolute("/#organization") },
  inLanguage: ["en", "ar", "hi"],
});

export const softwareApplication = (plans: Plan[] = PLANS) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE.name,
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Customer relationship management",
  operatingSystem: "Web browser",
  url: SITE.url,
  description: SITE.description,
  publisher: { "@id": absolute("/#organization") },
  offers: (["AED", "INR"] as const).map((cur) => {
    const prices = plans.map((p) => p.price[cur]).filter((n): n is number => n !== null);
    return {
      "@type": "AggregateOffer",
      priceCurrency: cur,
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      url: absolute("/pricing"),
    };
  }),
  featureList: [
    "Shared WhatsApp inbox", "Chat assignment", "Private notes", "@mentions", "Broadcasts to opted-in contacts",
    "Keyword automations", "Audit log", "Scoped API keys", "Signed webhooks", "CSV import and export",
    "AI reply assistant (Riwo)", "AI sales assistant", "Optional Autopilot for saved replies", "Sales pipeline", "Reply-time reports",
    "Fair assignment of new chats", "White-label partnerships",
  ],
});

export const faqPage = (faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
});

export const howTo = (name: string, steps: string[]) => ({
  "@context": "https://schema.org",
  "@type": "HowTo",
  name,
  step: steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
});

export const speakable = (path: string, selectors: string[]) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  url: absolute(path),
  speakable: { "@type": "SpeakableSpecification", cssSelector: selectors },
});

const PAGE_FOR_VIDEO = "/video";

/** What the video says, as one block of text for search and answer engines. */
export const videoTranscript = () => CHAPTERS.map((c) => `${c.title}. ${c.summary}`).join(" ");

/**
 * A video on this site. The main video lists its chapters as clips so a search result can link to the part that answers the
 * question; every video points at its file, thumbnail, captions and the page that explains it.
 */
export const videoObject = (v: VideoAsset, opts: { pageUrl?: string; chapters?: boolean } = {}) => {
  const page = opts.pageUrl ?? absolute(PAGE_FOR_VIDEO);
  const isMain = v.id === EXPLAINER.id;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${absolute(PAGE_FOR_VIDEO)}#${v.id}`,
    name: v.name,
    description: v.description,
    thumbnailUrl: [absolute(v.poster), absolute(v.posterWebp)],
    uploadDate: v.uploaded,
    duration: v.iso,
    contentUrl: absolute(mp4Of(v)),
    url: page,
    inLanguage: "en",
    isFamilyFriendly: true,
    width: v.width,
    height: v.height,
    encodingFormat: "video/mp4",
    publisher: { "@id": absolute("/#organization") },
    about: [
      { "@type": "SoftwareApplication", name: SITE.name, url: SITE.url },
      { "@type": "Thing", name: "Model Context Protocol (MCP)", url: "https://modelcontextprotocol.io" },
      { "@type": "Thing", name: "Shared WhatsApp inbox" },
    ],
    keywords: "shared WhatsApp inbox, WhatsApp CRM, AI assistant, MCP, Claude, ChatGPT, real estate WhatsApp, property agency CRM, Riwo",
    transcript: isMain ? `${VIDEO_ANSWER} ${videoTranscript()}` : v.description,
    caption: { "@type": "MediaObject", encodingFormat: "text/vtt", contentUrl: absolute(v.captions), inLanguage: "en" },
    ...(isMain && opts.chapters !== false
      ? {
          hasPart: CHAPTERS.map((c) => ({
            "@type": "Clip",
            name: c.title,
            startOffset: c.start,
            endOffset: c.end,
            url: `${page}#t=${c.start}`,
          })),
        }
      : {}),
  };
};
