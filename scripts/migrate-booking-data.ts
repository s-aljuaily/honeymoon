import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function migrate() {
  console.log("Running booking data migration...");

  const hotelUpdates = [
    { name: "Lion's Eye", officialWebsite: "https://lionseye.co.za/", bookingUrl: "https://lionseye.co.za/book-a-room/", imageUrl: "https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?auto=format&fit=crop&w=1200&q=80", stayStart: "2026-04-21", stayEnd: "2026-04-25", nights: 4, notes: "افتتاحية بحرية راقية بإطلالة جميلة ومناسبة لبداية شهر العسل.", directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Living+Hotel+Lion%27s+Eye+Camps+Bay+Cape+Town" },
    { name: "Garden Route Game Lodge", officialWebsite: "https://www.botlierskop.co.za/", bookingUrl: "https://www.botlierskop.co.za/contact/", imageUrl: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80", stayStart: "2026-04-25", stayEnd: "2026-04-26", nights: 1, notes: "ليلة سفاري مستهدفة للغروب والشروق وتحتاج الوصول في وقت مريح.", directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Botlierskop+Private+Game+Reserve" },
    { name: "Views Boutique Hotel & Spa", officialWebsite: "https://www.viewshotel.co.za/", bookingUrl: "https://www.viewshotel.co.za/contact-us/", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", stayStart: "2026-04-26", stayEnd: "2026-04-30", nights: 4, notes: "إقامة هادئة على البحر بطابع مريح وسبا وإطلالة رومانسية.", directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Views+Boutique+Hotel+Wilderness" },
    { name: "Rockefeller", officialWebsite: "https://newmarkhotels.com/accommodation/the-rockefeller-hotel", bookingUrl: "https://newmarkhotels.com/accommodation/the-rockefeller-hotel/rooms", imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", stayStart: "2026-04-30", stayEnd: "2026-05-02", nights: 2, notes: "خيار عملي وأنيق لليالي الختامية والتسوق قبل العودة.", directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=The+Rockefeller+Hotel+Cape+Town" },
  ];

  for (const h of hotelUpdates) {
    const result = await pool.query(
      "UPDATE hotels SET official_website = $1, booking_url = $2, image_url = $3, stay_start = $4, stay_end = $5, nights = $6, notes = $7, directions_url = $8 WHERE name = $9",
      [h.officialWebsite, h.bookingUrl, h.imageUrl, h.stayStart, h.stayEnd, h.nights, h.notes, h.directionsUrl, h.name]
    );
    console.log(`Hotel "${h.name}": ${result.rowCount} row(s) updated`);
  }

  const activityUpdates = [
    { name: "Helicopter Tour V&A Waterfront", officialWebsite: "https://www.capetownhelicopters.co.za/", bookingUrl: "https://www.capetownhelicopters.co.za/", bookingRequired: true },
    { name: "Table Mountain Cable Car", officialWebsite: "https://www.tablemountain.net/", bookingUrl: "https://www.webtickets.co.za/v2/event.aspx?itemid=681080", bookingRequired: true },
    { name: "Boulders Beach Penguins", officialWebsite: "https://www.sanparks.org/parks/table-mountain/what-to-do/attractions/boulders-penguin-colony", bookingUrl: "https://www.sanparks.org/tickets/tickets.php", bookingRequired: true },
    { name: "Cape Point / Cape of Good Hope", officialWebsite: "https://capepoint.co.za/", bookingUrl: "https://www.sanparks.org/tickets/tickets.php", bookingRequired: true },
    { name: "Couple Photoshoot at Sunset", officialWebsite: null, bookingUrl: null, bookingRequired: true },
    { name: "Boat Tour from Waterfront", officialWebsite: null, bookingUrl: null, bookingRequired: true },
    { name: "Atlantis Dunes Quad Biking", officialWebsite: "https://atlantisdunes.com/", bookingUrl: "https://atlantisdunes.com/", bookingRequired: true },
    { name: "Game Drive Safari", officialWebsite: "https://www.botlierskop.co.za/", bookingUrl: "https://www.botlierskop.co.za/day-visitors/", bookingRequired: true },
    { name: "Cango Caves", officialWebsite: "https://www.cango-caves.co.za/", bookingUrl: "https://www.cango-caves.co.za/", bookingRequired: true },
    { name: "Monkey Land", officialWebsite: "https://www.monkeyland.co.za/", bookingUrl: "https://www.monkeyland.co.za/", bookingRequired: true },
    { name: "Birds of Eden", officialWebsite: "https://www.birdsofeden.co.za/", bookingUrl: "https://www.birdsofeden.co.za/", bookingRequired: true },
    { name: "Knysna Boat Cruise", officialWebsite: "https://www.knysnafeatherbed.com/", bookingUrl: "https://www.knysnafeatherbed.com/book-now/", bookingRequired: true },
    { name: "Tsitsikamma National Park", officialWebsite: "https://www.sanparks.org/", bookingUrl: "https://www.sanparks.org/", bookingRequired: true },
    { name: "Elephant Sanctuary", officialWebsite: "https://www.elephantsanctuary.co.za/", bookingUrl: "https://www.elephantsanctuary.co.za/booking/", bookingRequired: true },
    { name: "Sky Diving Plettenberg Bay", officialWebsite: "https://www.skydiveplettenbergbay.com/", bookingUrl: "https://www.skydiveplettenbergbay.com/", bookingRequired: true },
    { name: "Zipline Adventure", officialWebsite: "https://www.canopytour.co.za/", bookingUrl: "https://www.canopytour.co.za/book-now/", bookingRequired: true },
    { name: "Franschhoek Wine Tram", officialWebsite: "https://winetram.co.za/", bookingUrl: "https://winetram.co.za/", bookingRequired: true },
    { name: "Cableway Sunset Ride", officialWebsite: "https://www.tablemountain.net/", bookingUrl: "https://www.webtickets.co.za/v2/event.aspx?itemid=681080", bookingRequired: true },
  ];

  for (const a of activityUpdates) {
    const result = await pool.query(
      "UPDATE activities SET official_website = COALESCE($1, official_website), booking_url = COALESCE($2, booking_url), booking_required = $3 WHERE name = $4",
      [a.officialWebsite, a.bookingUrl, a.bookingRequired, a.name]
    );
    console.log(`Activity "${a.name}": ${result.rowCount} row(s) updated`);
  }

  const restaurantUpdates = [
    { name: "Gold Restaurant", officialWebsite: "https://goldrestaurant.co.za/", bookingUrl: "https://goldrestaurant.co.za/", bookingRequired: true },
    { name: "Coco Safar", officialWebsite: "https://www.cocosafar.com/", bookingUrl: "https://www.cocosafar.com/", bookingRequired: false },
    { name: "The Pot Luck Club", officialWebsite: "https://thepotluckclub.co.za/", bookingUrl: "https://thepotluckclub.co.za/", bookingRequired: true },
    { name: "Zinzi Restaurant", officialWebsite: "https://www.zinzirestaurant.co.za/", bookingUrl: "https://www.zinzirestaurant.co.za/", bookingRequired: true },
  ];

  for (const r of restaurantUpdates) {
    const result = await pool.query(
      "UPDATE restaurants SET official_website = COALESCE($1, official_website), booking_url = COALESCE($2, booking_url), booking_required = $3 WHERE name = $4",
      [r.officialWebsite, r.bookingUrl, r.bookingRequired, r.name]
    );
    console.log(`Restaurant "${r.name}": ${result.rowCount} row(s) updated`);
  }

  await pool.end();
  console.log("Migration complete!");
}

migrate().catch((e) => {
  console.error("Migration failed:", e);
  process.exit(1);
});
