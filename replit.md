# Honeymoon Trip Planner - رحلة العمر

## Overview
A honeymoon trip planning and documentation web app for Sulaiman & Esraa's trip to South Africa (April 20 - May 2, 2026). Two main modes: **Home** (creative scrollable trip showcase) and **Dashboard** (collaborative trip planning). Features daily itinerary management, interactive maps, love messages chat, and full Arabic RTL support.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter
- **State**: TanStack React Query
- **Maps**: Leaflet + OpenStreetMap + CartoDB tiles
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
- **restaurants**: Per-day restaurant recommendations with type, rating, map URLs
- **love_messages**: Chat messages between partners with author, content, likes, likedBy array

## Pages
1. `/` - Home: Scrollable creative showcase with parallax hero, animated stats from API, romantic message, full trip map (Leaflet with all activities), interactive station cards (click activity = toggle completion, click restaurant = open map), expandable daily schedule accordion with hotels, flight info, footer
2. `/dashboard` or `/dashboard/:dayNumber` - Dashboard/Planning mode: Day-by-day management with hotel info, per-day interactive map, activities with user identity badges, restaurants, CRUD operations
3. `/flights` - Flight information (Riyadh → Doha → Cape Town)
4. `/weather` - Weather forecast
5. `/love-messages` - Love letter with animated text + chat-like love messages system with likes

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
- Color palette: Dark bg (#0c1a22), teal (#0e9aa7), light teal accent (#5ec6d4), gradients between sections
- Logo: Sulaiman_and_Esraa-02.png (black calligraphy heart, transparent bg, use CSS invert on dark bg)
- Background: Beach table image (سفرة_الاحلام) for hero section only
- Font: Tajawal (Arabic)
- Theme colors per trip phase: Adventure (teal #0e9aa7), Nature (green #3da35d), Chilling (amber #d4a24e), Exploring (purple #7c5cbf)
- Activities show who added them (سليمان or إسراء) with badge
- Map popups use DOM elements (not HTML strings) to prevent XSS
- Map pins use CSS class `.map-pin-hover` for hover scale effect

## Data Sync Architecture
- `staleTime: Infinity` in queryClient means cache never auto-refetches
- Dashboard mutations invalidate both per-day keys (`/api/days/:dayId/activities`) and global keys (`/api/activities`, `/api/restaurants`) to keep home page in sync
- Home page toggle mutations also invalidate both global and per-day keys
- Query keys: `["/api/activities"]` (all), `["/api/restaurants"]` (all), `["/api/days", String(dayId), "activities"]` (per day)

## Station Configs (Home Page)
- Groups days by hotelId: hotelId 1→days 1-4 (Adventure), hotelId 2→day 5 (Nature), hotelId 3→days 6-9 (Chilling), hotelId 4→days 10-12 (Exploring)
- Station cards show interactive activities (toggle completion) and restaurants (open map)
- Expandable daily schedule shows hotel + activities + restaurants per day

## Seed Data
- Does NOT re-run if DB already has data; to reset: drop tables then run db:push
