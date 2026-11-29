import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, within, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

const api = vi.hoisted(() => ({ apiGet: vi.fn() }));
vi.mock("../services/api", async (original) => ({ ...(await original<typeof import("../services/api")>()), ...api }));
import { DeveloperGuide } from "../components/developer/DeveloperGuide";
import { docsUrl } from "../components/developer/postman/ShareDocsCard";
import { filterFolders, richText, type Reference } from "../components/developer/postman/reference";

const REF: Reference = {
  title: "Scriwo API",
  baseUrl: "https://api.example.test",
  collectionUrl: "https://api.example.test/api/public/developer/postman-collection.json",
  environmentUrl: "https://api.example.test/api/public/developer/postman-environment.json",
  authentication: { header: "Authorization: Bearer YOUR_API_KEY", text: "Make a key." },
  scopes: [{ key: "inbox", text: "Read and send messages" }, { key: "contacts", text: "Contacts and labels" }],
  conventions: ["Every send needs an idempotencyKey.", "At most 60 messages a minute per company."],
  errors: [{ status: 401, text: "The key is missing, wrong or revoked." }, { status: 429, text: "Too many messages in a minute." }],
  folders: [
    {
      name: "2. Send a message to a person",
      id: "send-person",
      description: "Two calls: **open the chat**, then send.",
      requests: [
        { name: "2. Send a text message", id: "send-text", method: "POST", path: "/api/conversations/{conversationId}/messages", scope: "inbox", description: "Sends a text. `idempotencyKey` is **required**.", query: [], body: { text: "Hello", idempotencyKey: "order-1001" }, curl: 'curl -X POST "https://api.example.test/api/conversations/CHAT_ID/messages"', response: { status: 201, body: { status: "success", duplicate: false } } },
      ],
    },
    {
      name: "6. Contacts",
      id: "contacts",
      description: "Needs the contacts scope.",
      requests: [
        { name: "List contacts", id: "list-contacts", method: "GET", path: "/api/contacts", scope: "contacts", description: "Contacts in pages.", query: [{ key: "limit", value: "100", description: "", optional: false }, { key: "search", value: "", description: "Part of a name", optional: true }], body: null, curl: 'curl "https://api.example.test/api/contacts"', response: { status: 200, body: { status: "success", contacts: [] } } },
        { name: "Delete a contact", id: "delete-contact", method: "DELETE", path: "/api/contacts/{contactId}", scope: "contacts", description: "Deletes.", query: [], body: null, curl: 'curl -X DELETE "https://api.example.test/api/contacts/CONTACT_ID"', response: { status: 200, body: null } },
      ],
    },
  ],
};

beforeEach(() => api.apiGet.mockResolvedValue(REF));
afterEach(() => {
  cleanup();
  for (const f of Object.values(api)) f.mockReset();
});

const tab = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DeveloperGuide canManage activeDevTab="sdks" onSelectDevTab={() => {}} />
    </QueryClientProvider>,
  );

describe("the API docs in the dashboard", () => {
  it("has a link to a public docs page to share, to open and to copy", () => {
    tab();
    const card = within(screen.getByRole("region", { name: "Share the API docs" }));
    expect(card.getByLabelText("Docs address").textContent).toBe(docsUrl());
    expect(docsUrl()).toMatch(/^https?:\/\/[^/]+\/docs$/);
    const open = card.getByRole("link", { name: /Open the docs/ });
    expect(open.getAttribute("href")).toBe(docsUrl());
    expect(open.getAttribute("target")).toBe("_blank");
    expect(open.getAttribute("rel")).toContain("noopener");
    expect(card.getByRole("button", { name: /Copy link/ })).toBeDefined();
    expect(card.getByText(/never shows your key or your data/)).toBeDefined();
  });

  it("reads the reference from the server's public list, and shows how to start, the scopes, the conventions and the errors", async () => {
    tab();
    const ref = within(await screen.findByRole("region", { name: "API reference" }));
    expect(api.apiGet).toHaveBeenCalledWith("/api/public/developer/api-reference.json");
    expect(ref.getByText("Authorization: Bearer YOUR_API_KEY")).toBeDefined();
    expect(within(ref.getByRole("list", { name: "Key scopes" })).getAllByRole("listitem").length).toBe(2);
    expect(within(ref.getByRole("list", { name: "Good to know" })).getByText(/Every send needs an idempotencyKey/)).toBeDefined();
    expect(within(ref.getByRole("list", { name: "Errors" })).getByText(/missing, wrong or revoked/)).toBeDefined();
  });

  it("lists every request under its folder, and opens one to show its body, a curl and the answer", async () => {
    tab();
    const ref = within(await screen.findByRole("region", { name: "API reference" }));
    const folder = within(ref.getByRole("group", { name: "2. Send a message to a person" }));
    const row = folder.getByText("2. Send a text message").closest("details") as HTMLDetailsElement;
    expect(row.open).toBe(false);
    expect(within(row).getByText("POST")).toBeDefined();
    expect(within(row).getByText("/api/conversations/{conversationId}/messages")).toBeDefined();
    expect(within(row).getByText("key scope: inbox")).toBeDefined();
    fireEvent.click(within(row).getByText("2. Send a text message"));
    row.open = true;
    expect(JSON.parse(within(row).getByLabelText("2. Send a text message body").textContent!)).toEqual({ text: "Hello", idempotencyKey: "order-1001" });
    expect(within(row).getByLabelText("2. Send a text message example").textContent).toContain("CHAT_ID");
    expect(within(row).getByLabelText("2. Send a text message response").textContent).toContain('"duplicate": false');
    expect(within(row).getByText("201")).toBeDefined();
    // descriptions are shown as text, with code and bold marked, never as markup
    expect(within(row).getByText("idempotencyKey").tagName).toBe("CODE");
    expect(within(row).getByText("required").tagName).toBe("STRONG");
  });

  it("shows the query, marks optional parts, and says when an answer has no body", async () => {
    tab();
    const ref = within(await screen.findByRole("region", { name: "API reference" }));
    const q = within(ref.getByRole("list", { name: "Query for List contacts" }));
    expect(q.getAllByRole("listitem").length).toBe(2);
    expect(q.getByText("(optional)")).toBeDefined();
    const del = ref.getByText("Delete a contact").closest("details") as HTMLDetailsElement;
    expect(within(del).getByText("An empty body.")).toBeDefined();
  });

  it("can be searched by name, address, method or scope", async () => {
    tab();
    const ref = within(await screen.findByRole("region", { name: "API reference" }));
    const box = ref.getByLabelText("Search the API");
    fireEvent.change(box, { target: { value: "contact" } });
    expect(ref.queryByText("2. Send a text message")).toBeNull();
    expect(ref.getByText("List contacts")).toBeDefined();
    expect(ref.queryByRole("group", { name: "2. Send a message to a person" })).toBeNull();
    fireEvent.change(box, { target: { value: "delete contacts" } });
    expect(ref.getByText("Delete a contact")).toBeDefined();
    expect(ref.queryByText("List contacts")).toBeNull();
    fireEvent.change(box, { target: { value: "nothing like this" } });
    expect(ref.getByText(/Nothing matches “nothing like this”/)).toBeDefined();
  });

  it("says when the reference cannot be loaded", async () => {
    api.apiGet.mockRejectedValue(new Error("The server did not answer."));
    tab();
    expect((await screen.findByRole("alert")).textContent).toContain("The server did not answer.");
  });
});

describe("the helpers", () => {
  it("filters requests by every word and drops empty folders", () => {
    expect(filterFolders(REF.folders, "").length).toBe(2);
    expect(filterFolders(REF.folders, "post inbox").map((f) => f.requests.length)).toEqual([1]);
    expect(filterFolders(REF.folders, "GET /api/contacts").map((f) => f.name)).toEqual(["6. Contacts"]);
    expect(filterFolders(REF.folders, "zzz")).toEqual([]);
  });

  it("splits a description into paragraphs of text, code and bold", () => {
    expect(richText("Open `phone` then **send**.\n\nSecond.")).toEqual([
      [{ kind: "text", value: "Open " }, { kind: "code", value: "phone" }, { kind: "text", value: " then " }, { kind: "bold", value: "send" }, { kind: "text", value: "." }],
      [{ kind: "text", value: "Second." }],
    ]);
    expect(richText("<script>alert(1)</script>")).toEqual([[{ kind: "text", value: "<script>alert(1)</script>" }]]);
  });
});
