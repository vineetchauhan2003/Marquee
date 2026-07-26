# PLAN.md — Marquee

## APP
- Name: Marquee
- A cinematic movie ticket booking app: browse now-showing films, pick a cinema
  and showtime, choose exact seats on a live seat map, and get a confirmed ticket.
- Target users: moviegoers booking seats for themselves and their group.
- Primary device: mobile-first responsive (works from phone up to desktop).

## FEATURES

1. **Browse & Discover (Now Showing)**
   Home surface listing all films currently playing. A featured hero carousel
   rotates 3–5 highlighted films; below it, a responsive grid of movie cards
   (poster, title, certification, genres, rating, formats). A sticky filter bar
   supports full-text search (title/cast) plus filters for genre, language, and
   format (2D / 3D / IMAX), and a sort (Popularity / Rating / Release date).
   Acceptance: search filters the grid live as the user types; each filter narrows
   results; combining filters ANDs them; clearing a filter restores results;
   an empty result shows a real empty state with a "Clear filters" action.

2. **Movie Detail**
   Full page for one film: backdrop banner, poster, title, certification, runtime,
   genres, languages, formats, average rating, synopsis, and a horizontally
   scrolling cast list (photo + name + role). A "Coming Soon" film shows a release
   date and a disabled booking area instead of showtimes.
   Acceptance: reaching a movie shows all its metadata; a "Now Showing" film shows
   the showtime picker (Feature 3); a "Coming Soon" film shows no showtimes and a
   "Notify me" (toast) affordance; an unknown movie id shows a not-found state.

3. **Showtime Selection (on Movie Detail)**
   Inline picker to choose a booking: a horizontal date strip (next 7 days), then
   a list of cinemas near the user, each expanded to its available showtimes for
   the selected date. Each showtime chip shows start time, format, screen/hall
   name, and a lowest-price-from label; sold-out showtimes are visibly disabled.
   Selecting a showtime navigates to Seat Selection.
   Acceptance: changing the date reloads that date's showtimes; a cinema with no
   showtimes on the date is hidden; sold-out chips are non-clickable; selecting a
   valid showtime carries movie + cinema + showtime + date into seat selection.

4. **Interactive Seat Selection**
   The centerpiece. Renders the chosen hall's seat map: a glowing "SCREEN THIS WAY"
   marker at top, rows labeled A–N, seats grouped by tier (Recliner / Premium /
   Standard) with aisle gaps. Each seat shows one of four states: available,
   selected, occupied (booked), or unavailable (blocked/aisle). Tapping toggles
   selection up to a max party size (10). A legend explains states and tier prices.
   A persistent bottom bar shows count, seats, running total, and a "Proceed"
   button. Pinch/scroll pan on small screens; a compact quantity stepper sets how
   many seats before selecting (auto-suggests adjacent seats optionally).
   Acceptance: occupied/unavailable seats can't be selected; selecting shows the
   seat highlighted with its tier price; total updates instantly; exceeding the max
   shows an inline warning toast; Proceed is disabled with 0 seats; the summary
   reflects exactly the selected seats and per-tier subtotals.

5. **Checkout**
   Order review + mock payment. Left/top: itemized summary (movie, cinema, hall,
   date/time, seats grouped by tier with subtotals, convenience fee, taxes, grand
   total). Right/bottom: contact details form (name, email, phone) and a payment
   method selector (Card / UPI / Wallet — mock) with a mock card form. A "Apply
   promo code" field validates against a small seeded code list (e.g. FIRST50).
   Acceptance: form validates required fields and email/phone format before Pay is
   enabled; a valid promo applies a visible discount and recomputes the total; an
   invalid promo shows an inline error; "Pay" shows a processing state (~1.5s)
   then creates a Booking and navigates to Confirmation; a seat conflict (already
   booked meanwhile) shows an error and returns to seat selection.

6. **Ticket / Confirmation**
   Boarding-pass-style ticket: movie poster/title, cinema + hall, date/time, seat
   list, tier badges, total paid, a booking reference, and a generated QR code
   block. Actions: "Add to my bookings" (auto-saved), "Download" (print), and
   "Book another". A success toast confirms the booking.
   Acceptance: the ticket shows the exact booking just made; the booking persists
   and appears in My Bookings; refreshing the confirmation page by reference still
   shows the ticket.

7. **My Bookings**
   List of the user's bookings split into Upcoming and Past tabs. Each row/card
   shows movie, cinema, date/time, seats, status (Confirmed / Cancelled /
   Completed), and total. Opening one shows its full ticket. Upcoming bookings can
   be cancelled (confirm dialog; frees the seats). Empty state invites browsing.
   Acceptance: a new booking appears under Upcoming; a past-dated booking appears
   under Past as Completed; cancelling moves it to Cancelled and restores seat
   availability; empty tabs show a real empty state with a "Browse movies" CTA.

## SCREENS
- **Now Showing (`/`)** — hero carousel, filter/search bar, movie grid. Loading:
  skeleton cards. Empty (no filter matches): illustration + "No films match" +
  Clear filters. Error: retry panel.
- **Movie Detail (`/movies/:movieId`)** — backdrop, metadata, cast, showtime
  picker. Loading: skeleton hero + rows. Empty (coming soon): release banner +
  Notify me. Not-found: "We couldn't find that film" + back to browse.
- **Seat Selection (`/book/:showtimeId`)** — seat map, legend, quantity stepper,
  sticky summary bar. Loading: skeleton seat grid. Error: "Couldn't load this
  hall" retry. (No true empty — a hall always has seats.)
- **Checkout (`/checkout`)** — order summary, contact form, payment, promo.
  Guard: if no selection in state, redirect to browse with a toast.
- **Confirmation (`/ticket/:bookingRef`)** — ticket pass, QR, actions. Not-found:
  "Ticket not found".
- **My Bookings (`/bookings`)** — Upcoming/Past tabs, booking cards. Loading:
  skeleton list. Empty: "No bookings yet" + Browse movies.
- **App shell** — top navigation bar (Marquee wordmark, Now Showing, My Bookings,
  a location/city selector, dark/light toggle). Responsive: nav collapses to a
  sheet menu on mobile; the seat-selection summary bar is always docked bottom.

## DATA MODEL & STATE
- **PERSISTENCE: local** — all data lives in the browser via localStorage, managed
  with a zustand store. Movies/cinemas/showtimes are seeded static data; bookings
  and seat-occupancy overrides are written to localStorage. No backend.
- **AUTH: public** — single-user personal booking tool with no sign-in concept; a
  mock "guest" identity holds My Bookings. No login page is built.

Entities (localStorage shapes / seed data):
- **Movie**: id, title, certification (U/UA/A), runtimeMinutes, genres[], languages[],
  formats[] (2D/3D/IMAX), rating (0–10), releaseDate, status (now-showing |
  coming-soon), synopsis, posterUrl, backdropUrl, cast[] ({name, role, photoUrl}).
  Seed: **18+ films** (mix of now-showing and coming-soon), varied genres,
  languages, ratings, realistic runtimes and release dates.
- **Cinema**: id, name, area/locality, city, amenities[] (Recliner, Dolby, F&B),
  screens[] ({hallId, name, format, seatLayout}). Seed: **8+ cinemas** across 2–3
  cities.
- **SeatLayout**: rows[] with row label + seats[] ({seatNumber, tier, kind}) where
  tier ∈ {recliner, premium, standard} and kind ∈ {seat, aisle, blocked}. ~12–14
  rows, ~180–220 seats per hall, with realistic aisles and tier zones.
- **Showtime**: id, movieId, cinemaId, hallId, date, startTime, format,
  basePriceByTier ({recliner, premium, standard}), occupiedSeats[] (seed a
  realistic scatter, ~20–45% filled per show). Seed: **60+ showtimes** across the
  next 7 days so every now-showing film has multiple options.
- **Booking**: bookingRef, movieId, cinemaId, hallId, showtimeId, date, startTime,
  seats[] ({seatId, tier, price}), subtotal, convenienceFee, taxes, discount,
  total, contact ({name,email,phone}), status (confirmed | cancelled | completed),
  createdAt. Seed: **4–6 sample bookings** (mix of upcoming/past) so My Bookings
  looks alive on first run.
- **PromoCode**: code, type (flat|percent), value, minTotal. Seed: 3 codes.
- Currency: **₹ (INR)**, formatted with thousands separators. Dates via date-fns.
- UI/selection state (current movie, date, showtime, selected seats, party size,
  promo, checkout contact) lives in the zustand store; server-like data is read via
  data hooks in `src/data/` backed by the seed + localStorage.

## COMPONENTS (shadcn/ui)
- **Card** — movie cards, cinema/showtime blocks, ticket, booking cards.
- **Carousel** — featured hero on Now Showing.
- **Input / Select / Command** — search, filters, contact form, city selector.
- **Tabs** — My Bookings (Upcoming/Past); format toggle.
- **Badge** — certification, formats, tier chips, booking status.
- **Button / Toggle / ToggleGroup** — filters, seat quantity, actions.
- **Dialog / AlertDialog** — cancel-booking confirm, promo help.
- **Sheet** — mobile nav; mobile filter panel.
- **Skeleton** — all loading states.
- **Separator, ScrollArea** — cast rail, order summary, seat map scroll.
- **Sonner (toast)** — confirmations, warnings, notify-me.
- **Tooltip** — seat state / tier price on hover.
- Custom (built on primitives): SeatMap grid, SeatLegend, ShowtimePicker,
  DateStrip, PriceSummaryBar, TicketPass, QR block.

## DESIGN SYSTEM

- **Color mode: dark.** Usage scene: a moviegoer at 8pm on their phone in dim
  light, browsing tonight's shows and picking seats — the product is the glow of a
  screen in a dark room. Posters and the seat map must luminesce against near-black,
  exactly like a cinema. Light mode ships as a fully-tokenized alternate via the
  `.dark` toggle for daytime desktop use.
- **Color strategy: committed.** A deep, near-black auditorium canvas dominates;
  one warm **marquee-amber** primary carries CTAs, selected seats, links-in-action,
  and the wordmark — the bulbs on an old theatre sign. A cool **steel-teal** accent
  provides the second brand note (Premium tier, info, secondary highlights).
- **Palette (OKLCH, dark — primary mode):**
  - background `oklch(0.15 0.008 60)`, card/popover `oklch(0.19 0.010 60)`,
    sidebar `oklch(0.17 0.009 60)` — near-black, faint warm tint toward amber.
  - foreground `oklch(0.96 0.004 60)`, muted-foreground `oklch(0.70 0.008 60)`.
  - primary (marquee amber) `oklch(0.82 0.145 78)` with dark
    primary-foreground `oklch(0.20 0.03 70)` (dark text on the gold fill — reads
    like a lit marquee button).
  - accent (steel-teal) `oklch(0.68 0.095 215)`, accent-foreground
    `oklch(0.15 0.02 215)`.
  - border/input `oklch(0.28 0.010 60)`, ring = primary.
  - Neutrals carry only ~0.008–0.010 chroma (near-achromatic) so the warmth reads
    from the amber and typography, never as a cream/beige surface.
- **Palette (light alternate):** background `oklch(0.99 0.004 75)` (near-pure
  white, not a warm cream), card pure white, primary amber `oklch(0.70 0.150 72)`,
  accent teal `oklch(0.55 0.100 215)`, ink `oklch(0.22 0.010 60)`. Full token set
  in `theme.json`.
- **Semantic / seat colors:** available seat = neutral outline on surface;
  selected = primary amber fill; occupied = muted filled (`muted` + reduced
  opacity, non-interactive); success (booking confirmed) = green
  `chart-4 oklch(0.74 0.130 155)`; error/destructive = `oklch(0.62 0.19 25)`;
  info = accent teal. Seat tiers map to chart tokens: Recliner→chart-1 (amber),
  Premium→chart-2 (teal), Standard→chart-3 (coral). Chart ramp is a deliberate
  multi-hue sequence: amber 78° → teal 215° → coral 25° → green 155° → plum 300°.
- **Contrast (WCAG AA):** foreground `0.96` on background `0.15` ≈ 15:1; muted
  `0.70` on `0.15` ≈ 6:1 (body-safe); dark text `0.20` on amber `0.82` passes AA;
  white/near-white text on teal and destructive fills. No muted-gray body text on
  tinted surfaces.
- **Font:** display **Big Shoulders Display** (tall, condensed, marquee/one-sheet
  character) for the wordmark, movie titles, screen marker, and section headers;
  body/UI **Hanken Grotesk** (open humanist grotesque, crisp at data density) for
  everything else. Contrast axis: extreme condensed display vs. open humanist body.
  Neither is a reflex default.
- **Layout:** top navigation bar (no sidebar) + full-width content; airy on
  discovery/detail, dense on the seat map. Seat Selection docks a persistent
  bottom PriceSummaryBar. Movie grid uses `repeat(auto-fill, minmax(180px,1fr))`.
  Dark mode is the default token set; light mode swaps tokens via `.dark` class,
  never per-component overrides.
- **Corner radius: `0.375rem`** — crisp, ticket-like edges (theatre signage and
  boarding passes are precise, not pillowy); pills only for badges/tier chips.
- Avoid AI tells: no purple gradients, no cream/beige body bg, no gradient text,
  no colored side-stripe borders, no neon-on-dark. Amber-on-near-black is the
  committed identity, applied with restraint (accent is rare and meaningful).

## NOTES
- Resolved ambiguities: scope is **movies only** (no live events), primary user is
  **moviegoers** (no admin), persistence is **local**, auth is **public** (guest
  identity). Party-size max = 10. Currency = INR (₹).
- Payment is **mock** (no real gateway); "Pay" simulates processing then confirms.
- QR is a generated visual block (deterministic from bookingRef), not a scannable
  real ticket.
- Seat occupancy from bookings made in-app is layered over seeded occupancy in
  localStorage, so booking a seat removes it from availability for later views;
  cancelling restores it.
- Non-goals for v1: real payments, seat holds/timers across sessions, multi-user
  accounts, reviews/ratings submission, food & beverage add-ons.
