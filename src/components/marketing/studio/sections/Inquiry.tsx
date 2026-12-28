import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CONTACT_EMAIL } from "@/lib/siteContact";
import { sanitizeBiz } from "@/pages/VerticalLanding";
import { Container, Eyebrow } from "../primitives";
import { trackSiteEvent } from "@/lib/studioAnalytics";
import { getStudioMedia } from "@/config/studioMedia";
import { BookingCta } from "@/components/marketing/BookingCta";
import { LegalConsent } from "../LegalConsent";
import {
  CONTEXT_OPTIONS,
  SERVICE_INTENT_EVENT,
  SERVICE_LABEL,
  SERVICE_OPTIONS,
  type ServiceId,
} from "../serviceIntent";

/** Server hard limit on `message` (submit-inbound-lead). Never exceeded, never silently trimmed. */
const SERVER_MESSAGE_LIMIT = 4000;

const OFFER_CONTEXT = {
  "launch-site": { label: "Standard Web Package", service: "websites-apps" },
  "business-site": { label: "Website and follow-up", service: "websites-apps" },
  care: { label: "Website care", service: "websites-apps" },
  growth: { label: "Ongoing marketing", service: "marketing-growth" },
  "custom-systems": { label: "Operations Package", service: "ai-systems" },
} as const satisfies Record<string, { label: string; service: ServiceId }>;

type OfferKey = keyof typeof OFFER_CONTEXT;

const TIMING_OPTIONS = ["As soon as possible", "Next 1 to 3 months", "Later this year", "Just exploring"] as const;
const BUDGET_OPTIONS = [
  "Not sure yet",
  "Under $2,500",
  "$2,500 to $7,500",
  "$7,500 to $20,000",
  "$20,000+",
  "Ongoing monthly",
] as const;

const schema = z.object({
  name: z.string().trim().min(1, "Your name is required").max(200, "Please keep your name under 200 characters"),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  business_name: z.string().trim().max(200, "Please keep this under 200 characters").optional().or(z.literal("")),
  message: z.string().trim().min(1, "Please tell us about the project"),
});

type Status = "idle" | "submitting" | "success" | "error";

/**
 * Real intake for the public studio site.
 *
 * Contract (re-inspected): POST to `submit-inbound-lead` with name,
 * business_name, email, message, company_website (honeypot, must be empty) and
 * optional conversation_channel / route_to / qualifier_data. Success response is
 * `{ ok: true, id }`. `project_type` and `captured_for_project_id` stay unset —
 * a general site inquiry is not a client enrollment. Nothing is written to
 * inbound_leads from the browser and no service-role key is used here.
 *
 * Behaviour rules: service selection is independent of the message text (a chip
 * or a `?intent=` value never writes into, clears or overwrites typed text); all
 * fields survive an error; duplicate submits are blocked; success is shown only
 * when the invoke succeeds AND the server confirms a saved record.
 */
const PAGE_COPY = {
  websites: { service: "websites-apps", src: "services-websites", heading: "Talk about your website.", intro: "Tell us what the website needs to do for your business. We’ll reply personally within one business day." },
  brand: { service: "brand-creative", src: "services-brand", heading: "Talk about your brand.", intro: "Tell us what your business needs to be known for. We’ll reply personally within one business day." },
  marketing: { service: "marketing-growth", src: "services-marketing", heading: "Talk about marketing.", intro: "Tell us about your offer and where interested customers drop off. We’ll reply personally within one business day." },
  systems: { service: "ai-systems", src: "services-ai-systems", heading: "Talk about your calls, leads and bookings.", intro: "Tell us which tools you use and where calls, leads or requests slip through the cracks. We’ll reply personally within one business day." },
  publishing: { service: "publishing-launch", src: "services-publishing", heading: "Talk about a release.", intro: "Tell us what you’re preparing to release and what is ready so far. We’ll reply personally within one business day." },
} as const;

/** Choices already picked when the form first appears: the page's own service, and the hiring choice
 *  on the Hire page. These are the same when the page is saved at publish and when a visitor opens it.
 *  A link's ?offer= or ?intent= is added by the effects below once the page is running, so the saved
 *  copy never shows a pick that only some links ask for. */
function initialServices(pageService?: ServiceId, source?: string): ServiceId[] {
  const picked: ServiceId[] = [];
  if (pageService) picked.push(pageService);
  if (source === "hire") picked.push("hiring-contract");
  return picked;
}

/** Pages for one service or one place pass their own section name (service-*, area-*). */
const PAGE_SECTION = /^(service|area)-[a-z0-9]+(-[a-z0-9]+)*$/;

/** `scene`: the homepage version, with the San Diego map as the section's background. */
export function Inquiry({ servicePage, source, section, scene }: { servicePage?: keyof typeof PAGE_COPY; source?: "work" | "hire" | "pricing" | "startups"; section?: string; scene?: boolean }) {
  const pageCopy = servicePage ? PAGE_COPY[servicePage] : null;
  const sanDiego = getStudioMedia("contact-san-diego");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [services, setServices] = useState<ServiceId[]>(() => initialServices(pageCopy?.service, source));
  const [showContext, setShowContext] = useState(source === "hire");

  // Controlled fields so nothing is lost on an error re-render.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const params = new URLSearchParams(window.location.search);
  const initialBiz = sanitizeBiz(params.get("biz")) ?? "";
  const [businessName, setBusinessName] = useState(initialBiz);
  const [message, setMessage] = useState("");
  const [budget, setBudget] = useState("");
  const [timing, setTiming] = useState("");
  const sourceParam = params.get("src");
  const sourceVertical = sourceParam?.match(/^for-([a-z0-9-]{2,40})$/)?.[1] ?? null;
  const knownSections = new Set(["audit", "ack", "hire", "work", "pricing", "startups", "services-websites", "services-brand", "services-marketing", "services-ai-systems", "services-publishing", "publishing"]);
  const pageSection = section && section.length <= 70 && PAGE_SECTION.test(section) ? section : null;
  const siteSection = sourceParam && knownSections.has(sourceParam) ? sourceParam : pageSection ?? pageCopy?.src ?? source ?? (window.location.pathname === "/work" ? "work" : "studio_home_inquiry");
  const callRequested = params.get("call_requested") === "1";
  const offerParam = params.get("offer");
  const offer = offerParam && offerParam in OFFER_CONTEXT ? offerParam as OfferKey : null;

  const startedRef = useRef(false);
  const convertedRef = useRef(false);

  /** First real interaction with the form — fired once per page view. */
  const noteStarted = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    // Intentionally not recorded: only conversion-safe site events are stored.
  };

  // Capability CTA → preselect a service only.
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<ServiceId>).detail;
      if (!id) return;
      setServices((prev) => (prev.includes(id) ? prev : [...prev, id]));
    };
    window.addEventListener(SERVICE_INTENT_EVENT, handler as EventListener);
    return () => window.removeEventListener(SERVICE_INTENT_EVENT, handler as EventListener);
  }, []);

  useEffect(() => {
    if (!offer) return;
    const service = OFFER_CONTEXT[offer].service;
    setServices((prev) => (prev.includes(service) ? prev : [...prev, service]));
  }, [offer]);

  useEffect(() => {
    if (!pageCopy) return;
    setServices((prev) => prev.includes(pageCopy.service) ? prev : [...prev, pageCopy.service]);
  }, [pageCopy]);

  // Backwards compatibility with older marketing links that carried a prefill
  // string. It fills the note ONLY while the note is still empty — a visitor's
  // typed text is never replaced.
  useEffect(() => {
    const applyPrefill = (text: string) => {
      if (!text) return;
      setMessage((prev) => (prev.trim().length ? prev : text.slice(0, SERVER_MESSAGE_LIMIT)));
    };
    try {
      const stored = sessionStorage.getItem("stm.contact.prefill");
      if (stored) {
        applyPrefill(stored);
        sessionStorage.removeItem("stm.contact.prefill");
      }
    } catch {
      /* storage unavailable — ignore */
    }
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string") applyPrefill(detail);
    };
    window.addEventListener("stm:contact-prefill", handler as EventListener);
    return () => window.removeEventListener("stm:contact-prefill", handler as EventListener);
  }, []);

  // Allowlisted intent values only; anything else is ignored.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // The Hire page opens with the hiring choice already picked, unless its link asks for something else.
    const urlIntent = params.get("intent");
    if (source === "hire" && urlIntent && urlIntent !== "hiring") setServices((prev) => prev.filter((id) => id !== "hiring-contract"));
    const intent = urlIntent ?? (source === "hire" ? "hiring" : null);
    if (intent === "hiring") {
      setShowContext(true);
      setServices((prev) => (prev.includes("hiring-contract") ? prev : [...prev, "hiring-contract"]));
    } else if (intent === "agency") {
      setShowContext(true);
      setServices((prev) => (prev.includes("agency-collaboration") ? prev : [...prev, "agency-collaboration"]));
    } else if (intent === "publishing") {
      setServices((prev) => (prev.includes("publishing-launch") ? prev : [...prev, "publishing-launch"]));
    } else if (intent === "websites") {
      setServices((prev) => (prev.includes("websites-apps") ? prev : [...prev, "websites-apps"]));
    } else if (intent === "brand") {
      setServices((prev) => (prev.includes("brand-creative") ? prev : [...prev, "brand-creative"]));
    } else if (intent === "marketing") {
      setServices((prev) => (prev.includes("marketing-growth") ? prev : [...prev, "marketing-growth"]));
    } else if (intent === "ai-systems") {
      setServices((prev) => (prev.includes("ai-systems") ? prev : [...prev, "ai-systems"]));
    }
  }, []);

  const toggleService = (id: ServiceId) => {
    noteStarted();
    setServices((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  /** Readable context header for the existing inbox view. */
  const buildExtras = () => {
    const extras: string[] = [];
    if (services.length) extras.push(`Interested in: ${services.map((s) => SERVICE_LABEL[s]).join(", ")}`);
    if (budget) extras.push(`Budget range: ${budget}`);
    if (timing) extras.push(`Timing: ${timing}`);
    return extras.length ? `\n\n---\n${extras.join("\n")}` : "";
  };

  const extrasLength = buildExtras().length;
  const messageBudget = SERVER_MESSAGE_LIMIT - extrasLength;
  const messageOver = message.trim().length > messageBudget;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "submitting") return; // block duplicate submits
    setError(null);

    const form = new FormData(e.currentTarget);
    if (String(form.get("company_website") ?? "")) {
      // Honeypot hit: drop silently. Not a submission, not a conversion.
      setStatus("idle");
      return;
    }

    const parsed = schema.safeParse({ name, email, business_name: businessName, message });
    if (!parsed.success) {
      setStatus("error");
      setError(parsed.error.issues[0]?.message ?? "Please check your entries");
      return;
    }

    const extras = buildExtras();
    if (parsed.data.message.length + extras.length > SERVER_MESSAGE_LIMIT) {
      // Show the limit instead of quietly cutting the visitor's words.
      setStatus("error");
      setError(
        `Your note is a little too long to send. Please shorten it to about ${messageBudget.toLocaleString()} characters.`,
      );
      return;
    }

    const finalMessage = `${parsed.data.message}${extras}`;

    setStatus("submitting");

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setStatus("error");
      setError("You appear to be offline. Your note is still here. Reconnect and send again.");
      return;
    }

    let data: unknown = null;
    let fnError: unknown = null;
    try {
      const res = await supabase.functions.invoke("submit-inbound-lead", {
        body: {
          name: parsed.data.name,
          email: parsed.data.email,
          business_name: parsed.data.business_name || null,
          message: finalMessage,
          conversation_channel: "form",
          route_to: "self",
          qualifier_data: {
            site_section: siteSection,
            services,
            budget_range: budget || null,
            timing: timing || null,
            source_vertical: sourceVertical,
            source_path: window.location.pathname,
            src: sourceParam ?? pageCopy?.src ?? (window.location.pathname === "/work" ? "work" : null),
            biz: initialBiz || null,
            call_requested: callRequested,
            offer,
          },
          company_website: "",
        },
      });
      data = res.data;
      fnError = res.error;
    } catch (thrown) {
      fnError = thrown;
    }

    const payload = data as { ok?: unknown; id?: unknown } | null;
    const saved = !fnError && payload?.ok === true && typeof payload?.id === "string" && payload.id.length > 0;

    if (!saved) {
      setStatus("error");
      const msg = String((fnError as { message?: string } | null)?.message ?? "");
      if (/429|too many/i.test(msg)) {
        setError("That’s a few submissions in a row. Please wait a minute and send again.");
      } else {
        setError(
          `Your note wasn’t saved, so nothing has reached us yet. Please try again, or email ${CONTACT_EMAIL}.`,
        );
      }
      return;
    }

    if (!convertedRef.current) {
      convertedRef.current = true;
      trackSiteEvent({ event_type: "form_success", label: "main_inquiry", vertical: sourceVertical ?? undefined, src: sourceParam ?? undefined });
    }
    setStatus("success");
  };

  return (
     <section id="contact" className={`home-contact studio-section${servicePage ? " websites-contact" : ""}${scene && sanDiego?.src ? " home-contact-scenic" : ""}`}>
      {/* Homepage: the San Diego map is the section's background. Wide screens:
          it fills the lower left, running off the left and bottom edges and
          fading out under the heading and the form, sized so the pin and
          "San Diego" always sit clear of the form. Phones and tablets: a band
          across the top, fading into the section. Every other page keeps the
          small picture under the copy. */}
      {scene && sanDiego?.src && (
        <div className="home-contact-mapbg" aria-hidden="true">
          <img src={sanDiego.src} alt="" width={sanDiego.width} height={sanDiego.height} loading="lazy" decoding="async" />
        </div>
      )}
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div id="about" className="lg:col-span-5">
             <Eyebrow>{servicePage ? "A clear next step" : "Start a conversation"}</Eyebrow>
            <h2 className="studio-display mt-5 text-balance" style={{ fontSize: "clamp(2.7rem, 5vw, 4.5rem)" }}>
               {pageCopy?.heading ?? "Let’s grow your business."}
            </h2>
            <p className="mt-7 text-[1.15rem] leading-relaxed text-muted-foreground">
               {pageCopy?.intro ?? "We’ve built brands and websites since 2002, from North County San Diego. Tell us about the business and we’ll reply personally within one business day."}
            </p>
             <div className="mt-7"><BookingCta src={pageCopy?.src ?? 'site-contact'} /></div>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-6 inline-block text-[1rem] underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
            <p className="mt-3 text-sm text-muted-foreground">{scene ? "Based in Carlsbad Village, North County San Diego. Serving San Diego County and clients anywhere online." : "Serving San Diego County and clients anywhere online."}</p>
              {!servicePage && !scene && sanDiego?.src && <div className="home-contact-map mt-10"><img src={sanDiego.src} alt={sanDiego.alt} width={sanDiego.width} height={sanDiego.height} loading="lazy" decoding="async" /><p>Based in Carlsbad Village, North County San Diego.</p></div>}
          </div>

          <div className="lg:col-span-7">
            <div className="studio-inquiry-card rounded-md bg-[hsl(var(--surface))] p-6 text-[hsl(var(--ink))] md:p-10">
              {status === "success" ? (
                <div className="py-6" role="status">
                  <span className="inline-flex items-center justify-center rounded-full bg-[hsl(var(--cobalt-pale))] p-3 text-[hsl(var(--cobalt))]">
                    <Check size={20} />
                  </span>
                  <h3 className="studio-display mt-5 text-[1.4rem]">
                    Thanks, your note is in. We’ll review it and reply by email.
                  </h3>
                  <p className="mt-3 text-[0.95rem] text-[hsl(var(--ink-muted))]">
                    Your inquiry is saved. If you don’t hear back, email {CONTACT_EMAIL} directly.
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmit} onFocus={noteStarted} noValidate className="grid grid-cols-1 gap-5">
                  {callRequested && <p className="text-[0.95rem] text-[hsl(var(--ink-muted))]" role="status">Want a call? Add your phone number to your note and we’ll call you.</p>}
                  <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                    <label>
                      Company website
                      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  {offer && (
                    <div className="border-l-2 border-primary bg-[hsl(var(--cobalt-pale))] px-4 py-3 text-sm" role="status">
                      You’re asking about: <strong>{OFFER_CONTEXT[offer].label}</strong>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Field label="Name" name="name" value={name} onChange={setName} required autoComplete="name" />
                    <Field
                      label="Email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={setEmail}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <Field
                    label="Company or brand (optional)"
                    name="business_name"
                    value={businessName}
                    onChange={setBusinessName}
                    autoComplete="organization"
                  />

                  <fieldset className="border-0 p-0">
                    <legend className="studio-label text-[0.82rem]">What can we help with? (optional)</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {[...SERVICE_OPTIONS, ...(showContext ? CONTEXT_OPTIONS : [])].map((o) => {
                        const on = services.includes(o.id);
                        return (
                          <button
                            key={o.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggleService(o.id)}
                            className={`min-h-[48px] rounded-lg border px-4 text-[0.95rem] ${
                              on
                                ? "border-[hsl(var(--cobalt))] bg-[hsl(var(--cobalt-pale))] text-[hsl(var(--cobalt))]"
                                : "border-[hsl(var(--rule))] text-[hsl(var(--ink))]"
                            }`}
                          >
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[0.82rem] text-[hsl(var(--ink-muted))]">
                      Choose as many as apply, or leave this blank if you are not sure yet.
                    </p>
                  </fieldset>

                  <label className="block" htmlFor="inquiry-message">
                    <span className="studio-label">Tell us about the project</span>
                    <textarea
                      id="inquiry-message"
                      name="message"
                      required
                      rows={6}
                      aria-describedby="inquiry-message-count"
                      aria-invalid={messageOver || undefined}
                      value={message}
                      onChange={(e) => {
                        noteStarted();
                        setMessage(e.target.value);
                      }}
                      placeholder="Where things stand and what you want to accomplish."
                      className="mt-2 w-full resize-y rounded-lg border border-[hsl(var(--rule))] bg-white px-4 py-3.5 text-[1rem]"
                    />
                    <span
                      id="inquiry-message-count"
                      className={`mt-1 block text-[0.8rem] ${messageOver ? "text-[hsl(0_60%_40%)]" : "text-[hsl(var(--ink-muted))]"}`}
                    >
                      {message.trim().length.toLocaleString()} of {messageBudget.toLocaleString()} characters
                      {messageOver ? ". Please shorten your note so it can be sent in full." : ""}
                    </span>
                  </label>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Select
                      label="Budget range (optional)"
                      name="budget_range"
                      value={budget}
                      options={[...BUDGET_OPTIONS]}
                      onChange={(v) => {
                        noteStarted();
                        setBudget(v);
                      }}
                    />
                    <Select
                      label="Timing (optional)"
                      name="timing"
                      value={timing}
                      options={[...TIMING_OPTIONS]}
                      onChange={(v) => {
                        noteStarted();
                        setTiming(v);
                      }}
                    />
                  </div>

                  <p role="status" aria-live="polite" className="sr-only">
                    {status === "submitting" ? "Sending your inquiry" : ""}
                  </p>

                  {error && (
                    <p role="alert" className="text-[0.92rem] text-[hsl(0_60%_40%)]">
                      {error}
                    </p>
                  )}

                  <LegalConsent />
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="studio-btn studio-btn-primary mt-1 w-full disabled:opacity-60"
                  >
                    {status === "submitting" ? "Sending…" : "Send project details"}
                  </button>

                  <p className="text-[0.88rem] text-[hsl(var(--ink-muted))]">
                    No pressure. Just a clear reply about what makes sense next.
                  </p>
                  <p className="text-[0.82rem] text-[hsl(var(--ink-muted))]">
                    Please leave out passwords, customer records, and other sensitive information. <Link to="/your-information" className="font-bold underline underline-offset-2">See how we handle your business information</Link>.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required,
  autoComplete,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="studio-label">{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        required={required}
        autoComplete={autoComplete}
        maxLength={255}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 min-h-[44px] w-full rounded-lg border border-[hsl(var(--rule))] bg-white px-4 py-2.5 text-[0.98rem]"
      />
    </label>
  );
}

function Select({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="studio-label">{label}</span>
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 min-h-[44px] w-full rounded-lg border border-[hsl(var(--rule))] bg-white px-3 py-2.5 text-[0.98rem]"
      >
        <option value="">No preference</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
