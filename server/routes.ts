import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertActivitySchema, insertRestaurantSchema, insertPlaceSchema, insertScheduleItemSchema } from "@shared/schema";
import { ZodError } from "zod";
import { seedDatabase } from "./seed";

function handleZodError(res: any, error: unknown) {
  if (error instanceof ZodError) {
    return res.status(400).json({ message: "Validation error", errors: error.errors });
  }
  throw error;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/hotels", async (_req, res) => {
    const allHotels = await storage.getAllHotels();
    res.json(allHotels);
  });

  app.get("/api/hotels/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid hotel ID" });
    const hotel = await storage.getHotel(id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });
    res.json(hotel);
  });

  app.post("/api/hotels", async (req, res) => {
    try {
      const hotel = await storage.createHotel(req.body);
      res.status(201).json(hotel);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.patch("/api/hotels/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid hotel ID" });
    const updated = await storage.updateHotel(id, req.body);
    if (!updated) return res.status(404).json({ message: "Hotel not found" });
    res.json(updated);
  });

  app.delete("/api/hotels/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid hotel ID" });
    await storage.deleteHotel(id);
    res.json({ success: true });
  });

  app.get("/api/days", async (_req, res) => {
    const allDays = await storage.getAllDays();
    res.json(allDays);
  });

  app.get("/api/days/:dayNumber", async (req, res) => {
    const dayNumber = parseInt(req.params.dayNumber);
    if (isNaN(dayNumber)) return res.status(400).json({ message: "Invalid day number" });
    const allVariants = await storage.getDaysByNumber(dayNumber);
    if (allVariants.length === 0) return res.status(404).json({ message: "Day not found" });
    res.json(allVariants);
  });

  app.post("/api/days", async (req, res) => {
    try {
      const day = await storage.createDay(req.body);
      res.status(201).json(day);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.patch("/api/days/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid day ID" });
    const updated = await storage.updateDay(id, req.body);
    if (!updated) return res.status(404).json({ message: "Day not found" });
    res.json(updated);
  });

  app.delete("/api/days/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid day ID" });
    await storage.deleteDay(id);
    res.json({ success: true });
  });

  app.get("/api/activities", async (_req, res) => {
    const allActivities = await storage.getAllActivities();
    res.json(allActivities);
  });

  app.get("/api/days/:dayId/activities", async (req, res) => {
    const dayId = parseInt(req.params.dayId);
    if (isNaN(dayId)) return res.status(400).json({ message: "Invalid day ID" });
    const dayActivities = await storage.getActivitiesByDay(dayId);
    res.json(dayActivities);
  });

  app.post("/api/activities", async (req, res) => {
    try {
      const validated = insertActivitySchema.parse(req.body);
      const activity = await storage.createActivity(validated);
      res.status(201).json(activity);
    } catch (error) {
      handleZodError(res, error);
    }
  });

  app.patch("/api/activities/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid activity ID" });
    const updated = await storage.updateActivity(id, req.body);
    if (!updated) return res.status(404).json({ message: "Activity not found" });
    res.json(updated);
  });

  app.delete("/api/activities/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid activity ID" });
    await storage.deleteActivity(id);
    res.status(204).send();
  });

  app.get("/api/restaurants", async (_req, res) => {
    const allRestaurants = await storage.getAllRestaurants();
    res.json(allRestaurants);
  });

  app.get("/api/days/:dayId/restaurants", async (req, res) => {
    const dayId = parseInt(req.params.dayId);
    if (isNaN(dayId)) return res.status(400).json({ message: "Invalid day ID" });
    const dayRestaurants = await storage.getRestaurantsByDay(dayId);
    res.json(dayRestaurants);
  });

  app.post("/api/restaurants", async (req, res) => {
    try {
      const validated = insertRestaurantSchema.parse(req.body);
      const restaurant = await storage.createRestaurant(validated);
      res.status(201).json(restaurant);
    } catch (error) {
      handleZodError(res, error);
    }
  });

  app.patch("/api/restaurants/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid restaurant ID" });
    const updated = await storage.updateRestaurant(id, req.body);
    if (!updated) return res.status(404).json({ message: "Restaurant not found" });
    res.json(updated);
  });

  app.delete("/api/restaurants/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid restaurant ID" });
    await storage.deleteRestaurant(id);
    res.status(204).send();
  });

  app.get("/api/places", async (_req, res) => {
    const allPlaces = await storage.getAllPlaces();
    res.json(allPlaces);
  });

  app.get("/api/places/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid place ID" });
    const place = await storage.getPlace(id);
    if (!place) return res.status(404).json({ message: "Place not found" });
    res.json(place);
  });

  app.post("/api/places", async (req, res) => {
    try {
      const validated = insertPlaceSchema.parse(req.body);
      const place = await storage.createPlace(validated);
      res.status(201).json(place);
    } catch (error) {
      handleZodError(res, error);
    }
  });

  app.patch("/api/places/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid place ID" });
    const updated = await storage.updatePlace(id, req.body);
    if (!updated) return res.status(404).json({ message: "Place not found" });
    res.json(updated);
  });

  app.delete("/api/places/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid place ID" });
    await storage.deletePlace(id);
    res.status(204).send();
  });

  app.get("/api/schedule-items", async (_req, res) => {
    const allItems = await storage.getAllScheduleItems();
    res.json(allItems);
  });

  app.get("/api/days/:dayId/schedule-items", async (req, res) => {
    const dayId = parseInt(req.params.dayId);
    if (isNaN(dayId)) return res.status(400).json({ message: "Invalid day ID" });
    const items = await storage.getScheduleItemsByDay(dayId);
    res.json(items);
  });

  app.post("/api/schedule-items", async (req, res) => {
    try {
      const validated = insertScheduleItemSchema.parse(req.body);
      const item = await storage.createScheduleItem(validated);
      res.status(201).json(item);
    } catch (error) {
      handleZodError(res, error);
    }
  });

  app.patch("/api/schedule-items/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid schedule item ID" });
    try {
      const updated = await storage.updateScheduleItem(id, req.body);
      if (!updated) return res.status(404).json({ message: "Schedule item not found" });
      res.json(updated);
    } catch (error) {
      handleZodError(res, error);
    }
  });

  app.delete("/api/schedule-items/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid schedule item ID" });
    await storage.deleteScheduleItem(id);
    res.status(204).send();
  });

  app.get("/api/stats/days", async (_req, res) => {
    const allDays = await storage.getAllDays();
    const allActivities = await storage.getAllActivities();
    const allRestaurants = await storage.getAllRestaurants();
    const allScheduleItems = await storage.getAllScheduleItems();

    const stats = allDays.map(day => {
      const dayActivities = allActivities.filter(a => a.dayId === day.id);
      const dayRestaurants = allRestaurants.filter(r => r.dayId === day.id);
      const daySchedule = allScheduleItems.filter(s => s.dayId === day.id);
      const coffeeActivities = dayActivities.filter(a => a.category && /كوفي|coffee/i.test(a.category));
      const coffeeRestaurants = dayRestaurants.filter(r => (r.type && /كوفي|coffee/i.test(r.type)) || (r.typeAr && /كوفي|coffee/i.test(r.typeAr)));
      const completedActivities = dayActivities.filter(a => a.completed).length;
      const completedSchedule = daySchedule.filter(s => s.completed).length;
      return {
        dayId: day.id,
        dayNumber: day.dayNumber,
        dateStr: day.dateStr,
        cityAr: day.cityAr,
        activityCount: dayActivities.length,
        restaurantCount: dayRestaurants.length,
        coffeeCount: coffeeActivities.length + coffeeRestaurants.length,
        scheduleItemCount: daySchedule.length,
        completedCount: completedActivities + completedSchedule,
        totalCount: dayActivities.length + daySchedule.length,
      };
    });
    res.json(stats);
  });

  app.post("/api/admin/reseed", async (_req, res) => {
    try {
      await storage.clearAllTripData();
      await seedDatabase();
      res.json({ message: "Database reseeded successfully" });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ message: "Reseed failed", error: msg });
    }
  });

  return httpServer;
}
