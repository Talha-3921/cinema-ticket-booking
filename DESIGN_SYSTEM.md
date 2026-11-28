# Phase 1.1 design system

## Phase 1.4 supporting pages and loading

About is a Server Component at /about with title/description metadata, the existing Dune background, an established translucent dark panel, Alatsi headings, Poppins copy and red feature dividers. Content explicitly describes booking/ticket features as planned and discloses mock university data. No original About or 404 Figma frame exists; these pages reuse established tokens rather than claiming pixel-perfect references.

The root not-found.tsx preserves the shared layout, displays 404 / THIS SCENE IS MISSING., and uses Button's next/link mode for / and /movies. Root metadata already supplies a default title and description, so it required no changes. Browser verification confirmed an actual HTTP 404 and automatic noindex on unmatched paths. /movies intentionally has no page yet; its Browse Movies link will resolve once Phase 2 implements the destination.

Root and movies/loading.tsx share MovieLoadingState and MovieCardSkeleton. Desktop skeleton shells use the exact 488:278.697 card ratio, 30px corner radius and 2px border; artwork uses the 435:166 ratio and 32px corners. Spacing is 44px between cards and 29px below heading placeholders. Small screens scale skeleton cards to the content width. Skeleton pulses use Tailwind animate-pulse and motion-reduce:animate-none. One status announces loading; decorative placeholders are hidden from assistive technology. No delays, network requests, temporary routes or Client Components were added for loading. The movies fallback is ready for future routes and does not implement a discovery page.

Validation: npx tsc --noEmit, npx eslint . and npm run build completed successfully. scripts/check-phase-one-pages.mjs checks production About/404 at 375,768,1280px, including metadata, active About navigation, 404 status/noindex/links, Home recovery and no horizontal overflow/runtime errors. scripts/check-loading.tsx server-renders both fallbacks and verifies three cards, status semantics and reduced-motion classes; this checks fallback components directly because static routes may load without displaying a fallback. Browser captures are outside public under the Codex visualizations directory. Existing source asset paths, root Server Component layout and reusable controls were reviewed. Suisse Int'l remains unavailable, with the previously documented Arial fallback; no font substitution changed this phase.

## Phase 1.3 Home page

app/page.tsx is now a Server Component implementing only Home, with route metadata. The existing root Navbar/Footer wrap it. PageBackground extends behind the Navbar with a negative header-height margin, so the original 1920x1080 canvas starts at viewport y0. At 1920px: title asset x61/y51, 823x564; CTA x69/y547, 230x51; spotlight x69/y658; cards y771, 488x278.697; artwork x95/y800, 435x166. The background uses the supplied Spider-Man image with the existing Figma white-30%-to-black-30% overlay. The original title asset includes its transparent padding; do not crop it.

Home uses Container, PageBackground, Button and MovieCarousel; MovieCarousel composes SectionHeading and MovieCard. movieHrefBase is a serializable string prop for Server callers. Cards link to /movies/<stable movie.id>; the featured CTA links to /movies/movie-spider-man-brand-new-day. Phase 2 must use these IDs. No destination routes are created here.

On desktop, the next arrow rotates the three movie records when all fit, maintaining stable keys. When there is overflow, it scrolls a card at a time and wraps at the end. Previous navigation remains keyboard accessible and reduced motion is respected. The original h-card token conflicted with Tailwind's spacing-derived height utility; explicit shared card height now preserves the measured geometry.

At 1280px, the hero title and vertical spacing reduce while cards retain their desktop dimensions. At 768px, shared navigation occupies two rows and cards scroll. At 375px, cards scale proportionally to fit the content width, the heading is 34px/40px, subtitle 16px/24px, and the next arrow sits below the track. These are responsive adaptations because the supplied Figma contains no mobile frames. No additional promotional sections were added.

Validation: lint, TypeScript and production build passed. scripts/check-home.mjs checks the production server on port 3013 at 1920,1280,768,375px, verifies desktop geometry, image loading, metadata, link destinations, carousel advancement and absence of page overflow/runtime errors. Browser screenshots are saved outside public in the Codex visualizations directory. Desktop and mobile screenshots were visually inspected against the Figma render and supplied reference. Suisse Int'l is still unavailable; the CTA, subtitle and navbar retain Arial as the documented substitution. The assignment-required Footer and About icon are intentional inherited differences from the original Home screenshot.

## Phase 1.2 shared shell

Navbar.tsx is a Client Component; Footer.tsx and the root layout remain Server Components. Shared destinations and mock locations live in data/navigation.ts. The destinations are /, /explore, /about and /my-tickets. Only the existing / route is implemented in this phase; the other links intentionally await their later-phase pages.

All seven frames were inspected again through Figma MCP. Each navbar uses the same capsule: x773/y49 on a 1920px canvas, 308x51px, radius 13px, rgba(32,32,32,.79). This is 33px left of the exact canvas centre and is preserved on desktop. Tab slots are spaced 81px apart; the active rectangle is 47x32px at y59, radius 12px. Icons sit at y63. The logo is 50x50px at x19/y50 with the original horizontal reflection. Right controls begin at x1627/y56, have 8px gaps, heights of 29px, and widths 30/73/116/30px, with 6px corners. Text is Suisse Int'l Regular 12px/34px with zero extra letter spacing. Home activates Home; Explore and the four booking/detail frames activate Explore; history activates My Tickets. Runtime highlighting follows the actual pathname rather than hardcoding a frame's active state.

The requested About replacement uses a custom 24px information SVG in the same slot. Remaining navigation glyphs, location glyph, chevron, moon and mock profile are exact local Figma exports. The profile PNG is a mock image, not personal authentication data. Sign In/Out and profile use React state only. Location uses three mock cities. Theme state starts in the original Figma appearance and changes global shell background/text colors only when toggled; no persistence or backend is introduced.

At widths below 900px, the capsule moves to a centred second row and the top controls retain their original dimensions. Mobile logo is 40px and outer insets are 12px. These adaptations are necessary because no mobile Figma frames exist. Footer is an assignment-required addition using existing tokens, logo and routes, with a static assignment-year copyright and student disclaimer.

Alatsi 400 and Poppins 300/400/500 remain loaded and self-hosted by next/font. This is the Next.js equivalent of the supplied Google Fonts stylesheet embed, without a duplicate remote stylesheet. Suisse Int'l remains unavailable; navbar text uses the documented Arial fallback. A licensed Suisse Int'l file is still required for exact typography parity. No new page content is implemented.

Browser checks are in scripts/check-shared-layout.mjs and run against the production server at port 3012 with a locally available Playwright entry path passed as the first argument. Screenshots are saved outside the application under the Codex visualizations folder.

Source of truth: Newxlist Figma file MrDKsiJFGq3YxwdAvjIEdZ. Inspected Home (1:2), Explore (15:371), Movie Details (21:1575), Seat Selection (35:2067), Checkout (53:4052), Confirmation (58:5067), Tickets (64:5623) through Figma MCP. Screenshots are secondary references only. The supplied screenshots are 2x exports; Figma's Home canvas is 1920 x 1080 CSS pixels.

## Tokens

Tailwind v4 tokens live in app/globals.css; no separate Tailwind config is required.

| Token | Figma value |
|---|---|
| background / foreground | #101010 / #ffffff |
| primary button | #a90707 |
| card metadata accent | #fa0004 |
| muted text | #999999 |
| card / border | #161616 / #252525 |
| control | #202020 |
| navigation surface (future) | rgba(32,32,32,0.79) |
| control / card / artwork radius | 13 / 30 / 32 px |
| card size / border | 488 x 278.697 px / 2px |
| artwork size / offset inside card | 435 x 166 px / x26, y29 |
| card gap | 44px |
| home container inset | 69px |
| button | 230 x 51px |
| background overlay | white 30% at 0%, black 30% at 51.481% |

Typography has zero additional letter spacing. Alatsi Regular display headings: 64px / 50px. Poppins Medium card titles: 15px / 34px. Metadata labels: Poppins Medium 12px / 34px; values: Poppins Light 14px / 34px, positioned 16px below labels. Supporting text and buttons: Suisse Int'l Regular 20px / 34px. Heading/subtitle group height: 84px. Downloaded Google fonts are self-hosted by next/font.

**Exact-match limitation:** Suisse Int'l is named by Figma but no licensed font file was supplied. The declared family falls back to Arial until a licensed font is added with @font-face or next/font/local. Do not describe this fallback as an exact match. No mobile Figma frames were supplied. Container insets adapt on smaller screens; card geometry remains fixed and horizontally scrollable. No visual browser comparison was performed in this phase because no application pages were implemented.

## Component contracts

- Button: children, variant (primary/secondary), optional href, native button props. href renders next/link; use native button props only in button mode. Event handlers require a client caller. Default type is button.
- IconButton: required accessible label and children plus native button props. Its caller supplies dimensions and icon. Event handlers require a client caller.
- Container: native div props; 1920px maximum width, 69px desktop inset, 20px compact inset.
- SectionHeading: title, optional subtitle, id, className; semantic h2. Uppercase text is supplied by callers.
- MovieCard: movie (Movie), optional href and className. No assumed routes. Server compatible. Artwork is cropped with object-cover into the exact Figma landscape slot; no extra gradient is added. Supplied artwork already contains the dark treatment. Static rating decoration uses the exact composite Figma SVG, not an invented favorite action.
- MovieCarousel: readonly movies, title, optional subtitle, className, getMovieHref. Client component for ref-based horizontal scrolling; maps stable movie.id keys. Native scrolling and keyboard focus work; next arrow and keyboard-accessible previous control scroll 532px. Respects reduced motion. A getMovieHref function must originate inside a Client Component; Server callers can omit it until routes exist.
- PageBackground: src, children, optional CSS object position, overlay (CSS gradient string or false), preload and className. Default overlay matches Figma. Use a relative minimum-height wrapper for content and a decorative next/image layer. Callers define page-specific height and positioning from their frame; do not apply a single background crop to every page.

All components except MovieCarousel are Server compatible; importing them from a client module includes them in that client subtree. Do not add use-client to every file.

## Data and assets

Seven domain interfaces are exported from types/index.ts. IDs are stable strings; relationships use entity IDs. startsAt/createdAt use ISO 8601 timestamps; timeZone is an IANA name. Currency amounts are PKR. No payment credentials are stored.

Initial homeMovies contains the three records in the supplied design: Dune (2026), Tron Ares (2020), Arcane (2019). Years and metadata intentionally reproduce the mockup, not external film facts. Phase 2 can expand the data without changing component markup.

All 32 supplied individual asset PNGs are copied into public/assets with lowercase, descriptive kebab-case names. data/asset-manifest.json records every exact source-to-output mapping, original dimensions and before/after byte sizes. Seven large photographic assets use lossless WebP: dimensions, aspect ratios and transparency are preserved. Other source PNGs are copied byte-for-byte. Source files remain untouched. Full-page screenshots are excluded.

Two additional exact composite SVGs were downloaded through the Figma MCP asset URLs: Home 6:33 rating and 6:244 carousel-next. Their PNG counterparts contain only the glyph, so use the SVGs for the complete circle/border/icon shown in Figma. No temporary URLs are referenced by application components.

## Future phase rules

Preserve the Next.js initialization and App Router. Compose these foundations when implementing Home in the next phase. app/page.tsx remains the initialization page for now. Do not add booking, checkout, tickets or authentication pages in Phase 1.1. Empty booking/tickets/context directories are reserved with .gitkeep files. Use next/image for images and next/link for navigation. Do not embed full-page reference screenshots, invent colors or fonts, duplicate movie cards, or add a backend. Use the frame's CSS-pixel measurements, not the 2x exported screenshot dimensions. Verify the licensed Suisse font and browser rendering before claiming pixel-perfect parity.
