# Honeymoon Trip Planner - رحلة العمر

## Overview
A honeymoon trip planning and documentation web app for Sulaiman & Esraa's trip to South Africa (April 20 - May 2, 2026). Two main modes: **Home** (creative scrollable trip showcase) and **Dashboard** (collaborative trip planning). Features daily itinerary management, interactive maps, love messages chat, and full Arabic RTL support.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter
- **State**: TanStack React Query
- **Maps**: Leaflet + OpenStreetMap + CartoDB dark tiles
- **Language**: Full Arabic RTL support with Tajawal font

## Architecture
- `shared/schema.ts` - Database schema (users, hotels, days, activities, restaurants, love_messages)
- `server/routes.ts` - REST API endpoints
- `server/storage.ts` - Database storage layer with Drizzle
- `server/seed.ts` - Initial data seeding with real trip activities
- `client/src/pages/` - Page components
- `client/src/components/trip-map.tsx` - Interactive Leaflet map component (per-day, used in dashboard)

## Database Schema
- **hotels**: 4 hotels (Lion's Eye, Garden Route Game Lodge, Views Boutique, Rockefeller)
- **days**: 12 days with city, theme, status, hotel reference
- **activities**: Per-day activities with time, duration, priority, completion, map URLs, addedBy (سليمان/إسراء), latitude/longitude
- **restaurants**: Per-day restaurant recommendations with type, rating, map URLs, completion tracking
- **love_messages**: Chat messages between partners with author, content, likes, likedBy array

## Pages
1. `/` - Home: Scrollable creative showcase with parallax hero, animated stats, romantic message, full trip map (dark CartoDB tiles), interactive station cards with dual-action buttons (toggle completion + navigate to map), expandable daily schedule with completion tracking, flight info, footer
2. `/dashboard` or `/dashboard/:dayNumber` - Dashboard/Planning mode: Day-by-day management with hotel info, per-day interactive map, activities/restaurants with completion toggles and smart URL detection in notes (LinkifyText component), CRUD operations
3. `/flights` - Flight information (Riyadh ← Doha ← Cape Town, arrows correct for RTL)
4. `/weather` - Weather forecast
5. `/love-messages` - Love letter with animated text + chat-like love messages system with likes/unlikes

## API Endpoints
- `GET /api/days`, `GET /api/days/:dayNumber`
- `GET /api/activities` (all activities for home page map + stations)
- `GET /api/restaurants` (all restaurants for home page stations)
- `GET /api/days/:dayId/activities`, `GET /api/days/:dayId/restaurants`
- `GET /api/hotels`, `GET /api/hotels/:id`
- `POST/PATCH/DELETE /api/activities/:id`
- `POST/PATCH/DELETE /api/restaurants/:id`
- `GET /api/love-messages`, `POST /api/love-messages`, `PATCH /api/love-messages/:id/like`

## Design
- Color palette: Dark bg (#0a141c), teal (#0d8a94), light teal accent (#5ec6d4), gradients between sections
- Logo: Sulaiman_and_Esraa-02.png (black calligraphy heart, transparent bg, use CSS invert on dark bg)
- Background: Beach table image (سفرة_الاحلام) for hero section only
- Font: Tajawal (Arabic)
- Theme colors per trip phase:
  - Adventure (teal #0d8a94) - days 1-4
  - Nature (green #2d8f4e) - day 5
  - Chilling (amber #c8923a) - days 6-9
  - Exploring (purple #6b4fbf) - days 10-12
- Station cards have glow shadows matching their accent color
- SectionDivider component between major sections (decorative gradient lines)
- Expandable schedule days have colored right-border (RTL) matching station color
- Activities show who added them (سليمان or إسراء) with badge
- Map popups use DOM elements (not HTML strings) to prevent XSS
- Map pins use CSS class `.map-pin-hover` for hover scale effect
- Completed activities/restaurants show green glow on map pins

## Interactive Features
- **Activity dual actions**: Toggle completion (checkmark) + Navigate to map (compass icon) + Smart URL link in notes (link icon)
- **Restaurant dual actions**: Toggle completion (visited checkmark) + Navigate to map (compass icon)
- **Smart URL detection**: Notes containing URLs show clickable link icons (home page) or inline "رابط" links (dashboard LinkifyText component)
- **Love messages**: Send as either user, like/unlike toggle with filled heart indicator

## Data Sync Architecture
- `staleTime: Infinity` in queryClient means cache never auto-refetches
- Dashboard mutations invalidate both per-day keys (`/api/days/:dayId/activities`) and global keys (`/api/activities`, `/api/restaurants`) to keep home page in sync
- Home page toggle mutations also invalidate both global and per-day keys
- Query keys: `["/api/activities"]` (all), `["/api/restaurants"]` (all), `["/api/days", String(dayId), "activities"]` (per day)

## Station Configs (Home Page)
- Groups days by hotelId: hotelId 1→days 1-4 (Adventure), hotelId 2→day 5 (Nature), hotelId 3→days 6-9 (Chilling), hotelId 4→days 10-12 (Exploring)
- Station cards show interactive activities (dual: toggle completion + navigate) and restaurants (dual: toggle completion + navigate)
- Expandable daily schedule shows hotel + activities + restaurants per day with completion counters

## Seed Data
- Does NOT re-run if DB already has data; to reset: drop tables then run db:push
