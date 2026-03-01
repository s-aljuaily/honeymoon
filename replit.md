# Honeymoon Trip Planner - رحلة العمر

## Overview
A honeymoon trip planning and documentation web app for Sulaiman & Esraa's trip to South Africa (April 20 - May 2, 2026). Features daily itinerary management, hotel info with Google Maps links, activities tracking, restaurant recommendations, flight details, and weather info.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter
- **State**: TanStack React Query
- **Language**: Full Arabic RTL support with Tajawal font

## Architecture
- `shared/schema.ts` - Database schema (users, hotels, days, activities, restaurants)
- `server/routes.ts` - REST API endpoints
- `server/storage.ts` - Database storage layer with Drizzle
- `server/seed.ts` - Initial data seeding
- `client/src/pages/` - Page components (home, day-view, flights, weather, love-letter)

## Database Schema
- **hotels**: 4 hotels across the trip (Lion's Eye, Garden Route Game Lodge, Views Boutique, Rockefeller)
- **days**: 12 days with city, theme, status, and hotel reference
- **activities**: Per-day activities with time, duration, priority, completion status, map URLs
- **restaurants**: Per-day restaurant recommendations with type, rating, map URLs

## Pages
1. `/` - Home page with hero, countdown timer, trip schedule overview, quick links
2. `/days/:dayNumber` - Day view with hotel info, activities, restaurants, navigation between days
3. `/flights` - Flight information (Riyadh → Doha → Cape Town, round trip)
4. `/weather` - Weather forecast for the trip period
5. `/love-letter` - Romantic message page

## API Endpoints
- `GET /api/days` - All days
- `GET /api/days/:dayNumber` - Single day by number
- `GET /api/days/:dayId/activities` - Activities for a day
- `GET /api/days/:dayId/restaurants` - Restaurants for a day
- `GET /api/hotels` - All hotels
- `GET /api/hotels/:id` - Single hotel
- `POST /api/activities` - Create activity
- `PATCH /api/activities/:id` - Update activity
- `DELETE /api/activities/:id` - Delete activity
- `POST /api/restaurants` - Create restaurant
- `PATCH /api/restaurants/:id` - Update restaurant
- `DELETE /api/restaurants/:id` - Delete restaurant

## Design
- Color palette: Deep marine blue, teal (#2a7f8f), sandy beige, soft white
- Font: Tajawal (Arabic)
- Theme colors per trip phase: Adventure (teal), Nature (green), Chilling (amber), Exploring (purple)
