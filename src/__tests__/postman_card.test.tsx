import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

const api = vi.hoisted(() => ({ apiGet: vi.fn(), apiPost: vi.fn(), apiDelete: vi.fn() }));
vi.mock("../services/api", async (original) => ({ ...(await original<typeof import("../services/api")>()), ...api }));
import { DeveloperGuide } from "../components/developer/DeveloperGuide";
import { COLLECTION_PATH, ENVIRONMENT_PATH, INSIDE, STEPS, curlFor, downloadUrl, importUrl } from "../components/developer/postman/postman";

beforeEach(() => {
  api.apiGet.mockResolvedValue({ keys: [] });
  api.apiPost.mockResolvedValue({ key: "wpp_secret", id: "k1" });
});
afterEach(() => {
  cleanup();
  for (const f of Object.values(api)) f.mockReset();
});

const guide = (tab: "sdks" | "keys", props: Partial<React.ComponentProps<typeof DeveloperGuide>> = {}) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DeveloperGuide canManage activeDevTab={tab} onSelectDevTab={() => {}} {...props} />
    </QueryClientProvider>,
  );

describe("the Postman collection in the Developers panel", () => {
  it("offers the collection and the environment to download, and the collection address to import by link", () => {
    guide("sdks");
    const card = within(screen.getByRole("region", { name: "Postman collection" }));
    expect(card.getByRole("link", { name: /Download collection/ }).getAttribute("href")).toBe(`${importUrl(COLLECTION_PATH)}?download=1`);
    expect(card.getByRole("link", { name: /Download environment/ }).getAttribute("href")).toBe(`${importUrl(ENVIRONMENT_PATH)}?download=1`);
    expect(card.getByLabelText("Collection address").textContent).toBe(importUrl(COLLECTION_PATH));
    expect(importUrl(COLLECTION_PATH)).toMatch(/^https?:\/\/.+\/api\/public\/developer\/postman-collection\.json$/);
    expect(downloadUrl(COLLECTION_PATH).endsWith("?download=1")).toBe(true);
    expect(card.getByText(/holds no key and no data of yours/)).toBeDefined();
  });

  it("says how to start in order, and what is inside", () => {
    guide("sdks");
    const card = within(screen.getByRole("region", { name: "Postman collection" }));
    expect(within(card.getByRole("list", { name: "Steps" })).getAllByRole("listitem").map((l) => l.textContent)).toEqual(STEPS);
    expect(within(card.getByRole("list", { name: "Folders in the collection" })).getAllByRole("listitem").length).toBe(INSIDE.length);
    for (const folder of ["Send a message to a person", "Send a message to a group", "Contacts"]) expect(card.getByText(folder)).toBeDefined();
  });

  it("shows the same calls as curl for a person, a group and a file, with the key and ids left to fill in", () => {
    guide("sdks");
    const card = within(screen.getByRole("region", { name: "Postman collection" }));
    const person = card.getByLabelText("curl: Message a person").textContent!;
    expect(person).toContain("/api/conversations ");
    expect(person).toContain("/api/conversations/CHAT_ID/messages");
    expect(person).toContain("idempotencyKey");
    expect(person).toContain("Bearer YOUR_API_KEY");
    fireEvent.click(card.getByRole("tab", { name: "Message a group" }));
    const group = card.getByLabelText("curl: Message a group").textContent!;
    expect(group).toContain("filter=groups");
    expect(group).toContain("/api/conversations/GROUP_CHAT_ID/messages");
    fireEvent.click(card.getByRole("tab", { name: "Send a file" }));
    const file = card.getByLabelText("curl: Send a file").textContent!;
    expect(file).toContain("/api/attachments/prepare");
    expect(file).toContain("/api/attachments/ATTACHMENT_ID/send");
    expect(file).toContain("--data-binary");
    for (const r of ["person", "group", "file"] as const) expect(curlFor(r)).not.toMatch(/wpp_[a-f0-9]{8}/);
  });

  it("takes a manager to the keys tab to make a key; an employee is not offered it", () => {
    const open = vi.fn();
    const { unmount } = guide("sdks", { onSelectDevTab: open });
    fireEvent.click(screen.getByRole("button", { name: /Make an API key/ }));
    expect(open).toHaveBeenCalledWith("keys");
    unmount();
    guide("sdks", { canManage: false });
    expect(screen.queryByRole("button", { name: /Make an API key/ })).toBeNull();
  });
});

describe("making an API key with what it may do", () => {
  it("starts with chats and numbers ticked, the two a first message needs, and sends what is ticked", async () => {
    guide("keys");
    const box = (name: RegExp) => screen.getByRole("checkbox", { name }) as HTMLInputElement;
    expect(box(/Chats and messages/).checked).toBe(true);
    expect(box(/Your WhatsApp numbers/).checked).toBe(true);
    expect(box(/Contacts and labels/).checked).toBe(false);
    fireEvent.click(box(/Contacts and labels/));
    fireEvent.change(screen.getByLabelText("Key name"), { target: { value: "Postman" } });
    fireEvent.click(screen.getByRole("button", { name: "Create key" }));
    await waitFor(() => expect(api.apiPost).toHaveBeenCalledWith("/api/workspace/keys", { name: "Postman", scopes: ["inbox", "sessions", "contacts"] }));
    expect(await screen.findByText("wpp_secret")).toBeDefined();
  });

  it("will not make a key that may do nothing, and says so", async () => {
    guide("keys");
    fireEvent.click(screen.getByRole("checkbox", { name: /Chats and messages/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Your WhatsApp numbers/ }));
    fireEvent.change(screen.getByLabelText("Key name"), { target: { value: "Nothing" } });
    fireEvent.click(screen.getByRole("button", { name: "Create key" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Choose at least one thing the key may do.");
    expect(api.apiPost).not.toHaveBeenCalled();
  });
});
