import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Container } from "@/components/marketing/studio/primitives";
import { StudioHeader } from "@/components/marketing/studio/StudioHeader";
import { StudioFooter } from "@/components/marketing/studio/StudioFooter";
import { Inquiry } from "@/components/marketing/studio/sections/Inquiry";
import { FamilyServices } from "@/components/marketing/pages/SitePageBits";
import { ServiceWork } from "@/components/marketing/studio/ServiceWork";
import { useStudioHead } from "@/components/marketing/studio/useStudioHead";
import { trackSiteEvent } from "@/lib/studioAnalytics";
import { ROUTE_META } from "@/config/routeMeta";
import { OptionalStudioMedia } from "@/components/marketing/studio/OptionalStudioMedia";

const questions = [
  ["Do you write the words too?", "Yes. Messaging and copywriting can be part of the agreed scope."],
  ["Can you work with my existing logo?", "Yes. We can refresh or extend it rather than replacing it without a reason."],
  ["Who owns it?", "You do. Ownership is documented in writing."],
  ["How is it priced?", "The work is scoped and quoted in writing after a short conversation."],
];
const scope = ["Positioning and messaging", "Copywriting", "Naming help", "Logo and identity system", "Typography and color", "Short brand guide", "Signage, print and menus", "Social templates", "Website look"];

export default function BrandServices() {
  useStudioHead({ ...ROUTE_META["/services/brand"], path: "/services/brand" });
  return <div className="stm-studio svc-page brand-page min-h-screen"><StudioHeader/><main>
    <section className="svc-hero svc-band-light" aria-labelledby="brand-title"><Container className="svc-hero-grid"><div className="svc-hero-copy"><span className="home-eyebrow">01 / Brand & creative</span><h1 id="brand-title">Look like the business <em>you actually are.</em></h1><p>A clear message and a recognizable identity, carried into the pieces customers actually see and use.</p><div className="svc-actions"><a className="home-btn-amber" href="#contact" onClick={() => trackSiteEvent({ event_type: "cta_click", label: "talk_brand" })}>Talk about your brand <ArrowRight size={16} aria-hidden/></a><Link className="home-btn-ghost" to="/work" onClick={() => trackSiteEvent({ event_type: "cta_click", label: "brand_see_work" })}>See the work <ArrowRight size={16} aria-hidden/></Link></div></div><div className="svc-hero-media brand-hero-media"><OptionalStudioMedia mediaKey="brand-materials-spread"/></div></Container></section>
    <section className="svc-section svc-band-dark brand-system" aria-labelledby="brand-system-title"><Container><span className="home-eyebrow">02 / Message to identity</span><h2 id="brand-system-title" className="home-section-title">One idea, from the words <em>to the sign on the door.</em></h2><div className="brand-system-grid"><div><small>POSITIONING</small><p>Local seafood, cooked the day it lands, two blocks from the harbor.</p></div><div><small>VOICE</small><p>The halibut came in this morning. Doors open at five.</p></div><div><small>TYPOGRAPHY</small><p className="brand-system-type">Open nightly at five.</p></div><div><small>COLOR</small><div className="brand-system-colors"><i/><i/><i/><i/></div></div><div className="brand-system-logo"><small>LOGO LOCKUP</small><strong>The <i>Tidepool</i> Table</strong><span>COASTAL DINING</span></div></div></Container></section>
    <section className="svc-section svc-band-light brand-gallery" aria-labelledby="brand-gallery-title"><Container><span className="home-eyebrow">03 / In the world</span><h2 id="brand-gallery-title" className="home-section-title">The same brand on the sign, the menu, <em>the post and the site.</em></h2><div className="brand-gallery-layout"><div className="brand-sign"><span>THE TIDEPOOL TABLE</span><strong>The <i>Tidepool</i><br/> Table</strong><small>COASTAL DINING</small></div><div className="brand-gallery-details"><div className="brand-gallery-print"><span>MENU / PRINT</span><strong>Tonight’s Menu</strong><p>Everything on it landed today.</p></div><div className="brand-gallery-social"><span>SOCIAL</span><strong>Halibut is in.</strong><small>THE TIDEPOOL TABLE</small></div><div className="brand-gallery-web"><span>WEBSITE</span><nav>The Tidepool Table <b>Menu &nbsp; Visit</b></nav><strong>Dinner by the harbor.</strong></div></div></div></Container></section>
    <ServiceWork type="brand" order={["big-paws-club", "coastal-beauties", "kario-voss"]}/>
    <section className="svc-section svc-band-light brand-engagement" aria-labelledby="brand-engagement-title"><Container><span className="home-eyebrow">05 / Working together</span><h2 id="brand-engagement-title" className="home-section-title">What you get, <em>and how the work runs.</em></h2><div className="brand-engagement-grid"><div><h3>What we can help with</h3><ul>{scope.map(item => <li key={item}>{item}</li>)}</ul></div><div><h3>What you receive</h3><p>Final files in standard formats, source files, a short brand guide and ownership documented in writing.</p><h3>Review points</h3><ol><li>Direction</li><li>First round</li><li>Refinement</li><li>Final approval</li></ol></div></div><div className="svc-questions"><h3>Questions we get before a brand project.</h3><Accordion type="single" collapsible>{questions.map(([q,a],i) => <AccordionItem key={q} value={`brand-q-${i}`}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}</Accordion></div></Container></section>
    <FamilyServices family="/services/brand" heading="Every brand and design service we offer."/><Inquiry servicePage="brand"/>
  </main><StudioFooter/></div>;
}
