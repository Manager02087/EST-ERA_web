"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createStaffAccount, DisputeItem, escalateDispute, getAdminDisputes,
  getAdminOrders, getAnalyticsOverview, getPublicMasters, getStaffChat,
  listStaff, MasterItem, OrderItem, resolveDispute, reviewMasterKyc,
  sendStaffChat, StaffMsgItem,
} from "@/lib/api";
import { Lang, useI18n } from "@/lib/i18n";
import { SupportPortal } from "@/components/SupportPortal";

const L: Record<Lang, Record<string, string>> = {
  uz: {
    title: "Admin Boshqaruv Paneli (S1 / S2 / S3)",
    tabDashboard: "Dashboard va Statistika",
    tabCreateSupport: "Support tayinlash (Login/Parol)",
    tabOps: "Buyurtmalar, KYC va Nizolar",
    tabSupportView: "Support Bo'limi",
    tabChats: "Ichki Aloqa (Support & Super Admin)",
    paymentIssues: "To'lov muammolari",
    totalOrders: "Jami buyurtmalar",
    totalUsers: "Foydalanuvchilar",
    escrowVol: "Escrow aylanmasi",
    topStaff: "Eng yaxshi Support xodimlari",
    topMasters: "Eng yaxshi Ustalar",
    topClients: "Eng faol Mijozlar",
    createSupportTitle: "Yangi Support xodimi profili va login-parol yaratish",
    createBtn: "Profil yaratish",
    send: "Yuborish",
  },
  ru: {
    title: "Панель Администратора (S1 / S2 / S3)",
    tabDashboard: "Дашборд и Статистика",
    tabCreateSupport: "Назначить Support (Логин/Пароль)",
    tabOps: "Заказы, KYC и Споры",
    tabSupportView: "Отдел Support",
    tabChats: "Внутренняя связь (Support & Super Admin)",
    paymentIssues: "Проблемы с оплатой",
    totalOrders: "Всего заказов",
    totalUsers: "Пользователи",
    escrowVol: "Оборот Escrow",
    topStaff: "Лучшие сотрудники Support",
    topMasters: "Лучшие Мастера",
    topClients: "Лучшие Клиенты",
    createSupportTitle: "Создать профиль Support и логин-пароль",
    createBtn: "Создать профиль",
    send: "Отправить",
  },
  en: {
    title: "Admin Console (S1 / S2 / S3)",
    tabDashboard: "Dashboard & Stats",
    tabCreateSupport: "Provision Support (Login/Pass)",
    tabOps: "Orders, KYC & Disputes",
    tabSupportView: "Support Queue",
    tabChats: "Internal Chats (Support & Super Admin)",
    paymentIssues: "Payment Issues",
    totalOrders: "Total Orders",
    totalUsers: "Total Users",
    escrowVol: "Escrow Volume",
    topStaff: "Top Support Staff",
    topMasters: "Top Masters",
    topClients: "Top Clients",
    createSupportTitle: "Create Support Account (Phone Login & Password)",
    createBtn: "Create Support Profile",
    send: "Send",
  },
};

export function AdminPortal() {
  const { lang } = useI18n();
  const txt = L[lang];

  const [tab, setTab] = useState<"dashboard" | "staff" | "ops" | "supportView" | "chats">("dashboard");
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof getAnalyticsOverview>> | null>(null);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [disputes, setDisputes] = useState<DisputeItem[]>([]);
  const [masters, setMasters] = useState<MasterItem[]>([]);
  const [staffList, setStaffList] = useState<{ id: string; phone: string; fullName: string; role: string; active: boolean }[]>([]);
  const [superMsgs, setSuperMsgs] = useState<StaffMsgItem[]>([]);
  const [superInput, setSuperInput] = useState("");
  const [notice, setNotice] = useState("");

  // Create Support form
  const [sName, setSName] = useState("");
  const [sPhone, setSPhone] = useState("+998");
  const [sPass, setSPass] = useState("");
  const [sRole, setSRole] = useState("SUPPORT_L1");

  const loadAll = () => {
    getAnalyticsOverview().then(setAnalytics).catch(() => {});
    getAdminOrders().then(setOrders).catch(() => {});
    getAdminDisputes().then(setDisputes).catch(() => {});
    getPublicMasters().then(setMasters).catch(() => {});
    listStaff().then(setStaffList).catch(() => {});
    getStaffChat("ADMIN_TO_SUPER_ADMIN").then(setSuperMsgs).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  async function onCreateSupport(e: FormEvent) {
    e.preventDefault();
    try {
      await createStaffAccount({ phone: sPhone, fullName: sName, password: sPass, role: sRole });
      setNotice(`Support created: ${sName} (${sRole})`);
      setSName(""); setSPass("");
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
          ["dashboard", txt.tabDashboard],
          ["staff", txt.tabCreateSupport],
          ["ops", txt.tabOps],
          ["supportView", txt.tabSupportView],
          ["chats", txt.tabChats],
        ] as const).map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`px-4 py-2 rounded-xl border ${tab === k ? "gold-gradient text-obsidian border-gold" : "bg-surface border-white/10 text-gray-300"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "dashboard" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-surface border border-rose-500/30 rounded-2xl p-4"><div className="text-gray-400">{txt.paymentIssues}</div><div className="text-2xl font-extrabold text-rose-400 mt-1">{analytics?.paymentIssuesCount ?? 0}</div></div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4"><div className="text-gray-400">{txt.totalOrders}</div><div className="text-2xl font-extrabold text-white mt-1">{analytics?.totalOrders ?? 0}</div></div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4"><div className="text-gray-400">{txt.totalUsers}</div><div className="text-2xl font-extrabold text-white mt-1">{analytics?.totalUsers ?? 0}</div></div>
            <div className="bg-surface border border-gold/25 rounded-2xl p-4"><div className="text-gray-400">{txt.escrowVol}</div><div className="text-lg font-extrabold text-gold mt-1">{(analytics?.financial.totalEscrowVolumeUzs ?? 0).toLocaleString("ru-RU")} UZS</div></div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="font-bold text-gold">{txt.topStaff}</div>
              {(analytics?.topStaff || []).map((st) => (
                <div key={st.staffId} className="flex justify-between bg-obsidian rounded-xl px-3 py-2">
                  <span>{st.fullName} ({st.role})</span>
                  <span className="text-emerald-400 font-bold">{st.resolvedTickets}</span>
                </div>
              ))}
            </div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="font-bold text-gold">{txt.topMasters}</div>
              {(analytics?.topMasters || []).map((m) => (
                <div key={m.masterId} className="flex justify-between bg-obsidian rounded-xl px-3 py-2">
                  <span>{m.fullName}</span>
                  <span className="text-gold font-bold">★ {Number(m.rating).toFixed(2)} ({m.completedOrders})</span>
                </div>
              ))}
            </div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="font-bold text-gold">{txt.topClients}</div>
              {(analytics?.topClients || []).map((c) => (
                <div key={c.clientId} className="flex justify-between bg-obsidian rounded-xl px-3 py-2">
                  <span>{c.fullName}</span>
                  <span className="text-white font-bold">{c.orderCount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "staff" && (
        <div className="space-y-4">
          <form onSubmit={onCreateSupport} className="bg-surface border border-gold/25 rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="sm:col-span-2 lg:col-span-5 font-bold text-gold">{txt.createSupportTitle}</div>
            <input required value={sName} onChange={(e) => setSName(e.target.value)} placeholder="F.I.Sh" className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <input required value={sPhone} onChange={(e) => setSPhone(e.target.value)} placeholder="+99890..." className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <input required type="password" value={sPass} onChange={(e) => setSPass(e.target.value)} placeholder="Parol" className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <select value={sRole} onChange={(e) => setSRole(e.target.value)} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
              <option value="SUPPORT_L1">SUPPORT_L1</option>
              <option value="SUPPORT_L2">SUPPORT_L2</option>
              <option value="SUPPORT_L3">SUPPORT_L3</option>
            </select>
            <button type="submit" className="gold-gradient text-obsidian font-bold rounded-xl py-2">{txt.createBtn}</button>
          </form>

          <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
            {staffList.filter((u) => u.role.startsWith("SUPPORT")).map((u) => (
              <div key={u.id} className="flex justify-between bg-obsidian rounded-xl px-3 py-2">
                <span className="text-white font-semibold">{u.fullName} · {u.phone}</span>
                <span className="text-gold font-mono font-bold">{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "ops" && (
        <div className="space-y-4">
          <div className="bg-surface border border-white/10 rounded-2xl p-4 overflow-x-auto">
            <table className="w-full text-left min-w-[550px]">
              <thead className="text-gray-400 border-b border-white/10">
                <tr><th className="py-2">Kod</th><th>Tuman</th><th>Summa</th><th>2% / 98%</th><th>Holat</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2 font-mono text-gold font-bold">{o.orderCode}</td>
                    <td>{o.tashkentDistrict}</td>
                    <td>{o.totalAmountUzs.toLocaleString("ru-RU")}</td>
                    <td>{o.platformFeeUzs.toLocaleString("ru-RU")} / {o.masterPayoutUzs.toLocaleString("ru-RU")}</td>
                    <td>{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="font-bold text-gold">Nizolar</div>
              {disputes.map((d) => (
                <div key={d.id} className="flex justify-between items-center bg-obsidian rounded-xl p-3">
                  <div><div className="font-bold text-white">{d.escalationTier} · {d.status}</div><div className="text-gray-400">{d.reason}</div></div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={async () => { await escalateDispute(d.id); loadAll(); }} className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-bold">↑</button>
                    <button type="button" onClick={async () => { await resolveDispute(d.id, "RESOLVED_CLIENT", "Resolved by Admin"); loadAll(); }} className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold">✓</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="font-bold text-gold">Ustalar KYC</div>
              {masters.map((m) => (
                <div key={m.userId} className="flex justify-between items-center bg-obsidian rounded-xl p-3">
                  <span>{m.tashkentDistrict} · {m.kycStatus}</span>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={async () => { await reviewMasterKyc(m.userId, "VERIFIED"); loadAll(); }} className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold">OK</button>
                    <button type="button" onClick={async () => { await reviewMasterKyc(m.userId, "REJECTED"); loadAll(); }} className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 font-bold">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "supportView" && <SupportPortal />}

      {tab === "chats" && (
        <div className="bg-surface border border-gold/25 rounded-2xl p-5 space-y-3">
          <div className="font-bold text-gold">Admin ↔ Super Admin</div>
          <div className="h-52 overflow-y-auto bg-obsidian rounded-xl p-3 space-y-2">
            {superMsgs.map((m) => (
              <div key={m.id} className="bg-surfaceLight rounded-xl px-3 py-2">
                <div className="text-[10px] text-gold font-bold">{m.senderName} ({m.senderRole})</div>
                <div className="text-gray-200 mt-0.5">{m.body}</div>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!superInput.trim()) return;
              await sendStaffChat("ADMIN_TO_SUPER_ADMIN", superInput.trim());
              setSuperInput("");
              getStaffChat("ADMIN_TO_SUPER_ADMIN").then(setSuperMsgs).catch(() => {});
            }}
            className="flex gap-2"
          >
            <input value={superInput} onChange={(e) => setSuperInput(e.target.value)} className="flex-1 bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="gold-gradient text-obsidian font-bold px-4 rounded-xl">{txt.send}</button>
          </form>
        </div>
      )}
    </div>
  );
}
