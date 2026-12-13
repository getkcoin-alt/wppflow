import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { POSTS, guidesFor } from "@/content/blog";
import { industryBySlug } from "@/content/industries";

const NEW = ["whatsapp-for-real-estate-agents", "real-estate-agent-leaves-whatsapp-clients", "real-estate-whatsapp-inbox-claude-chatgpt"];
const text = (o: unknown) => JSON.stringify(o).toLowerCase();

describe("real estate content push", () => {
  it("publishes the new guides for the real-estate industry", () => {
    for (const slug of NEW) {
      const p = POSTS.find((x) => x.slug === slug);
      expect(p, slug).toBeDefined();
      expect(p!.industries).toContain("real-estate");
      expect(p!.description.length).toBeLessThanOrEqual(200);
      expect(p!.answer.length).toBeGreaterThan(200);
    }
    expect(guidesFor({ industry: "real-estate" }).slice(0, 3).map((p) => p.slug).sort()).toEqual([...NEW].sort());
  });

  it("keeps guide titles and keywords unique", () => {
    expect(new Set(POSTS.map((p) => p.title.toLowerCase())).size).toBe(POSTS.length);
    expect(new Set(POSTS.map((p) => p.keyword.toLowerCase())).size).toBe(POSTS.length);
  });

  it("stays within what is built", () => {
    const all = text([NEW.map((s) => POSTS.find((p) => p.slug === s)), industryBySlug("real-estate")]);
    for (const banned of ["100%", "guarantee", "calendar sync", "official whatsapp api", "automatic confirmation"]) expect(all).not.toContain(banned);
    // Property Finder or Bayut import and MCP limits are stated as limits, not features
    expect(all).toContain("not yet");
    const mcp = text(POSTS.find((p) => p.slug === "real-estate-whatsapp-inbox-claude-chatgpt"));
    expect(mcp).toContain("business and enterprise");
    const leave = text(POSTS.find((p) => p.slug === "real-estate-agent-leaves-whatsapp-clients"));
    expect(leave).toContain("replies cannot");
  });

  it("targets 'WhatsApp CRM for real estate' on the industry page", () => {
    const i = industryBySlug("real-estate")!;
    expect(i.keyword).toBe("WhatsApp CRM for real estate");
    expect(i.metaDescription!.toLowerCase()).toContain("whatsapp crm for real estate");
    expect(i.metaDescription!.length).toBeLessThanOrEqual(170);
    expect(i.faqs!.length).toBeGreaterThanOrEqual(5);
    expect(i.next!.map((n) => n.href)).toEqual(expect.arrayContaining(["/homes", "/video"]));
    const page = readFileSync("src/app/industries/[slug]/page.tsx", "utf8");
    expect(page).toContain("faqPage(i.faqs)");
  });

  it("links the guides from Scriwo Homes", () => {
    const homes = readFileSync("src/app/homes/page.tsx", "utf8");
    expect(homes).toContain('guidesFor({ industry: "real-estate" })');
    expect(homes).toContain("WhatsApp CRM for Real Estate Agencies");
  });
});
