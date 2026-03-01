# Honeymoon Trip Planner - رحلة العمر

## Overview
A honeymoon trip planning and documentation web app for Sulaiman & Esraa's trip to South Africa (April 20 - May 2, 2026). Two main modes: **Presentation** (slideshow showcase) and **Dashboard** (collaborative trip planning). Features daily itinerary management, interactive maps, love messages chat, and full Arabic RTL support.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter
- **State**: TanStack React Query
- **Maps**: Leaflet + OpenStreetMap
- **Language**: Full Arabic RTL support with Tajawal font

## Architecture
- `shared/schema.ts` - Database schema (users, hotels, days, activities, restaurants, love_messages)
- `server/routes.ts` - REST API endpoints
- `server/storage.ts` - Database storage layer with Drizzle
- `server/seed.ts` - Initial data seeding with real trip activities
- `client/src/pages/` - Page components
- `client/src/components/trip-map.tsx` - Interactive Leaflet map component

## Database Schema
- **hotels**: 4 hotels (Lion's Eye, Garden Route Game Lodge, Views Boutique, Rockefeller)
- **days**: 12 days with city, theme, status, hotel reference
- **activities**: Per-day activities with time, duration, priority, completion, map URLs, addedBy (سليمان/إسراء), latitude/longitude
- **restaurants**: Per-day restaurant recommendations with type, rating, map URLs
- **love_messages**: Chat messages between partners with author, content, likes, likedBy array

## Pages
1. `/` - Presentation mode: Slideshow with hero (logo + beach bg), love message, South Africa info, schedule overview, 4 station detail slides, flights, quick links
2. `/dashboard` or `/dashboard/:dayNumber` - Dashboard/Planning mode: Day-by-day management with hotel info, interactive map, activities with user identity badges, restaurants, CRUD operations
3. `/flights` - Flight information (Riyadh → Doha → Cape Town)
4. `/weather` - Weather forecast
5. `/love-messages` - Love letter with animated text + chat-like love messages system with likes

## API Endpoints
- `GET /api/days`, `GET /api/days/:dayNumber`
- `GET /api/days/:dayId/activities`, `GET /api/days/:dayId/restaurants`
- `GET /api/hotels`, `GET /api/hotels/:id`
- `POST/PATCH/DELETE /api/activities/:id`
- `POST/PATCH/DELETE /api/restaurants/:id`
- `GET /api/love-messages`, `POST /api/love-messages`, `PATCH /api/love-messages/:id/like`

## Design
- Color palette: Deep marine blue, teal (#2a7f8f), sandy beige, soft white
- Logo: Sulaiman_and_Esraa-02.png (black calligraphy heart, transparent bg)
- Background: Beach table image (سفرة_الاحلام) for hero only
- Font: Tajawal (Arabic)
- Theme colors per trip phase: Adventure (teal), Nature (green), Chilling (amber), Exploring (purple)
- Activities show who added them (سليمان or إسراء) with badge
