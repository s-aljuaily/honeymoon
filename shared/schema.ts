import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, serial, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const hotels = pgTable("hotels", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  city: text("city").notNull(),
  cityAr: text("city_ar").notNull(),
  description: text("description").notNull(),
  mapUrl: text("map_url"),
  directionsUrl: text("directions_url"),
  officialWebsite: text("official_website"),
  bookingUrl: text("booking_url"),
  checkIn: text("check_in"),
  checkOut: text("check_out"),
  bookingRef: text("booking_ref"),
  notes: text("notes"),
  imageUrl: text("image_url"),
  stayStart: text("stay_start"),
  stayEnd: text("stay_end"),
  nights: integer("nights"),
});

export const days = pgTable("days", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number").notNull(),
  dateStr: text("date_str").notNull(),
  titleAr: text("title_ar"),
  summaryAr: text("summary_ar"),
  city: text("city").notNull(),
  cityAr: text("city_ar").notNull(),
  theme: text("theme").notNull(),
  themeAr: text("theme_ar").notNull(),
  status: text("status").notNull().default("planned"),
  hotelId: integer("hotel_id"),
  sortOrder: integer("sort_order").notNull(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  icon: text("icon"),
  location: text("location"),
  duration: text("duration"),
  time: text("time"),
  priority: text("priority").default("medium"),
  completed: boolean("completed").default(false),
  mapUrl: text("map_url"),
  directionsUrl: text("directions_url"),
  officialWebsite: text("official_website"),
  bookingUrl: text("booking_url"),
  bookingRequired: boolean("booking_required").default(false),
  bookingStatus: text("booking_status").default("none"),
  notes: text("notes"),
  sortOrder: integer("sort_order").notNull().default(0),
  addedBy: text("added_by").default("سليمان"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  category: text("category"),
});

export const restaurants = pgTable("restaurants", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  type: text("type"),
  typeAr: text("type_ar"),
  location: text("location"),
  mapUrl: text("map_url"),
  directionsUrl: text("directions_url"),
  officialWebsite: text("official_website"),
  bookingUrl: text("booking_url"),
  bookingRequired: boolean("booking_required").default(false),
  bookingStatus: text("booking_status").default("none"),
  rating: integer("rating").default(0),
  notes: text("notes"),
  sortOrder: integer("sort_order").notNull().default(0),
  completed: boolean("completed").default(false),
});

export const loveMessages = pgTable("love_messages", {
  id: serial("id").primaryKey(),
  author: text("author").notNull(),
  content: text("content").notNull(),
  likes: integer("likes").notNull().default(0),
  likedBy: text("liked_by").array().default(sql`'{}'::text[]`),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const places = pgTable("places", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  category: text("category"),
  subcategory: text("subcategory"),
  city: text("city"),
  googleMapsUrl: text("google_maps_url"),
  directionsUrl: text("directions_url"),
  officialWebsite: text("official_website"),
  bookingUrl: text("booking_url"),
  bookingRequired: boolean("booking_required").default(false),
  weatherSensitive: boolean("weather_sensitive").default(false),
  honeymoonFit: text("honeymoon_fit"),
  bestTime: text("best_time"),
  duration: text("duration"),
  notesAr: text("notes_ar"),
});

export const scheduleItems = pgTable("schedule_items", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull(),
  timeSlot: text("time_slot").notNull(),
  descriptionAr: text("description_ar").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertHotelSchema = createInsertSchema(hotels).omit({ id: true });
export const insertDaySchema = createInsertSchema(days).omit({ id: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true });
export const insertRestaurantSchema = createInsertSchema(restaurants).omit({ id: true });
export const insertLoveMessageSchema = createInsertSchema(loveMessages).omit({ id: true, likes: true, likedBy: true, createdAt: true });
export const insertPlaceSchema = createInsertSchema(places).omit({ id: true });
export const insertScheduleItemSchema = createInsertSchema(scheduleItems).omit({ id: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Hotel = typeof hotels.$inferSelect;
export type InsertHotel = z.infer<typeof insertHotelSchema>;
export type Day = typeof days.$inferSelect;
export type InsertDay = z.infer<typeof insertDaySchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Restaurant = typeof restaurants.$inferSelect;
export type InsertRestaurant = z.infer<typeof insertRestaurantSchema>;
export type LoveMessage = typeof loveMessages.$inferSelect;
export type InsertLoveMessage = z.infer<typeof insertLoveMessageSchema>;
export type Place = typeof places.$inferSelect;
export type InsertPlace = z.infer<typeof insertPlaceSchema>;
export type ScheduleItem = typeof scheduleItems.$inferSelect;
export type InsertScheduleItem = z.infer<typeof insertScheduleItemSchema>;
