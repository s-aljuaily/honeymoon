import { storage } from "./storage";
import { log } from "./index";
import type { Day } from "@shared/schema";

export async function seedDatabase() {
  const existingDays = await storage.getAllDays();
  if (existingDays.length > 0) {
    log("Database already seeded, skipping. To reseed: call clearAllTripData() first.", "seed");
    return;
  }

  log("Seeding database with complete itinerary data...", "seed");

  const hotel1 = await storage.createHotel({
    name: "Living Hotel Lion's Eye",
    nameAr: "لايونز آي - Camps Bay",
    city: "Cape Town - Camps Bay",
    cityAr: "كيب تاون - كامبس باي",
    description: "فندق فاخر يقع في قلب كامبس باي مع إطلالة خلابة على المحيط الأطلسي وجبل الطاولة.",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Living%20Hotel%20Lion%27s%20Eye%20Camps%20Bay%20Cape%20Town",
    officialWebsite: "https://lionseye.co.za/contacts/",
    bookingUrl: "https://lionseye.co.za/book-a-room/",
    imageUrl: "https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-21",
    stayEnd: "2026-04-25",
    nights: 4,
    notes: "إقامة بحرية راقية - بداية شهر العسل",
    checkIn: "2:00 PM",
    checkOut: "11:00 AM",
  });

  const hotel2 = await storage.createHotel({
    name: "Botlierskop Private Game Reserve",
    nameAr: "بوتليرسكوب - محمية سفاري خاصة",
    city: "Near Mossel Bay",
    cityAr: "قرب موسيل باي",
    description: "محمية طبيعية خاصة توفر تجربة سفاري أفريقية أصيلة مع إطلالات على الطبيعة البرية.",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Botlierskop%20Private%20Game%20Reserve%20Mossel%20Bay",
    officialWebsite: "https://www.botlierskop.co.za/",
    bookingUrl: "https://www.botlierskop.co.za/bush-villas/",
    imageUrl: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-25",
    stayEnd: "2026-04-26",
    nights: 1,
    notes: "ليلة سفاري - غروب وشروق",
    checkIn: "2:00 PM",
    checkOut: "10:00 AM",
  });

  const hotel3 = await storage.createHotel({
    name: "Views Boutique Hotel & Spa",
    nameAr: "فيوز بوتيك هوتيل آند سبا",
    city: "Wilderness, Garden Route",
    cityAr: "ويلدرنس - جاردن روت",
    description: "فندق بوتيك أنيق على طريق الحديقة، إطلالات بانورامية على المحيط مع خدمات سبا فاخرة.",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Views%20Boutique%20Hotel%20Spa%20Wilderness",
    officialWebsite: "https://www.viewshotel.co.za/",
    bookingUrl: "https://www.viewshotel.co.za/",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-26",
    stayEnd: "2026-04-30",
    nights: 4,
    notes: "إقامة هادئة على البحر - سبا وإطلالة رومانسية",
    checkIn: "2:00 PM",
    checkOut: "11:00 AM",
  });

  const hotel4 = await storage.createHotel({
    name: "The Rockefeller Hotel by NEWMARK",
    nameAr: "ذا روكفلر - NEWMARK",
    city: "Cape Town",
    cityAr: "كيب تاون",
    description: "فندق عصري أنيق في كيب تاون، قريب من الواجهة البحرية V&A Waterfront.",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=The%20Rockefeller%20Hotel%20by%20NEWMARK%20Cape%20Town",
    officialWebsite: "https://newmarkhotels.com/accommodation/the-rockefeller-hotel",
    bookingUrl: "https://newmarkhotels.com/accommodation/the-rockefeller-hotel",
    imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-30",
    stayEnd: "2026-05-02",
    nights: 2,
    notes: "ليالي ختامية - تسوق وودّاع كيب تاون",
    checkIn: "3:00 PM",
    checkOut: "11:00 AM",
  });

  const daysData = [
    { dayNumber: -3, dateStr: "17 أبريل 2026", titleAr: "ليلة العرس - هادئ وخفيف", summaryAr: "يوم بسيط: بعد العرس الدخول للفندق، راحة، خدمة غرف، بدون برامج خارجية كبيرة.", city: "Riyadh", cityAr: "الرياض", theme: "Wedding", themeAr: "العرس", sortOrder: -3 },
    { dayNumber: -2, dateStr: "18 أبريل 2026", titleAr: "استرخاء + سبا + زيارة أهل", summaryAr: "فطور هادئ، سبا، تمشية خفيفة، ثم زيارة الأهل والعودة للفندق.", city: "Riyadh", cityAr: "الرياض", theme: "Relaxation", themeAr: "الاسترخاء", sortOrder: -2 },
    { dayNumber: -1, dateStr: "19 أبريل 2026", titleAr: "البيت + تجهيز السفر", summaryAr: "زيارة الأهل، تجهيز الشنط، نوم مبكر استعدادًا للسفر.", city: "Riyadh", cityAr: "الرياض", theme: "Preparation", themeAr: "التجهيز", sortOrder: -1 },
    { dayNumber: 0, dateStr: "20 أبريل 2026", titleAr: "يوم السفر", summaryAr: "RUH→DOH 20:25، DOH→CPT 02:40. الوصول إلى كيب تاون ظهر 21 أبريل.", city: "Travel", cityAr: "السفر", theme: "Travel", themeAr: "السفر", sortOrder: 0 },
    { dayNumber: 1, dateStr: "21 أبريل 2026", titleAr: "وصول خفيف - Camps Bay", summaryAr: "استلام السيارة، الوصول للفندق، راحة، تمشية خفيفة على البحر، غداء/عشاء قريب.", city: "Cape Town", cityAr: "كيب تاون", theme: "Arrival", themeAr: "الوصول", hotelId: hotel1.id, sortOrder: 1 },
    { dayNumber: 2, dateStr: "22 أبريل 2026", titleAr: "Table Mountain + Kirstenbosch + Waterfront", summaryAr: "يوم مدينة متوازن يبدأ بهدوء: فطور، جبل الطاولة بالتلفريك، كريستنبوش، ثم الووترفرونت مساءً.", city: "Cape Town", cityAr: "كيب تاون", theme: "Adventure", themeAr: "المغامرة", hotelId: hotel1.id, sortOrder: 2 },
    { dayNumber: 3, dateStr: "23 أبريل 2026", titleAr: "Helicopter + Waterfront + Sea Point + Gold", summaryAr: "يوم فاخر: هليكوبتر، تمشية Waterfront، Sea Point Promenade، ثم عشاء تجربة أفريقية.", city: "Cape Town", cityAr: "كيب تاون", theme: "Luxury", themeAr: "الفخامة", hotelId: hotel1.id, sortOrder: 3 },
    { dayNumber: 4, dateStr: "24 أبريل 2026", titleAr: "Cape Peninsula + Penguins + Chapman's Peak + Atlantis Dunes + Toboggan", summaryAr: "يوم كبير يبدأ مبكرًا: بطاريق، كيب بوينت، الطريق الساحلي، دبابات، ثم Toboggan.", city: "Cape Town", cityAr: "كيب تاون", theme: "Adventure", themeAr: "المغامرة", hotelId: hotel1.id, sortOrder: 4 },
    { dayNumber: 5, dateStr: "25 أبريل 2026", titleAr: "الانتقال إلى Botlierskop + سفاري الغروب", summaryAr: "قيادة مريحة من كيب تاون إلى المحمية ثم Check-in وسفاري غروب.", city: "Mossel Bay", cityAr: "موسيل باي", theme: "Safari", themeAr: "السفاري", hotelId: hotel2.id, sortOrder: 5 },
    { dayNumber: 6, dateStr: "26 أبريل 2026", titleAr: "سفاري الشروق + Mossel Bay + Dolphin Point + الوصول إلى Wilderness", summaryAr: "شروق في المحمية ثم طريق لطيف إلى Wilderness مع توقفات بسيطة ووصول مبكر نسبيًا.", city: "Garden Route", cityAr: "جاردن روت", theme: "Nature", themeAr: "الطبيعة", hotelId: hotel3.id, sortOrder: 6 },
    { dayNumber: 7, dateStr: "27 أبريل 2026", titleAr: "Sedgefield + Wild Oats + Knysna + قارب", summaryAr: "خيار A إذا حبيتم القارب: سوق المزارعين ثم Knysna Lagoon cruise ثم Heads وواجهة Knysna.", city: "Garden Route", cityAr: "جاردن روت", theme: "Exploring", themeAr: "الاستكشاف", hotelId: hotel3.id, sortOrder: 7, variant: "A" },
    { dayNumber: 7, dateStr: "27 أبريل 2026", titleAr: "Sedgefield + Wild Oats + Knysna بدون قارب", summaryAr: "خيار B إذا ما حبيتم القارب: نفس المحور الجغرافي بدون رحلة القارب.", city: "Garden Route", cityAr: "جاردن روت", theme: "Exploring", themeAr: "الاستكشاف", hotelId: hotel3.id, sortOrder: 8, variant: "B" },
    { dayNumber: 8, dateStr: "28 أبريل 2026", titleAr: "Monkeyland + Birds of Eden + Bungy + Zipline/Tsitsikamma", summaryAr: "يوم مغامرات شرق الجاردن روت، بخط مستقيم من Wilderness إلى Plettenberg ثم Tsitsikamma.", city: "Garden Route", cityAr: "جاردن روت", theme: "Adventure", themeAr: "المغامرة", hotelId: hotel3.id, sortOrder: 9 },
    { dayNumber: 9, dateStr: "29 أبريل 2026", titleAr: "Wilderness Beach + Kayaking + Spa", summaryAr: "يوم استرخاء قبل العودة: بحر، كاياك، سبا، غروب وعشاء.", city: "Garden Route", cityAr: "جاردن روت", theme: "Relaxation", themeAr: "الاسترخاء", hotelId: hotel3.id, sortOrder: 10 },
    { dayNumber: 10, dateStr: "30 أبريل 2026", titleAr: "العودة إلى كيب تاون عبر Hermanus", summaryAr: "طريق رجعة جميل: Hermanus للغداء والقارب والتمشية ثم الوصول إلى كيب تاون.", city: "Cape Town", cityAr: "كيب تاون", theme: "Exploring", themeAr: "الاستكشاف", hotelId: hotel4.id, sortOrder: 11 },
    { dayNumber: 11, dateStr: "1 مايو 2026", titleAr: "Canal Walk + Sea Point + عشاء", summaryAr: "يوم خفيف للتسوق والتمشية البحرية.", city: "Cape Town", cityAr: "كيب تاون", theme: "Shopping", themeAr: "التسوق", hotelId: hotel4.id, sortOrder: 12 },
    { dayNumber: 12, dateStr: "2 مايو 2026", titleAr: "Greenmarket + Old Biscuit Mill + Waterfront الختامي + المطار", summaryAr: "يوم خفيف جدًا حسب وقت الرحلة. الإقلاع 13:00 - الأفضل جعله مختصرًا.", city: "Cape Town", cityAr: "كيب تاون", theme: "Departure", themeAr: "المغادرة", hotelId: hotel4.id, sortOrder: 13 },
  ];

  const createdDays: Day[] = [];
  for (const d of daysData) {
    const created = await storage.createDay(d);
    createdDays.push(created);
  }

  const scheduleData: { dayIdx: number; items: { timeSlot: string; descriptionAr: string; mapUrl?: string }[] }[] = [
    { dayIdx: 0, items: [
      { timeSlot: "بعد العرس", descriptionAr: "تسجيل دخول الفندق والراحة" },
      { timeSlot: "ليلًا", descriptionAr: "عشاء خفيف داخل الغرفة / خدمة غرف" },
    ]},
    { dayIdx: 1, items: [
      { timeSlot: "صباح", descriptionAr: "فطور بالفندق" },
      { timeSlot: "ظهر", descriptionAr: "سبا أو مساج" },
      { timeSlot: "عصر", descriptionAr: "تمشية خفيفة أو كوفي" },
      { timeSlot: "مساء", descriptionAr: "زيارة أهل والعودة للفندق" },
    ]},
    { dayIdx: 2, items: [
      { timeSlot: "صباح", descriptionAr: "فطور خفيف" },
      { timeSlot: "ظهر", descriptionAr: "زيارة أهل" },
      { timeSlot: "عصر", descriptionAr: "تجهيز الشنط" },
      { timeSlot: "ليل", descriptionAr: "نوم مبكر" },
    ]},
    { dayIdx: 3, items: [
      { timeSlot: "مساء", descriptionAr: "التوجه للمطار" },
      { timeSlot: "20:25", descriptionAr: "إقلاع RUH → DOH" },
      { timeSlot: "02:40", descriptionAr: "إقلاع DOH → CPT" },
    ]},
    { dayIdx: 4, items: [
      { timeSlot: "11:30", descriptionAr: "الوصول إلى مطار كيب تاون", mapUrl: "https://www.google.com/maps/search/?api=1&query=Cape%20Town%20International%20Airport" },
      { timeSlot: "بعد الجوازات", descriptionAr: "استلام السيارة والتوجه للفندق" },
      { timeSlot: "العصر", descriptionAr: "Check-in وراحة" },
      { timeSlot: "المغرب", descriptionAr: "تمشية خفيفة على Camps Bay Beach", mapUrl: "https://www.google.com/maps/search/?api=1&query=Camps%20Bay%20Beach%20Cape%20Town" },
      { timeSlot: "العشاء", descriptionAr: "Paranga أو The Codfather أو Mantra Cafe" },
    ]},
    { dayIdx: 5, items: [
      { timeSlot: "10:00", descriptionAr: "فطور" },
      { timeSlot: "11:30", descriptionAr: "التوجه إلى Table Mountain", mapUrl: "https://www.google.com/maps/search/?api=1&query=Table%20Mountain%20Aerial%20Cableway%20Cape%20Town" },
      { timeSlot: "12:00", descriptionAr: "الصعود بالتلفريك", mapUrl: "https://www.google.com/maps/search/?api=1&query=Table%20Mountain%20Aerial%20Cableway%20Cape%20Town" },
      { timeSlot: "14:00", descriptionAr: "التوجه إلى Kirstenbosch", mapUrl: "https://www.google.com/maps/search/?api=1&query=Kirstenbosch%20National%20Botanical%20Garden%20Cape%20Town" },
      { timeSlot: "16:30", descriptionAr: "الوصول إلى V&A Waterfront", mapUrl: "https://www.google.com/maps/search/?api=1&query=V%26A%20Waterfront%20Cape%20Town" },
      { timeSlot: "20:00", descriptionAr: "عشاء في الووترفرونت", mapUrl: "https://www.google.com/maps/search/?api=1&query=V%26A%20Waterfront%20Cape%20Town" },
    ]},
    { dayIdx: 6, items: [
      { timeSlot: "صباح متأخر", descriptionAr: "فطور في Camps Bay" },
      { timeSlot: "12:00-14:00", descriptionAr: "رحلة هليكوبتر", mapUrl: "https://www.google.com/maps/search/?api=1&query=Sport%20Helicopters%20Cape%20Town%20V%26A%20Waterfront" },
      { timeSlot: "بعد الظهر", descriptionAr: "تمشية Waterfront", mapUrl: "https://www.google.com/maps/search/?api=1&query=V%26A%20Waterfront%20Cape%20Town" },
      { timeSlot: "المغرب", descriptionAr: "Sea Point Promenade", mapUrl: "https://www.google.com/maps/search/?api=1&query=Sea%20Point%20Promenade%20Cape%20Town" },
      { timeSlot: "19:00", descriptionAr: "عشاء GOLD", mapUrl: "https://www.google.com/maps/search/?api=1&query=Gold%20Restaurant%20Cape%20Town" },
    ]},
    { dayIdx: 7, items: [
      { timeSlot: "07:30", descriptionAr: "الاستيقاظ" },
      { timeSlot: "08:00", descriptionAr: "فطور سريع" },
      { timeSlot: "09:45", descriptionAr: "Boulders Beach", mapUrl: "https://www.google.com/maps/search/?api=1&query=Boulders%20Penguin%20Colony%20Cape%20Town" },
      { timeSlot: "11:45", descriptionAr: "Cape Point", mapUrl: "https://www.google.com/maps/search/?api=1&query=Cape%20Point%20Cape%20Town" },
      { timeSlot: "14:30", descriptionAr: "Chapman's Peak Drive", mapUrl: "https://www.google.com/maps/search/?api=1&query=Chapman%27s%20Peak%20Drive%20Cape%20Town" },
      { timeSlot: "16:00", descriptionAr: "Atlantis Dunes", mapUrl: "https://www.google.com/maps/search/?api=1&query=Atlantis%20Dunes%20Cape%20Town" },
      { timeSlot: "17:45", descriptionAr: "Cool Runnings Toboggan", mapUrl: "https://www.google.com/maps/search/?api=1&query=Cool%20Runnings%20Cape%20Town" },
      { timeSlot: "19:30", descriptionAr: "عشاء" },
    ]},
    { dayIdx: 8, items: [
      { timeSlot: "صباح", descriptionAr: "فطور وتسجيل خروج" },
      { timeSlot: "09:30 تقريبًا", descriptionAr: "الانطلاق إلى Botlierskop", mapUrl: "https://www.google.com/maps/search/?api=1&query=Botlierskop%20Private%20Game%20Reserve%20Mossel%20Bay" },
      { timeSlot: "15:30", descriptionAr: "الوصول وCheck-in" },
      { timeSlot: "17:00", descriptionAr: "Sunset Safari", mapUrl: "https://www.google.com/maps/search/?api=1&query=Botlierskop%20Private%20Game%20Reserve%20Mossel%20Bay" },
      { timeSlot: "ليلًا", descriptionAr: "عشاء بالمحمية" },
    ]},
    { dayIdx: 9, items: [
      { timeSlot: "06:30", descriptionAr: "Sunrise Safari", mapUrl: "https://www.google.com/maps/search/?api=1&query=Botlierskop%20Private%20Game%20Reserve%20Mossel%20Bay" },
      { timeSlot: "09:00", descriptionAr: "فطور" },
      { timeSlot: "10:30", descriptionAr: "تسجيل الخروج" },
      { timeSlot: "11:00", descriptionAr: "الانطلاق" },
      { timeSlot: "ظهر", descriptionAr: "Mossel Bay توقف خفيف", mapUrl: "https://www.google.com/maps/search/?api=1&query=Mossel%20Bay%20South%20Africa" },
      { timeSlot: "قبل الوصول", descriptionAr: "Dolphin Point", mapUrl: "https://www.google.com/maps/search/?api=1&query=Dolphin%20Point%20Wilderness%20South%20Africa" },
      { timeSlot: "15:00 تقريبًا", descriptionAr: "Check-in في Views", mapUrl: "https://www.google.com/maps/search/?api=1&query=Views%20Boutique%20Hotel%20Spa%20Wilderness" },
      { timeSlot: "المساء", descriptionAr: "شاطئ/كوفي/عشاء" },
    ]},
    { dayIdx: 10, items: [
      { timeSlot: "صباح", descriptionAr: "فطور" },
      { timeSlot: "صباح", descriptionAr: "Wild Oats Market", mapUrl: "https://www.google.com/maps/search/?api=1&query=Wild%20Oats%20Community%20Farmers%20Market%20Sedgefield" },
      { timeSlot: "قبل الظهر", descriptionAr: "التوجه إلى Knysna" },
      { timeSlot: "الظهر", descriptionAr: "قارب في Knysna Lagoon", mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Lagoon%20Charters" },
      { timeSlot: "العصر", descriptionAr: "Knysna Heads", mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Heads" },
      { timeSlot: "المساء", descriptionAr: "Waterfront + عشاء", mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Waterfront" },
    ]},
    { dayIdx: 11, items: [
      { timeSlot: "صباح", descriptionAr: "فطور" },
      { timeSlot: "صباح", descriptionAr: "Wild Oats Market", mapUrl: "https://www.google.com/maps/search/?api=1&query=Wild%20Oats%20Community%20Farmers%20Market%20Sedgefield" },
      { timeSlot: "الظهر", descriptionAr: "Knysna Waterfront", mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Waterfront" },
      { timeSlot: "العصر", descriptionAr: "Knysna Heads", mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Heads" },
      { timeSlot: "المساء", descriptionAr: "كوفي/عشاء ثم العودة" },
    ]},
    { dayIdx: 12, items: [
      { timeSlot: "صباح", descriptionAr: "فطور" },
      { timeSlot: "10:00", descriptionAr: "Monkeyland", mapUrl: "https://www.google.com/maps/search/?api=1&query=Monkeyland%20Primate%20Sanctuary%20Plettenberg%20Bay" },
      { timeSlot: "11:30", descriptionAr: "Birds of Eden", mapUrl: "https://www.google.com/maps/search/?api=1&query=Birds%20of%20Eden%20Plettenberg%20Bay" },
      { timeSlot: "13:00", descriptionAr: "غداء في Plettenberg Bay", mapUrl: "https://www.google.com/maps/search/?api=1&query=Plettenberg%20Bay%20South%20Africa" },
      { timeSlot: "15:30", descriptionAr: "Bloukrans Bungy / Skywalk", mapUrl: "https://www.google.com/maps/search/?api=1&query=Bloukrans%20Bungy%20South%20Africa" },
      { timeSlot: "16:30", descriptionAr: "Tsitsikamma Canopy Tour أو نشاط قريب", mapUrl: "https://www.google.com/maps/search/?api=1&query=Tsitsikamma%20Canopy%20Tour%20Storms%20River" },
    ]},
    { dayIdx: 13, items: [
      { timeSlot: "صباح", descriptionAr: "فطور" },
      { timeSlot: "صباح", descriptionAr: "Wilderness Beach Walk", mapUrl: "https://www.google.com/maps/search/?api=1&query=Wilderness%20Beach%20South%20Africa" },
      { timeSlot: "ظهر", descriptionAr: "Kayaking", mapUrl: "https://www.google.com/maps/search/?api=1&query=Kaaimans%20Adventures%20Wilderness" },
      { timeSlot: "عصر", descriptionAr: "سبا بالفندق", mapUrl: "https://www.google.com/maps/search/?api=1&query=Views%20Boutique%20Hotel%20Spa%20Wilderness" },
      { timeSlot: "المغرب", descriptionAr: "غروب" },
      { timeSlot: "العشاء", descriptionAr: "عشاء رومانسي" },
    ]},
    { dayIdx: 14, items: [
      { timeSlot: "09:00", descriptionAr: "فطور وتسجيل خروج" },
      { timeSlot: "10:00", descriptionAr: "الانطلاق" },
      { timeSlot: "12:30", descriptionAr: "الوصول إلى Hermanus", mapUrl: "https://www.google.com/maps/search/?api=1&query=Hermanus%20South%20Africa" },
      { timeSlot: "13:00", descriptionAr: "غداء", mapUrl: "https://www.google.com/maps/search/?api=1&query=Bientang%27s%20Cave%20Restaurant%20Hermanus" },
      { timeSlot: "14:30", descriptionAr: "Boat Tour", mapUrl: "https://www.google.com/maps/search/?api=1&query=Hermanus%20Whale%20Watchers" },
      { timeSlot: "16:00", descriptionAr: "Cliff Walk", mapUrl: "https://www.google.com/maps/search/?api=1&query=Hermanus%20Cliff%20Path" },
      { timeSlot: "18:00", descriptionAr: "الانطلاق إلى كيب تاون" },
      { timeSlot: "20:00", descriptionAr: "الوصول للفندق" },
    ]},
    { dayIdx: 15, items: [
      { timeSlot: "صباح", descriptionAr: "فطور" },
      { timeSlot: "صباح", descriptionAr: "Canal Walk", mapUrl: "https://www.google.com/maps/search/?api=1&query=Canal%20Walk%20Shopping%20Centre%20Cape%20Town" },
      { timeSlot: "ظهر", descriptionAr: "غداء داخل/قرب Canal Walk" },
      { timeSlot: "عصر", descriptionAr: "Sea Point Promenade", mapUrl: "https://www.google.com/maps/search/?api=1&query=Sea%20Point%20Promenade%20Cape%20Town" },
      { timeSlot: "المساء", descriptionAr: "عشاء جميل" },
    ]},
    { dayIdx: 16, items: [
      { timeSlot: "قبل الرحلة", descriptionAr: "تأكيد وقت الخروج والتوجه للمطار" },
      { timeSlot: "في حال توفر وقت فقط", descriptionAr: "Greenmarket أو Waterfront خفيف جدًا", mapUrl: "https://www.google.com/maps/search/?api=1&query=Greenmarket%20Square%20Cape%20Town" },
    ]},
  ];

  for (const { dayIdx, items } of scheduleData) {
    for (let i = 0; i < items.length; i++) {
      await storage.createScheduleItem({
        dayId: createdDays[dayIdx].id,
        timeSlot: items[i].timeSlot,
        descriptionAr: items[i].descriptionAr,
        sortOrder: i + 1,
        ...(items[i].mapUrl ? { mapUrl: items[i].mapUrl } : {}),
      });
    }
  }

  const activitiesData = [
    // Day 1 - Camps Bay arrival (idx 4)
    { dayId: createdDays[4].id, name: "Camps Bay Beach", nameAr: "شاطئ كامبس باي", category: "تمشية", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Camps%20Bay%20Beach%20Cape%20Town", officialWebsite: "https://www.capetown.travel/neighbourhood/camps-bay/", bookingRequired: false },
    { dayId: createdDays[4].id, name: "Paranga", nameAr: "مطعم بارانقا", category: "عشاء", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Paranga%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://paranga.co.za/", bookingRequired: true, bookingUrl: "https://paranga.co.za/", notes: "يفضل حجز" },
    { dayId: createdDays[4].id, name: "The Codfather Seafood & Sushi", nameAr: "ذا كودفاذر", category: "عشاء", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=The%20Codfather%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://thecodfather.co.za/", bookingRequired: true, bookingUrl: "https://thecodfather.co.za/", notes: "يفضل حجز" },
    { dayId: createdDays[4].id, name: "Mantra Cafe", nameAr: "مانترا كافيه", category: "غداء/كوفي", sortOrder: 4, mapUrl: "https://www.google.com/maps/search/?api=1&query=Mantra%20Cafe%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://www.mantracafe.co.za/", bookingRequired: true, bookingUrl: "https://www.mantracafe.co.za/", notes: "يفضل حجز وقت الغروب" },

    // Day 2 - Table Mountain + Kirstenbosch + Waterfront (idx 5)
    { dayId: createdDays[5].id, name: "Table Mountain Aerial Cableway", nameAr: "تلفريك جبل الطاولة", category: "فعالية رئيسية", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Table%20Mountain%20Aerial%20Cableway%20Cape%20Town", officialWebsite: "https://www.tablemountain.net/plan-your-visit/buy-tickets", bookingRequired: true, bookingUrl: "https://www.webtickets.co.za/v2/event.aspx?itemid=681080", notes: "يفضل شراء التذاكر مسبقًا" },
    { dayId: createdDays[5].id, name: "Kirstenbosch National Botanical Garden", nameAr: "حدائق كريستنبوش الوطنية", category: "حدائق", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Kirstenbosch%20National%20Botanical%20Garden%20Cape%20Town", officialWebsite: "https://www.sanbi.org/gardens/kirstenbosch/", bookingRequired: false, notes: "لا يلزم عادة، لكن التذاكر متاحة أونلاين" },
    { dayId: createdDays[5].id, name: "V&A Waterfront", nameAr: "الووترفرونت", category: "تمشية/تسوق", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=V%26A%20Waterfront%20Cape%20Town", officialWebsite: "https://www.waterfront.co.za/", bookingRequired: false },

    // Day 3 - Helicopter + Waterfront + Sea Point + Gold
    { dayId: createdDays[6].id, name: "Sport Helicopters Cape Town", nameAr: "رحلة هليكوبتر", category: "هليكوبتر", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Sport%20Helicopters%20Cape%20Town%20V%26A%20Waterfront", officialWebsite: "https://sporthelicopterscapetown.co.za/", bookingRequired: true, bookingUrl: "https://sporthelicopterscapetown.co.za/", notes: "يفضل الحجز المبكر" },
    { dayId: createdDays[6].id, name: "V&A Waterfront", nameAr: "تمشية الووترفرونت", category: "تمشية", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=V%26A%20Waterfront%20Cape%20Town", officialWebsite: "https://www.waterfront.co.za/", bookingRequired: false },
    { dayId: createdDays[6].id, name: "Sea Point Promenade", nameAr: "ممشى سي بوينت", category: "تمشية مسائية", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Sea%20Point%20Promenade%20Cape%20Town", officialWebsite: "https://www.capetown.travel/neighbourhood/sea-point/", bookingRequired: false },
    { dayId: createdDays[6].id, name: "GOLD Restaurant", nameAr: "مطعم GOLD - تجربة أفريقية", category: "عشاء", sortOrder: 4, mapUrl: "https://www.google.com/maps/search/?api=1&query=Gold%20Restaurant%20Cape%20Town", officialWebsite: "https://goldrestaurant.co.za/", bookingRequired: true, bookingUrl: "https://www.dineplan.com/restaurants/gold-restaurant", notes: "يفضل قبلها بعدة أيام" },

    // Day 4 - Cape Peninsula + Penguins + Chapman's Peak + Atlantis Dunes + Toboggan
    { dayId: createdDays[7].id, name: "Boulders Penguin Colony", nameAr: "محمية البطاريق", category: "بطاريق", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Boulders%20Penguin%20Colony%20Cape%20Town", officialWebsite: "https://www.sanparks.org/parks/table-mountain/what-to-do/attractions/boulders-penguin-colony", bookingRequired: true, bookingUrl: "https://www.sanparks.org/tickets/tickets.php", notes: "يفضل شراء التذاكر أونلاين" },
    { dayId: createdDays[7].id, name: "Cape Point & Cape of Good Hope", nameAr: "كيب بوينت ورأس الرجاء الصالح", category: "طبيعة/إطلالة", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Cape%20Point%20Cape%20Town", officialWebsite: "https://www.sanparks.org/parks/table-mountain/what-to-do/attractions/cape-of-good-hope-cape-point", bookingRequired: true, bookingUrl: "https://www.sanparks.org/tickets/tickets.php", notes: "يفضل شراء التذاكر أونلاين" },
    { dayId: createdDays[7].id, name: "Chapman's Peak Drive", nameAr: "طريق تشابمانز بيك الساحلي", category: "طريق ساحلي", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Chapman%27s%20Peak%20Drive%20Cape%20Town", officialWebsite: "https://www.chapmanspeakdrive.co.za/", bookingRequired: false, notes: "طريق برسوم عبور" },
    { dayId: createdDays[7].id, name: "Atlantis Dunes", nameAr: "كثبان أتلانتس - دبابات/رمال", category: "دبابات/رمال", sortOrder: 4, mapUrl: "https://www.google.com/maps/search/?api=1&query=Atlantis%20Dunes%20Cape%20Town", officialWebsite: "https://atlantisdunes.com/", bookingRequired: true, bookingUrl: "https://atlantisdunes.com/", notes: "يفضل الحجز + تصريح/رسوم محمية" },
    { dayId: createdDays[7].id, name: "Cool Runnings Toboggan Park", nameAr: "كول رننقز - زحليقة", category: "Toboggan", sortOrder: 5, mapUrl: "https://www.google.com/maps/search/?api=1&query=Cool%20Runnings%20Cape%20Town", officialWebsite: "https://coolrunnings.capetown/", bookingRequired: true, bookingUrl: "https://coolrunnings-capetown.palisis.com/", notes: "يفضل الحجز للأوقات المفضلة" },

    // Day 5 - Botlierskop safari
    { dayId: createdDays[8].id, name: "Botlierskop Private Game Reserve", nameAr: "محمية بوتليرسكوب", category: "فندق/محمية", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Botlierskop%20Private%20Game%20Reserve%20Mossel%20Bay", officialWebsite: "https://www.botlierskop.co.za/", bookingRequired: false, bookingStatus: "booked", notes: "تم الحجز" },

    // Day 6 - Sunrise Safari + Mossel Bay + Dolphin Point + Wilderness
    { dayId: createdDays[9].id, name: "Mossel Bay", nameAr: "موسيل باي - توقف خفيف", category: "توقف خفيف", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Mossel%20Bay%20South%20Africa", officialWebsite: "https://www.visitmosselbay.co.za/", bookingRequired: false },
    { dayId: createdDays[9].id, name: "Dolphin Point Lookout", nameAr: "نقطة الدلافين", category: "إطلالة", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Dolphin%20Point%20Wilderness%20South%20Africa", bookingRequired: false },
    { dayId: createdDays[9].id, name: "Salinas Beach Restaurant", nameAr: "مطعم سالينا بيتش", category: "عشاء", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Salinas%20Beach%20Restaurant%20Wilderness", officialWebsite: "https://www.salinas.co.za/", bookingRequired: false, notes: "لا يقبل حجز مسبق دائمًا - الوصول مبكرًا أفضل" },

    // Day 7A - Sedgefield + Wild Oats + Knysna + boat
    { dayId: createdDays[10].id, name: "Wild Oats Community Farmers Market", nameAr: "سوق وايلد أوتس", category: "سوق", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Wild%20Oats%20Community%20Farmers%20Market%20Sedgefield", officialWebsite: "https://www.wildoatsmarket.co.za/", bookingRequired: false, notes: "فقط السبت صباحًا" },
    { dayId: createdDays[10].id, name: "Knysna Lagoon Charters", nameAr: "قارب لاقون كنيسنا", category: "قارب", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Lagoon%20Charters", officialWebsite: "https://knysnalagooncharters.co.za/", bookingRequired: true, bookingUrl: "https://knysnalagooncharters.co.za/", notes: "يفضل الحجز" },
    { dayId: createdDays[10].id, name: "Knysna Heads", nameAr: "رؤوس كنيسنا", category: "إطلالة", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Heads", officialWebsite: "https://www.visitknysna.co.za/experiences/nature-wildlife/the-knysna-heads/", bookingRequired: false },
    { dayId: createdDays[10].id, name: "Knysna Waterfront", nameAr: "واجهة كنيسنا البحرية", category: "تمشية/عشاء", sortOrder: 4, mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Waterfront", officialWebsite: "https://www.visitknysna.co.za/", bookingRequired: false },

    // Day 7B - Sedgefield + Wild Oats + Knysna without boat
    { dayId: createdDays[11].id, name: "Wild Oats Community Farmers Market", nameAr: "سوق وايلد أوتس", category: "سوق", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Wild%20Oats%20Community%20Farmers%20Market%20Sedgefield", officialWebsite: "https://www.wildoatsmarket.co.za/", bookingRequired: false, notes: "فقط السبت صباحًا" },
    { dayId: createdDays[11].id, name: "Knysna Waterfront", nameAr: "واجهة كنيسنا البحرية", category: "تمشية/غداء", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Waterfront", officialWebsite: "https://www.visitknysna.co.za/", bookingRequired: false },
    { dayId: createdDays[11].id, name: "Knysna Heads", nameAr: "رؤوس كنيسنا", category: "إطلالة", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Heads", officialWebsite: "https://www.visitknysna.co.za/experiences/nature-wildlife/the-knysna-heads/", bookingRequired: false },

    // Day 8 - Monkeyland + Birds of Eden + Bungy + Zipline
    { dayId: createdDays[12].id, name: "Monkeyland Primate Sanctuary", nameAr: "حديقة القرود", category: "حديقة", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Monkeyland%20Primate%20Sanctuary%20Plettenberg%20Bay", officialWebsite: "https://www.monkeyland.co.za/", bookingRequired: true, bookingUrl: "https://www.monkeyland.co.za/", notes: "يفضل أونلاين" },
    { dayId: createdDays[12].id, name: "Birds of Eden", nameAr: "حديقة الطيور", category: "حديقة", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Birds%20of%20Eden%20Plettenberg%20Bay", officialWebsite: "https://www.birdsofeden.co.za/", bookingRequired: true, bookingUrl: "https://www.birdsofeden.co.za/", notes: "يفضل أونلاين" },
    { dayId: createdDays[12].id, name: "Bloukrans Bungy", nameAr: "بانجي بلوكرانس", category: "Bungy / Skywalk", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Bloukrans%20Bungy%20South%20Africa", officialWebsite: "https://bloukransbungy.com/", bookingRequired: true, bookingUrl: "https://bloukransbungy.activitar.com/", notes: "ضروري تقريبًا" },
    { dayId: createdDays[12].id, name: "Tsitsikamma Canopy Tour", nameAr: "زيبلاين تسيتسيكاما", category: "Zipline", sortOrder: 4, mapUrl: "https://www.google.com/maps/search/?api=1&query=Tsitsikamma%20Canopy%20Tour%20Storms%20River", officialWebsite: "https://www.canopytour.co.za/locations/tsitsikamma/", bookingRequired: true, bookingUrl: "https://www.canopytour.co.za/locations/tsitsikamma/", notes: "يفضل الحجز" },

    // Day 9 - Wilderness Beach + Kayaking + Spa
    { dayId: createdDays[13].id, name: "Wilderness Beach", nameAr: "شاطئ ويلدرنس", category: "شاطئ", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Wilderness%20Beach%20South%20Africa", officialWebsite: "https://www.visitgeorge.co.za/regions/wilderness/", bookingRequired: false },
    { dayId: createdDays[13].id, name: "Kaaimans Adventures", nameAr: "كاياك كاايمانز", category: "Kayaking", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Kaaimans%20Adventures%20Wilderness", officialWebsite: "https://kaaimansadventures.com/", bookingRequired: true, bookingUrl: "https://kaaimansadventures.com/", notes: "يفضل التواصل/الحجز" },
    { dayId: createdDays[13].id, name: "Views Boutique Hotel & Spa", nameAr: "سبا فيوز", category: "Spa", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Views%20Boutique%20Hotel%20Spa%20Wilderness", officialWebsite: "https://www.viewshotel.co.za/", bookingRequired: true, bookingUrl: "https://www.viewshotel.co.za/", notes: "يفضل التنسيق مع الفندق" },
    { dayId: createdDays[13].id, name: "The Girls Restaurant", nameAr: "مطعم ذا قيرلز", category: "عشاء", sortOrder: 4, mapUrl: "https://www.google.com/maps/search/?api=1&query=The%20Girls%20Restaurant%20Wilderness", officialWebsite: "https://www.thegirls.co.za/", bookingRequired: true, bookingUrl: "https://www.thegirls.co.za/", notes: "يفضل الحجز" },

    // Day 10 - Hermanus
    { dayId: createdDays[14].id, name: "Hermanus Whale Watchers", nameAr: "قارب مشاهدة الحيتان", category: "قارب", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Hermanus%20Whale%20Watchers", officialWebsite: "https://hermanuswhalewatchers.co.za/", bookingRequired: true, bookingUrl: "https://hermanuswhalewatchers.co.za/", notes: "أبريل خارج موسم الحيتان الرئيسي" },
    { dayId: createdDays[14].id, name: "Southern Right Charters", nameAr: "ساذرن رايت - بديل للقارب", category: "بديل للقارب", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Southern%20Right%20Charters%20Hermanus", officialWebsite: "https://www.southernrightcharters.co.za/", bookingRequired: true, bookingUrl: "https://www.southernrightcharters.co.za/" },
    { dayId: createdDays[14].id, name: "Bientang's Cave Restaurant", nameAr: "مطعم بينتانقز كيف", category: "غداء", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Bientang%27s%20Cave%20Restaurant%20Hermanus", officialWebsite: "https://bientangscave.com/", bookingRequired: true, bookingUrl: "https://bientangscave.com/", notes: "يفضل الحجز" },
    { dayId: createdDays[14].id, name: "Cliff Path / Cliff Walk Hermanus", nameAr: "ممشى الهيرمانوس الساحلي", category: "تمشية", sortOrder: 4, mapUrl: "https://www.google.com/maps/search/?api=1&query=Hermanus%20Cliff%20Path", officialWebsite: "https://www.hermanus.co.za/", bookingRequired: false },

    // Day 11 - Canal Walk + Sea Point
    { dayId: createdDays[15].id, name: "Canal Walk Shopping Centre", nameAr: "كانال ووك مول", category: "تسوق", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Canal%20Walk%20Shopping%20Centre%20Cape%20Town", officialWebsite: "https://canalwalk.co.za/", bookingRequired: false },
    { dayId: createdDays[15].id, name: "Sea Point Promenade", nameAr: "ممشى سي بوينت", category: "تمشية", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Sea%20Point%20Promenade%20Cape%20Town", officialWebsite: "https://www.capetown.travel/neighbourhood/sea-point/", bookingRequired: false },
    { dayId: createdDays[15].id, name: "Mojo Market", nameAr: "سوق موجو", category: "كوفي/سوق/عشاء بديل", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=Mojo%20Market%20Sea%20Point", officialWebsite: "https://mojomarket.co.za/", bookingRequired: false },

    // Day 12 - Departure
    { dayId: createdDays[16].id, name: "Greenmarket Square", nameAr: "ساحة جرين ماركت", category: "سوق", sortOrder: 1, mapUrl: "https://www.google.com/maps/search/?api=1&query=Greenmarket%20Square%20Cape%20Town", officialWebsite: "https://www.southafrica.net/gl/en/travel/article/cape-town-s-greenmarket-square", bookingRequired: false },
    { dayId: createdDays[16].id, name: "Old Biscuit Mill", nameAr: "أولد بسكت ميل", category: "سوق/مطاعم", sortOrder: 2, mapUrl: "https://www.google.com/maps/search/?api=1&query=Old%20Biscuit%20Mill%20Cape%20Town", officialWebsite: "https://theoldbiscuitmill.co.za/", bookingRequired: false },
    { dayId: createdDays[16].id, name: "V&A Waterfront", nameAr: "الووترفرونت - ختام بديل", category: "ختام بديل", sortOrder: 3, mapUrl: "https://www.google.com/maps/search/?api=1&query=V%26A%20Waterfront%20Cape%20Town", officialWebsite: "https://www.waterfront.co.za/", bookingRequired: false },
  ];

  for (const a of activitiesData) {
    await storage.createActivity(a);
  }

  const restaurantsData = [
    { dayId: createdDays[4].id, name: "Paranga", nameAr: "مطعم بارانقا", type: "dinner", typeAr: "عشاء", mapUrl: "https://www.google.com/maps/search/?api=1&query=Paranga%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://paranga.co.za/", bookingRequired: true, bookingUrl: "https://paranga.co.za/", notes: "يفضل حجز", sortOrder: 1 },
    { dayId: createdDays[4].id, name: "The Codfather Seafood & Sushi", nameAr: "ذا كودفاذر", type: "dinner", typeAr: "عشاء", mapUrl: "https://www.google.com/maps/search/?api=1&query=The%20Codfather%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://thecodfather.co.za/", bookingRequired: true, bookingUrl: "https://thecodfather.co.za/", notes: "يفضل حجز", sortOrder: 2 },
    { dayId: createdDays[4].id, name: "Mantra Cafe", nameAr: "مانترا كافيه", type: "cafe", typeAr: "غداء/كوفي", mapUrl: "https://www.google.com/maps/search/?api=1&query=Mantra%20Cafe%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://www.mantracafe.co.za/", bookingRequired: true, bookingUrl: "https://www.mantracafe.co.za/", notes: "يفضل حجز وقت الغروب", sortOrder: 3 },
    { dayId: createdDays[6].id, name: "GOLD Restaurant", nameAr: "مطعم GOLD - تجربة أفريقية", type: "dinner", typeAr: "عشاء", mapUrl: "https://www.google.com/maps/search/?api=1&query=Gold%20Restaurant%20Cape%20Town", officialWebsite: "https://goldrestaurant.co.za/", bookingRequired: true, bookingUrl: "https://www.dineplan.com/restaurants/gold-restaurant", notes: "يفضل قبلها بعدة أيام", sortOrder: 1 },
    { dayId: createdDays[9].id, name: "Salinas Beach Restaurant", nameAr: "مطعم سالينا بيتش", type: "dinner", typeAr: "عشاء", mapUrl: "https://www.google.com/maps/search/?api=1&query=Salinas%20Beach%20Restaurant%20Wilderness", officialWebsite: "https://www.salinas.co.za/", bookingRequired: false, notes: "لا يقبل حجز مسبق دائمًا - الوصول مبكرًا أفضل", sortOrder: 1 },
    { dayId: createdDays[13].id, name: "The Girls Restaurant", nameAr: "مطعم ذا قيرلز", type: "dinner", typeAr: "عشاء", mapUrl: "https://www.google.com/maps/search/?api=1&query=The%20Girls%20Restaurant%20Wilderness", officialWebsite: "https://www.thegirls.co.za/", bookingRequired: true, bookingUrl: "https://www.thegirls.co.za/", notes: "يفضل الحجز", sortOrder: 1 },
    { dayId: createdDays[14].id, name: "Bientang's Cave Restaurant", nameAr: "مطعم بينتانقز كيف", type: "lunch", typeAr: "غداء", mapUrl: "https://www.google.com/maps/search/?api=1&query=Bientang%27s%20Cave%20Restaurant%20Hermanus", officialWebsite: "https://bientangscave.com/", bookingRequired: true, bookingUrl: "https://bientangscave.com/", notes: "يفضل الحجز", sortOrder: 1 },
  ];

  for (const r of restaurantsData) {
    await storage.createRestaurant(r);
  }

  // Places database (master reference for admin search)
  const placesData = [
    { name: "Table Mountain Aerial Cableway", nameAr: "تلفريك جبل الطاولة", category: "فعالية رئيسية", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Table%20Mountain%20Aerial%20Cableway%20Cape%20Town", officialWebsite: "https://www.tablemountain.net/plan-your-visit/buy-tickets", bookingUrl: "https://www.webtickets.co.za/v2/event.aspx?itemid=681080", bookingRequired: true },
    { name: "Kirstenbosch National Botanical Garden", nameAr: "حدائق كريستنبوش", category: "حدائق", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Kirstenbosch%20National%20Botanical%20Garden%20Cape%20Town", officialWebsite: "https://www.sanbi.org/gardens/kirstenbosch/", bookingRequired: false },
    { name: "V&A Waterfront", nameAr: "الووترفرونت", category: "تمشية/تسوق", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=V%26A%20Waterfront%20Cape%20Town", officialWebsite: "https://www.waterfront.co.za/", bookingRequired: false },
    { name: "Sport Helicopters Cape Town", nameAr: "رحلة هليكوبتر", category: "هليكوبتر", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Sport%20Helicopters%20Cape%20Town%20V%26A%20Waterfront", officialWebsite: "https://sporthelicopterscapetown.co.za/", bookingUrl: "https://sporthelicopterscapetown.co.za/", bookingRequired: true },
    { name: "Sea Point Promenade", nameAr: "ممشى سي بوينت", category: "تمشية", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Sea%20Point%20Promenade%20Cape%20Town", officialWebsite: "https://www.capetown.travel/neighbourhood/sea-point/", bookingRequired: false },
    { name: "GOLD Restaurant", nameAr: "مطعم GOLD", category: "عشاء", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Gold%20Restaurant%20Cape%20Town", officialWebsite: "https://goldrestaurant.co.za/", bookingUrl: "https://www.dineplan.com/restaurants/gold-restaurant", bookingRequired: true },
    { name: "Boulders Penguin Colony", nameAr: "محمية البطاريق", category: "بطاريق", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Boulders%20Penguin%20Colony%20Cape%20Town", officialWebsite: "https://www.sanparks.org/parks/table-mountain/what-to-do/attractions/boulders-penguin-colony", bookingUrl: "https://www.sanparks.org/tickets/tickets.php", bookingRequired: true },
    { name: "Cape Point & Cape of Good Hope", nameAr: "كيب بوينت ورأس الرجاء الصالح", category: "طبيعة/إطلالة", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Cape%20Point%20Cape%20Town", officialWebsite: "https://www.sanparks.org/parks/table-mountain/what-to-do/attractions/cape-of-good-hope-cape-point", bookingUrl: "https://www.sanparks.org/tickets/tickets.php", bookingRequired: true },
    { name: "Chapman's Peak Drive", nameAr: "طريق تشابمانز بيك", category: "طريق ساحلي", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Chapman%27s%20Peak%20Drive%20Cape%20Town", officialWebsite: "https://www.chapmanspeakdrive.co.za/", bookingRequired: false },
    { name: "Atlantis Dunes", nameAr: "كثبان أتلانتس", category: "دبابات/رمال", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Atlantis%20Dunes%20Cape%20Town", officialWebsite: "https://atlantisdunes.com/", bookingUrl: "https://atlantisdunes.com/", bookingRequired: true },
    { name: "Cool Runnings Toboggan Park", nameAr: "كول رننقز", category: "Toboggan", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Cool%20Runnings%20Cape%20Town", officialWebsite: "https://coolrunnings.capetown/", bookingUrl: "https://coolrunnings-capetown.palisis.com/", bookingRequired: true },
    { name: "Camps Bay Beach", nameAr: "شاطئ كامبس باي", category: "شاطئ", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Camps%20Bay%20Beach%20Cape%20Town", officialWebsite: "https://www.capetown.travel/neighbourhood/camps-bay/", bookingRequired: false },
    { name: "Paranga", nameAr: "مطعم بارانقا", category: "عشاء", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Paranga%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://paranga.co.za/", bookingRequired: true },
    { name: "The Codfather Seafood & Sushi", nameAr: "ذا كودفاذر", category: "عشاء", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=The%20Codfather%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://thecodfather.co.za/", bookingRequired: true },
    { name: "Mantra Cafe", nameAr: "مانترا كافيه", category: "كوفي", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Mantra%20Cafe%20Camps%20Bay%20Cape%20Town", officialWebsite: "https://www.mantracafe.co.za/", bookingRequired: true },
    { name: "Botlierskop Private Game Reserve", nameAr: "محمية بوتليرسكوب", category: "محمية/سفاري", city: "Mossel Bay", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Botlierskop%20Private%20Game%20Reserve%20Mossel%20Bay", officialWebsite: "https://www.botlierskop.co.za/", bookingRequired: false },
    { name: "Mossel Bay", nameAr: "موسيل باي", category: "مدينة", city: "Mossel Bay", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Mossel%20Bay%20South%20Africa", officialWebsite: "https://www.visitmosselbay.co.za/", bookingRequired: false },
    { name: "Dolphin Point Lookout", nameAr: "نقطة الدلافين", category: "إطلالة", city: "Wilderness", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Dolphin%20Point%20Wilderness%20South%20Africa", bookingRequired: false },
    { name: "Salinas Beach Restaurant", nameAr: "مطعم سالينا بيتش", category: "عشاء", city: "Wilderness", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Salinas%20Beach%20Restaurant%20Wilderness", officialWebsite: "https://www.salinas.co.za/", bookingRequired: false },
    { name: "Wild Oats Community Farmers Market", nameAr: "سوق وايلد أوتس", category: "سوق", city: "Sedgefield", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Wild%20Oats%20Community%20Farmers%20Market%20Sedgefield", officialWebsite: "https://www.wildoatsmarket.co.za/", bookingRequired: false },
    { name: "Knysna Lagoon Charters", nameAr: "قارب لاقون كنيسنا", category: "قارب", city: "Knysna", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Lagoon%20Charters", officialWebsite: "https://knysnalagooncharters.co.za/", bookingUrl: "https://knysnalagooncharters.co.za/", bookingRequired: true },
    { name: "Knysna Heads", nameAr: "رؤوس كنيسنا", category: "إطلالة", city: "Knysna", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Heads", officialWebsite: "https://www.visitknysna.co.za/experiences/nature-wildlife/the-knysna-heads/", bookingRequired: false },
    { name: "Knysna Waterfront", nameAr: "واجهة كنيسنا", category: "تمشية", city: "Knysna", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Knysna%20Waterfront", officialWebsite: "https://www.visitknysna.co.za/", bookingRequired: false },
    { name: "Monkeyland Primate Sanctuary", nameAr: "حديقة القرود", category: "حديقة", city: "Plettenberg Bay", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Monkeyland%20Primate%20Sanctuary%20Plettenberg%20Bay", officialWebsite: "https://www.monkeyland.co.za/", bookingUrl: "https://www.monkeyland.co.za/", bookingRequired: true },
    { name: "Birds of Eden", nameAr: "حديقة الطيور", category: "حديقة", city: "Plettenberg Bay", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Birds%20of%20Eden%20Plettenberg%20Bay", officialWebsite: "https://www.birdsofeden.co.za/", bookingUrl: "https://www.birdsofeden.co.za/", bookingRequired: true },
    { name: "Bloukrans Bungy", nameAr: "بانجي بلوكرانس", category: "Bungy", city: "Tsitsikamma", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Bloukrans%20Bungy%20South%20Africa", officialWebsite: "https://bloukransbungy.com/", bookingUrl: "https://bloukransbungy.activitar.com/", bookingRequired: true },
    { name: "Tsitsikamma Canopy Tour", nameAr: "زيبلاين تسيتسيكاما", category: "Zipline", city: "Storms River", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Tsitsikamma%20Canopy%20Tour%20Storms%20River", officialWebsite: "https://www.canopytour.co.za/locations/tsitsikamma/", bookingUrl: "https://www.canopytour.co.za/locations/tsitsikamma/", bookingRequired: true },
    { name: "Wilderness Beach", nameAr: "شاطئ ويلدرنس", category: "شاطئ", city: "Wilderness", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Wilderness%20Beach%20South%20Africa", officialWebsite: "https://www.visitgeorge.co.za/regions/wilderness/", bookingRequired: false },
    { name: "Kaaimans Adventures", nameAr: "كاياك كاايمانز", category: "Kayaking", city: "Wilderness", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Kaaimans%20Adventures%20Wilderness", officialWebsite: "https://kaaimansadventures.com/", bookingUrl: "https://kaaimansadventures.com/", bookingRequired: true },
    { name: "The Girls Restaurant", nameAr: "مطعم ذا قيرلز", category: "عشاء", city: "Wilderness", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=The%20Girls%20Restaurant%20Wilderness", officialWebsite: "https://www.thegirls.co.za/", bookingRequired: true },
    { name: "Hermanus Whale Watchers", nameAr: "قارب مشاهدة الحيتان", category: "قارب", city: "Hermanus", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Hermanus%20Whale%20Watchers", officialWebsite: "https://hermanuswhalewatchers.co.za/", bookingUrl: "https://hermanuswhalewatchers.co.za/", bookingRequired: true },
    { name: "Southern Right Charters", nameAr: "ساذرن رايت", category: "قارب", city: "Hermanus", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Southern%20Right%20Charters%20Hermanus", officialWebsite: "https://www.southernrightcharters.co.za/", bookingUrl: "https://www.southernrightcharters.co.za/", bookingRequired: true },
    { name: "Bientang's Cave Restaurant", nameAr: "مطعم بينتانقز كيف", category: "غداء", city: "Hermanus", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Bientang%27s%20Cave%20Restaurant%20Hermanus", officialWebsite: "https://bientangscave.com/", bookingRequired: true },
    { name: "Cliff Path Hermanus", nameAr: "ممشى هيرمانوس", category: "تمشية", city: "Hermanus", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Hermanus%20Cliff%20Path", officialWebsite: "https://www.hermanus.co.za/", bookingRequired: false },
    { name: "Canal Walk Shopping Centre", nameAr: "كانال ووك مول", category: "تسوق", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Canal%20Walk%20Shopping%20Centre%20Cape%20Town", officialWebsite: "https://canalwalk.co.za/", bookingRequired: false },
    { name: "Mojo Market", nameAr: "سوق موجو", category: "سوق/كوفي", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Mojo%20Market%20Sea%20Point", officialWebsite: "https://mojomarket.co.za/", bookingRequired: false },
    { name: "Greenmarket Square", nameAr: "ساحة جرين ماركت", category: "سوق", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Greenmarket%20Square%20Cape%20Town", officialWebsite: "https://www.southafrica.net/gl/en/travel/article/cape-town-s-greenmarket-square", bookingRequired: false },
    { name: "Old Biscuit Mill", nameAr: "أولد بسكت ميل", category: "سوق/مطاعم", city: "Cape Town", googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Old%20Biscuit%20Mill%20Cape%20Town", officialWebsite: "https://theoldbiscuitmill.co.za/", bookingRequired: false },
  ];

  for (const p of placesData) {
    await storage.createPlace(p);
  }

  log("Database seeded successfully with complete itinerary data!", "seed");
}
