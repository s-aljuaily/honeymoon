# Honeymoon Trip Planner - رحلة العمر

## Overview
A honeymoon trip planning and documentation web app for Sulaiman & Esraa's trip to South Africa (April 20 - May 2, 2026). Features a creative home page showcase, day-by-day guide, collaborative trip planning dashboard, interactive maps, love messages chat, boarding pass design, bookings tracker, trip progress tracking, and full Arabic RTL support with mobile bottom navigation.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter
- **State**: TanStack React Query
- **Maps**: Leaflet + CartoDB Voyager tiles (Google Maps-like, light, colorful)
- **Language**: Full Arabic RTL support with Tajawal font

## Architecture
- `shared/schema.ts` - Database schema (users, hotels, days, activities, restaurants, love_messages)
- `server/routes.ts` - REST API endpoints
- `server/storage.ts` - Database storage layer with Drizzle
- `server/seed.ts` - Initial data seeding with real trip activities
- `client/src/pages/` - Page components
- `client/src/components/trip-map.tsx` - Interactive Leaflet map component (per-day, used in dashboard)
- `client/src/components/bottom-nav.tsx` - Mobile bottom navigation (5 items)

## Database Schema
- **hotels**: 4 hotels (Lion's Eye, Garden Route Game Lodge, Views Boutique, Rockefeller)
- **days**: 12 days with city, theme, status, hotel reference
- **activities**: Per-day activities with time, duration, priority, completion, map URLs, addedBy (سليمان/إسراء), latitude/longitude
- **restaurants**: Per-day restaurant recommendations with type, rating, map URLs, completion tracking, bookingRequired, bookingStatus
- **love_messages**: Chat messages between partners with author, content, likes, likedBy array

## Pages
1. `/` - **Home**: Scrollable creative showcase with parallax hero, daily quote, trip progress bar, animated stats (6 stat cards), romantic message, full trip map (CartoDB Voyager), interactive station cards, expandable daily schedule, boarding pass flight cards, enhanced footer with quick links to day guide, love messages, flights, and bookings
2. `/day/:dayNumber` - **Day Guide**: Mobile-friendly daily itinerary with station-colored header, interactive map, activities/restaurants with completion toggles, hotel info, day navigation arrows
3. `/dashboard` or `/dashboard/:dayNumber` - **Dashboard/Planning**: Day-by-day management with hotel info, per-day interactive map, activities/restaurants CRUD operations, completion toggles, smart URL detection in notes
4. `/bookings` - **Bookings**: Track booking status for activities and restaurants that require reservations, PATCH with bookingStatus
5. `/flights` - **Flights**: Flight information with creative boarding pass design (barcode, gate, seat, passenger names). Teal for departure, purple for return.
6. `/weather` - **Weather**: Weather forecast grid for trip dates
7. `/love-messages` or `/love-letter` - **Love Messages**: Love letter with animated text + chat-like love messages system with likes
8. `/admin` - **Admin Panel**: Back-office management with 4 tabs (Days, Itinerary, Places, Hotels). Light theme, clean table layout, inline booking status dropdowns, edit dialogs, places CRUD with search

## Color Palette
- **Background**: `#0f1923` (warm dark navy) with gradients to `#162233`
- **Primary Accent**: `#14b8a6` (teal-500) / `#2dd4bf` (teal-400 for highlights)
- **Station Colors**:
  - Adventure (days 1-4): `#14b8a6` teal — gradient `from-[#14b8a6] to-[#0d9488]`
  - Nature (day 5): `#22c55e` green — gradient `from-[#22c55e] to-[#16a34a]`
  - Chilling (days 6-9): `#f59e0b` amber — gradient `from-[#f59e0b] to-[#d97706]`
  - Exploring (days 10-12): `#8b5cf6` violet — gradient `from-[#8b5cf6] to-[#7c3aed]`
- **Text**: `white/90` primary, `white/60-70` secondary, `white/50` tertiary
- **Borders/Dividers**: `white/[0.10]` to `white/[0.15]`
- **Completion green**: `#22c55e` with green glow effects
- **Logo**: Invert filter on dark backgrounds

## API Endpoints
- `GET /api/days`, `GET /api/days/:dayNumber`
- `GET /api/activities` (all activities for home page map + stations)
- `GET /api/restaurants` (all restaurants for home page stations)
- `GET /api/days/:dayId/activities`, `GET /api/days/:dayId/restaurants`
- `GET /api/hotels`, `GET /api/hotels/:id`
- `POST/PATCH/DELETE /api/activities/:id`
- `POST/PATCH/DELETE /api/restaurants/:id`
- `GET /api/love-messages`, `POST /api/love-messages`, `PATCH /api/love-messages/:id/like`
- `GET /api/places`, `GET /api/places/:id`, `POST /api/places`, `PATCH /api/places/:id`, `DELETE /api/places/:id`

## Design Features
- **Trip Progress Bar**: After hero section, shows overall completion % with 4-color gradient bar
- **Daily Quote**: Romantic Arabic quote that changes daily, displayed above progress bar
- **Boarding Pass Flight Cards**: Realistic boarding pass design with barcode, gate, seat, passenger names
- **Bottom Navigation**: Fixed mobile 5-item nav (Home, Day Guide, Bookings, Flights, Love Messages)
- **Day Guide**: Station-colored day pages with map, activities, restaurants, and navigation
- **Bookings Page**: Track and update booking status for all bookable items
- **Station Cards**: Each station has a descriptive Arabic subtitle
- **Restaurant Completion**: Green checkmark with bounce animation, green background on completion
- **Stats Section**: 6 cards (days, hotels, activities, restaurants, completed activities, visited restaurants)
- **Maps**: CartoDB Voyager tiles (light, Google Maps-like colors), 32px Arabic markers, scroll zoom, route polylines, enhanced popups with completion badges and direction links
- **CSS Animations**: shimmer, pulse-glow, safe-area-bottom for mobile

## Interactive Features
- **Activity dual actions**: Toggle completion (checkmark) + Navigate to map (compass icon) + Smart URL link in notes
- **Restaurant dual actions**: Toggle completion (visited checkmark with spring animation) + Navigate to map
- **Smart URL detection**: Notes containing URLs show clickable link icons
- **Love messages**: Send as either user, like/unlike toggle with filled heart indicator
- **Expandable Schedule**: Day items show "✓ مكتمل" badge when all activities+restaurants completed

## Data Sync Architecture
- `staleTime: Infinity` in queryClient means cache never auto-refetches
- Dashboard mutations invalidate both per-day keys and global keys to keep home page in sync
- Home page toggle mutations also invalidate both global and per-day keys
- Query keys: `["/api/activities"]`, `["/api/restaurants"]`, `["/api/days", String(dayId), "activities"]`

## Station Configs (Home Page)
- Groups days by hotelId: hotelId 1→days 1-4 (Adventure), hotelId 2→day 5 (Nature), hotelId 3→days 6-9 (Chilling), hotelId 4→days 10-12 (Exploring)
- Each station config includes: hotelId, dayNumbers, theme/themeAr, themeIcon, gradient, accentColor, glowColor, description

## Seed Data
- Does NOT re-run if DB already has data; to reset: drop tables then run db:push
