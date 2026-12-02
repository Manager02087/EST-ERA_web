"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createStaffAccount, getAnalyticsOverview, getStaffChat, listStaff,
  promoteStaff, sendStaffChat, StaffMsgItem, updateSiteSetting,
} from "@/lib/api";
import { Lang, useI18n } from "@/lib/i18n";
import { AdminPortal } from "@/components/AdminPortal";

const ALL_STAFF_ROLES = ["SUPPORT_L1", "SUPPORT_L2", "SUPPORT_L3", "ADMIN_S1", "ADMIN_S2", "ADMIN_S3", "SUPER_ADMIN"];

const L: Record<Lang, Record<string, string>> = {
  uz: {
    title: "SUPER ADMIN — To'liq EST-ERA Boshqaruv Markazi",
    tabOverview: "Umumiy & Moliyaviy Dashboard",
    tabStaff: "Xodim / Admin tayinlash va Daraja oshirish",
    tabAdminChat: "Adminlar bilan ishlash",
    tabGlobal: "Global EST-ERA sozlamalari",
    tabFullAdmin: "Operatsion Admin Panel",
    escrowTotal: "Jami Escrow aylanmasi",
    revenue2: "Platforma daromadi (2%)",
    payouts98: "Ustalarga to'lov (98%)",
    payIssues: "To'lov muammolari",
    hireTitle: "Yangi Admin yoki Support tayinlash",
    hireBtn: "Tayinlash",
    saveSettings: "Global sozlamalarni saqlash",
    send: "Yuborish",
  },
  ru: {
    title: "SUPER ADMIN — Полный Центр Управления EST-ERA",
    tabOverview: "Общий и Финансовый Дашборд",
    tabStaff: "Назначение и Повышение персонала",
    tabAdminChat: "Работа с Админами",
    tabGlobal: "Глобальные настройки EST-ERA",
    tabFullAdmin: "Операционная Админ-панель",
    escrowTotal: "Общий оборот Escrow",
    revenue2: "Доход платформы (2%)",
    payouts98: "Выплаты мастерам (98%)",
    payIssues: "Проблемы с оплатой",
    hireTitle: "Назначить нового Админа или Support",
    hireBtn: "Назначить",
    saveSettings: "Сохранить настройки",
    send: "Отправить",
  },
  en: {
    title: "SUPER ADMIN — Full EST-ERA Control Center",
    tabOverview: "Overview & Financial Dashboard",
    tabStaff: "Staff / Admin Provisioning & Promotion",
    tabAdminChat: "Admin Collaboration",
    tabGlobal: "Global EST-ERA Settings",
    tabFullAdmin: "Operational Admin Panel",
    escrowTotal: "Total Escrow Volume",
    revenue2: "Platform Revenue (2%)",
    payouts98: "Master Payouts (98%)",
    payIssues: "Payment Issues",
    hireTitle: "Assign New Admin or Support Staff",
    hireBtn: "Create Staff",
    saveSettings: "Save Global Settings",
    send: "Send",
  },
};

export function SuperAdminPortal() {
  const { lang } = useI18n();
  const txt = L[lang];

  const [tab, setTab] = useState<"overview" | "staff" | "adminChat" | "global" | "fullAdmin">("overview");
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof getAnalyticsOverview>> | null>(null);
  const [staff, setStaff] = useState<{ id: string; phone: string; fullName: string; role: string; active: boolean }[]>([]);
  const [adminMsgs, setAdminMsgs] = useState<StaffMsgItem[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [notice, setNotice] = useState("");

  // Hire staff form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998");
  const [pass, setPass] = useState("");
  const [role, setRole] = useState("ADMIN_S1");

  // Global settings
  const [supportPhone, setSupportPhone] = useState("+998 71 000 00 00");
  const [telegramUrl, setTelegramUrl] = useState("https://t.me/estera_uz_temp");

  const loadAll = () => {
    getAnalyticsOverview().then(setAnalytics).catch(() => {});
    listStaff().then(setStaff).catch(() => {});
    getStaffChat("ADMIN_TO_SUPER_ADMIN").then(setAdminMsgs).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  async function onHire(e: FormEvent) {
    e.preventDefault();
    try {
      await createStaffAccount({ phone, fullName: name, password: pass, role });
      setNotice(`Assigned: ${name} -> ${role}`);
      setName(""); setPass("");
      loadAll();
    } catch (err) {
      setNotice((err as Error).message);
    }
  }

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-gold">{txt.title}</h2>
        {notice && <span className="px-3 py-1.5 rounded-xl bg-gold/15 text-gold font-bold">{notice}</span>}
      </div>

      <div className="flex flex-wrap gap-2 font-bold">
        {([
          ["overview", txt.tabOverview],
          ["staff", txt.tabStaff],
          ["adminChat", txt.tabAdminChat],
          ["global", txt.tabGlobal],
          ["fullAdmin", txt.tabFullAdmin],
        ] as const).map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`px-4 py-2 rounded-xl border ${tab === k ? "gold-gradient text-obsidian border-gold" : "bg-surface border-white/10 text-gray-300"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface border border-gold/30 rounded-2xl p-5"><div className="text-gray-400">{txt.escrowTotal}</div><div className="text-xl font-extrabold text-gold mt-1">{(analytics?.financial.totalEscrowVolumeUzs ?? 0).toLocaleString("ru-RU")} UZS</div></div>
          <div className="bg-surface border border-emerald-500/30 rounded-2xl p-5"><div className="text-gray-400">{txt.revenue2}</div><div className="text-xl font-extrabold text-emerald-400 mt-1">{(analytics?.financial.platformRevenue2PctUzs ?? 0).toLocaleString("ru-RU")} UZS</div></div>
          <div className="bg-surface border border-white/15 rounded-2xl p-5"><div className="text-gray-400">{txt.payouts98}</div><div className="text-xl font-extrabold text-white mt-1">{(analytics?.financial.masterPayouts98PctUzs ?? 0).toLocaleString("ru-RU")} UZS</div></div>
          <div className="bg-surface border border-rose-500/30 rounded-2xl p-5"><div className="text-gray-400">{txt.payIssues}</div><div className="text-2xl font-extrabold text-rose-400 mt-1">{analytics?.paymentIssuesCount ?? 0}</div></div>
        </div>
      )}

      {tab === "staff" && (
        <div className="space-y-4">
          <form onSubmit={onHire} className="bg-surface border border-gold/25 rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="sm:col-span-2 lg:col-span-5 font-bold text-gold">{txt.hireTitle}</div>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="F.I.Sh" className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+99890..." className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <input required type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Parol" className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <select value={role} onChange={(e) => setRole(e.target.value)} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
              {ALL_STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <button type="submit" className="gold-gradient text-obsidian font-bold rounded-xl py-2">{txt.hireBtn}</button>
          </form>

          <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2.5">
            {staff.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 bg-obsidian rounded-xl px-3.5 py-2.5">
                <div>
                  <span className="font-bold text-white">{u.fullName}</span>
                  <span className="text-gray-400 ml-2">{u.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={u.role}
                    onChange={async (e) => {
                      await promoteStaff(u.id, { role: e.target.value });
                      setNotice(`${u.fullName} -> ${e.target.value}`);
                      loadAll();
                    }}
                    className="bg-surface border border-gold/40 rounded-lg px-2.5 py-1 text-gold font-mono font-bold"
                  >
                    {ALL_STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await promoteStaff(u.id, { active: !u.active });
                      loadAll();
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold ${u.active ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}`}
                  >
                    {u.active ? "Active" : "Blocked"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "adminChat" && (
        <div className="bg-surface border border-gold/25 rounded-2xl p-5 space-y-3">
          <div className="font-bold text-gold">Super Admin ↔ Admins</div>
          <div className="h-52 overflow-y-auto bg-obsidian rounded-xl p-3 space-y-2">
            {adminMsgs.map((m) => (
              <div key={m.id} className="bg-surfaceLight rounded-xl px-3 py-2">
                <div className="text-[10px] text-gold font-bold">{m.senderName} ({m.senderRole})</div>
                <div className="text-gray-200 mt-0.5">{m.body}</div>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!chatInput.trim()) return;
              await sendStaffChat("ADMIN_TO_SUPER_ADMIN", chatInput.trim());
              setChatInput("");
              getStaffChat("ADMIN_TO_SUPER_ADMIN").then(setAdminMsgs).catch(() => {});
            }}
            className="flex gap-2"
          >
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} className="flex-1 bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="gold-gradient text-obsidian font-bold px-4 rounded-xl">{txt.send}</button>
          </form>
        </div>
      )}

      {tab === "global" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateSiteSetting("support_phone", supportPhone, supportPhone, supportPhone);
            await updateSiteSetting("telegram_url", telegramUrl, telegramUrl, telegramUrl);
            setNotice("Global EST-ERA settings updated!");
          }}
          className="bg-surface border border-gold/25 rounded-2xl p-5 grid sm:grid-cols-2 gap-3"
        >
          <div>
            <label className="block text-gray-400 mb-1">24/7 Call Center</label>
            <input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
          </div>
          <div>
            <label className="block text-gray-400 mb-1">Telegram</label>
            <input value={telegramUrl} onChange={(e) => setTelegramUrl(e.target.value)} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" className="gold-gradient text-obsidian font-bold px-5 py-2 rounded-xl">{txt.saveSettings}</button>
          </div>
        </form>
      )}

      {tab === "fullAdmin" && <AdminPortal />}
    </div>
  );
}
