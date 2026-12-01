import { track as vercelTrack } from "@vercel/analytics";

// Conversion events, named the same everywhere so reports line up:
// trial_click, demo_click (white-label partners only), plan_choose, whatsapp_click, contact_submit, checkout_start, checkout_paid,
// login_click, and for the explainer videos: video_play, video_progress (25, 50 and 75 percent) and video_complete.
export type EventName =
  | "trial_click" | "demo_click" | "plan_choose" | "whatsapp_click" | "contact_submit" | "checkout_start" | "checkout_paid"
  | "login_click" | "video_play" | "video_progress" | "video_complete";
export type EventData = Record<string, string | number | boolean | null>;

export function track(name: EventName, data: EventData = {}) {
  try {
    vercelTrack(name, data);
  } catch {
    // Analytics must never break the page.
  }
  const w = window as unknown as { clarity?: (...args: unknown[]) => void; gtag?: (...args: unknown[]) => void };
  // Each tool in its own guard: one that fails to load must not stop the others from hearing about the event.
  try {
    w.clarity?.("event", name);
  } catch {}
  try {
    w.gtag?.("event", name, data);
  } catch {}
}

// Visitor's choice about Google cookies (Analytics and Ads measurement). Stored only in their browser.
export const CONSENT_KEY = "scriwo_cookie_consent";
export type Consent = "granted" | "denied";

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {}
  try {
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    w.gtag?.("consent", "update", {
      analytics_storage: choice,
      ad_storage: choice,
      ad_user_data: choice,
      ad_personalization: choice,
    });
  } catch {}
}

/** Attributes for a link that should count as a conversion click. */
export const trackAttrs = (name: EventName, data: Record<string, string> = {}) => ({
  "data-track": name,
  ...Object.fromEntries(Object.entries(data).map(([k, v]) => [`data-track-${k}`, v])),
});
