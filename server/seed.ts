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
    mapUrl: "https://maps.google.com/?q=Living+Hotel+Lions+Eye+Camps+Bay",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Living+Hotel+Lion%27s+Eye+Camps+Bay+Cape+Town",
    officialWebsite: "https://lionseye.co.za/",
    bookingUrl: "https://lionseye.co.za/book-a-room/",
    imageUrl: "https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-21",
    stayEnd: "2026-04-25",
    nights: 4,
    notes: "افتتاحية بحرية راقية بإطلالة جميلة ومناسبة لبداية شهر العسل.",
    checkIn: "2:00 PM",
    checkOut: "11:00 AM",
  });

  const hotel2 = await storage.createHotel({
    name: "Garden Route Game Lodge",
    nameAr: "جاردن روت جيم لودج",
    city: "Near Mossel Bay",
    cityAr: "قرب موسيل باي",
    description: "لودج طبيعي يقع بالقرب من موسيل باي، يوفر تجربة سفاري أفريقية أصيلة وسط الطبيعة البرية مع إطلالات على المحمية الطبيعية.",
    mapUrl: "https://maps.google.com/?q=Botlierskop+Private+Game+Reserve",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Botlierskop+Private+Game+Reserve",
    officialWebsite: "https://www.botlierskop.co.za/",
    bookingUrl: "https://www.botlierskop.co.za/contact/",
    imageUrl: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-25",
    stayEnd: "2026-04-26",
    nights: 1,
    notes: "ليلة سفاري مستهدفة للغروب والشروق وتحتاج الوصول في وقت مريح.",
    checkIn: "2:00 PM",
    checkOut: "10:00 AM",
  });

  const hotel3 = await storage.createHotel({
    name: "Views Boutique Hotel & Spa",
    nameAr: "فيوز بوتيك هوتيل آند سبا",
    city: "Wilderness, Garden Route",
    cityAr: "ويلدرنس - جاردن روت",
    description: "فندق بوتيك أنيق يقع على طريق الحديقة، يوفر إطلالات بانورامية على المحيط مع خدمات سبا فاخرة وأجواء هادئة ومريحة.",
    mapUrl: "https://maps.google.com/?q=Views+Boutique+Hotel+Wilderness",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Views+Boutique+Hotel+Wilderness",
    officialWebsite: "https://www.viewshotel.co.za/",
    bookingUrl: "https://www.viewshotel.co.za/contact-us/",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-26",
    stayEnd: "2026-04-30",
    nights: 4,
    notes: "إقامة هادئة على البحر بطابع مريح وسبا وإطلالة رومانسية.",
    checkIn: "2:00 PM",
    checkOut: "11:00 AM",
  });

  const hotel4 = await storage.createHotel({
    name: "Rockefeller",
    nameAr: "روكفلر",
    city: "Cape Town Foreshore",
    cityAr: "كيب تاون - فورشور",
    description: "فندق عصري أنيق يقع في منطقة فورشور بكيب تاون، قريب من الواجهة البحرية V&A Waterfront ومعالم المدينة الرئيسية.",
    mapUrl: "https://maps.google.com/?q=The+Rockefeller+Hotel+Cape+Town",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=The+Rockefeller+Hotel+Cape+Town",
    officialWebsite: "https://newmarkhotels.com/accommodation/the-rockefeller-hotel",
    bookingUrl: "https://newmarkhotels.com/accommodation/the-rockefeller-hotel/rooms",
    imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
    stayStart: "2026-04-30",
    stayEnd: "2026-05-02",
    nights: 2,
    notes: "خيار عملي وأنيق لليالي الختامية والتسوق قبل العودة.",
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
    { dayId: createdDays[0].id, name: "Helicopter Tour V&A Waterfront", nameAr: "جولة الهليكوبتر من V&A Waterfront", time: "09:00 AM", duration: "45 دقيقة", priority: "high", mapUrl: "https://maps.google.com/?q=V%26A+Waterfront+Helipad+Cape+Town", sortOrder: 1, addedBy: "سليمان", latitude: -33.9036, longitude: 18.4208, bookingRequired: true, officialWebsite: "https://www.capetownhelicopters.co.za/", bookingUrl: "https://www.capetownhelicopters.co.za/" },
    { dayId: createdDays[0].id, name: "Table Mountain Cable Car", nameAr: "جبل الطاولة - التلفريك", time: "11:00 AM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Table+Mountain+Cableway", sortOrder: 2, addedBy: "سليمان", latitude: -33.9575, longitude: 18.4034, bookingRequired: true, officialWebsite: "https://www.tablemountain.net/", bookingUrl: "https://www.webtickets.co.za/v2/event.aspx?itemid=681080" },
    { dayId: createdDays[0].id, name: "Camps Bay Beach Walk", nameAr: "المشي الصباحي على شاطئ Camps Bay", time: "04:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Camps+Bay+Beach", sortOrder: 3, addedBy: "إسراء", latitude: -33.9505, longitude: 18.3777 },

    { dayId: createdDays[1].id, name: "Boulders Beach Penguins", nameAr: "شاطئ البطاريق - Boulders Beach", time: "09:00 AM", duration: "2 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Boulders+Beach+Penguins", sortOrder: 1, addedBy: "إسراء", latitude: -34.1969, longitude: 18.4510, bookingRequired: true, officialWebsite: "https://www.sanparks.org/parks/table-mountain/what-to-do/attractions/boulders-penguin-colony", bookingUrl: "https://www.sanparks.org/tickets/tickets.php" },
    { dayId: createdDays[1].id, name: "Cape Point / Cape of Good Hope", nameAr: "رأس الرجاء الصالح - Cape Point", time: "12:00 PM", duration: "4 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Cape+Point", sortOrder: 2, addedBy: "سليمان", latitude: -34.3568, longitude: 18.4970, bookingRequired: true, officialWebsite: "https://capepoint.co.za/", bookingUrl: "https://www.sanparks.org/tickets/tickets.php" },
    { dayId: createdDays[1].id, name: "Couple Photoshoot at Sunset", nameAr: "جلسة تصوير Couple Photoshoot وقت الغروب", time: "05:30 PM", duration: "1.5 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Camps+Bay+Beach", sortOrder: 3, addedBy: "سليمان", latitude: -33.9505, longitude: 18.3777, bookingRequired: true },

    { dayId: createdDays[2].id, name: "Boat Tour from Waterfront", nameAr: "جولة قارب من الووترفرونت", time: "10:00 AM", duration: "2 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=V%26A+Waterfront+Cape+Town", sortOrder: 1, addedBy: "سليمان", latitude: -33.9036, longitude: 18.4208, bookingRequired: true },
    { dayId: createdDays[2].id, name: "Bo-Kaap Colorful Houses", nameAr: "حي بو-كاب الملون", time: "01:00 PM", duration: "1.5 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Bo-Kaap+Cape+Town", sortOrder: 2, addedBy: "إسراء", latitude: -33.9209, longitude: 18.4145 },
    { dayId: createdDays[2].id, name: "Toboggan Summer Slide", nameAr: "الزحليقة الصيفية - Toboggan", time: "03:30 PM", duration: "1 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Cool+Runnings+Toboggan+Cape+Town", sortOrder: 3, addedBy: "سليمان", latitude: -34.0244, longitude: 18.4344 },

    { dayId: createdDays[3].id, name: "Atlantis Dunes Quad Biking", nameAr: "الدبابات - Atlantis Dunes", time: "09:00 AM", duration: "2 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Atlantis+Dunes+Cape+Town", sortOrder: 1, addedBy: "سليمان", latitude: -33.6280, longitude: 18.4690, bookingRequired: true, officialWebsite: "https://atlantisdunes.com/", bookingUrl: "https://atlantisdunes.com/" },
    { dayId: createdDays[3].id, name: "V&A Waterfront Shopping", nameAr: "تسوق V&A Waterfront", time: "01:00 PM", duration: "3 ساعات", priority: "medium", mapUrl: "https://maps.google.com/?q=V%26A+Waterfront+Cape+Town", sortOrder: 2, addedBy: "إسراء", latitude: -33.9036, longitude: 18.4208 },

    { dayId: createdDays[4].id, name: "Game Drive Safari", nameAr: "رحلة سفاري - Game Drive", time: "06:00 AM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Garden+Route+Game+Lodge", sortOrder: 1, addedBy: "سليمان", latitude: -33.9190, longitude: 21.7870, bookingRequired: true, officialWebsite: "https://www.botlierskop.co.za/", bookingUrl: "https://www.botlierskop.co.za/day-visitors/" },
    { dayId: createdDays[4].id, name: "Nature Walk", nameAr: "جولة في الطبيعة", time: "04:00 PM", duration: "2 ساعة", priority: "medium", sortOrder: 2, addedBy: "إسراء", latitude: -33.9190, longitude: 21.7870 },

    { dayId: createdDays[5].id, name: "Cango Caves", nameAr: "كهوف كانجو - Cango Caves", time: "08:00 AM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Cango+Caves", sortOrder: 1, addedBy: "سليمان", latitude: -33.3942, longitude: 22.2136, bookingRequired: true, officialWebsite: "https://www.cango-caves.co.za/", bookingUrl: "https://www.cango-caves.co.za/" },
    { dayId: createdDays[5].id, name: "Wilderness Kayaking", nameAr: "التجديف في نهر Wilderness", time: "02:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Wilderness+Kayaking", sortOrder: 2, addedBy: "إسراء", latitude: -33.9983, longitude: 22.5795 },
    { dayId: createdDays[5].id, name: "Cloud Watching Wilderness", nameAr: "مشاهدة الغيوم والضباب في Wilderness", time: "05:00 PM", duration: "1 ساعة", priority: "medium", sortOrder: 3, addedBy: "إسراء", latitude: -33.9983, longitude: 22.5795 },

    { dayId: createdDays[6].id, name: "Monkey Land", nameAr: "حديقة القرود - Monkey Land", time: "09:00 AM", duration: "2 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Monkeyland+Plettenberg+Bay", sortOrder: 1, addedBy: "إسراء", latitude: -33.9270, longitude: 23.4650, bookingRequired: true, officialWebsite: "https://www.monkeyland.co.za/", bookingUrl: "https://www.monkeyland.co.za/" },
    { dayId: createdDays[6].id, name: "Birds of Eden", nameAr: "حديقة الطيور - Birds of Eden", time: "11:30 AM", duration: "1.5 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Birds+of+Eden+Plettenberg+Bay", sortOrder: 2, addedBy: "إسراء", latitude: -33.9290, longitude: 23.4620, bookingRequired: true, officialWebsite: "https://www.birdsofeden.co.za/", bookingUrl: "https://www.birdsofeden.co.za/" },
    { dayId: createdDays[6].id, name: "Knysna Boat Cruise", nameAr: "جولة قارب كنيسنا - Knysna Boat", time: "02:00 PM", duration: "2 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Knysna+Waterfront", sortOrder: 3, addedBy: "سليمان", latitude: -34.0372, longitude: 23.0488, bookingRequired: true, officialWebsite: "https://www.knysnafeatherbed.com/", bookingUrl: "https://www.knysnafeatherbed.com/book-now/" },

    { dayId: createdDays[7].id, name: "Tsitsikamma National Park", nameAr: "تسيتسيكاما National Park + Bungy Bridge", time: "08:00 AM", duration: "يوم كامل", priority: "high", mapUrl: "https://maps.google.com/?q=Tsitsikamma+National+Park", sortOrder: 1, addedBy: "سليمان", latitude: -33.9716, longitude: 23.8908, bookingRequired: true, officialWebsite: "https://www.sanparks.org/", bookingUrl: "https://www.sanparks.org/" },
    { dayId: createdDays[7].id, name: "Elephant Sanctuary", nameAr: "حديقة الفيلة", time: "02:00 PM", duration: "2 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Elephant+Sanctuary+Plettenberg+Bay", sortOrder: 2, addedBy: "إسراء", latitude: -33.9546, longitude: 23.3774, bookingRequired: true, officialWebsite: "https://www.elephantsanctuary.co.za/", bookingUrl: "https://www.elephantsanctuary.co.za/booking/" },

    { dayId: createdDays[8].id, name: "Sky Diving Plettenberg Bay", nameAr: "القفز المظلي - Sky Diving", time: "09:00 AM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Skydive+Plettenberg+Bay", sortOrder: 1, addedBy: "سليمان", latitude: -34.0880, longitude: 23.3280, bookingRequired: true, officialWebsite: "https://www.skydiveplettenbergbay.com/", bookingUrl: "https://www.skydiveplettenbergbay.com/" },
    { dayId: createdDays[8].id, name: "Zipline Adventure", nameAr: "زيبلاين - Zipline", time: "02:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Tsitsikamma+Zipline", sortOrder: 2, addedBy: "سليمان", latitude: -33.9500, longitude: 23.8500, bookingRequired: true, officialWebsite: "https://www.canopytour.co.za/", bookingUrl: "https://www.canopytour.co.za/book-now/" },
    { dayId: createdDays[8].id, name: "Garden Route Scenic Drive", nameAr: "أجمل طريق في العالم - جاردن روت", time: "04:00 PM", duration: "2 ساعة", priority: "high", sortOrder: 3, addedBy: "إسراء", latitude: -33.9830, longitude: 22.5000 },

    { dayId: createdDays[9].id, name: "Franschhoek Wine Tram", nameAr: "ترام فرانشوك - Franschhoek Wine Tram", time: "10:00 AM", duration: "5 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Franschhoek+Wine+Tram", sortOrder: 1, addedBy: "سليمان", latitude: -33.9130, longitude: 19.1170, bookingRequired: true, officialWebsite: "https://winetram.co.za/", bookingUrl: "https://winetram.co.za/" },
    { dayId: createdDays[9].id, name: "Canal Walk Shopping", nameAr: "التسوق في Canal Walk", time: "05:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Canal+Walk+Shopping+Centre", sortOrder: 2, addedBy: "إسراء", latitude: -33.8935, longitude: 18.5126 },

    { dayId: createdDays[10].id, name: "Old Biscuit Mill Market", nameAr: "Old Biscuit Mill - Neighbourgoods Market", time: "09:00 AM", duration: "3 ساعات", priority: "high", mapUrl: "https://maps.google.com/?q=Old+Biscuit+Mill+Woodstock", sortOrder: 1, addedBy: "إسراء", latitude: -33.9282, longitude: 18.4494 },
    { dayId: createdDays[10].id, name: "Cableway Sunset Ride", nameAr: "Cableway Sunset Ride", time: "04:30 PM", duration: "2 ساعة", priority: "high", mapUrl: "https://maps.google.com/?q=Table+Mountain+Cableway", sortOrder: 2, addedBy: "سليمان", latitude: -33.9575, longitude: 18.4034, bookingRequired: true, officialWebsite: "https://www.tablemountain.net/", bookingUrl: "https://www.webtickets.co.za/v2/event.aspx?itemid=681080" },
    { dayId: createdDays[10].id, name: "Long Street Cafes", nameAr: "كافيهات Long Street", time: "07:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Long+Street+Cape+Town", sortOrder: 3, addedBy: "إسراء", latitude: -33.9216, longitude: 18.4164 },

    { dayId: createdDays[11].id, name: "Greenmarket Square", nameAr: "ساحة Greenmarket Square", time: "10:00 AM", duration: "1.5 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Greenmarket+Square+Cape+Town", sortOrder: 1, addedBy: "إسراء", latitude: -33.9217, longitude: 18.4191 },
    { dayId: createdDays[11].id, name: "Mojo Market", nameAr: "سوق Mojo Market", time: "12:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Mojo+Market+Sea+Point", sortOrder: 2, addedBy: "إسراء", latitude: -33.9164, longitude: 18.3923 },
    { dayId: createdDays[11].id, name: "Norval Foundation Sculpture Garden", nameAr: "Norval Foundation Sculpture Garden", time: "03:00 PM", duration: "2 ساعة", priority: "medium", mapUrl: "https://maps.google.com/?q=Norval+Foundation+Cape+Town", sortOrder: 3, addedBy: "سليمان", latitude: -34.0183, longitude: 18.4440 },
  ];

  for (const a of activitiesData) {
    await storage.createActivity(a);
  }

  const restaurantsData = [
    { dayId: createdDays[0].id, name: "Gold Restaurant", nameAr: "مطعم Gold - تجربة أفريقية + عرض فلكلوري", type: "African Experience", typeAr: "تجربة أفريقية", mapUrl: "https://maps.google.com/?q=Gold+Restaurant+Cape+Town", sortOrder: 1, bookingRequired: true, officialWebsite: "https://goldrestaurant.co.za/", bookingUrl: "https://goldrestaurant.co.za/" },
    { dayId: createdDays[0].id, name: "Ocean Basket", nameAr: "أوشن باسكت - Waterfront", type: "Seafood", typeAr: "مأكولات بحرية", mapUrl: "https://maps.google.com/?q=Ocean+Basket+Waterfront+Cape+Town", sortOrder: 2 },

    { dayId: createdDays[1].id, name: "Jerry's Burger Bar", nameAr: "Jerry's Burger Bar - Heritage Square", type: "Burgers", typeAr: "برجر", mapUrl: "https://maps.google.com/?q=Jerry's+Burger+Bar+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[1].id, name: "Col'Cacchio", nameAr: "Col'Cacchio - V&A Waterfront (حلال)", type: "Italian", typeAr: "إيطالي", mapUrl: "https://maps.google.com/?q=Col'Cacchio+V%26A+Waterfront", sortOrder: 2 },

    { dayId: createdDays[2].id, name: "Coco Safar", nameAr: "كوكو صفار - Sea Point", type: "Cafe", typeAr: "كافيه", mapUrl: "https://maps.google.com/?q=Coco+Safar+Sea+Point", sortOrder: 1, officialWebsite: "https://www.cocosafar.com/", bookingUrl: "https://www.cocosafar.com/" },
    { dayId: createdDays[2].id, name: "Bootlegger Coffee Company", nameAr: "Bootlegger Coffee Company", type: "Coffee", typeAr: "قهوة", mapUrl: "https://maps.google.com/?q=Bootlegger+Coffee+Cape+Town", sortOrder: 2 },

    { dayId: createdDays[3].id, name: "The Company's Garden Restaurant", nameAr: "The Company's Garden Restaurant", type: "Cafe & Garden", typeAr: "كافيه وحديقة", mapUrl: "https://maps.google.com/?q=The+Company's+Garden+Restaurant+Cape+Town", sortOrder: 1 },

    { dayId: createdDays[4].id, name: "Lodge Restaurant", nameAr: "مطعم اللودج", type: "African Cuisine", typeAr: "مطبخ أفريقي", sortOrder: 1 },

    { dayId: createdDays[5].id, name: "Pomodoro Restaurant", nameAr: "مطعم بومودورو - Wilderness", type: "Italian", typeAr: "إيطالي", mapUrl: "https://maps.google.com/?q=Pomodoro+Wilderness", sortOrder: 1 },
    { dayId: createdDays[5].id, name: "Salinas Beach Restaurant", nameAr: "مطعم Salinas Beach", type: "Beach Restaurant", typeAr: "مطعم شاطئي", mapUrl: "https://maps.google.com/?q=Salinas+Beach+Restaurant", sortOrder: 2 },

    { dayId: createdDays[6].id, name: "Enrico Restaurant", nameAr: "مطعم إنريكو - على البحر", type: "Mediterranean", typeAr: "متوسطي", mapUrl: "https://maps.google.com/?q=Enrico+Restaurant+Keurboomstrand", sortOrder: 1 },
    { dayId: createdDays[6].id, name: "Zinzi Restaurant", nameAr: "مطعم Zinzi", type: "Fine Dining", typeAr: "مطعم فاخر", mapUrl: "https://maps.google.com/?q=Zinzi+Restaurant+Plettenberg+Bay", sortOrder: 2, bookingRequired: true },

    { dayId: createdDays[7].id, name: "Peppermill Restaurant", nameAr: "مطعم Peppermill", type: "International", typeAr: "عالمي", mapUrl: "https://maps.google.com/?q=Peppermill+Restaurant", sortOrder: 1 },
    { dayId: createdDays[7].id, name: "Ilali Restaurant", nameAr: "مطعم Ilali", type: "Local Cuisine", typeAr: "مطبخ محلي", mapUrl: "https://maps.google.com/?q=Ilali+Restaurant", sortOrder: 2 },

    { dayId: createdDays[9].id, name: "Eastern Food Bazaar", nameAr: "Eastern Food Bazaar", type: "Street Food", typeAr: "طعام شارع", mapUrl: "https://maps.google.com/?q=Eastern+Food+Bazaar+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[9].id, name: "Nineteen 89", nameAr: "مطعم Nineteen 89", type: "Contemporary", typeAr: "معاصر", mapUrl: "https://maps.google.com/?q=Nineteen+89+Cape+Town", sortOrder: 2 },

    { dayId: createdDays[10].id, name: "Moro Gelato", nameAr: "Moro Gelato - Long Street", type: "Dessert", typeAr: "حلويات", mapUrl: "https://maps.google.com/?q=Moro+Gelato+Long+Street+Cape+Town", sortOrder: 1 },
    { dayId: createdDays[10].id, name: "Trinity Premium Coffee", nameAr: "Trinity Premium Coffee", type: "Coffee", typeAr: "قهوة", mapUrl: "https://maps.google.com/?q=Trinity+Premium+Coffee+Cape+Town", sortOrder: 2 },

    { dayId: createdDays[11].id, name: "The Pot Luck Club", nameAr: "The Pot Luck Club", type: "Tapas", typeAr: "تاباس", mapUrl: "https://maps.google.com/?q=The+Pot+Luck+Club+Cape+Town", sortOrder: 1, bookingRequired: true, officialWebsite: "https://thepotluckclub.co.za/", bookingUrl: "https://thepotluckclub.co.za/" },
  ];

  for (const r of restaurantsData) {
    await storage.createRestaurant(r);
  }

  log("Database seeded successfully!", "seed");
}
