import { describe, expect, it } from 'vitest';
import { parseDeveloperProfile, renderDeveloperProfile } from './developer-profile.js';
const base = { version: 1, name: '<script>alert(1)</script>', bio: '', links: [], repositories: [], offers: [] };
describe('developer profiles', () => {
  it('escapes user content', () => {
    const html = renderDeveloperProfile(parseDeveloperProfile(base));
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
  it('rejects unsafe links', () => {
    expect(() => parseDeveloperProfile({ ...base, links: [{ label: 'bad', url: 'javascript:alert(1)' }] })).toThrow();
  });
  it('rejects unsupported versions', () => {
    expect(() => parseDeveloperProfile({ ...base, version: 2 })).toThrow();
  });
  it('rejects duplicate offer IDs', () => {
    const offer = { id: 'slot', label: 'Sponsor', placement: 'readme', amountMinor: 2500, currency: 'USD', billing: 'monthly', contactUrl: 'https://example.com' };
    expect(() => parseDeveloperProfile({ ...base, offers: [offer, offer] })).toThrow();
  });
});
