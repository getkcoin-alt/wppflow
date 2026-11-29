// The API reference the server publishes (GET /api/public/developer/api-reference.json), and the small helpers the dashboard needs to show it.

export type RefRequest = {
  name: string;
  id: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  scope: string | null;
  description: string;
  query: { key: string; value: string; description: string; optional: boolean }[];
  body: unknown;
  curl: string;
  response: { status: number; body: unknown } | null;
};
export type RefFolder = { name: string; id: string; description: string; requests: RefRequest[] };
export type Reference = {
  title: string;
  baseUrl: string;
  collectionUrl: string;
  environmentUrl: string;
  authentication: { header: string; text: string };
  scopes: { key: string; text: string }[];
  conventions: string[];
  errors: { status: number; text: string }[];
  folders: RefFolder[];
};

/** Only the requests whose name, address, method or scope contain every word typed; folders with none are left out. */
export function filterFolders(folders: RefFolder[], term: string): RefFolder[] {
  const words = term.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return folders;
  return folders
    .map((f) => ({ ...f, requests: f.requests.filter((r) => words.every((w) => `${r.name} ${r.method} ${r.path} ${r.scope || ""}`.toLowerCase().includes(w))) }))
    .filter((f) => f.requests.length);
}

export type Piece = { kind: "text" | "code" | "bold"; value: string };
/** The few bits of markdown the descriptions use (`code` and **bold**), as pieces to show: nothing is ever put in the page as HTML. */
export function richText(text: string): Piece[][] {
  return text
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map((paragraph) => {
      const pieces: Piece[] = [];
      const re = /`([^`]+)`|\*\*([^*]+)\*\*/g;
      let last = 0;
      for (const m of paragraph.matchAll(re)) {
        if (m.index! > last) pieces.push({ kind: "text", value: paragraph.slice(last, m.index) });
        pieces.push(m[1] !== undefined ? { kind: "code", value: m[1] } : { kind: "bold", value: m[2] });
        last = m.index! + m[0].length;
      }
      if (last < paragraph.length) pieces.push({ kind: "text", value: paragraph.slice(last) });
      return pieces;
    });
}

export const METHOD_TONE: Record<RefRequest["method"], string> = {
  GET: "bg-[#1c6fd1]",
  POST: "bg-[#0f7b57]",
  PUT: "bg-[#b26a00]",
  PATCH: "bg-[#7a4bd6]",
  DELETE: "bg-[#c0362c]",
};
