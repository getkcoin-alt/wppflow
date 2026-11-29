import { resolveEndpoint } from "../../../services/api";

// What the Postman section shows: where the files are, and the same calls as curl for people who do not use Postman.
// The collection itself is made by the server (services/developerApi.js), from the list its tests send to the real API.

export const COLLECTION_PATH = "/api/public/developer/postman-collection.json";
export const ENVIRONMENT_PATH = "/api/public/developer/postman-environment.json";

/** The address Postman imports from (Import, Link) */
export const importUrl = (path: string) => resolveEndpoint(path);
/** The address that makes a browser save the file */
export const downloadUrl = (path: string) => `${resolveEndpoint(path)}?download=1`;

const base = () => resolveEndpoint("/").replace(/\/+$/, "");
const JSON_HEADERS = `-H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json"`;

export type Recipe = "person" | "group" | "file";

/** The calls for one job, as curl. The key and the ids are for the developer to fill in. */
export function curlFor(recipe: Recipe): string {
  const b = base();
  if (recipe === "person")
    return `# 1. Open the chat with the person (nothing is sent yet)
curl -s -X POST ${b}/api/conversations ${JSON_HEADERS} \\
  -d '{"sessionName":"YOUR_NUMBER","phone":"971501234567"}'
# the answer has chat.id

# 2. Send the text into that chat
curl -s -X POST ${b}/api/conversations/CHAT_ID/messages ${JSON_HEADERS} \\
  -d '{"text":"Hello from Scriwo","idempotencyKey":"order-1001-hello"}'`;
  if (recipe === "group")
    return `# 1. Find the group chat (its id is in conversations[].id)
curl -s "${b}/api/conversations?filter=groups&search=Project" \\
  -H "Authorization: Bearer YOUR_API_KEY"

# 2. Send the text into the group
curl -s -X POST ${b}/api/conversations/GROUP_CHAT_ID/messages ${JSON_HEADERS} \\
  -d '{"text":"Hello team","idempotencyKey":"standup-2026-11-30"}'`;
  return `# 1. Say what the file is (size in bytes)
curl -s -X POST ${b}/api/attachments/prepare ${JSON_HEADERS} \\
  -d '{"conversationId":"CHAT_ID","filename":"invoice.pdf","mimeType":"application/pdf","byteSize":120000}'
# the answer has attachmentId and uploadUrl

# 2. Upload the file to uploadUrl (no Scriwo key here)
curl -s -X PUT "UPLOAD_URL" -H "Content-Type: application/pdf" --data-binary @invoice.pdf

# 3. Send it
curl -s -X POST ${b}/api/attachments/ATTACHMENT_ID/send ${JSON_HEADERS} \\
  -d '{"caption":"Your invoice","idempotencyKey":"invoice-1001"}'`;
}

export const RECIPES: { key: Recipe; label: string }[] = [
  { key: "person", label: "Message a person" },
  { key: "group", label: "Message a group" },
  { key: "file", label: "Send a file" },
];

export const STEPS = [
  "Make an API key under API keys. Tick what it may do: chats and messages, contacts, and your numbers.",
  "In Postman choose Import, then Link, and paste the collection address (or import the file you downloaded).",
  "Open the collection's Variables tab and paste your key into apiKey.",
  "Run Start here, then List my WhatsApp numbers. It fills in the number to send from.",
  "Set phone, then run Send a message to a person, step 1 and step 2.",
];

export const INSIDE = [
  ["Start here", "Your WhatsApp numbers and whether they are connected"],
  ["Send a message to a person", "Open the chat with a number, then send, quote or reply"],
  ["Send a message to a group", "Find a group, send into it, or create a new group"],
  ["Send a picture, video, audio or document", "Prepare, upload and send a file"],
  ["Read chats and messages", "Chats, messages, search, mark as read, delete"],
  ["Contacts", "List, look up, create, change and delete"],
  ["Labels", "List, create and put labels on contacts"],
] as const;
