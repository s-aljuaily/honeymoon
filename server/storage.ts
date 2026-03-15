import {
  type User, type InsertUser,
  type Hotel, type InsertHotel,
  type Day, type InsertDay,
  type Activity, type InsertActivity,
  type Restaurant, type InsertRestaurant,
  type LoveMessage, type InsertLoveMessage,
  type Place, type InsertPlace,
  users, hotels, days, activities, restaurants, loveMessages, places,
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

  getAllDays(): Promise<Day[]>;
  getDayByNumber(dayNumber: number): Promise<Day | undefined>;
  createDay(day: InsertDay): Promise<Day>;
  updateDay(id: number, data: Partial<InsertDay>): Promise<Day | undefined>;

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

  getAllLoveMessages(): Promise<LoveMessage[]>;
  createLoveMessage(message: InsertLoveMessage): Promise<LoveMessage>;
  likeLoveMessage(id: number, author: string): Promise<LoveMessage | undefined>;

  getAllPlaces(): Promise<Place[]>;
  getPlace(id: number): Promise<Place | undefined>;
  createPlace(place: InsertPlace): Promise<Place>;
  updatePlace(id: number, data: Partial<InsertPlace>): Promise<Place | undefined>;
  deletePlace(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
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

  async getAllDays(): Promise<Day[]> {
    return db.select().from(days).orderBy(asc(days.sortOrder));
  }

  async getDayByNumber(dayNumber: number): Promise<Day | undefined> {
    const [day] = await db.select().from(days).where(eq(days.dayNumber, dayNumber));
    return day;
  }

  async createDay(day: InsertDay): Promise<Day> {
    const [created] = await db.insert(days).values(day).returning();
    return created;
  }

  async updateDay(id: number, data: Partial<InsertDay>): Promise<Day | undefined> {
    const [updated] = await db.update(days).set(data).where(eq(days.id, id)).returning();
    return updated;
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

  async getAllLoveMessages(): Promise<LoveMessage[]> {
    return db.select().from(loveMessages).orderBy(asc(loveMessages.createdAt));
  }

  async createLoveMessage(message: InsertLoveMessage): Promise<LoveMessage> {
    const [created] = await db.insert(loveMessages).values(message).returning();
    return created;
  }

  async likeLoveMessage(id: number, author: string): Promise<LoveMessage | undefined> {
    const [msg] = await db.select().from(loveMessages).where(eq(loveMessages.id, id));
    if (!msg) return undefined;

    const currentLikedBy = msg.likedBy || [];
    const alreadyLiked = currentLikedBy.includes(author);

    if (alreadyLiked) {
      const newLikedBy = currentLikedBy.filter(a => a !== author);
      const [updated] = await db.update(loveMessages)
        .set({ likes: Math.max(0, msg.likes - 1), likedBy: newLikedBy })
        .where(eq(loveMessages.id, id))
        .returning();
      return updated;
    } else {
      const newLikedBy = [...currentLikedBy, author];
      const [updated] = await db.update(loveMessages)
        .set({ likes: msg.likes + 1, likedBy: newLikedBy })
        .where(eq(loveMessages.id, id))
        .returning();
      return updated;
    }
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
}

export const storage = new DatabaseStorage();
