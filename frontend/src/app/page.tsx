"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CategoryMasterItem, getMastersByService, getMySaved, getPublicServices,
  saveMaster, saveService, ServiceItem, unsaveMaster, unsaveService,
} from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const FALLBACK_SERVICES: ServiceItem[] = [
  { id: 1, slug: "home-cleaning", nameUz: "Uy tozalash", nameRu: "Уборка дома", nameEn: "Home Cleaning", descUz: "Umumiy va muntazam tozalash", descRu: "Генеральная и регулярная", descEn: "Deep and regular cleaning", groupKey: "home", iconKey: "sparkles", basePriceUzs: 250000 },
  { id: 2, slug: "plumbing", nameUz: "Santexnika", nameRu: "Сантехника", nameEn: "Plumbing", descUz: "Quvurlar va kranlarni ta'mirlash", descRu: "Ремонт труб и кранов", descEn: "Pipe and faucet repair", groupKey: "repair", iconKey: "wrench", basePriceUzs: 150000 },
  { id: 3, slug: "painting", nameUz: "Bo'yoqchilik ishlari", nameRu: "Малярные работы", nameEn: "Painting Works", descUz: "Devor va shiftlarni bo'yash", descRu: "Покраска стен и потолков", descEn: "Wall and ceiling painting", groupKey: "repair", iconKey: "paint-roller", basePriceUzs: 300000 },
  { id: 4, slug: "electrical", nameUz: "Elektrika", nameRu: "Электрика", nameEn: "Electrical", descUz: "Rozetkalar va yoritish tizimlari", descRu: "Розетки и освещение", descEn: "Outlets and lighting systems", groupKey: "repair", iconKey: "zap", basePriceUzs: 150000 },
  { id: 5, slug: "furniture-dry-cleaning", nameUz: "Mebel kimyoviy tozalash", nameRu: "Химчистка мебели", nameEn: "Furniture Dry Cleaning", descUz: "Divan va kreslolarni chuqur tozalash", descRu: "Диваны и кресла", descEn: "Sofas and armchairs deep clean", groupKey: "home", iconKey: "armchair", basePriceUzs: 280000 },
  { id: 6, slug: "clothes-dry-cleaning", nameUz: "Kiyim kimyoviy tozalash", nameRu: "Химчистка одежды", nameEn: "Clothes Dry Cleaning", descUz: "Kiyim-kechak va tekstil parvarishi", descRu: "Одежда и текстиль", descEn: "Garments and textiles care", groupKey: "home", iconKey: "shirt", basePriceUzs: 120000 },
  { id: 7, slug: "mobile-car-wash", nameUz: "Sayyor avtoyuvish", nameRu: "Мойка автомобиля", nameEn: "Mobile Car Wash", descUz: "Mijoz manzilida joyida yuvish", descRu: "На месте у клиента", descEn: "On-site at client location", groupKey: "auto", iconKey: "car", basePriceUzs: 140000 },
  { id: 8, slug: "mobile-fuel-delivery", nameUz: "Avtomobilga yonilg'i quyish", nameRu: "Заправка автомобиля", nameEn: "Mobile Fuel Delivery", descUz: "Litsenziyali hamkor orqali yetkazish", descRu: "Доставка топлива через легального партнёра", descEn: "Fuel delivery via licensed partner", groupKey: "auto", iconKey: "fuel", basePriceUzs: 180000 },
  { id: 9, slug: "handyman", nameUz: "Soatlik usta", nameRu: "Муж на час", nameEn: "Handyman", descUz: "Mayda maishiy ta'mirlash ishlari", descRu: "Мелкий бытовой ремонт", descEn: "Minor household repairs", groupKey: "repair", iconKey: "hammer", basePriceUzs: 120000 },
  { id: 10, slug: "ac-service", nameUz: "Konditsionerlar", nameRu: "Кондиционеры", nameEn: "AC Service", descUz: "Tozalash, freon va texnik xizmat", descRu: "Чистка и обслуживание", descEn: "Cleaning and maintenance", groupKey: "repair", iconKey: "snowflake", basePriceUzs: 200000 },
  { id: 11, slug: "appliance-repair", nameUz: "Texnika ta'mirlash", nameRu: "Ремонт техники", nameEn: "Appliance Repair", descUz: "Muzlatkich va kir yuvish mashinalari", descRu: "Холодильники и стиральные машины", descEn: "Refrigerators and washing machines", groupKey: "repair", iconKey: "cpu", basePriceUzs: 180000 },
  { id: 12, slug: "moving", nameUz: "Ko'chish xizmati", nameRu: "Переезд", nameEn: "Moving Service", descUz: "Buyum va mebellarni xavfsiz tashish", descRu: "Перевозка вещей и мебели", descEn: "Safe transport of goods and furniture", groupKey: "special", iconKey: "truck", basePriceUzs: 450000 },
  { id: 13, slug: "pest-control", nameUz: "Dezinseksiya", nameRu: "Дезинсекция", nameEn: "Pest Control", descUz: "Hasharotlarga qarshi professional ishlov", descRu: "Обработка от насекомых специалистами", descEn: "Professional insect treatment", groupKey: "home", iconKey: "shield-check", basePriceUzs: 250000 },
  { id: 14, slug: "gardening", nameUz: "Bog' parvarishi", nameRu: "Уход за садом", nameEn: "Gardening", descUz: "Gazon va o'simliklarni parvarishlash", descRu: "Газон и растения", descEn: "Lawn and plant care", groupKey: "home", iconKey: "trees", basePriceUzs: 220000 },
  { id: 15, slug: "window-cleaning", nameUz: "Oyna yuvish", nameRu: "Мытьё окон", nameEn: "Window Cleaning", descUz: "Deraza va balkonlarni yuvish", descRu: "Окна и балконы", descEn: "Windows and balconies cleaning", groupKey: "home", iconKey: "wind", basePriceUzs: 160000 },
  { id: 16, slug: "home-chef", nameUz: "Uy oshpazi", nameRu: "Домашний повар", nameEn: "Home Chef", descUz: "Uyda mazali taomlar tayyorlash", descRu: "Приготовление еды", descEn: "Private in-home cooking", groupKey: "special", iconKey: "chef-hat", basePriceUzs: 350000 },
  { id: 17, slug: "furniture-assembly", nameUz: "Mebel yig'ish", nameRu: "Сборка мебели", nameEn: "Furniture Assembly", descUz: "Shkaf, stol va karavotlarni yig'ish", descRu: "Шкафы, столы и кровати", descEn: "Wardrobes, tables, and beds", groupKey: "repair", iconKey: "box", basePriceUzs: 180000 },
  { id: 18, slug: "locksmith", nameUz: "Chilangar (Qulf ustasi)", nameRu: "Слесарь", nameEn: "Locksmith", descUz: "Qulflar va eshiklarni ta'mirlash", descRu: "Замки и двери", descEn: "Locks and doors service", groupKey: "repair", iconKey: "key-round", basePriceUzs: 150000 },
  { id: 19, slug: "roadside-assistance", nameUz: "Yo'lda yordam", nameRu: "Помощь на дороге", nameEn: "Roadside Assistance", descUz: "Akkumulyator quvvatlash va nosozlikda yordam", descRu: "Запуск аккумулятора и помощь при поломке", descEn: "Jump-start and breakdown help", groupKey: "auto", iconKey: "car-front", basePriceUzs: 200000 },
  { id: 20, slug: "pet-care", nameUz: "Uy hayvonlari parvarishi", nameRu: "Уход за животными", nameEn: "Pet Care", descUz: "Sayr qildirish va g'amxo'rlik qilish", descRu: "Выгул и уход за питомцами", descEn: "Walking and pet sitting", groupKey: "special", iconKey: "paw-print", basePriceUzs: 130000 },
];

function HomeContent() {
  const { lang, t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [group, setGroup] = useState("all");
  const [sort, setSort] = useState("default");
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [categoryMasters, setCategoryMasters] = useState<CategoryMasterItem[]>([]);
  const [loadingMasters, setLoadingMasters] = useState(false);
  const [savedServiceIds, setSavedServiceIds] = useState<number[]>([]);
  const [savedMasterIds, setSavedMasterIds] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    getPublicServices()
      .then((list) => { if (list && list.length > 0) setServices(list); })
      .catch(() => {});
    const token = typeof window !== "undefined" ? localStorage.getItem("estera_jwt") : null;
    if (token) {
      getMySaved()
        .then((res) => {
          setSavedServiceIds(res.serviceIds || []);
          setSavedMasterIds(res.masterIds || []);
        })
        .catch(() => {});
    }
  }, []);

  async function openCategory(srv: ServiceItem) {
    setSelectedService(srv);
    setLoadingMasters(true);
    try {
      const list = await getMastersByService(srv.id);
      setCategoryMasters(list);
    } catch {
      setCategoryMasters([]);
    } finally {
      setLoadingMasters(false);
    }
  }

  async function toggleSaveService(serviceId: number) {
    try {
      if (savedServiceIds.includes(serviceId)) {
        await unsaveService(serviceId);
        setSavedServiceIds((prev) => prev.filter((id) => id !== serviceId));
      } else {
        await saveService(serviceId);
        setSavedServiceIds((prev) => [...prev, serviceId]);
        notify(t("savedSuccess"));
      }
    } catch {
      notify(t("loginRequired"));
    }
  }

  async function toggleSaveMaster(masterId: string) {
    try {
      if (savedMasterIds.includes(masterId)) {
        await unsaveMaster(masterId);
        setSavedMasterIds((prev) => prev.filter((id) => id !== masterId));
      } else {
        await saveMaster(masterId);
        setSavedMasterIds((prev) => [...prev, masterId]);
        notify(t("savedSuccess"));
      }
    } catch {
      notify(t("loginRequired"));
    }
  }

  const getName = (s: ServiceItem) => (lang === "uz" ? s.nameUz : lang === "ru" ? s.nameRu : s.nameEn);
  const getDesc = (s: ServiceItem) => (lang === "uz" ? s.descUz : lang === "ru" ? s.descRu : s.descEn);

  const filtered = services
    .filter((s) => {
      const matchGroup = group === "all" || s.groupKey === group;
      const hay = `${s.nameUz} ${s.nameRu} ${s.nameEn} ${s.descUz} ${s.descRu} ${s.descEn}`.toLowerCase();
      return matchGroup && (!urlQuery || hay.includes(urlQuery.toLowerCase()));
    })
    .sort((a, b) => (sort === "asc" ? a.basePriceUzs - b.basePriceUzs : sort === "desc" ? b.basePriceUzs - a.basePriceUzs : a.id - b.id));

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-gold text-obsidian font-bold text-xs px-4 py-2.5 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* DRILL-DOWN VIEW: MASTERS OFFERING SELECTED SERVICE CATEGORY */}
      {selectedService ? (
        <section className="space-y-6">
          <button
            type="button"
            onClick={() => setSelectedService(null)}
            className="text-xs font-bold text-gold hover:underline"
          >
            {t("backToCategories")}
          </button>

          <div className="bg-surface border border-gold/25 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-gold font-semibold">{t("mastersInCategory")}</div>
              <h1 className="text-2xl font-extrabold text-white mt-1">{getName(selectedService)}</h1>
              <p className="text-sm text-gray-400 mt-1">{getDesc(selectedService)}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleSaveService(selectedService.id)}
              className="px-4 py-2 rounded-xl border border-gold/40 text-gold text-xs font-bold hover:bg-gold/10"
            >
              {savedServiceIds.includes(selectedService.id) ? t("savedBtn") : t("saveBtn")}
            </button>
          </div>

          {loadingMasters ? (
            <div className="text-sm text-gray-400">{t("authLoading")}</div>
          ) : categoryMasters.length === 0 ? (
            <div className="bg-surface border border-white/10 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-gray-300">{t("noMastersYet")}</p>
              <button
                type="button"
                onClick={() => router.push("/auth")}
                className="gold-gradient text-obsidian font-bold text-xs px-5 py-2.5 rounded-xl"
              >
                {t("navLogin")}
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryMasters.map((m) => (
                <div key={m.masterId} className="bg-surface border border-gold/20 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gold">★ {Number(m.ratingAvg).toFixed(2)} · {m.kycStatus}</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${m.online24x7 ? "bg-emerald-500/15 text-emerald-400" : "bg-gray-800 text-gray-400"}`}>
                        {m.online24x7 ? t("online247") : t("offline")}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white">{m.fullName}</h3>
                    <div className="text-xs text-gray-400">
                      {m.tashkentDistrict} · {m.experienceYears} {t("yearsExp")} · {m.completedOrders} {t("ordersDone")}
                    </div>
                    <p className="text-xs text-gray-300">
                      {lang === "uz" ? m.descriptionUz : lang === "ru" ? m.descriptionRu : m.descriptionEn}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-gold">{m.customPriceUzs.toLocaleString("ru-RU")} UZS</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleSaveMaster(m.masterId)}
                        className="px-2.5 py-1.5 rounded-xl border border-white/15 text-xs text-gray-200 hover:border-gold"
                      >
                        {savedMasterIds.includes(m.masterId) ? "★" : "☆"}
                      </button>
                      <button
                        type="button"
                        onClick={() => router.push(`/profile?orderService=${selectedService.id}&master=${m.masterId}`)}
                        className="px-3.5 py-1.5 rounded-xl gold-gradient text-obsidian font-bold text-xs"
                      >
                        {t("bookMaster")}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* HERO */}
          <section className="rounded-3xl border border-gold/25 bg-surface p-6 sm:p-8 space-y-3">
            <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-gold/10 text-gold border border-gold/30">
              {t("heroBadge")}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white max-w-3xl leading-tight">
              {t("heroTitle")}
            </h1>
            <p className="text-sm text-gray-300 max-w-2xl">{t("heroSub")}</p>
          </section>

          {/* GROUP CHIPS & SORT */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                ["all", t("groupAll")],
                ["home", t("groupHome")],
                ["repair", t("groupRepair")],
                ["auto", t("groupAuto")],
                ["special", t("groupSpecial")],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGroup(k)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                    group === k ? "bg-gold/15 border-gold text-gold" : "bg-surface border-white/10 text-gray-300 hover:border-white/25"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-surface border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
            >
              <option value="default">{t("sortRecommended")}</option>
              <option value="asc">{t("sortPriceAsc")}</option>
              <option value="desc">{t("sortPriceDesc")}</option>
            </select>
          </div>

          {/* 20 SERVICE CATEGORIES GRID */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl bg-surface border border-gold/15 hover:border-gold/50 p-5 flex flex-col justify-between gap-4 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-bold text-white text-sm">{getName(s)}</h2>
                    <button
                      type="button"
                      onClick={() => toggleSaveService(s.id)}
                      className="text-gold text-sm shrink-0"
                      title={t("saveBtn")}
                    >
                      {savedServiceIds.includes(s.id) ? "★" : "☆"}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400">{getDesc(s)}</p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase">{t("fromPrice")}</div>
                    <div className="text-xs font-extrabold text-gold">{s.basePriceUzs.toLocaleString("ru-RU")} UZS</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCategory(s)}
                    className="px-3 py-1.5 rounded-xl bg-gold/15 text-gold hover:bg-gold hover:text-obsidian text-xs font-bold transition"
                  >
                    {t("viewMasters")}
                  </button>
                </div>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="text-sm text-gray-400">EST-ERA...</div>}>
      <HomeContent />
    </Suspense>
  );
}
