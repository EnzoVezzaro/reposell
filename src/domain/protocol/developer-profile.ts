/** Portable, opt-in developer profile document. No network or filesystem dependencies. */
export interface ProfileLink { label: string; url: string }
export interface SponsorOffer { id: string; label: string; placement: 'readme' | 'profile' | 'network' | 'support'; amountMinor: number; currency: string; billing: 'one-time' | 'monthly'; contactUrl: string }
export interface DeveloperProfile { version: 1; name: string; bio: string; links: ProfileLink[]; repositories: ProfileLink[]; offers: SponsorOffer[] }
function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('Expected object');
  return value as Record<string, unknown>;
}
function str(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error('Invalid text field');
  return value;
}
function url(value: unknown): string {
  const parsed = new URL(str(value, 2048));
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw new Error('Only credential-free HTTPS URLs are allowed');
  return parsed.href;
}
function list<T>(value: unknown, parse: (item: unknown) => T): T[] {
  if (!Array.isArray(value) || value.length > 100) throw new Error('Invalid list');
  return value.map(parse);
}
function link(value: unknown): ProfileLink {
  const item = record(value);
  return { label: str(item['label'], 100), url: url(item['url']) };
}
function offer(value: unknown): SponsorOffer {
  const item = record(value);
  const id = str(item['id'], 64), placement = item['placement'], billing = item['billing'], amount = item['amountMinor'], currency = str(item['currency'], 3);
  if (!/^[a-z0-9-]+$/.test(id) || !/^[A-Z]{3}$/.test(currency) || typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) throw new Error('Invalid sponsor offer');
  if (placement !== 'readme' && placement !== 'profile' && placement !== 'network' && placement !== 'support') throw new Error('Invalid placement');
  if (billing !== 'one-time' && billing !== 'monthly') throw new Error('Invalid billing');
  return { id, label: str(item['label'], 100), placement, amountMinor: amount, currency, billing, contactUrl: url(item['contactUrl']) };
}
export function parseDeveloperProfile(value: unknown): DeveloperProfile {
  const item = record(value);
  if (item['version'] !== 1) throw new Error('Unsupported profile version');
  const offers = list(item['offers'], offer);
  if (new Set(offers.map(o => o.id)).size !== offers.length) throw new Error('Duplicate sponsor offer ID');
  return { version: 1, name: str(item['name'], 100), bio: item['bio'] === '' ? '' : str(item['bio'], 1000), links: list(item['links'], link), repositories: list(item['repositories'], link), offers };
}
export function escapeProfileText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
export function renderDeveloperProfile(profile: DeveloperProfile): string {
  const e = escapeProfileText;
  const links = (items: ProfileLink[]) => items.map(item => '<li><a rel="noopener noreferrer" href="' + e(item.url) + '">' + e(item.label) + '</a></li>').join('');
  const offers = profile.offers.map(item => '<li><a rel="noopener noreferrer" href="' + e(item.contactUrl) + '">' + e(item.label) + '</a> — ' + e(item.currency) + ' ' + item.amountMinor + ' minor units / ' + e(item.billing) + ' (request sponsorship)</li>').join('');
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(profile.name) + ' | RepoSell</title><style>body{font:16px system-ui;max-width:42rem;margin:3rem auto;padding:1rem;line-height:1.6}li{margin:.8rem 0}a{overflow-wrap:anywhere}</style><main><h1>' + e(profile.name) + '</h1><p>' + e(profile.bio) + '</p><h2>Links</h2><ul>' + links(profile.links) + '</ul><h2>Projects</h2><ul>' + links(profile.repositories) + '</ul><h2>Sponsorship inquiries</h2><ul>' + offers + '</ul><p>Offers are inquiries, not confirmed bookings.</p></main></html>';
}
