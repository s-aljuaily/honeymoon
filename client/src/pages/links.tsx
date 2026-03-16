import { useQuery } from "@tanstack/react-query";
import {
  ExternalLink, Globe, MapPin, Ticket, Phone, BedDouble, Plane,
  ShieldCheck, CreditCard, Smartphone, Car, HeartPulse, AlertTriangle,
  Wifi, FileText, Coins
} from "lucide-react";
import type { Hotel, Activity } from "@shared/schema";

interface LinkItem {
  title: string;
  titleAr?: string;
  url: string;
  icon: typeof Globe;
  detail?: string;
}

interface LinkSection {
  title: string;
  icon: typeof Globe;
  iconColor: string;
  links: LinkItem[];
}

const sections: LinkSection[] = [
  {
    title: "الطوارئ والأمان",
    icon: AlertTriangle,
    iconColor: "text-red-500",
    links: [
      { title: "رقم الطوارئ العام", url: "tel:10111", icon: Phone, detail: "10111" },
      { title: "الإسعاف", url: "tel:10177", icon: HeartPulse, detail: "10177" },
      { title: "إطفاء الحريق", url: "tel:10111", icon: Phone, detail: "10111" },
      { title: "سفارة المملكة العربية السعودية", url: "https://embassies.mofa.gov.sa/sites/SouthAfrica/EN/Pages/default.aspx", icon: ShieldCheck },
      { title: "Netcare 911 (إسعاف خاص)", url: "tel:0823113", icon: HeartPulse, detail: "082 911" },
      { title: "Mediclinic Cape Town", url: "https://www.mediclinic.co.za/en/hospitals/cape-town.html", icon: HeartPulse },
    ],
  },
  {
    title: "أهم الحجوزات المطلوبة",
    icon: Ticket,
    iconColor: "text-amber-500",
    links: [
      { title: "Table Mountain Cableway", titleAr: "تلفريك جبل الطاولة", url: "https://www.tablemountain.net/", icon: Ticket },
      { title: "Cape Point / SANParks", titleAr: "تذاكر كيب بوينت", url: "https://www.sanparks.org/tickets/tickets.php", icon: Ticket },
      { title: "Cape Town Helicopters", titleAr: "رحلة هليكوبتر", url: "https://www.cth.co.za/", icon: Ticket },
      { title: "GOLD Restaurant", titleAr: "مطعم GOLD", url: "https://www.dineplan.com/restaurants/gold-restaurant", icon: Ticket },
      { title: "Atlantis Dunes", titleAr: "كثبان أتلانتس", url: "https://atlantisdunes.com/", icon: Ticket },
      { title: "Cool Runnings Toboggan", titleAr: "كول رننقز", url: "https://coolrunnings-capetown.palisis.com/", icon: Ticket },
      { title: "Bloukrans Bungy", titleAr: "بانجي بلوكرانس", url: "https://bloukransbungy.activitar.com/", icon: Ticket },
      { title: "Tsitsikamma Canopy Tour", titleAr: "زيبلاين تسيتسيكاما", url: "https://www.canopytour.co.za/locations/tsitsikamma/", icon: Ticket },
      { title: "Knysna Lagoon Charters", titleAr: "قارب كنيسنا", url: "https://knysnalagooncharters.co.za/", icon: Ticket },
    ],
  },
  {
    title: "معلومات السفر",
    icon: FileText,
    iconColor: "text-sky-500",
    links: [
      { title: "رخصة القيادة الدولية", url: "https://internationaldriversassociation.com/", icon: Car, detail: "مطلوبة للقيادة في جنوب أفريقيا" },
      { title: "العملة - الراند (ZAR)", url: "https://www.xe.com/currencyconverter/convert/?From=SAR&To=ZAR", icon: Coins, detail: "1 ريال ≈ 4.8 راند تقريبًا" },
      { title: "شريحة SIM محلية - Vodacom", url: "https://www.vodacom.co.za/", icon: Smartphone, detail: "متوفرة بالمطار" },
      { title: "شريحة SIM - MTN", url: "https://www.mtn.co.za/", icon: Smartphone },
      { title: "Visa / تأشيرة", url: "https://www.vfsglobal.com/en/individuals/index.html", icon: FileText, detail: "السعوديون لا يحتاجون فيزا لـ 90 يوم" },
      { title: "التأمين الصحي للسفر", url: "https://www.worldnomads.com/", icon: ShieldCheck, detail: "يُنصح بالتأمين الشامل" },
    ],
  },
  {
    title: "الطيران",
    icon: Plane,
    iconColor: "text-indigo-500",
    links: [
      { title: "Qatar Airways - إدارة الحجز", url: "https://www.qatarairways.com/en/manage-booking.html", icon: Plane },
      { title: "Qatar Airways - التطبيق", url: "https://www.qatarairways.com/en/apps.html", icon: Plane },
      { title: "مطار الملك خالد - الرياض", url: "https://www.kkia.sa/en", icon: Plane },
      { title: "مطار كيب تاون الدولي", url: "https://capetown-airport.co.za/", icon: Plane },
    ],
  },
  {
    title: "السياحة والمعلومات",
    icon: Globe,
    iconColor: "text-emerald-500",
    links: [
      { title: "Cape Town Tourism", url: "https://www.capetown.travel/", icon: Globe },
      { title: "South Africa Tourism", url: "https://www.southafrica.net/", icon: Globe },
      { title: "Garden Route Info", url: "https://www.gardenroute.com/", icon: Globe },
      { title: "SANParks - المحميات الوطنية", url: "https://www.sanparks.org/", icon: Globe },
      { title: "Visit Knysna", url: "https://www.visitknysna.co.za/", icon: Globe },
      { title: "Hermanus Tourism", url: "https://www.hermanus.co.za/", icon: Globe },
    ],
  },
];

export default function LinksPage() {
  const { data: hotels } = useQuery<Hotel[]>({ queryKey: ["/api/hotels"] });
  const { data: activities } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f4ee] pb-24">
      <div className="sticky top-0 z-40 bg-[#13202b]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#e2c36b]" />
          <h1 className="text-white font-bold text-sm" data-testid="text-links-title">روابط مفيدة</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-6">
        {sections.map((section, sIdx) => {
          const SectionIcon = section.icon;
          return (
            <section key={sIdx} data-testid={`link-section-${sIdx}`}>
              <div className="flex items-center gap-2 mb-2.5">
                <SectionIcon className={`w-4 h-4 ${section.iconColor}`} />
                <p className="text-sm font-bold text-slate-800">{section.title}</p>
              </div>
              <div className="space-y-1.5">
                {section.links.map((link, lIdx) => {
                  const LinkIcon = link.icon;
                  return (
                    <a
                      key={lIdx}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:border-[#e2c36b]/40 hover:shadow-sm transition"
                      data-testid={`useful-link-${sIdx}-${lIdx}`}
                    >
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-stone-50 flex items-center justify-center shrink-0">
                          <LinkIcon className="w-4 h-4 text-[#a67c2e]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm text-slate-800 truncate">{link.titleAr || link.title}</p>
                          {link.titleAr && <p className="text-[10px] text-slate-400 truncate" dir="ltr">{link.title}</p>}
                          {link.detail && <p className="text-[10px] text-slate-500 mt-0.5">{link.detail}</p>}
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
                    </a>
                  );
                })}
              </div>
            </section>
          );
        })}

        <section data-testid="link-section-hotels">
          <div className="flex items-center gap-2 mb-2.5">
            <BedDouble className="w-4 h-4 text-amber-500" />
            <p className="text-sm font-bold text-slate-800">الفنادق</p>
          </div>
          <div className="space-y-2">
            {hotels?.map(hotel => (
              <div key={hotel.id} className="rounded-xl border border-stone-200 bg-white p-3" data-testid={`link-hotel-${hotel.id}`}>
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                    <BedDouble className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{hotel.nameAr}</p>
                    <p className="text-[10px] text-slate-500">{hotel.cityAr} • {hotel.nights} ليالي • {hotel.stayStart}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mr-10">
                  {hotel.officialWebsite && (
                    <a href={hotel.officialWebsite} target="_blank" rel="noreferrer" className="text-[11px] text-sky-600 hover:underline flex items-center gap-1 bg-sky-50 px-2 py-1 rounded-lg">
                      <Globe className="w-3 h-3" /> الموقع
                    </a>
                  )}
                  {hotel.bookingUrl && (
                    <a href={hotel.bookingUrl} target="_blank" rel="noreferrer" className="text-[11px] text-amber-600 hover:underline flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                      <Ticket className="w-3 h-3" /> الحجز
                    </a>
                  )}
                  {hotel.mapUrl && (
                    <a href={hotel.mapUrl} target="_blank" rel="noreferrer" className="text-[11px] text-slate-500 hover:underline flex items-center gap-1 bg-stone-50 px-2 py-1 rounded-lg">
                      <MapPin className="w-3 h-3" /> الخريطة
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
