import { storage } from "./storage";
import { log } from "./index";

export async function seedDatabase() {
  const existingDays = await storage.getAllDays();
  if (existingDays.length > 0) {
    log("Database already seeded, skipping", "seed");
    return;
  }

  log("Seeding database...", "seed");

  const hotel1 = await storage.createHotel({
    name: "Lion's Eye",
    nameAr: "لايونز آي",
    city: "Cape Town Camps Bay",
    cityAr: "كيب تاون - كامبس باي",
    description: "فندق فاخر يقع في قلب كامبس باي مع إطلالة خلابة على المحيط الأطلسي وجبل الطاولة. يوفر تجربة إقامة رومانسية استثنائية مع خدمات متميزة.",
    mapUrl: "https://maps.google.com/?q=Lion's+Eye+Camps+Bay+Cape+Town",
    checkIn: "2:00 PM",
    checkOut: "11:00 AM",
  });

  const hotel2 = await storage.createHotel({
    name: "Garden Route Game Lodge",
    nameAr: "جاردن روت جيم لودج",
    city: "Near Mossel Bay",
    cityAr: "قرب موسيل باي",
    description: "لودج طبيعي يقع بالقرب من موسيل باي، يوفر تجربة سفاري أفريقية أصيلة وسط الطبيعة البرية مع إطلالات على المحمية الطبيعية.",
    mapUrl: "https://maps.google.com/?q=Garden+Route+Game+Lodge",
    checkIn: "2:00 PM",
    checkOut: "10:00 AM",
  });

  const hotel3 = await storage.createHotel({
    name: "Views Boutique Hotel & Spa",
    nameAr: "فيوز بوتيك هوتيل آند سبا",
    city: "Garden Route",
    cityAr: "جاردن روت",
    description: "فندق بوتيك أنيق يقع على طريق الحديقة، يوفر إطلالات بانورامية على المحيط مع خدمات سبا فاخرة وأجواء هادئة ومريحة.",
    mapUrl: "https://maps.google.com/?q=Views+Boutique+Hotel+Wilderness",
    checkIn: "2:00 PM",
    checkOut: "11:00 AM",
  });

  const hotel4 = await storage.createHotel({
    name: "Rockefeller",
    nameAr: "روكفلر",
    city: "Cape Town Foreshore",
    cityAr: "كيب تاون - فورشور",
    description: "فندق عصري أنيق يقع في منطقة فورشور بكيب تاون، قريب من الواجهة البحرية V&A Waterfront ومعالم المدينة الرئيسية.",
    mapUrl: "https://maps.google.com/?q=Rockefeller+Hotel+Cape+Town",
    checkIn: "3:00 PM",
    checkOut: "11:00 AM",
  });

  const daysData = [
    { dayNumber: 1, dateStr: "21 أبريل 2026", city: "Cape Town", cityAr: "كيب تاون", theme: "Adventure", themeAr: "المغامرة", hotelId: hotel1.id, sortOrder: 1 },
    { dayNumber: 2, dateStr: "22 أبريل 2026", city: "Cape Town", cityAr: "كيب تاون", theme: "Adventure", themeAr: "المغامرة", hotelId: hotel1.id, sortOrder: 2 },
    { dayNumber: 3, dateStr: "23 أبريل 2026", city: "Cape Town", cityAr: "كيب تاون", theme: "Adventure", themeAr: "المغامرة", hotelId: hotel1.id, sortOrder: 3 },
    { dayNumber: 4, dateStr: "24 أبريل 2026", city: "Cape Town", cityAr: "كيب تاون", theme: "Adventure", themeAr: "المغامرة", hotelId: hotel1.id, sortOrder: 4 },
    { dayNumber: 5, dateStr: "25 أبريل 2026", city: "Mossel Bay", cityAr: "موسيل باي", theme: "Nature", themeAr: "الطبيعة", hotelId: hotel2.id, sortOrder: 5 },
    { dayNumber: 6, dateStr: "26 أبريل 2026", city: "Garden Route", cityAr: "جاردن روت", theme: "Chilling", themeAr: "الاسترخاء", hotelId: hotel3.id, sortOrder: 6 },
    { dayNumber: 7, dateStr: "27 أبريل 2026", city: "Garden Route", cityAr: "جاردن روت", theme: "Chilling", themeAr: "الاسترخاء", hotelId: hotel3.id, sortOrder: 7 },
    { dayNumber: 8, dateStr: "28 أبريل 2026", city: "Garden Route", cityAr: "جاردن روت", theme: "Chilling", themeAr: "الاسترخاء", hotelId: hotel3.id, sortOrder: 8 },
    { dayNumber: 9, dateStr: "29 أبريل 2026", city: "Garden Route", cityAr: "جاردن روت", theme: "Chilling", themeAr: "الاسترخاء", hotelId: hotel3.id, sortOrder: 9 },
    { dayNumber: 10, dateStr: "30 أبريل 2026", city: "Cape Town", cityAr: "كيب تاون", theme: "Exploring", themeAr: "الاستكشاف", hotelId: hotel4.id, sortOrder: 10 },
    { dayNumber: 11, dateStr: "1 مايو 2026", city: "Cape Town", cityAr: "كيب تاون", theme: "Exploring", themeAr: "الاستكشاف", hotelId: hotel4.id, sortOrder: 11 },
    { dayNumber: 12, dateStr: "2 مايو 2026", city: "Cape Town", cityAr: "كيب تاون", theme: "Exploring", themeAr: "الاستكشاف", hotelId: hotel4.id, sortOrder: 12 },
  ];

  const createdDays: any[] = [];
  for (const d of daysData) {
    const created = await storage.createDay(d);
    createdDays.push(created);
  }

  const activitiesData = [
    { dayId: createdDays[0].id, name: "Table Mountain Cable Car", nameAr: "تلفريك جبل الطاولة", time: "09:00 AM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Table+Mountain+Cableway", sortOrder: 1 },
    { dayId: createdDays[0].id, name: "Camps Bay Beach", nameAr: "شاطئ كامبس باي", time: "01:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Camps+Bay+Beach", sortOrder: 2 },
    { dayId: createdDays[0].id, name: "Lion's Head Sunset", nameAr: "غروب الشمس من رأس الأسد", time: "05:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Lion's+Head+Cape+Town", sortOrder: 3 },

    { dayId: createdDays[1].id, name: "Cape of Good Hope", nameAr: "رأس الرجاء الصالح", time: "08:00 AM", duration: "يوم كامل", priority: "high", mapUrl: "https://maps.google.com/?q=Cape+of+Good+Hope", sortOrder: 1 },
    { dayId: createdDays[1].id, name: "Boulders Beach Penguins", nameAr: "شاطئ البطاريق", time: "02:00 PM", duration: "1.5 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Boulders+Beach+Penguins", sortOrder: 2 },

    { dayId: createdDays[2].id, name: "V&A Waterfront", nameAr: "واجهة فيكتوريا وألفريد البحرية", time: "10:00 AM", duration: "4 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=V%26A+Waterfront+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[2].id, name: "Two Oceans Aquarium", nameAr: "أكواريوم المحيطين", time: "02:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Two+Oceans+Aquarium", sortOrder: 2 },

    { dayId: createdDays[3].id, name: "Bo-Kaap Colorful Houses", nameAr: "حي بو-كاب الملون", time: "10:00 AM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Bo-Kaap+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[3].id, name: "Kirstenbosch Gardens", nameAr: "حدائق كيرستنبوش", time: "01:00 PM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Kirstenbosch+National+Botanical+Garden", sortOrder: 2 },

    { dayId: createdDays[4].id, name: "Game Drive Safari", nameAr: "رحلة سفاري", time: "06:00 AM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Garden+Route+Game+Lodge", sortOrder: 1 },
    { dayId: createdDays[4].id, name: "Nature Walk", nameAr: "جولة في الطبيعة", time: "04:00 PM", duration: "2 ساعة", priority: "medium", sortOrder: 2 },

    { dayId: createdDays[5].id, name: "Wilderness Beach", nameAr: "شاطئ ويلدرنس", time: "10:00 AM", duration: "3 ساعات", priority: "medium", mapUrl: "https://maps.google.com/?q=Wilderness+Beach", sortOrder: 1 },
    { dayId: createdDays[5].id, name: "Spa Treatment", nameAr: "جلسة سبا", time: "03:00 PM", duration: "2 ساعة", priority: "high", sortOrder: 2 },

    { dayId: createdDays[6].id, name: "Knysna Heads", nameAr: "رؤوس كنيسنا", time: "09:00 AM", duration: "4 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Knysna+Heads", sortOrder: 1 },
    { dayId: createdDays[6].id, name: "Knysna Waterfront", nameAr: "واجهة كنيسنا البحرية", time: "02:00 PM", duration: "3 ساعات", priority: "medium", mapUrl: "https://maps.google.com/?q=Knysna+Waterfront", sortOrder: 2 },

    { dayId: createdDays[7].id, name: "Tsitsikamma National Park", nameAr: "حديقة تسيتسيكاما الوطنية", time: "08:00 AM", duration: "يوم كامل", priority: "high", mapUrl: "https://maps.google.com/?q=Tsitsikamma+National+Park", sortOrder: 1 },

    { dayId: createdDays[8].id, name: "Bloukrans Bridge Bungee", nameAr: "جسر بلوكرانس - بانجي", time: "10:00 AM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Bloukrans+Bridge+Bungee", sortOrder: 1 },
    { dayId: createdDays[8].id, name: "Plettenberg Bay", nameAr: "خليج بليتنبرج", time: "02:00 PM", duration: "3 ساعات", priority: "medium", mapUrl: "https://maps.google.com/?q=Plettenberg+Bay", sortOrder: 2 },

    { dayId: createdDays[9].id, name: "Robben Island", nameAr: "جزيرة روبن", time: "09:00 AM", duration: "4 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Robben+Island", sortOrder: 1 },
    { dayId: createdDays[9].id, name: "Signal Hill Sunset", nameAr: "غروب من تل سيجنال", time: "05:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Signal+Hill+Cape+Town", sortOrder: 2 },

    { dayId: createdDays[10].id, name: "Constantia Wine Route", nameAr: "طريق نبيذ كونستانشيا", time: "10:00 AM", duration: "4 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Constantia+Winelands", sortOrder: 1 },
    { dayId: createdDays[10].id, name: "Hout Bay Market", nameAr: "سوق هاوت باي", time: "03:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Hout+Bay+Market", sortOrder: 2 },

    { dayId: createdDays[11].id, name: "Shopping & Souvenirs", nameAr: "تسوق وهدايا", time: "10:00 AM", duration: "3 ساعات", priority: "medium", mapUrl: "https://maps.google.com/?q=V%26A+Waterfront+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[11].id, name: "Farewell Dinner", nameAr: "عشاء الوداع", time: "07:00 PM", duration: "2 ساعة", priority: "high", sortOrder: 2 },
  ];

  for (const a of activitiesData) {
    await storage.createActivity(a);
  }

  const restaurantsData = [
    { dayId: createdDays[0].id, name: "The Roundhouse", nameAr: "ذا راوند هاوس", type: "Fine Dining", typeAr: "مطعم فاخر", mapUrl: "https://maps.google.com/?q=The+Roundhouse+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[1].id, name: "Two Oceans Restaurant", nameAr: "مطعم المحيطين", type: "Seafood", typeAr: "مأكولات بحرية", mapUrl: "https://maps.google.com/?q=Two+Oceans+Restaurant+Cape+Point", sortOrder: 1 },
    { dayId: createdDays[2].id, name: "Harbour House", nameAr: "هاربور هاوس", type: "Seafood", typeAr: "مأكولات بحرية", mapUrl: "https://maps.google.com/?q=Harbour+House+V%26A+Waterfront", sortOrder: 1 },
    { dayId: createdDays[3].id, name: "The Test Kitchen", nameAr: "ذا تست كيتشن", type: "Contemporary", typeAr: "مطبخ معاصر", mapUrl: "https://maps.google.com/?q=The+Test+Kitchen+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[4].id, name: "Lodge Restaurant", nameAr: "مطعم اللودج", type: "African Cuisine", typeAr: "مطبخ أفريقي", sortOrder: 1 },
    { dayId: createdDays[5].id, name: "Serendipity", nameAr: "سيرنديبيتي", type: "International", typeAr: "مطبخ عالمي", mapUrl: "https://maps.google.com/?q=Serendipity+Wilderness", sortOrder: 1 },
    { dayId: createdDays[6].id, name: "Île de Païn", nameAr: "إيل دي بان", type: "Bakery & Cafe", typeAr: "مخبز ومقهى", mapUrl: "https://maps.google.com/?q=Ile+de+Pain+Knysna", sortOrder: 1 },
    { dayId: createdDays[7].id, name: "Cattle Baron", nameAr: "كاتل بارون", type: "Steakhouse", typeAr: "ستيك هاوس", mapUrl: "https://maps.google.com/?q=Cattle+Baron+Storms+River", sortOrder: 1 },
    { dayId: createdDays[9].id, name: "Nobu Cape Town", nameAr: "نوبو كيب تاون", type: "Japanese", typeAr: "ياباني", mapUrl: "https://maps.google.com/?q=Nobu+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[10].id, name: "La Colombe", nameAr: "لا كولومب", type: "Fine Dining", typeAr: "مطعم فاخر", mapUrl: "https://maps.google.com/?q=La+Colombe+Constantia", sortOrder: 1 },
    { dayId: createdDays[11].id, name: "The Pot Luck Club", nameAr: "ذا بوت لاك كلوب", type: "Tapas", typeAr: "تاباس", mapUrl: "https://maps.google.com/?q=The+Pot+Luck+Club+Cape+Town", sortOrder: 1 },
  ];

  for (const r of restaurantsData) {
    await storage.createRestaurant(r);
  }

  log("Database seeded successfully!", "seed");
}
