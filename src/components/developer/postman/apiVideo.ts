// The two-minute video that explains the API in simple words. The files are in public/videos; the tools that make them are in
// tools/explainer-video (the narration is narration.json there, and the transcript below must say the same: a test compares them).

export const API_VIDEO = {
  title: "How the Scriwo API works",
  minutes: "2 minutes",
  duration: 124,
  poster: "/videos/scriwo-api-explained.jpg",
  sources: [
    { src: "/videos/scriwo-api-explained.webm", type: "video/webm" },
    { src: "/videos/scriwo-api-explained.mp4", type: "video/mp4" },
  ],
} as const;

/** Where each part starts, in seconds, so a person can jump to the part they need */
export const CHAPTERS: { title: string; at: number }[] = [
  { title: "Welcome", at: 0 },
  { title: "The idea", at: 15 },
  { title: "1 · Make a key", at: 28 },
  { title: "2 · Find your number", at: 46 },
  { title: "3 · Send to a person", at: 56 },
  { title: "Send to a group", at: 75 },
  { title: "More you can do", at: 86 },
  { title: "Simple rules", at: 94 },
  { title: "Get started", at: 109 },
];

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** What the video says, for people who would rather read it (the same words as the captions) */
export const TRANSCRIPT: string[] = [
  "Welcome to Scriwo.",
  "In this short video, you will see how the Scriwo API works, step by step.",
  "An API lets your own software send WhatsApp messages and read your chats, without anyone typing.",
  "Here is the idea in one picture.",
  "Your software, like a shop website or an app, sends a small request to Scriwo.",
  "Scriwo sends the message on WhatsApp, and tells you what happened.",
  "Step one. Make an API key.",
  "In your dashboard, open Developers, then API keys, and choose what the key may do.",
  "The key is shown only once, so copy it and keep it safe.",
  "It works like a password. Never share it in public.",
  "Step two. Find the WhatsApp number you want to send from.",
  "Ask Scriwo for your numbers. Each number has a name, and it should say connected.",
  "Step three. Send a message to a person.",
  "First, open the chat with their phone number. Use the country code, and digits only.",
  "Then send your text into that chat.",
  "Add a unique key to every message. If you send the same key twice, the message goes only once.",
  "Sending to a group is just as easy.",
  "Search for the group by its name, and take its chat ID.",
  "Then send your text into that chat, the same way.",
  "You can also send pictures and documents, read your chats, search messages, and manage your contacts and labels.",
  "A few simple rules.",
  "You can send up to 60 messages a minute.",
  "Only message people who expect to hear from you.",
  "And if a message shows uncertain, check that your number is connected before you send it again.",
  "To get started, open Developers, then API docs.",
  "Download the Postman collection, paste your key, and send your first message in a few minutes.",
  "Thank you for using Scriwo."
];
