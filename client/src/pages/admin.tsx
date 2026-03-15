import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar, Hotel, MapPin, Utensils, Compass, Pencil, Save, X,
  ChevronLeft, Search, Plus, Trash2, ExternalLink, Check, Home
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Day, Hotel as HotelType, Activity, Restaurant, Place } from "@shared/schema";

const bookingStatusLabels: Record<string, string> = {
  none: "لا يحتاج",
  pending: "بانتظار الحجز",
  booked: "تم الحجز",
};

const bookingStatusColors: Record<string, string> = {
  none: "bg-gray-100 text-gray-600",
  pending: "bg-amber-100 text-amber-700",
  booked: "bg-green-100 text-green-700",
};

function AdminBreadcrumb() {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 mb-6" data-testid="admin-breadcrumb">
      <Link href="/">
        <span className="hover:text-teal-600 cursor-pointer flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          الرئيسية
        </span>
      </Link>
      <ChevronLeft className="w-3.5 h-3.5" />
      <span className="text-gray-800 font-medium">لوحة الإدارة</span>
    </div>
  );
}

function DaysTab() {
  const { data: days, isLoading } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { toast } = useToast();
  const [editingDay, setEditingDay] = useState<Day | null>(null);
  const [summaryText, setSummaryText] = useState("");

  const updateDay = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, string | null> }) => {
      await apiRequest("PATCH", `/api/days/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/days"] });
      setEditingDay(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  return (
    <div className="space-y-3" data-testid="days-tab">
      {days?.map((day) => (
        <Card key={day.id} className="border border-gray-200" data-testid={`admin-day-${day.dayNumber}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
                  <span className="text-teal-700 font-bold">{day.dayNumber}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{day.cityAr} — {day.dateStr}</p>
                  <p className="text-sm text-gray-500">{day.themeAr}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setEditingDay(day); setSummaryText(day.summaryAr || ""); }}
                data-testid={`edit-day-${day.dayNumber}`}
              >
                <Pencil className="w-3.5 h-3.5 ml-1" />
                تعديل الملخص
              </Button>
            </div>
            {day.summaryAr && (
              <p className="mt-3 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{day.summaryAr}</p>
            )}
          </CardContent>
        </Card>
      ))}
      <Dialog open={!!editingDay} onOpenChange={() => setEditingDay(null)}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل ملخص يوم {editingDay?.dayNumber}</DialogTitle>
          </DialogHeader>
          <Textarea
            value={summaryText}
            onChange={(e) => setSummaryText(e.target.value)}
            placeholder="ملخص اليوم بالعربي..."
            className="min-h-[120px]"
            data-testid="input-day-summary"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingDay(null)}>إلغاء</Button>
            <Button
              onClick={() => editingDay && updateDay.mutate({ id: editingDay.id, data: { summaryAr: summaryText || null } })}
              disabled={updateDay.isPending}
              data-testid="button-save-day"
            >
              <Save className="w-4 h-4 ml-1" />
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface EditFormData {
  nameAr: string;
  name: string;
  time: string;
  notes: string;
  mapUrl: string;
  directionsUrl: string;
  officialWebsite: string;
  bookingUrl: string;
  bookingRequired: boolean;
}

function ItineraryTab() {
  const { data: days } = useQuery<Day[]>({ queryKey: ["/api/days"] });
  const { data: allActivities, isLoading: loadingAct } = useQuery<Activity[]>({ queryKey: ["/api/activities"] });
  const { data: allRestaurants, isLoading: loadingRest } = useQuery<Restaurant[]>({ queryKey: ["/api/restaurants"] });
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<{ type: "activity" | "restaurant"; item: Activity | Restaurant } | null>(null);
  const [formData, setFormData] = useState<EditFormData>({
    nameAr: "", name: "", time: "", notes: "", mapUrl: "", directionsUrl: "", officialWebsite: "", bookingUrl: "", bookingRequired: false,
  });

  const updateBookingStatus = useMutation({
    mutationFn: async ({ type, id, status }: { type: string; id: number; status: string }) => {
      const endpoint = type === "activity" ? `/api/activities/${id}` : `/api/restaurants/${id}`;
      await apiRequest("PATCH", endpoint, { bookingStatus: status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      toast({ title: "تم تحديث حالة الحجز" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updateItem = useMutation({
    mutationFn: async ({ type, id, data }: { type: string; id: number; data: Record<string, unknown> }) => {
      const endpoint = type === "activity" ? `/api/activities/${id}` : `/api/restaurants/${id}`;
      await apiRequest("PATCH", endpoint, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      setEditItem(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deleteItem = useMutation({
    mutationFn: async ({ type, id }: { type: string; id: number }) => {
      const endpoint = type === "activity" ? `/api/activities/${id}` : `/api/restaurants/${id}`;
      await apiRequest("DELETE", endpoint);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      toast({ title: "تم الحذف" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openEdit = (type: "activity" | "restaurant", item: Activity | Restaurant) => {
    setEditItem({ type, item });
    setFormData({
      nameAr: item.nameAr,
      name: item.name,
      time: (item as Activity).time || "",
      notes: item.notes || "",
      mapUrl: item.mapUrl || "",
      directionsUrl: item.directionsUrl || "",
      officialWebsite: item.officialWebsite || "",
      bookingUrl: item.bookingUrl || "",
      bookingRequired: item.bookingRequired || false,
    });
  };

  if (loadingAct || loadingRest) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  const getDayInfo = (dayId: number) => days?.find(d => d.id === dayId);

  type ItineraryRow = { type: "activity" | "restaurant"; item: Activity | Restaurant };
  const allItems: ItineraryRow[] = [
    ...(allActivities?.map(a => ({ type: "activity" as const, item: a })) || []),
    ...(allRestaurants?.map(r => ({ type: "restaurant" as const, item: r })) || []),
  ].sort((a, b) => {
    const dayA = getDayInfo(a.item.dayId);
    const dayB = getDayInfo(b.item.dayId);
    return (dayA?.dayNumber || 0) - (dayB?.dayNumber || 0);
  });

  return (
    <div data-testid="itinerary-tab">
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="text-right w-16">اليوم</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right w-20">النوع</TableHead>
              <TableHead className="text-right w-20">يحتاج حجز</TableHead>
              <TableHead className="text-right w-32">حالة الحجز</TableHead>
              <TableHead className="text-right w-20">الحالة</TableHead>
              <TableHead className="text-right w-24">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allItems.map(({ type, item }) => {
              const dayInfo = getDayInfo(item.dayId);
              return (
                <TableRow key={`${type}-${item.id}`} data-testid={`itinerary-row-${type}-${item.id}`}>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{dayInfo?.dayNumber || "?"}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{item.nameAr}</p>
                      <p className="text-xs text-gray-400">{item.name}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] ${type === "activity" ? "bg-teal-100 text-teal-700" : "bg-amber-100 text-amber-700"}`}>
                      {type === "activity" ? "فعالية" : "مطعم"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {item.bookingRequired ? (
                      <Badge className="bg-rose-100 text-rose-700 text-[10px]">نعم</Badge>
                    ) : (
                      <span className="text-xs text-gray-400">لا</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={item.bookingStatus || "none"}
                      onValueChange={(val) => updateBookingStatus.mutate({ type, id: item.id, status: val })}
                    >
                      <SelectTrigger className={`h-8 text-xs ${bookingStatusColors[item.bookingStatus || "none"]}`} data-testid={`booking-status-${type}-${item.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">لا يحتاج</SelectItem>
                        <SelectItem value="pending">بانتظار الحجز</SelectItem>
                        <SelectItem value="booked">تم الحجز</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    {item.completed ? (
                      <Badge className="bg-green-100 text-green-700 text-[10px]"><Check className="w-3 h-3 ml-0.5" />مكتمل</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] text-gray-400">قيد التنفيذ</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(type, item)} data-testid={`edit-item-${type}-${item.id}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:text-red-700" onClick={() => deleteItem.mutate({ type, id: item.id })} data-testid={`delete-item-${type}-${item.id}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>تعديل {editItem?.type === "activity" ? "فعالية" : "مطعم"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالعربي</label>
              <Input value={formData.nameAr} onChange={(e) => setFormData(p => ({ ...p, nameAr: e.target.value }))} data-testid="input-edit-nameAr" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الاسم بالإنجليزي</label>
              <Input value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} data-testid="input-edit-name" />
            </div>
            {editItem?.type === "activity" && (
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الوقت</label>
                <Input value={formData.time} onChange={(e) => setFormData(p => ({ ...p, time: e.target.value }))} placeholder="09:00 AM" data-testid="input-edit-time" />
              </div>
            )}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">ملاحظات</label>
              <Textarea value={formData.notes} onChange={(e) => setFormData(p => ({ ...p, notes: e.target.value }))} data-testid="input-edit-notes" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط Google Maps</label>
              <Input value={formData.mapUrl} onChange={(e) => setFormData(p => ({ ...p, mapUrl: e.target.value }))} dir="ltr" data-testid="input-edit-mapUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط الاتجاهات</label>
              <Input value={formData.directionsUrl} onChange={(e) => setFormData(p => ({ ...p, directionsUrl: e.target.value }))} dir="ltr" data-testid="input-edit-directionsUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الموقع الرسمي</label>
              <Input value={formData.officialWebsite} onChange={(e) => setFormData(p => ({ ...p, officialWebsite: e.target.value }))} dir="ltr" data-testid="input-edit-officialWebsite" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط الحجز</label>
              <Input value={formData.bookingUrl} onChange={(e) => setFormData(p => ({ ...p, bookingUrl: e.target.value }))} dir="ltr" data-testid="input-edit-bookingUrl" />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.bookingRequired}
                onChange={(e) => setFormData(p => ({ ...p, bookingRequired: e.target.checked }))}
                className="rounded"
                data-testid="input-edit-bookingRequired"
              />
              <label className="text-sm text-gray-600">يتطلب حجز مسبق</label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditItem(null)}>إلغاء</Button>
            <Button
              onClick={() => {
                if (!editItem) return;
                const data: Record<string, unknown> = {
                  nameAr: formData.nameAr,
                  name: formData.name,
                  notes: formData.notes || null,
                  mapUrl: formData.mapUrl || null,
                  directionsUrl: formData.directionsUrl || null,
                  officialWebsite: formData.officialWebsite || null,
                  bookingUrl: formData.bookingUrl || null,
                  bookingRequired: formData.bookingRequired,
                };
                if (editItem.type === "activity") {
                  data.time = formData.time || null;
                }
                updateItem.mutate({ type: editItem.type, id: editItem.item.id, data });
              }}
              disabled={updateItem.isPending}
              data-testid="button-save-item"
            >
              <Save className="w-4 h-4 ml-1" />
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PlacesTab() {
  const { data: places, isLoading } = useQuery<Place[]>({ queryKey: ["/api/places"] });
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [placeForm, setPlaceForm] = useState({
    name: "", nameAr: "", category: "", city: "", googleMapsUrl: "", directionsUrl: "",
    officialWebsite: "", bookingUrl: "", bookingRequired: false, duration: "", notesAr: "",
  });

  const createPlace = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("POST", "/api/places", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/places"] });
      setEditPlace(null);
      setIsNew(false);
      toast({ title: "تم إضافة المكان" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const updatePlace = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/places/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/places"] });
      setEditPlace(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const deletePlace = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/places/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/places"] });
      toast({ title: "تم الحذف" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openNew = () => {
    setIsNew(true);
    setEditPlace({ id: 0 } as Place);
    setPlaceForm({ name: "", nameAr: "", category: "", city: "", googleMapsUrl: "", directionsUrl: "", officialWebsite: "", bookingUrl: "", bookingRequired: false, duration: "", notesAr: "" });
  };

  const openEdit = (place: Place) => {
    setIsNew(false);
    setEditPlace(place);
    setPlaceForm({
      name: place.name, nameAr: place.nameAr, category: place.category || "",
      city: place.city || "", googleMapsUrl: place.googleMapsUrl || "",
      directionsUrl: place.directionsUrl || "", officialWebsite: place.officialWebsite || "",
      bookingUrl: place.bookingUrl || "", bookingRequired: place.bookingRequired || false,
      duration: place.duration || "", notesAr: place.notesAr || "",
    });
  };

  const filteredPlaces = places?.filter(p =>
    !search || p.nameAr.includes(search) || p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.city && p.city.toLowerCase().includes(search.toLowerCase())) ||
    (p.category && p.category.toLowerCase().includes(search.toLowerCase()))
  ) || [];

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  return (
    <div data-testid="places-tab">
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو المدينة أو الفئة..."
            className="pr-10"
            data-testid="input-search-places"
          />
        </div>
        <Button onClick={openNew} data-testid="button-add-place">
          <Plus className="w-4 h-4 ml-1" />
          إضافة مكان
        </Button>
      </div>

      {filteredPlaces.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <MapPin className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>{search ? "لا توجد نتائج" : "لا توجد أماكن بعد"}</p>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="text-right">الاسم</TableHead>
                <TableHead className="text-right w-24">المدينة</TableHead>
                <TableHead className="text-right w-24">الفئة</TableHead>
                <TableHead className="text-right w-20">حجز</TableHead>
                <TableHead className="text-right w-24">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlaces.map((place) => (
                <TableRow key={place.id} data-testid={`place-row-${place.id}`}>
                  <TableCell>
                    <p className="font-medium text-gray-900 text-sm">{place.nameAr}</p>
                    <p className="text-xs text-gray-400">{place.name}</p>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">{place.city || "—"}</TableCell>
                  <TableCell>
                    {place.category && <Badge variant="outline" className="text-[10px]">{place.category}</Badge>}
                  </TableCell>
                  <TableCell>
                    {place.bookingRequired ? (
                      <Badge className="bg-amber-100 text-amber-700 text-[10px]">نعم</Badge>
                    ) : (
                      <span className="text-xs text-gray-400">لا</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(place)} data-testid={`edit-place-${place.id}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      {place.googleMapsUrl && (
                        <a href={place.googleMapsUrl} target="_blank" rel="noreferrer">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-teal-600">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:text-red-700" onClick={() => deletePlace.mutate(place.id)} data-testid={`delete-place-${place.id}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!editPlace} onOpenChange={() => { setEditPlace(null); setIsNew(false); }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isNew ? "إضافة مكان جديد" : "تعديل المكان"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الاسم بالعربي *</label>
                <Input value={placeForm.nameAr} onChange={(e) => setPlaceForm(p => ({ ...p, nameAr: e.target.value }))} data-testid="input-place-nameAr" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الاسم بالإنجليزي *</label>
                <Input value={placeForm.name} onChange={(e) => setPlaceForm(p => ({ ...p, name: e.target.value }))} dir="ltr" data-testid="input-place-name" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">المدينة</label>
                <Input value={placeForm.city} onChange={(e) => setPlaceForm(p => ({ ...p, city: e.target.value }))} data-testid="input-place-city" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الفئة</label>
                <Input value={placeForm.category} onChange={(e) => setPlaceForm(p => ({ ...p, category: e.target.value }))} placeholder="مطعم، نشاط، معلم..." data-testid="input-place-category" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط Google Maps</label>
              <Input value={placeForm.googleMapsUrl} onChange={(e) => setPlaceForm(p => ({ ...p, googleMapsUrl: e.target.value }))} dir="ltr" data-testid="input-place-googleMapsUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الموقع الرسمي</label>
              <Input value={placeForm.officialWebsite} onChange={(e) => setPlaceForm(p => ({ ...p, officialWebsite: e.target.value }))} dir="ltr" data-testid="input-place-officialWebsite" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط الحجز</label>
              <Input value={placeForm.bookingUrl} onChange={(e) => setPlaceForm(p => ({ ...p, bookingUrl: e.target.value }))} dir="ltr" data-testid="input-place-bookingUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">المدة المقترحة</label>
              <Input value={placeForm.duration} onChange={(e) => setPlaceForm(p => ({ ...p, duration: e.target.value }))} placeholder="2 ساعة" data-testid="input-place-duration" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">ملاحظات</label>
              <Textarea value={placeForm.notesAr} onChange={(e) => setPlaceForm(p => ({ ...p, notesAr: e.target.value }))} data-testid="input-place-notesAr" />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={placeForm.bookingRequired}
                onChange={(e) => setPlaceForm(p => ({ ...p, bookingRequired: e.target.checked }))}
                className="rounded"
                data-testid="input-place-bookingRequired"
              />
              <label className="text-sm text-gray-600">يتطلب حجز مسبق</label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditPlace(null); setIsNew(false); }}>إلغاء</Button>
            <Button
              onClick={() => {
                const data: Record<string, unknown> = {
                  name: placeForm.name,
                  nameAr: placeForm.nameAr,
                  category: placeForm.category || null,
                  city: placeForm.city || null,
                  googleMapsUrl: placeForm.googleMapsUrl || null,
                  directionsUrl: placeForm.directionsUrl || null,
                  officialWebsite: placeForm.officialWebsite || null,
                  bookingUrl: placeForm.bookingUrl || null,
                  bookingRequired: placeForm.bookingRequired,
                  duration: placeForm.duration || null,
                  notesAr: placeForm.notesAr || null,
                };
                if (isNew) {
                  createPlace.mutate(data);
                } else if (editPlace) {
                  updatePlace.mutate({ id: editPlace.id, data });
                }
              }}
              disabled={!placeForm.name || !placeForm.nameAr || createPlace.isPending || updatePlace.isPending}
              data-testid="button-save-place"
            >
              <Save className="w-4 h-4 ml-1" />
              {isNew ? "إضافة" : "حفظ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HotelsTab() {
  const { data: allHotels, isLoading } = useQuery<HotelType[]>({ queryKey: ["/api/hotels"] });
  const { toast } = useToast();
  const [editHotel, setEditHotel] = useState<HotelType | null>(null);
  const [hotelForm, setHotelForm] = useState({
    nameAr: "", name: "", checkIn: "", checkOut: "", bookingRef: "", notes: "",
    mapUrl: "", officialWebsite: "", bookingUrl: "",
  });

  const updateHotel = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      await apiRequest("PATCH", `/api/hotels/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hotels"] });
      setEditHotel(null);
      toast({ title: "تم الحفظ" });
    },
    onError: () => { toast({ title: "حدث خطأ", variant: "destructive" }); },
  });

  const openEdit = (hotel: HotelType) => {
    setEditHotel(hotel);
    setHotelForm({
      nameAr: hotel.nameAr, name: hotel.name,
      checkIn: hotel.checkIn || "", checkOut: hotel.checkOut || "",
      bookingRef: hotel.bookingRef || "", notes: hotel.notes || "",
      mapUrl: hotel.mapUrl || "", officialWebsite: hotel.officialWebsite || "",
      bookingUrl: hotel.bookingUrl || "",
    });
  };

  if (isLoading) return <div className="text-center py-8 text-gray-500">جاري التحميل...</div>;

  return (
    <div className="space-y-3" data-testid="hotels-tab">
      {allHotels?.map((hotel) => (
        <Card key={hotel.id} className="border border-gray-200" data-testid={`admin-hotel-${hotel.id}`}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                  <Hotel className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{hotel.nameAr}</p>
                  <p className="text-sm text-gray-500">{hotel.cityAr}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    {hotel.checkIn && <span>تسجيل الدخول: {hotel.checkIn}</span>}
                    {hotel.checkOut && <span>تسجيل الخروج: {hotel.checkOut}</span>}
                    {hotel.bookingRef && <span>مرجع الحجز: {hotel.bookingRef}</span>}
                  </div>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => openEdit(hotel)} data-testid={`edit-hotel-${hotel.id}`}>
                <Pencil className="w-3.5 h-3.5 ml-1" />
                تعديل
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <Dialog open={!!editHotel} onOpenChange={() => setEditHotel(null)}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>تعديل الفندق</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الاسم بالعربي</label>
                <Input value={hotelForm.nameAr} onChange={(e) => setHotelForm(p => ({ ...p, nameAr: e.target.value }))} data-testid="input-hotel-nameAr" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">الاسم بالإنجليزي</label>
                <Input value={hotelForm.name} onChange={(e) => setHotelForm(p => ({ ...p, name: e.target.value }))} dir="ltr" data-testid="input-hotel-name" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">تسجيل الدخول</label>
                <Input value={hotelForm.checkIn} onChange={(e) => setHotelForm(p => ({ ...p, checkIn: e.target.value }))} placeholder="2:00 PM" data-testid="input-hotel-checkIn" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">تسجيل الخروج</label>
                <Input value={hotelForm.checkOut} onChange={(e) => setHotelForm(p => ({ ...p, checkOut: e.target.value }))} placeholder="11:00 AM" data-testid="input-hotel-checkOut" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">مرجع الحجز</label>
              <Input value={hotelForm.bookingRef} onChange={(e) => setHotelForm(p => ({ ...p, bookingRef: e.target.value }))} dir="ltr" data-testid="input-hotel-bookingRef" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط Google Maps</label>
              <Input value={hotelForm.mapUrl} onChange={(e) => setHotelForm(p => ({ ...p, mapUrl: e.target.value }))} dir="ltr" data-testid="input-hotel-mapUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">الموقع الرسمي</label>
              <Input value={hotelForm.officialWebsite} onChange={(e) => setHotelForm(p => ({ ...p, officialWebsite: e.target.value }))} dir="ltr" data-testid="input-hotel-officialWebsite" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">رابط الحجز</label>
              <Input value={hotelForm.bookingUrl} onChange={(e) => setHotelForm(p => ({ ...p, bookingUrl: e.target.value }))} dir="ltr" data-testid="input-hotel-bookingUrl" />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">ملاحظات</label>
              <Textarea value={hotelForm.notes} onChange={(e) => setHotelForm(p => ({ ...p, notes: e.target.value }))} data-testid="input-hotel-notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditHotel(null)}>إلغاء</Button>
            <Button
              onClick={() => {
                if (!editHotel) return;
                updateHotel.mutate({
                  id: editHotel.id,
                  data: {
                    nameAr: hotelForm.nameAr,
                    name: hotelForm.name,
                    checkIn: hotelForm.checkIn || null,
                    checkOut: hotelForm.checkOut || null,
                    bookingRef: hotelForm.bookingRef || null,
                    notes: hotelForm.notes || null,
                    mapUrl: hotelForm.mapUrl || null,
                    officialWebsite: hotelForm.officialWebsite || null,
                    bookingUrl: hotelForm.bookingUrl || null,
                  },
                });
              }}
              disabled={updateHotel.isPending}
              data-testid="button-save-hotel"
            >
              <Save className="w-4 h-4 ml-1" />
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Admin() {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
              <Compass className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">لوحة الإدارة</h1>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" data-testid="link-back-home">
              <Home className="w-4 h-4 ml-1" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <AdminBreadcrumb />

        <Tabs defaultValue="itinerary" dir="rtl">
          <TabsList className="grid w-full grid-cols-4 mb-6" data-testid="admin-tabs">
            <TabsTrigger value="days" className="flex items-center gap-1.5" data-testid="tab-days">
              <Calendar className="w-4 h-4" />
              الأيام
            </TabsTrigger>
            <TabsTrigger value="itinerary" className="flex items-center gap-1.5" data-testid="tab-itinerary">
              <Compass className="w-4 h-4" />
              البرنامج
            </TabsTrigger>
            <TabsTrigger value="places" className="flex items-center gap-1.5" data-testid="tab-places">
              <MapPin className="w-4 h-4" />
              الأماكن
            </TabsTrigger>
            <TabsTrigger value="hotels" className="flex items-center gap-1.5" data-testid="tab-hotels">
              <Hotel className="w-4 h-4" />
              الفنادق
            </TabsTrigger>
          </TabsList>

          <TabsContent value="days">
            <DaysTab />
          </TabsContent>
          <TabsContent value="itinerary">
            <ItineraryTab />
          </TabsContent>
          <TabsContent value="places">
            <PlacesTab />
          </TabsContent>
          <TabsContent value="hotels">
            <HotelsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
