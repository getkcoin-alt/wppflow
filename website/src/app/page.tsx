import type { Metadata } from "next";
import Link from "next/link";
import { LANGUAGE_ALTERNATES } from "@/content/locales";
import { ArrowRight, Sparkle, ShieldCheck, Gauge, Users, Sparkles, KeyRound, RotateCcw, Sunrise, Zap, Briefcase, UserRoundCheck, Handshake } from "lucide-react";
import { Container, SectionTitle, FaqList, CtaBand, LinkCard, CheckList } from "@/components/ui";
import { InboxMock } from "@/components/InboxMock";
import { VideoShowcase } from "@/components/VideoShowcase";
import { PlaneTrail, Ribbon } from "@/components/Motion";
import { RIWO, RIWO_ACTIONS } from "@/content/riwo";
import { JsonLd } from "@/components/JsonLd";
import { FEATURES } from "@/content/features";
import { INDUSTRIES } from "@/content/industries";
import { CITIES } from "@/content/cities";
import { GENERAL_FAQS } from "@/content/faqs";
import { faqPage, softwareApplication, speakable } from "@/lib/jsonld";
import { cheapestPaid, getCatalogue } from "@/lib/catalogue";
import { formatMoney } from "@/lib/money";
import { SITE } from "@/lib/site";
import { trackAttrs } from "@/lib/analytics";
import { TRIAL_LABEL, trialUrl } from "@/lib/signup";
import { CASE_STUDIES } from "@/content/caseStudies";
import { OTP_LIMITS } from "@/content/otp";

const AI_FIRST = [
  { icon: Sunrise, title: "Today: open it, and the work is prepared", body: "Waiting chats come first, each with the customer's mood, a one-line summary and a reply Riwo has already drafted. Read it, tap send.", href: "/features/ai-today-home" },
  { icon: Briefcase, title: "A sales assistant for new customers", body: "Riwo asks your questions, keeps the answers and, when someone asks for pricing or a proposal, sends your formal message, hands the chat to an executive and adds them to your pipeline.", href: "/features/ai-sales-assistant" },
  { icon: Zap, title: "Autopilot for the safe replies", body: "Optional. Riwo answers with your own saved replies, word for word, in cases that are safe to automate, and every action can be undone.", href: "/features/riwo-autopilot" },
  { icon: UserRoundCheck, title: "Honest, with a person on call", body: "Automated replies say so, a customer can write \"human\" at any time, and pricing is always handled by your team.", href: "/features/ai-handoff-and-disclosure" },
];

const PILLARS = [
  { icon: Users, title: "Built for companies with staff", body: "Create your company online with Google or email, then invite the team. Invited teammates set their own passwords from single-use links. Each person links their own number. Owners see everything; staff see their own chats plus any assigned to them. The server enforces it." },
  { icon: Gauge, title: "Feels like WhatsApp itself", body: "Messages appear live with no refresh, gaps are caught up automatically, and a chat loads its history when you open it. When something fails, Scriwo tells you why." },
  { icon: Sparkles, title: "Real teamwork", body: "Assign and resolve chats, leave private notes the customer never sees, and @mention teammates. In-app and desktop alerts, plus an alert when a phone goes offline." },
  { icon: ShieldCheck, title: "Safe by default", body: "Roles, per-company number limits, suspend, an audit log, scoped API keys and signed webhooks. Passwords are never emailed, only single-use links." },
  { icon: KeyRound, title: "Numbers look after themselves", body: "Removing a number unlinks it from the phone and deletes its saved login. Leftover browsers are cleaned up automatically." },
  { icon: RotateCcw, title: "Engineering discipline", body: `${SITE.facts.backendSuites} backend test suites and ${SITE.facts.frontendTests} frontend tests. Deploys check health and roll back on their own, and the database is backed up before any change.` },
];

export const metadata: Metadata = {
  alternates: { canonical: "/", languages: LANGUAGE_ALTERNATES },
};

// The starting prices come from the product and are looked at again every five minutes.
export const revalidate = 300;

export default async function Home() {
  const catalogue = await getCatalogue();
  const plain = (s: string) => s.replace(/\s/g, " ");
  const from = `${plain(formatMoney(cheapestPaid(catalogue, "AED") ?? 299, "AED"))} / ${plain(formatMoney(cheapestPaid(catalogue, "INR") ?? 2499, "INR"))}`;
  return (
    <>
      <JsonLd data={[softwareApplication(catalogue.plans), faqPage(GENERAL_FAQS), speakable("/", ["[data-speakable]"])]} />

      <section className="hero-glow overflow-hidden">
        <PlaneTrail />
        <Container className="grid items-center gap-14 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="eyebrow rise">For teams in the UAE and India</p>
            <h1 className="rise-2 mt-5 text-[2.5rem] leading-[1.05] sm:text-[3.25rem] lg:text-[3.6rem]">
              Every WhatsApp chat your team has, <span className="gold-text">in one calm place.</span>
            </h1>
            <p data-speakable className="rise-3 mt-6 max-w-xl text-lg leading-relaxed text-fg-2">
              Scriwo is the shared WhatsApp inbox and CRM for companies with staff. Each teammate links their own number, owners see every conversation, and the team assigns, notes and resolves chats together. Riwo, the built-in AI, prepares replies, qualifies new customers and hands pricing to a person.
            </p>
            <div className="rise-3 mt-8 flex flex-wrap gap-3">
              <a href={trialUrl()} {...trackAttrs("trial_click", { place: "home-hero" })} className="btn-primary">{TRIAL_LABEL} <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
              <Link href="/pricing" className="btn-ghost">See plans</Link>
            </div>
            <ul className="rise-3 mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-3">
              <li>Works with the numbers you already use</li>
              <li>No training needed</li>
              <li>Free for 1 number · teams from {from}</li>
            </ul>
          </div>
          <div className="relative">
            <InboxMock />
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative mascot */}
            <img src="/brand/riwo-hold.webp" alt="" width={150} height={150} aria-hidden="true" className="float-slow pointer-events-none absolute -bottom-10 -left-8 hidden w-36 rounded-full shadow-pop ring-4 ring-surface sm:block" />
          </div>
        </Container>
        <Ribbon />
      </section>

      <VideoShowcase
        place="home"
        eyebrow="Watch · 2½ minutes"
        title="One shared inbox, with an AI assistant that can run it"
        body="See how a team answers every WhatsApp enquiry from one inbox, how Riwo qualifies each one, and how Claude, ChatGPT or another MCP assistant can summarise, reply and assign, in three steps and with you in control."
        className="mt-8"
      />

      <Container className="mt-8">
        <SectionTitle eyebrow="Why teams switch" title="WhatsApp, finally organised for a whole company" intro="The WhatsApp Business app is built for one person. Scriwo is built for the moment a second, fifth or fiftieth person starts answering customers." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card lift p-6">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand"><Icon className="h-5 w-5" aria-hidden="true" /></div>
              <h3 className="text-lg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-2">{body}</p>
            </div>
          ))}
        </div>
      </Container>

      <Container className="mt-24">
        <SectionTitle eyebrow="AI that does the work" title="Less typing, faster answers, nothing risky sent" intro="Riwo prepares the work and your team stays in charge. Anything that sends by itself is optional, limited, and labelled." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {AI_FIRST.map(({ icon: Icon, title, body, href }) => (
            <LinkCard key={title} href={href} title={title} body={body} icon={<Icon className="h-5 w-5" aria-hidden="true" />} />
          ))}
        </div>
      </Container>

      <section className="mt-24 bg-surface-2/60 py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div data-reveal className="relative mx-auto w-full max-w-md">
            <div aria-hidden="true" className="absolute inset-6 rounded-full bg-gold/20 blur-3xl" />
            {/* eslint-disable-next-line @next/next/no-img-element -- illustration */}
            <img src="/brand/riwo-chats.webp" alt="Riwo, the Scriwo AI assistant, sorting WhatsApp messages" width={800} height={800} loading="lazy" className="float relative w-full rounded-4xl shadow-pop" />
          </div>
          <div>
            <SectionTitle eyebrow="Meet Riwo · AI assistant" title="Replies prepared, wording polished, languages covered" intro={RIWO.oneLine} />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {RIWO_ACTIONS.map((a) => (
                <div key={a.title} className="card lift p-5">
                  <h3 className="flex items-center gap-2 text-base"><Sparkle className="h-4 w-4 text-gold" aria-hidden="true" />{a.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-2">{a.body}</p>
                </div>
              ))}
            </div>
            <Link href="/riwo" className="btn-ghost mt-8">How teams use Riwo <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </Container>
      </section>

      <Container className="mt-24">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="How it works" title="Live in an afternoon" />
            <ol className="mt-8 space-y-6">
              {[
                ["Create your workspace", "Start a 14-day Growth trial with Google or email. No card or demo booking is needed."],
                ["Link your number", "Scan the QR code from WhatsApp’s Linked devices. Send a test enquiry from another number and reply in the inbox."],
                ["Invite staff", "Each teammate gets their own login and links their own WhatsApp by scanning a QR code."],
                ["Work together", "Assign, note, @mention and resolve. Owners see everything from day one."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface font-serif text-lg text-gold hairline">{i + 1}</span>
                  <div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-fg-2">{b}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="card p-8">
            <p className="eyebrow">Growth tools</p>
            <h3 className="mt-3 text-2xl">Reach customers without risking your number</h3>
            <div className="mt-6">
              <CheckList items={[
                "Broadcasts only to contacts who opted in",
                "Delays between messages to protect your number",
                "Keyword automations for repeat questions",
                "A sales pipeline with follow-ups and reminders",
                "Reply-time reports and fair assignment of new chats",
                "Saved replies for the whole team",
                "CSV import and export",
                "API tester, SDK samples, keys and webhooks inside the product",
              ]} />
            </div>
          </div>
        </div>
      </Container>

      <Container className="mt-24">
        <SectionTitle eyebrow="Features" title="Everything a WhatsApp team needs, nothing it does not" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.slice(0, 12).map((f) => (
            <LinkCard key={f.slug} href={`/features/${f.slug}`} title={f.name} body={f.summary} icon={<f.icon className="h-5 w-5" aria-hidden="true" />} />
          ))}
        </div>
      </Container>

      <Container className="mt-24">
        <SectionTitle eyebrow="Industries" title="Made for how your business sells on WhatsApp" />
        <div className="mt-8 flex flex-wrap gap-2.5">
          {INDUSTRIES.map((i) => (
            <Link key={i.slug} href={`/industries/${i.slug}`} className="rounded-full bg-surface px-4 py-2 text-sm hairline hover:bg-surface-2">{i.name}</Link>
          ))}
        </div>
      </Container>

      <Container className="mt-24">
        <div className="grid gap-6 md:grid-cols-2">
          {(["UAE", "India"] as const).map((country) => (
            <div key={country} className="card p-8">
              <p className="eyebrow">{country === "UAE" ? "United Arab Emirates" : "India"}</p>
              <h3 className="mt-3 text-2xl">WhatsApp CRM across {country === "UAE" ? "the Emirates" : "India"}</h3>
              <ul className="mt-6 grid grid-cols-2 gap-2 text-sm">
                {CITIES.filter((c) => c.country === country).map((c) => (
                  <li key={c.slug}><Link href={`/whatsapp-crm/${c.slug}`} className="text-fg-2 hover:text-brand">{c.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>

      <Container className="mt-24">
        <div data-reveal className="card flex flex-wrap items-center gap-6 p-8 sm:p-10">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold"><Handshake className="h-6 w-6" aria-hidden="true" /></div>
          <div className="min-w-[16rem] flex-1">
            <p className="eyebrow">Agencies, resellers and software companies</p>
            <h2 className="mt-2 text-2xl sm:text-3xl">White-label Scriwo for your own clients</h2>
            <p className="mt-2 max-w-2xl text-fg-2">Offer a shared WhatsApp inbox, an AI sales assistant and a pipeline under your own name. We set up the partnership with you and run the platform.</p>
          </div>
          <Link href="/white-label" {...trackAttrs("demo_click", { place: "home-white-label" })} className="btn-primary">
            Become a partner <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>

      <Container className="mt-24">
        <SectionTitle eyebrow="Questions" title="What people ask before they start" />
        <div className="mt-10"><FaqList faqs={GENERAL_FAQS} /></div>
      </Container>

      <Container className="mt-24">
        <div className="card flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow">New · Free WhatsApp OTP</p>
            <h2 className="mt-3 text-2xl">Send verification codes on WhatsApp, free</h2>
            <p className="mt-2 max-w-2xl text-fg-2">{OTP_LIMITS.perDay} codes a day on every plan, from your own number. Sign in, sign up, payments, deliveries and more, with copy-paste code for Node.js, Python, PHP, Java and cURL.</p>
          </div>
          <Link href="/free-whatsapp-otp" className="btn-primary shrink-0">Set up free OTP <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </Container>

      <Container className="mt-24">
        <SectionTitle eyebrow="Case studies" title="Results from the team behind Scriwo" intro="Scriwo is built by Scriza Private Limited. A few of the projects Scriza has delivered in the UAE and India." />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {["from-missed-appointments-to-10-000-confirmed-bookings", "driving-luxury-real-estate-growth", "from-empty-beds-to-full-occupancy"].map((s) => CASE_STUDIES.find((c) => c.slug === s)).filter((c) => !!c).map((c) => (
            <Link key={c.slug} href={`/case-studies/${c.slug}`} className="card lift p-6">
              <p className="font-display text-3xl font-bold text-gold">{c.metrics[0].value}</p>
              <p className="text-sm text-fg-3">{c.metrics[0].label}</p>
              <h3 className="mt-3 text-lg leading-snug">{c.title}</h3>
              <p className="mt-2 text-xs text-fg-3">{c.location} · {c.industry}</p>
            </Link>
          ))}
        </div>
        <Link href="/case-studies" className="btn-ghost mt-8">All case studies <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </Container>

      <CtaBand />
    </>
  );
}
