# Honeymoon Trip Planner - رحلة العمر

## Overview
A premium honeymoon trip planning app for Sulaiman & Esraa's trip to South Africa (April 20 - May 2, 2026). Features a day-by-day itinerary with expandable schedule/activities, booking tracker, map links, useful links, and admin panel. Full Arabic RTL support with mobile-first design.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter
- **State**: TanStack React Query
- **Language**: Full Arabic RTL support

## Architecture
- `shared/schema.ts` - Database schema (users, hotels, days, activities, restaurants, places, scheduleItems)
- `server/routes.ts` - REST API endpoints
- `server/storage.ts` - Database storage layer with Drizzle
- `server/seed.ts` - Complete 12-day itinerary seeding with all activities, schedule items, places, and hotels
- `client/src/pages/` - Page components (home, bookings, map, links, admin)
- `client/src/components/bottom-nav.tsx` - Mobile bottom navigation (4 tabs)

## Database Schema
- **hotels**: 4 hotels (Lion's Eye, Botlierskop, Views Boutique, Rockefeller)
- **days**: 13 entries (12 days, with Day 7 having A/B variants via `variant` field)
- **activities**: 45 per-day activities with category, mapUrl, bookingUrl, officialWebsite, bookingRequired/bookingStatus
- **scheduleItems**: 75 time-slotted entries per day (timeSlot, descriptionAr, sortOrder)
- **places**: 38 master place records for admin search
- **restaurants**: Per-day restaurant recommendations (currently unused in new UI)

## Pages
1. `/` - **Home**: Hero section, countdown timer, flight summary cards, horizontal hotel scroll, expandable day-by-day itinerary cards with schedule items and activity cards showing map/booking/website links
2. `/bookings` - **Bookings**: Booking tracker with summary stats, progress bar, and card-based list with inline status dropdown (none/pending/booked)
3. `/map` - **Map**: All map links organized by hotels and days, direct Google Maps links
4. `/links` - **Links**: Emergency contacts, tourism links, hotel links, quick booking links
5. `/admin` - **Admin Panel**: Back-office management with tabs (Days, Itinerary, Places, Hotels)

## Color Palette
- **Background**: `#f7f4ee` (warm cream)
- **Header/Nav**: `#13202b` (dark navy)
- **Gold Accent**: `#e2c36b` (highlights, labels)
- **Day Colors**: sky (days 1-4 Cape Town), amber (day 5 safari), emerald (days 6-9 Garden Route), violet (days 10-12 return)
- **Cards**: White with `border-stone-200`, rounded-xl/2xl

## API Endpoints
- `GET /api/days`, `GET /api/hotels`, `GET /api/activities`, `GET /api/places`
- `GET /api/schedule-items`, `GET /api/days/:dayId/schedule-items`
- `POST /api/schedule-items`, `DELETE /api/schedule-items/:id`
- `POST/PATCH/DELETE /api/activities/:id`, `POST/PATCH/DELETE /api/places/:id`
- `GET /api/restaurants`

## Day 7 Variants
Day 7 has two variants stored as separate rows:
- **7A** (variant="A"): Includes Knysna Lagoon boat charter
- **7B** (variant="B"): Same route without boat

## Seed Data
- Does NOT re-run if DB already has data; to reset: clear tables then restart app
- Contains complete 12-day itinerary from reference files with all correct activities, schedule items, and places

## Bottom Navigation
4 tabs: الرئيسية (Home), الحجوزات (Bookings), الخريطة (Map), روابط (Links)
Admin hidden from nav, accessible via settings icon in header.
