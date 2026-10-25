/** Shared with the company website. Attribution is untrusted marketing metadata, not identity. */
export interface Touch {
 source: string; medium: string; campaign: string; content: string; at: string;
}
export interface Attribution {
 visitorId: string; sessionId: string; firstTouch: Touch; lastTouch: Touch;
}
export const ATTRIBUTION_KEY = 'mixlab_growth_v1';
export const SESSION_KEY = 'mixlab_growth_session_v1';
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const label = (value: unknown) => typeof value === 'string' && /^[\p{L}\p{N}_.:/ -]{1,100}$/u.test(value) ? value : '';
export function cleanTouch(value: unknown, now = new Date()): Touch | null {
 if (!value || typeof value !== 'object') return null;
 const v = value as Record<string, unknown>;
 const source = label(v.source); if (!source) return null;
 const timestamp = typeof v.at === 'string' ? Date.parse(v.at) : NaN;
 if (!Number.isFinite(timestamp) || timestamp > now.getTime() + 60_000 || timestamp < now.getTime() - 90 * 86400_000) return null;
 return {source, medium:label(v.medium),campaign:label(v.campaign),content:label(v.content),at:new Date(timestamp).toISOString()};
}
function readTouch(raw: string | null, now: Date) {
 try {return raw && raw.length <= 1500 ? cleanTouch(JSON.parse(raw), now) : null;} catch {return null;}
}
export function captureAttribution(url: URL, previous: Attribution | null, now = new Date(), referrer = ''): Attribution {
 const incomingFirst=readTouch(url.searchParams.get('ml_first'),now);
 const incomingLast=readTouch(url.searchParams.get('ml_last'),now);
 const campaignSource=label(url.searchParams.get('utm_source'));
 const campaign = campaignSource ? {source:campaignSource,medium:label(url.searchParams.get('utm_medium')),campaign:label(url.searchParams.get('utm_campaign')),content:label(url.searchParams.get('utm_content')),at:now.toISOString()} : null;
 let ref='';try {const host=new URL(referrer).hostname;if(!['mixlab.co.kr','www.mixlab.co.kr','transientlab.kr','www.transientlab.kr',url.hostname].includes(host))ref=label(host);}catch{}
 const fallback:Touch={source:ref||'direct',medium:ref?'referral':'none',campaign:'',content:'',at:now.toISOString()};
 const previousFirst=cleanTouch(previous?.firstTouch,now), previousLast=cleanTouch(previous?.lastTouch,now);
 const visitor=url.searchParams.get('ml_visitor');
 return {
  visitorId:previous && UUID.test(previous.visitorId)?previous.visitorId:visitor&&UUID.test(visitor)?visitor:crypto.randomUUID(),
  sessionId:previous&&UUID.test(previous.sessionId)?previous.sessionId:crypto.randomUUID(),
  firstTouch:previousFirst||incomingFirst||campaign||fallback,
  lastTouch:campaign||incomingLast||previousLast||incomingFirst||fallback
 };
}
export function decorateMixlabLink(href: string, attribution: Attribution, base: string): string {
 const url=new URL(href,base);
 if(!['mixlab.co.kr','www.mixlab.co.kr'].includes(url.hostname)||url.protocol!=='https:')return href;
 // Never transfer identifiers to private project or share-link URLs.
 if(!['/','/pricing','/auth','/contact'].includes(url.pathname.replace(/\/$/,'')||'/'))return href;
 url.searchParams.set('ml_first',JSON.stringify(attribution.firstTouch));
 url.searchParams.set('ml_last',JSON.stringify(attribution.lastTouch));
 url.searchParams.set('ml_visitor',attribution.visitorId);
 return url.href;
}
export function pageKind(path: string): string {
 if(path==='/')return 'landing';
 if(path.startsWith('/projects/'))return 'project';
 for(const kind of ['pricing','auth','contact','docs','dashboard','billing','admin'])if(path.startsWith(`/${kind}`))return kind;
 return 'other';
}
