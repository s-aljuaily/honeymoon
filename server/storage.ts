import {
  type User, type InsertUser,
  type Hotel, type InsertHotel,
  type Day, type InsertDay,
  type Activity, type InsertActivity,
  type Restaurant, type InsertRestaurant,
  type Place, type InsertPlace,
  type ScheduleItem, type InsertScheduleItem,
  users, hotels, days, activities, restaurants, places, scheduleItems,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, asc, desc, sql } from "drizzle-orm";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getAllHotels(): Promise<Hotel[]>;
  getHotel(id: number): Promise<Hotel | undefined>;
  createHotel(hotel: InsertHotel): Promise<Hotel>;
  updateHotel(id: number, data: Partial<InsertHotel>): Promise<Hotel | undefined>;
  deleteHotel(id: number): Promise<void>;

  getAllDays(): Promise<Day[]>;
  getDayByNumber(dayNumber: number): Promise<Day | undefined>;
  getDaysByNumber(dayNumber: number): Promise<Day[]>;
  createDay(day: InsertDay): Promise<Day>;
  updateDay(id: number, data: Partial<InsertDay>): Promise<Day | undefined>;
  deleteDay(id: number): Promise<void>;

  getAllActivities(): Promise<Activity[]>;
  getActivitiesByDay(dayId: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  updateActivity(id: number, data: Partial<InsertActivity>): Promise<Activity | undefined>;
  deleteActivity(id: number): Promise<void>;

  getAllRestaurants(): Promise<Restaurant[]>;
  getRestaurantsByDay(dayId: number): Promise<Restaurant[]>;
  createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant>;
  updateRestaurant(id: number, data: Partial<InsertRestaurant>): Promise<Restaurant | undefined>;
  deleteRestaurant(id: number): Promise<void>;

  getAllPlaces(): Promise<Place[]>;
  getPlace(id: number): Promise<Place | undefined>;
  createPlace(place: InsertPlace): Promise<Place>;
  updatePlace(id: number, data: Partial<InsertPlace>): Promise<Place | undefined>;
  deletePlace(id: number): Promise<void>;

  getAllScheduleItems(): Promise<ScheduleItem[]>;
  getScheduleItemsByDay(dayId: number): Promise<ScheduleItem[]>;
  createScheduleItem(item: InsertScheduleItem): Promise<ScheduleItem>;
  updateScheduleItem(id: number, data: Partial<InsertScheduleItem>): Promise<ScheduleItem | undefined>;
  deleteScheduleItem(id: number): Promise<void>;
  clearAllTripData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async clearAllTripData(): Promise<void> {
    await db.delete(scheduleItems);
    await db.delete(activities);
    await db.delete(restaurants);
    await db.delete(places);
    await db.delete(days);
    await db.delete(hotels);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async getAllHotels(): Promise<Hotel[]> {
    return db.select().from(hotels).orderBy(asc(hotels.id));
  }

  async getHotel(id: number): Promise<Hotel | undefined> {
    const [hotel] = await db.select().from(hotels).where(eq(hotels.id, id));
    return hotel;
  }

  async createHotel(hotel: InsertHotel): Promise<Hotel> {
    const [created] = await db.insert(hotels).values(hotel).returning();
    return created;
  }

  async updateHotel(id: number, data: Partial<InsertHotel>): Promise<Hotel | undefined> {
    const [updated] = await db.update(hotels).set(data).where(eq(hotels.id, id)).returning();
    return updated;
  }

  async deleteHotel(id: number): Promise<void> {
    await db.delete(hotels).where(eq(hotels.id, id));
  }

  async getAllDays(): Promise<Day[]> {
    return db.select().from(days).orderBy(asc(days.sortOrder));
  }

  async getDayByNumber(dayNumber: number): Promise<Day | undefined> {
    const [day] = await db.select().from(days).where(eq(days.dayNumber, dayNumber));
    return day;
  }

  async getDaysByNumber(dayNumber: number): Promise<Day[]> {
    return db.select().from(days).where(eq(days.dayNumber, dayNumber)).orderBy(asc(days.sortOrder));
  }

  async createDay(day: InsertDay): Promise<Day> {
    const [created] = await db.insert(days).values(day).returning();
    return created;
  }

  async updateDay(id: number, data: Partial<InsertDay>): Promise<Day | undefined> {
    const [updated] = await db.update(days).set(data).where(eq(days.id, id)).returning();
    return updated;
  }

  async deleteDay(id: number): Promise<void> {
    await db.delete(days).where(eq(days.id, id));
  }

  async getAllActivities(): Promise<Activity[]> {
    return db.select().from(activities).orderBy(asc(activities.sortOrder));
  }

  async getActivitiesByDay(dayId: number): Promise<Activity[]> {
    return db.select().from(activities).where(eq(activities.dayId, dayId)).orderBy(asc(activities.sortOrder));
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [created] = await db.insert(activities).values(activity).returning();
    return created;
  }

  async updateActivity(id: number, data: Partial<InsertActivity>): Promise<Activity | undefined> {
    const [updated] = await db.update(activities).set(data).where(eq(activities.id, id)).returning();
    return updated;
  }

  async deleteActivity(id: number): Promise<void> {
    await db.delete(activities).where(eq(activities.id, id));
  }

  async getAllRestaurants(): Promise<Restaurant[]> {
    return db.select().from(restaurants).orderBy(asc(restaurants.sortOrder));
  }

  async getRestaurantsByDay(dayId: number): Promise<Restaurant[]> {
    return db.select().from(restaurants).where(eq(restaurants.dayId, dayId)).orderBy(asc(restaurants.sortOrder));
  }

  async createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant> {
    const [created] = await db.insert(restaurants).values(restaurant).returning();
    return created;
  }

  async updateRestaurant(id: number, data: Partial<InsertRestaurant>): Promise<Restaurant | undefined> {
    const [updated] = await db.update(restaurants).set(data).where(eq(restaurants.id, id)).returning();
    return updated;
  }

  async deleteRestaurant(id: number): Promise<void> {
    await db.delete(restaurants).where(eq(restaurants.id, id));
  }

  async getAllPlaces(): Promise<Place[]> {
    return db.select().from(places).orderBy(asc(places.id));
  }

  async getPlace(id: number): Promise<Place | undefined> {
    const [place] = await db.select().from(places).where(eq(places.id, id));
    return place;
  }

  async createPlace(place: InsertPlace): Promise<Place> {
    const [created] = await db.insert(places).values(place).returning();
    return created;
  }

  async updatePlace(id: number, data: Partial<InsertPlace>): Promise<Place | undefined> {
    const [updated] = await db.update(places).set(data).where(eq(places.id, id)).returning();
    return updated;
  }

  async deletePlace(id: number): Promise<void> {
    await db.delete(places).where(eq(places.id, id));
  }

  async getAllScheduleItems(): Promise<ScheduleItem[]> {
    return db.select().from(scheduleItems).orderBy(asc(scheduleItems.dayId), asc(scheduleItems.sortOrder));
  }

  async getScheduleItemsByDay(dayId: number): Promise<ScheduleItem[]> {
    return db.select().from(scheduleItems).where(eq(scheduleItems.dayId, dayId)).orderBy(asc(scheduleItems.sortOrder));
  }

  async createScheduleItem(item: InsertScheduleItem): Promise<ScheduleItem> {
    const [created] = await db.insert(scheduleItems).values(item).returning();
    return created;
  }

  async updateScheduleItem(id: number, data: Partial<InsertScheduleItem>): Promise<ScheduleItem | undefined> {
    const [updated] = await db.update(scheduleItems).set(data).where(eq(scheduleItems.id, id)).returning();
    return updated;
  }

  async deleteScheduleItem(id: number): Promise<void> {
    await db.delete(scheduleItems).where(eq(scheduleItems.id, id));
  }
}

export const storage = new DatabaseStorage();
