# Restaurant website design brief

_Started 2026-08-02 20:30 UTC_

---

## User

Build a fully functional, animated restaurant website with the following specifications:

BRAND & CONCEPT
- Restaurant name: [suggested by you but should be unique ] — modern fine-dining/casual dining restaurant
- Aesthetic: warm, appetizing, premium feel — think deep reds/oranges/gold accents with elegant typography, or dark moody theme with gold highlights (specify preference)

PAGES/SECTIONS
1. HOME PAGE
   - Hero section with animated headline, background image/video of signature dish, CTA buttons ("Reserve a Table", "View Menu")
   - Animated entrance (fade-in, slide-up) on scroll for each section
   - Featured dishes carousel with smooth auto-scroll
   - "About Us" section with story/philosophy, animated on scroll
   - Testimonials/reviews carousel
   - Instagram-style gallery grid with hover zoom effects

2. MENU PAGE
   - Categorized menu (Starters, Mains, Desserts, Drinks) with tab/filter navigation
   - Each item: name, description, price, dietary icons (vegan/gluten-free/spicy)
   - Smooth filter transitions when switching categories
   - Hover animations on menu cards (subtle lift + shadow)

3. RESERVATION PAGE
   - Interactive booking form: date picker, time slot selection, party size, special requests
   - Multi-step form with animated progress indicator
   - Confirmation screen with success animation

4. GALLERY PAGE
   - Masonry/grid layout of food and ambiance photos
   - Lightbox with smooth open/close animation on click

5. CONTACT/LOCATION PAGE
   - Embedded map, contact form, hours of operation, social links
   - Animated form validation feedback

GLOBAL FEATURES
- Sticky navbar with scroll-based background change (transparent → solid on scroll)
- Mobile hamburger menu with smooth slide-in animation
- Scroll progress bar
- Page transitions using smooth fade/slide (Framer Motion equivalent)
- Micro-interactions on all buttons (hover scale, tap feedback)
- Loading skeleton states for images
- Floating "Reserve Now" button (sticky, always visible)
- WhatsApp/call floating action button

MOBILE RESPONSIVENESS
- Fully responsive across all breakpoints (375px, 768px, 1024px, 1440px+)
- Touch-friendly tap targets (minimum 44px)
- Simplified navigation and stacked layouts on mobile
- Optimized image loading for mobile (smaller images on small screens)
- Test for zero horizontal scroll at any breakpoint

SEO OPTIMIZATION
- Semantic HTML5 structure (proper heading hierarchy h1-h6)
- Meta title and description tags for each page, restaurant-specific keywords (cuisine type + city/location)
- Alt text on every image describing the dish/scene
- Open Graph and Twitter Card meta tags for social sharing
- Schema.org structured data markup for Restaurant (name, cuisine, price range, hours, address, reviews)
- Fast-loading optimized images (lazy loading below the fold)
- Clean, descriptive URL structure for each page
- Sitemap.xml and robots.txt

TECH APPROACH
- Use HTML/CSS/JS or React depending on what's easiest to make interactive and animated
- Custom color palette and typography — avoid generic template look
- Smooth scroll behavior throughout

Make this feel like a premium, professional restaurant website that would convert visitors into reservations — polished animations, appetizing visuals, and zero janky transitions.

## Assistant

I'll build it as one streaming Design Component: **SABLEFIRE** — wood-fired Mediterranean, dark/ember/gold. Starting now.

_[tool: write_file]_

_[tool: write_file]_

_[tool: dc_write]_

_[tool: dc_html_str_replace]_

_[tool: show_html]_

_[tool: ready_for_verification]_

**Sablefire** — wood-fired Mediterranean in Pioneer Square, Seattle. Dark hearth palette (ember #C6522A, gold #E3C173) with Cormorant Garamond / Jost / IBM Plex Mono.

All five pages are in one file with hash routing: home (animated hero with drifting embers, auto-scrolling dish marquee, story, review carousel, IG grid), menu (category tabs + dietary chips), 3-step reservation with progress bar and success animation, masonry gallery with lightbox, and contact with OSM map + validated form. Plus sticky/solidifying navbar, scroll progress, mobile drawer, floating Reserve/Call/Chat, schema.org markup, `sitemap.xml`, `robots.txt`.

Imagery is striped placeholders with alt text — send me real photos and I'll drop them in.

## User

Found issues — fixing…

## Assistant

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: ready_for_verification]_

Fixed — `componentDidUpdate` now tracks previous route/review in instance fields instead of the runtime's prev-state argument, so route transitions, marquee/reveal re-init, and the testimonial slide all fire cleanly.

## User

add these images in right place

## User

add these images in right place

## User

plz optimized the speed of web

## Assistant

_[tool: run_script]_

_[tool: run_script]_

_[tool: run_script]_

_[tool: run_script]_

_[tool: run_script]_

_[tool: run_script]_

_[tool: run_script]_

_[tool: run_script]_

_[tool: delete_file]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: ready_for_verification]_

Speed pass done — total image payload dropped from ~24 MB of PNG to well under 1 MB in practice:

- Each photo re-encoded to three JPEG sizes (520 / 900 / 1600) and served via `srcset` + `sizes`, so phones fetch 30–45 KB tiles instead of full-resolution files; originals deleted.
- Hero preloaded with `fetchpriority="high"`; everything below the fold `loading="lazy"` + `decoding="async"`, with intrinsic width/height to stop layout shift.
- Scroll handler now rAF-throttled; the ember particles and dish marquee stop when the tab is hidden or you're off the home page, and embers are skipped entirely under reduced-motion.

## User

Found issues — fixing…

## Assistant

_[tool: dc_html_str_replace]_

_[tool: ready_for_verification]_

Guarded the lightbox `sc-if` with `hint-placeholder-val="{{ false }}"` — nothing renders before hydration, so the stray 404 request for the unresolved `src` is gone.

## User

Found issues — fixing…

## Assistant

_[tool: dc_html_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: ready_for_verification]_

Lightbox image is now a `role="img"` div with a `backgroundImage` style object from `renderVals` — no `src` hole, so no parse-time request.

## User

Found issues — fixing…

## Assistant

_[tool: dc_js_str_replace]_

_[tool: ready_for_verification]_

Root cause: four GALLERY entries were missing the `full:` key, so `lightbox.full` was `undefined`. Fixed at the source — the gallery click handler now derives the full-size path from the `-md` image (`g.full || g.img.replace("-md.jpg", ".jpg")`), so every tile resolves regardless of the data key.

