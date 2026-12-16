# RFC: Developer profiles and sponsorship marketplace

## Objective
Expand RepoSell into a developer monetization ecosystem while preserving repository-to-repository publishing, provider abstractions, zero-config defaults, existing storefronts and federated listings. Developers own their identity, content and payment accounts.

## Product surfaces
- Profile: public mobile-first Linktree-style page with avatar, bio, social links, pinned repositories, products, storefront links, sponsor inventory, themes and custom domain support. Import public Git metadata with explicit selection and manual overrides.
- Sponsors: developer-defined README, profile and multi-repository placements; fixed-term and recurring offers, currency, availability, creative requirements, approval and cancellation terms. Example prices $25/$49/$99 per month are illustrative, never defaults imposed on sellers.
- Marketplace: searchable developer and sponsorship listings, filters by language, topic, placement, price and availability; advertiser campaign dashboard and creative submission; separate existing product discovery and paid featured listings.
- Direct support: one-time and recurring sponsorship without an advertising obligation.

## Architecture
Extend the TypeScript CLI and existing application/domain/provider boundaries. Reuse signing, validation, storefront templates and listing announcement mechanisms. Keep /sell, /listing and canonical identity unchanged. Introduce versioned optional profile and sponsorship manifests, static /profile and /sponsors surfaces, signed listing records and capability negotiation. Existing v1 manifests must continue to validate. Profile ownership is tied to verified repository identity, not an unverified username. Publish portable JSON and HTML via existing Pages workflows; support user-owned hosting and custom domains. Federated directories verify signatures and provenance before indexing; support removal and key rotation.

Static mode requires no server/database. Seller-owned payment links and pull-based reconciliation support manual approval and scheduled activation. Optional self-hosted service provides authenticated campaign management, transactional inventory reservation, webhook processing, click redirects, dynamic SVG and aggregate analytics. Use Postgres and Docker for that optional service; do not make it a dependency of the CLI or static mode. API contracts must be versioned; expose CLI and MCP tools over the same validated operations, with explicit approval for payment or publishing mutations.

## Proposed configuration
Add optional profile (display name, bio, links, repositories, theme, canonical URL) and sponsorship (slots, offers, payment provider references, creative policy) sections to reposell.yml. Use stable IDs, integer minor currency units, ISO currency codes, explicit billing intervals and UTC dates. Keep secrets out of manifests. Define canonical serialization and signed payload version before implementation.

## Commands
- reposell profile init|sync|build|publish
- reposell sponsor init|add|publish|sync|analytics
- Extend validate, doctor, build, listing and audit to recognize optional capabilities.
- Noninteractive JSON output, dry-run, idempotent sync and actionable errors; preserve existing command behavior.

## Payments and campaign lifecycle
No platform commission on sponsorships; processor fees, taxes and refunds are disclosed separately. Existing discovery contributions and featured listing fees remain distinct and must not be mandatory for sponsorship purchases. Preserve PaymentProvider interface; Stripe Payment Links are the first adapter, not a protocol requirement. Recurring payments only where supported. Verify provider events or authenticated reconciliation before marking paid. Campaign states: draft, submitted, approved, awaiting payment, paid, active, expired, canceled, refunded; define transitions, renewal and refund rules. Use idempotency keys and unique provider event IDs. Prevent overlapping exclusive placements with transactional reservation in service mode; static mode uses manual approval and explicitly does not promise atomic booking.

## README delivery and analytics
Generate accessible SVG banners and Markdown snippets linking to approved HTTPS destinations. Never inject arbitrary advertiser HTML or scripts. Static banners regenerate on publish/scheduled sync; optional dynamic endpoint resolves active campaigns with safe fallback. GitHub image proxy caching prevents reliable real-time rotation and impression counts; label image requests as proxy-affected estimates, not unique views. Optional redirect counts clicks with bot filtering, privacy-preserving aggregates, retention limits and no fingerprinting. Prevent open redirects, SSRF, XSS and unsafe SVG content; validate creative dimensions, URLs and file types. Expired/refunded campaigns must stop serving after reconciliation, subject to documented cache delay.

## Security, privacy and portability
Verify ownership, signatures and permissions; least-privilege tokens, secret redaction, webhook signature verification, replay protection, rate limits, CSRF protections for authenticated actions and audit logs. Advertiser creative approval, abuse reporting, takedown and safe URL policies. Export profile, offers and campaign data; delete personal data where legally permissible. Do not expose private repository data or payment credentials. Review current custom CLI license and contributor rights before any open-source relicensing; no license change in this RFC.

## Implementation phases
1. Protocol schemas, fixtures, compatibility tests, profile CLI and static renderer.
2. Sponsor offers, payment adapter capability checks, signed publication and static banners.
3. Federated listing integration across official/community directories; discovery UI and profile themes.
4. Optional service: reservations, verified payments, campaign dashboard, redirects and analytics.
5. API/MCP/agent skills, Docker self-hosting, documentation, migration guide, SEO, accessibility and end-to-end release validation.

## Acceptance criteria
- Existing init/release/publish/sell/listing flows and protocol constants remain unchanged.
- A fresh repository can generate and publish a profile without a database; signed manifests verify and invalid ones fail closed.
- A developer can create a sponsor offer, approve creative, reconcile payment and publish a banner; unpaid/expired campaigns cannot be activated.
- Advertiser can discover and purchase an eligible offer directly from seller; no sponsorship platform commission.
- Service mode prevents double booking and handles duplicate/out-of-order events, cancellation and refund.
- Tests cover schema compatibility, signatures, ownership, escaping, malicious URLs, payment state, static rendering, mobile accessibility and end-to-end fixtures. Run existing doctor, ACC checks and protocol suite before release.
- Document limitations of static hosting, cache behavior, privacy, payment fees, and deployment options. Update CLI help, docs and marketplace integration guides.

## Scope of this PR
Architecture and implementation specification only. No runtime behavior, payment configuration, license or deployment changes. Follow-up implementation PRs must provide executable tests and evidence.
