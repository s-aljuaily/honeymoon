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
- `server/seed.ts` - Complete itinerary seeding: 4 pre-trip setup days + 13 trip days (12 days with Day 7 A/B variants)
- `client/src/pages/` - Page components (home, itinerary, bookings, map, links, admin)
- `client/src/components/bottom-nav.tsx` - Mobile bottom navigation (5 tabs)

## Database Schema
- **hotels**: 4 hotels (Lion's Eye, Botlierskop, Views Boutique, Rockefeller)
- **days**: 17 entries total:
  - 4 pre-trip setup days (dayNumber -3 to 0): Wedding night, relaxation, prep, travel day
  - 13 trip days (dayNumber 1-12, with Day 7 having A/B variants via `variant` field)
- **activities**: 45 per-day activities with category, mapUrl, bookingUrl, officialWebsite, bookingRequired/bookingStatus
- **scheduleItems**: 88 time-slotted entries per day (timeSlot, descriptionAr, sortOrder)
- **places**: 38 master place records for admin search
- **restaurants**: Per-day restaurant recommendations

## Pages
1. `/` - **Home**: Hero section with countdown timer, "Trip in Numbers" stats grid (days/hotels/cities/memories), flights + hotels scroll in combined "Travel & Accommodation" section, pre-trip days section, expandable day-by-day itinerary cards
2. `/itinerary` - **Itinerary**: Detailed program with region filter chips (الكل/الرياض/كيب تاون/السفاري/جاردن روت), expandable day cards with timeline schedule and activity cards with booking status badges
3. `/bookings` - **Bookings**: Booking tracker grouped by day, summary stats grid, progress bar, inline status dropdown (لم يُحجز/انتظار/تم الحجز)
4. `/map` - **Map**: Embedded Google Maps iframe, collapsible sections for hotels and day-by-day activities with map links
5. `/links` - **Links**: Rich sections for emergency/safety, required bookings, travel info (currency/SIM/visa/insurance), aviation, tourism, and hotel links
6. `/admin` - **Admin Panel**: Back-office management with tabs for days/activities/restaurants/places, PlaceSearchCombobox with click-outside handling, reseed endpoint

## Color Palette
- **Background**: `#f7f4ee` (warm cream)
- **Header/Nav**: `#13202b` (dark navy)
- **Gold Accent**: `#e2c36b` (highlights, labels)
- **Day Colors**: rose (pre-trip days ≤0), sky (days 1-4 Cape Town), amber (day 5 safari), emerald (days 6-9 Garden Route), violet (days 10-12 return)
- **Cards**: White with `border-stone-200`, rounded-xl/2xl

## Bottom Navigation
5 tabs: الرئيسية (Home), البرنامج (Itinerary), الحجوزات (Bookings), الخريطة (Map), روابط (Links)
Admin hidden from nav, accessible via settings icon in header.

## API Endpoints
- `GET /api/days`, `GET /api/hotels`, `GET /api/activities`, `GET /api/places`
- `GET /api/schedule-items`, `GET /api/days/:dayId/schedule-items`
- `POST /api/schedule-items`, `DELETE /api/schedule-items/:id`
- `POST/PATCH/DELETE /api/activities/:id`, `POST/PATCH/DELETE /api/places/:id`
- `GET /api/restaurants`
- `POST /api/admin/reseed` - Clears all data and reseeds from scratch

## Day 7 Variants
Day 7 has two variants stored as separate rows:
- **7A** (variant="A"): Includes Knysna Lagoon boat charter
- **7B** (variant="B"): Same route without boat

## Pre-Trip Setup Days
4 days before the trip (dayNumber -3 to 0):
- **-3** (Apr 17): Wedding night - hotel check-in, rest
- **-2** (Apr 18): Relaxation + spa + family visit
- **-1** (Apr 19): Home + travel prep
- **0** (Apr 20): Travel day (RUH→DOH→CPT)

## Seed Data
- Does NOT re-run if DB already has data
- Use `POST /api/admin/reseed` to force full rebuild (clears all tables then reseeds)
- Contains complete itinerary from reference files with all activities, schedule items, and places

## Region Filtering (Itinerary Page)
- **riyadh**: dayNumber ≤ 0 (pre-trip)
- **cape-town**: Cape Town + Hermanus + days 10-12
- **safari**: Mossel Bay + day 5
- **garden-route**: Wilderness, Knysna, Plettenberg, Sedgefield
