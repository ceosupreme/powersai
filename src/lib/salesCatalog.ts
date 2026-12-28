import type { LeadScript } from './leads';

export type SalesOffer = {
  id: string;
  slug: string;
  name: string;
  setup: number;
  monthly: number;
  price: string;
  price_note: string;
  fit: string;
  pitch: string;
  items: string[];
  direct: boolean;
  revision: string | null;
  publicPrice: string;
  custom: boolean;
};
type CatalogRow = {
  id: string; slug: string; name: string; price: string; price_note: string | null;
  published: boolean; items: unknown; tagline: string;
};
type Setting = {key: string; value: unknown; updated_at: string | null};
export const OFFER_PREFIX = 'sales_offer:';
const currency = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', minimumFractionDigits:0, maximumFractionDigits:2});
export function priceText(setup: number, monthly: number) {
  return [setup ? currency.format(setup) + (monthly ? ' setup' : ' one time') : '',
    monthly ? currency.format(monthly) + ' a month' : ''].filter(Boolean).join(' + ') || 'Custom quote';
}
export function quoteFor(o: SalesOffer) {
  return {name:o.name, setup:o.setup, monthly:o.monthly, terms:o.price_note, items:o.items};
}
export function offerFields(o: SalesOffer) {
  return {...quoteFor(o), fit:o.fit, pitch:o.pitch};
}
export function validAmounts(o: unknown): o is {setup:number;monthly:number} {
  if (!o || typeof o !== 'object') return false;
  return ['setup','monthly'].every(k => {
    const v = (o as Record<string,unknown>)[k];
    return typeof v==='number' && Number.isFinite(v) && v >= 0 && v <= 99999999 && +v.toFixed(2)===v;
  });
}
const pitch: Record<string,string> = {
  'local-growth':'When a customer calls while you’re on a job, we can text back right away. We also keep your website and Google listing working together so people can find you and get in touch.',
  startup:'We give you a consistent look, a simple site and a way to take inquiries from day one.',
  'standard-web':'We build a custom site around your services and make it easy for customers to ask for a quote.',
  operations:'We connect calls, bookings and follow-up so your team can see which customer needs a reply.',
  'full-house':'Which night would you fill first? Let’s look at what would bring regulars back that night.',
};
const venue: CatalogRow = {
  id:'',slug:'full-house',name:'Full House',published:true,
  tagline:'A bar or restaurant wants more repeat visits, private events or traffic on slow nights.',
  price:'',price_note:'Founder scopes the work and confirms pricing.',
  items:['Venue marketing','Events and promotions','Guest follow-up','Owner reporting'],
};
export function salesCatalog(rows: CatalogRow[], settings: Setting[]): SalesOffer[] {
  const collection = rows.filter(r=>r.published);
  if (!collection.some(r=>r.slug==='full-house')) collection.push(venue);
  return collection.map(row=>{
    const slug=row.slug;
    const saved=settings.find(s=>s.key===OFFER_PREFIX+slug);
    const terms=row.price_note || 'Confirm terms in writing.';
    const defaults: Record<string,string>={
      'local-growth': terms + ', then month to month. The site runs on our platform while subscribed.',
      'standard-web': 'Half to start and half at launch. Or $0 down and $297 a month for 12 months. The client owns the site once paid in full.',
      startup:'One-time payment.', operations:'One-time setup. Confirm ongoing costs separately.',
    };
    const matches = row.price.replace(/,/g,'').match(/\d+(?:\.\d+)?/g);
    const amount = matches?.length===1 ? Number(matches[0]) : 0;
    const monthly=/month|\/mo\b/i.test(row.price);
    const initial = {
      name:row.name.replace(/ Package$/i,''), setup:monthly?0:amount,monthly:monthly?amount:0,
      price_note: defaults[slug] ?? terms,
      fit:row.tagline, pitch:pitch[slug] ?? row.tagline,
      items:Array.isArray(row.items)?row.items.filter((v):v is string=>typeof v==='string'):[],
    };
    const stored=saved?.value as ReturnType<typeof offerFields> | undefined;
    if(saved && (!stored || !validAmounts(stored) || !Array.isArray(stored.items) ||
      ![stored.name, stored.terms, stored.fit, stored.pitch,...stored.items].every(t=>typeof t==='string' && t.trim())))
      throw Error('Check the saved terms for '+row.name+' before quoting.');
    const copy=stored ? {...stored,price_note:stored.terms} : initial;
    const direct=['local-growth','startup'].includes(slug);
    if (direct && !copy.setup && !copy.monthly) throw Error('Confirm the price of '+row.name+' before quoting.');
    return {...copy,id:row.id,slug,direct,price:priceText(copy.setup,copy.monthly),
      custom:!row.id,revision:saved?.updated_at ?? null,publicPrice:row.price};
  }).sort((a,b)=>Number(b.slug==='local-growth')-Number(a.slug==='local-growth'));
}

export function quoteLine(o:SalesOffer) {
  return o.name + ' starts at ' + o.price + '. ' + o.price_note;
}
// Keep the database's scripts as the source for every channel. Replace legacy
// pricing passages in the internal guide only. Never write to public copy.
export function pricedScripts(rows:LeadScript[], offers:SalesOffer[]):LeadScript[] {
  const growth=offers.find(o=>o.slug==='local-growth');
  const startup=offers.find(o=>o.slug==='startup');
  const web=offers.find(o=>o.slug==='standard-web');
  const terms=growth?quoteLine(growth):'The founder will confirm pricing in writing.';
  return rows.map(row=>{
    let {name,body}=row;
    if(row.step==='opener' && row.lead_type==='no_website' && row.channel==='vm_script'){
      body=body.replace(/If they ask the price first:[\s\S]*?(?=\n\nIf someone else answers:|$)/i,
        ()=> 'If they ask about price\n“The preview is free. '+terms+' Would you like to see how this could work for your business?”');
    }
    if(row.step==='preview_call' && row.channel==='vm_script' && body.includes('The close:')){
      body='“When you saw {business} on the page, what would you keep and what would you change?”\n\nWrite down requests and confirm scope before you promise changes. Walk through one customer inquiry together.\n\n“'+
        (growth?.pitch ?? '')+' '+terms+' Would you like us to get started?”\n\nPause. If they say yes, confirm the best email and choose I closed it. The founder confirms the agreement before any charge.';
      if(startup)body+='\n\nIf they need the basics for a new business instead, confirm the smaller scope first.\n“'+startup.pitch+' '+quoteLine(startup)+' Would that cover what you need to open?”';
    }
    if(row.step==='offer_facts' && /prices you can quote/i.test(name)){
      body=offers.map(o=>o.name+' · '+o.price+'\n'+o.price_note+' '+(o.direct?'You can ask for the sale after the preview.':'Book the founder.')).join('\n\n')+
        '\n\nFor ads, photography, video, publishing or anything outside these offers, book a founder call. Agree on outside costs in writing.';
    }
    if(row.step==='offer_facts' && /promise/i.test(name))
      body=body.replace(/; Local Growth is [^.]+\./i,'. Check the current offer terms before quoting.');
    if(row.step==='objection'){
      if(/^How much is it/i.test(name)) body='“The preview is free. '+terms+' Want to see it first?”';
      if(/^\$.*too much/i.test(name)){
        name='That’s too expensive.';
        body='“I hear you. Is it the upfront cost or the ongoing bill? What do you keep from a typical job after expenses? Let’s work out how many extra jobs it would take to cover the cost.”';
      }
      if(/^Is there a contract/i.test(name))body='“'+terms+' I’ll make sure you see those terms in writing before you decide.”';
      if(/^Do I own the website/i.test(name))body=[growth,web].filter(Boolean).map(o=>o!.name+' · '+o!.price_note).join('\n')+'\nAsk the founder to confirm ownership terms for any other arrangement.';
    }
    if (/\$\s*\d/.test(body) && body===row.body && row.channel==='vm_script' && !body.includes(terms) && row.step!=='offer_facts')
      body='Check the current package and terms before quoting. '+terms;
    return {...row,name,body};
  });
}
