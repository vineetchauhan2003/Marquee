# PRODUCT.md — Marquee

## Register
product

## What it is
Marquee is a movie ticket booking web app in the spirit of BookMyShow: browse
what's playing, pick a cinema and showtime, choose your exact seats on a live
seat map, and walk away with a confirmed ticket. It is a moviegoer-facing
consumer product — fast, cinematic, and confidence-building right up to the
moment of purchase.

## Who it's for
Moviegoers booking seats for themselves and their group. They arrive knowing
roughly what they want ("something tonight near me") and need to get from
discovery → seats → confirmed ticket with zero friction and full clarity on
price, timing, and where they'll be sitting.

## Core screens
1. **Now Showing (Home)** — hero carousel of featured films + a filterable grid
   of movies now playing (genre, language, format, search). The discovery surface.
2. **Movie Detail** — synopsis, cast, rating, runtime, formats, and a date +
   cinema + showtime picker that launches booking.
3. **Seat Selection** — the centerpiece: an interactive auditorium map with seat
   tiers (Recliner / Premium / Standard), live availability, selection, and a
   running price summary docked at the bottom.
4. **Checkout** — order summary (movie, cinema, showtime, seats, tier breakdown,
   fees), contact details, and a mock payment step.
5. **Ticket / Confirmation** — a boarding-pass-style ticket with QR, seat list,
   and hall/screen reminder.
6. **My Bookings** — history of past and upcoming bookings with quick access to
   each ticket.

## Tone / identity
Cinematic and premium — the hush of a theatre right before the lights drop.
Deep, dark auditorium canvas so posters and the glowing screen dominate; a warm
marquee-amber accent for the "book"/selected moments, like bulbs on an old
theatre sign. Confident, unfussy, trustworthy at the payment step. Not neon, not
playful — closer to a well-run premium multiplex than a discount ticket kiosk.

## Notes
- Do not stop to "initialize project context" — the context is already set up here.
- Never scaffold, install dependencies, or run a dev server; the platform owns the
  build and preview.
