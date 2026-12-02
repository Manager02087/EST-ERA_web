"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "uz" | "ru" | "en";

export const TRANSLATIONS: Record<Lang, Record<string, string>> = {
  uz: {
    brandSub: "VIP 24/7 Xizmatlar",
    navServices: "Xizmatlar",
    navSearchPlaceholder: "Xizmat yoki usta qidirish...",
    navProfile: "Profil",
    navLogin: "Kirish / Profil",
    heroBadge: "Toshkent bo'ylab 24/7 VIP xizmatlar ekotizimi",
    heroTitle: "20 ta toifadagi tekshirilgan xizmatlar — kerakli ustani bir tugmada tanlang",
    heroSub: "Kategoriyani tanlang va shu yo'nalishdagi eng yaxshi ustalar ro'yxatini ko'ring. 3 bosqichli Escrow (2% / 98%), GPS nazorat va 40 MB gacha isbot hisoboti bilan 100% himoya.",
    groupAll: "Barchasi (20)",
    groupHome: "Uy va tozalash",
    groupRepair: "Ta'mirlash",
    groupAuto: "Avto 24/7",
    groupSpecial: "VIP va maxsus",
    sortRecommended: "Tavsiya etilgan",
    sortPriceAsc: "Arzonidan qimmatiga",
    sortPriceDesc: "Qimmatidan arzoniga",
    fromPrice: "dan",
    viewMasters: "Ustalarni ko'rish",
    backToCategories: "← Barcha 20 ta kategoriyaga qaytish",
    mastersInCategory: "Ushbu kategoriya bo'yicha ustalar",
    noMastersYet: "Bu kategoriyada hali usta ro'yxatdan o'tmagan. Usta sifatida kirib o'z xizmatingizni birinchi bo'lib qo'shing!",
    bookMaster: "Buyurtma berish",
    saveBtn: "Saqlash",
    savedBtn: "Saqlangan ★",
    online247: "24/7 Onlayn",
    offline: "Oflayn",
    yearsExp: "yil tajriba",
    ordersDone: "buyurtma",
    footerCopy: "© 2026 EST-ERA — 24/7 VIP Xizmatlar Ekotizimi",
    footerLegal: "Ommaviy oferta va Escrow qoidalari",
    authLoginTab: "Kirish",
    authRegisterTab: "Ro'yxatdan o'tish",
    authFullName: "Ism-familiya",
    authPhone: "Telefon raqam (+998...)",
    authPassword: "Parol",
    authRoleClient: "Mijoz (Buyurtmachi)",
    authRoleMaster: "Usta (Mutaxassis)",
    authSubmitLogin: "Profilga kirish",
    authSubmitRegister: "Akkaunt yaratish",
    authLoading: "Yuklanmoqda...",
    savedSuccess: "Saqlanganlar ro'yxatiga qo'shildi!",
    loginRequired: "Bu amal uchun avval Profilga kiring.",
    logout: "Chiqish",
  },
  ru: {
    brandSub: "VIP Услуги 24/7",
    navServices: "Услуги",
    navSearchPlaceholder: "Поиск услуги или мастера...",
    navProfile: "Профиль",
    navLogin: "Войти / Профиль",
    heroBadge: "VIP экосистема услуг 24/7 по Ташкенту",
    heroTitle: "20 категорий проверенных услуг — выберите нужного мастера в один клик",
    heroSub: "Выберите категорию и откройте список проверенных мастеров по этому направлению. 3-этапный Escrow (2% / 98%), GPS-контроль и фото/видео отчёт до 40 МБ.",
    groupAll: "Все (20)",
    groupHome: "Дом и клининг",
    groupRepair: "Ремонт",
    groupAuto: "Авто 24/7",
    groupSpecial: "VIP и особые",
    sortRecommended: "Рекомендуемые",
    sortPriceAsc: "Сначала дешевле",
    sortPriceDesc: "Сначала дороже",
    fromPrice: "от",
    viewMasters: "Смотреть мастеров",
    backToCategories: "← Ко всем 20 категориям",
    mastersInCategory: "Мастера в этой категории",
    noMastersYet: "В этой категории пока нет мастеров. Войдите как Мастер и добавьте свою услугу первым!",
    bookMaster: "Заказать",
    saveBtn: "Сохранить",
    savedBtn: "Сохранено ★",
    online247: "24/7 Онлайн",
    offline: "Офлайн",
    yearsExp: "лет опыта",
    ordersDone: "заказов",
    footerCopy: "© 2026 EST-ERA — Экосистема VIP-услуг 24/7",
    footerLegal: "Публичная оферта и правила Escrow",
    authLoginTab: "Вход",
    authRegisterTab: "Регистрация",
    authFullName: "Имя и фамилия",
    authPhone: "Номер телефона (+998...)",
    authPassword: "Пароль",
    authRoleClient: "Клиент (Заказчик)",
    authRoleMaster: "Мастер (Специалист)",
    authSubmitLogin: "Войти в профиль",
    authSubmitRegister: "Создать аккаунт",
    authLoading: "Загрузка...",
    savedSuccess: "Добавлено в сохранённые!",
    loginRequired: "Войдите в профиль для этого действия.",
    logout: "Выйти",
  },
  en: {
    brandSub: "VIP 24/7 Services",
    navServices: "Services",
    navSearchPlaceholder: "Search services or masters...",
    navProfile: "Profile",
    navLogin: "Sign In / Profile",
    heroBadge: "24/7 VIP Service Ecosystem across Tashkent",
    heroTitle: "20 verified service categories — choose the right master in one tap",
    heroSub: "Select a category to view all verified masters offering that service. Protected by 3-stage Escrow (2% / 98%), GPS arrival checks, and up to 40 MB proof uploads.",
    groupAll: "All (20)",
    groupHome: "Home & Cleaning",
    groupRepair: "Repair",
    groupAuto: "Auto 24/7",
    groupSpecial: "VIP & Special",
    sortRecommended: "Recommended",
    sortPriceAsc: "Price: Low to High",
    sortPriceDesc: "Price: High to Low",
    fromPrice: "from",
    viewMasters: "View Masters",
    backToCategories: "← Back to all 20 categories",
    mastersInCategory: "Masters in this category",
    noMastersYet: "No masters registered in this category yet. Sign in as a Master to list your service first!",
    bookMaster: "Book Now",
    saveBtn: "Save",
    savedBtn: "Saved ★",
    online247: "24/7 Online",
    offline: "Offline",
    yearsExp: "yrs exp",
    ordersDone: "orders",
    footerCopy: "© 2026 EST-ERA — 24/7 VIP Service Ecosystem",
    footerLegal: "Public Offer & Escrow Policy",
    authLoginTab: "Sign In",
    authRegisterTab: "Register",
    authFullName: "Full Name",
    authPhone: "Phone Number (+998...)",
    authPassword: "Password",
    authRoleClient: "Client",
    authRoleMaster: "Master (Specialist)",
    authSubmitLogin: "Sign In to Profile",
    authSubmitRegister: "Create Account",
    authLoading: "Loading...",
    savedSuccess: "Added to saved items!",
    loginRequired: "Please sign in to your profile first.",
    logout: "Sign Out",
  },
};

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nCtx>({
  lang: "uz",
  setLang: () => {},
  t: (k) => k,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("uz");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("estera_lang") as Lang | null;
      if (saved === "uz" || saved === "ru" || saved === "en") setLangState(saved);
    } catch {}
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("estera_lang", l);
    } catch {}
  };

  const t = (key: string) => TRANSLATIONS[lang][key] || TRANSLATIONS.uz[key] || key;

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
