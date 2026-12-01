// The Scriwo explainer videos. One place for everything the page, the structured data, the video sitemap and llms.txt say about them,
// so the words stay the same everywhere. Keep this to what the videos show and what is built and tested (docs/website-claims-audit.md,
// "Explainer videos"). The videos are English; there is no Arabic or Hindi version yet, so none is promised.

export type Chapter = { start: number; end: number; title: string; summary: string };

export type VideoAsset = {
  id: "explainer" | "short";
  name: string;
  description: string;
  /** Seconds, from the file itself. */
  seconds: number;
  /** ISO 8601 duration for structured data. */
  iso: string;
  width: number;
  height: number;
  poster: string;
  posterWebp: string;
  /** 1200 × 630 picture for link previews. */
  social: string;
  /** Sources in the order a browser should try them. */
  sources: { src: string; type: string }[];
  captions: string;
  uploaded: string;
};

export const VIDEO_UPLOADED = "2026-12-01";

export const EXPLAINER: VideoAsset = {
  id: "explainer",
  name: "Scriwo in 2½ minutes: one shared WhatsApp inbox your AI assistant can run",
  description:
    "A 2½-minute walkthrough of Scriwo: one shared WhatsApp inbox for a whole team, Riwo the AI assistant that qualifies every enquiry, and how to run the inbox by asking an AI assistant such as Claude or ChatGPT through MCP, set up in three steps. Shown with a property agency, useful for any business whose customers use WhatsApp.",
  seconds: 146,
  iso: "PT2M26S",
  width: 1920,
  height: 1080,
  poster: "/video/scriwo-explainer-poster.jpg",
  posterWebp: "/video/scriwo-explainer-poster.webp",
  social: "/video/scriwo-explainer-og.jpg",
  sources: [
    { src: "/video/scriwo-explainer-720.webm", type: 'video/webm; codecs="vp9, opus"' },
    { src: "/video/scriwo-explainer-1080.mp4", type: "video/mp4" },
  ],
  captions: "/video/scriwo-explainer.en.vtt",
  uploaded: VIDEO_UPLOADED,
};

export const SHORT: VideoAsset = {
  id: "short",
  name: "Scriwo in 45 seconds: run your WhatsApp inbox by asking your AI assistant",
  description:
    "The short, vertical cut for phones and social: 47 enquiries arrive at midnight, Riwo qualifies them, and an AI assistant connected through MCP summarises, replies and assigns in seconds. Connect in three steps.",
  seconds: 44,
  iso: "PT44S",
  width: 720,
  height: 1280,
  poster: "/video/scriwo-vertical-poster.jpg",
  posterWebp: "/video/scriwo-vertical-poster.webp",
  social: "/video/scriwo-vertical-poster.jpg",
  sources: [
    { src: "/video/scriwo-vertical-720.webm", type: 'video/webm; codecs="vp9, opus"' },
    { src: "/video/scriwo-vertical-720.mp4", type: "video/mp4" },
  ],
  captions: "/video/scriwo-vertical.en.vtt",
  uploaded: VIDEO_UPLOADED,
};

export const VIDEOS = [EXPLAINER, SHORT];

/** The MP4 file of a video: the one every browser and crawler can read. */
export const mp4Of = (v: VideoAsset) => (v.sources.find((x) => x.type.startsWith("video/mp4")) as { src: string }).src;

/** The seven scenes of the main video, each with the words spoken in it. */
export const CHAPTERS: Chapter[] = [
  {
    start: 0,
    end: 22,
    title: "The midnight problem",
    summary: "47 buyers and renters message an agency on WhatsApp at midnight. Some reach a busy agent, some are never answered, and by morning the best have gone elsewhere.",
  },
  {
    start: 22,
    end: 39,
    title: "One shared inbox for the whole team",
    summary: "Scriwo puts every consultant's WhatsApp chats in one shared inbox with a simple pipeline for every lead. Each consultant links their own number by scanning a QR code, the way WhatsApp Web works.",
  },
  {
    start: 39,
    end: 64,
    title: "Riwo qualifies every enquiry",
    summary: "Riwo, the built-in AI assistant, welcomes each enquiry and asks buy or rent, area, bedrooms, budget and timeline. It keeps the answers exactly as the buyer said them and hands over to a consultant with a summary. It never states a price or a property's availability, and a buyer can ask for a person at any time.",
  },
  {
    start: 64,
    end: 102,
    title: "Run the inbox by asking your AI assistant",
    summary: "Through MCP, an AI assistant such as Claude or ChatGPT can summarise the buyers waiting for a reply, draft a reply and show it first, send it, assign the chat to a consultant and set a reminder to call tomorrow.",
  },
  {
    start: 102,
    end: 121,
    title: "Connect it in three steps",
    summary: "Open Developers, then AI agents. Make an agent and choose its numbers and permissions. Copy the ready-made setup into your assistant. Then ask.",
  },
  {
    start: 121,
    end: 135,
    title: "You stay in control",
    summary: "Choose Read only, reply, or full inbox control. Set message limits and expiry. Every action the assistant takes is on record, and you can switch it off at any time.",
  },
  {
    start: 135,
    end: 146,
    title: "Start a free trial",
    summary: "Built for property agencies and for any business whose customers live on WhatsApp. Start a free trial at scriwo.com.",
  },
];

/** Answer-first summary: what an answer engine should quote about the video. */
export const VIDEO_ANSWER =
  "Scriwo is one shared WhatsApp inbox for a whole team. Riwo, its built-in AI assistant, qualifies each new enquiry before an agent types a word, and a connected AI assistant such as Claude or ChatGPT can then run the inbox through MCP: summarise waiting chats, draft and send replies, assign chats and set follow-ups. You connect it in three steps, you choose what the assistant may do, and you can switch it off at any time.";

export const VIDEO_FACTS = [
  "Built for property agencies, and for any business whose customers live on WhatsApp.",
  "Each consultant links their own WhatsApp number by scanning a QR code, the way WhatsApp Web works.",
  "Riwo asks the questions, keeps the buyer's answers as written and hands over with a summary. It never states a price or availability.",
  "AI agent access through MCP is included in the Business and Enterprise plans.",
  "Every new account starts with a 14-day free trial of the Growth plan, no card needed.",
];

export const VIDEO_STEPS = [
  "Open Developers, then AI agents, in your Scriwo workspace.",
  "Make an agent, then choose which WhatsApp numbers it can use and what it may do: read only, read and reply, or full inbox control.",
  "Copy the ready-made setup into your AI assistant. Then ask it to summarise the enquiries waiting for a reply.",
];

/** What the examples in the video are, so nobody mistakes them for results. */
export const VIDEO_NOTE =
  "The people, numbers and messages in the video are sample data made for the demonstration, not customer results. Scriwo is independent and not affiliated with WhatsApp or Meta. AI agent access (MCP) is included in the Business and Enterprise plans. Using it with ChatGPT depends on your ChatGPT plan and workspace.";

export const VIDEO_FAQS = [
  {
    q: "Can I run my WhatsApp inbox from an AI assistant like Claude or ChatGPT?",
    a: "Yes, on the Business and Enterprise plans. Scriwo has an MCP server, so an assistant that supports MCP can read your chats, draft and send replies, add notes, assign chats and create follow-up tasks, within the numbers and permissions you choose. Using it with ChatGPT depends on your ChatGPT plan and workspace.",
  },
  {
    q: "What is MCP, in plain words?",
    a: "MCP (Model Context Protocol) is a standard way for an AI assistant to use another product's tools. For Scriwo it means the assistant you already use can work in your WhatsApp inbox, with the access you give it and nothing more.",
  },
  {
    q: "How do I connect an AI assistant to Scriwo?",
    a: "Three steps. Open Developers, then AI agents. Make an agent and choose its numbers and permissions. Copy the ready-made setup into your assistant. An owner or administrator does this once.",
  },
  {
    q: "Can the assistant send messages to my customers without asking me?",
    a: "Only if you allow it. You choose Read only, Read and reply, or Full inbox control for each agent, set message limits and an expiry, and can ask the assistant to show a draft before anything is sent. Starting chats with new numbers needs a separate setting turned on by an owner.",
  },
  {
    q: "Can I see what the assistant did, and stop it?",
    a: "Yes. Every action an agent takes is on record, and you can revoke its access at any time.",
  },
  {
    q: "What does Riwo do in the video?",
    a: "Riwo is Scriwo's built-in AI assistant. On a new enquiry it asks buy or rent, area, bedrooms, budget and timeline, keeps the answers exactly as the buyer said them, and hands over to a consultant with a summary. It does not state a price or availability, and a buyer can ask for a person at any time.",
  },
  {
    q: "Is this only for real estate?",
    a: "No. The video shows a property agency because that is where a slow reply costs the most, but the shared inbox, Riwo and AI agent access work for any business whose customers use WhatsApp.",
  },
  {
    q: "Is Scriwo the official WhatsApp Business API?",
    a: "No. Scriwo works with the WhatsApp numbers your team already uses, linked by scanning a QR code. It is independent and not affiliated with WhatsApp or Meta.",
  },
  {
    q: "Is there an Arabic or Hindi version of the video?",
    a: "Not yet. The video is in English. The Arabic and Hindi pages describe Scriwo in those languages.",
  },
  {
    q: "How do I try it?",
    a: "Start a 14-day free trial of the Growth plan with no card. AI agent access (MCP) is part of the Business and Enterprise plans.",
  },
];

/** `m:ss` for a number of seconds. */
export function clock(total: number): string {
  const m = Math.floor(total / 60);
  const s = Math.floor(total % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
