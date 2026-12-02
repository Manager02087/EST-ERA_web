"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  DisputeItem, escalateDispute, getAdminDisputes, getAllSupportTickets,
  getStaffChat, getTicketMessages, sendStaffChat, sendTicketMessage,
  StaffMsgItem, SupportTicketItem, updateTicketStatus,
} from "@/lib/api";
import { Lang, useI18n } from "@/lib/i18n";

const L: Record<Lang, Record<string, string>> = {
  uz: {
    title: "Support Markazi (L1 / L2 / L3)",
    tabTickets: "Chat va Qo'ng'iroq muammolari",
    tabDisputes: "Buyurtma nizolari",
    tabAdminChat: "Admin bilan aloqa",
    all: "Barchasi",
    resolveBtn: "Hal qilindi",
    escalateAdminBtn: "Adminga oshirish",
    send: "Yuborish",
    empty: "Hozircha murojaatlar yo'q.",
    adminChatTitle: "Ichki aloqa: Support ↔ Admin",
  },
  ru: {
    title: "Центр Поддержки (L1 / L2 / L3)",
    tabTickets: "Обращения (Чат и Звонки)",
    tabDisputes: "Споры по заказам",
    tabAdminChat: "Связь с Админом",
    all: "Все",
    resolveBtn: "Решено",
    escalateAdminBtn: "Передать Админу",
    send: "Отправить",
    empty: "Обращений пока нет.",
    adminChatTitle: "Внутренний чат: Support ↔ Admin",
  },
  en: {
    title: "Support Center (L1 / L2 / L3)",
    tabTickets: "Chat & Call Issues",
    tabDisputes: "Order Disputes",
    tabAdminChat: "Chat with Admin",
    all: "All",
    resolveBtn: "Resolve",
    escalateAdminBtn: "Escalate to Admin",
    send: "Send",
    empty: "No tickets yet.",
    adminChatTitle: "Internal Channel: Support ↔ Admin",
  },
};

export function SupportPortal() {
  const { lang } = useI18n();
  const txt = L[lang];

  const [tab, setTab] = useState<"tickets" | "disputes" | "adminChat">("tickets");
  const [channelFilter, setChannelFilter] = useState<"ALL" | "CHAT" | "CALL">("ALL");
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [activeTicket, setActiveTicket] = useState<SupportTicketItem | null>(null);
  const [ticketMsgs, setTicketMsgs] = useState<{ id: string; body: string }[]>([]);
  const [reply, setReply] = useState("");
  const [disputes, setDisputes] = useState<DisputeItem[]>([]);
  const [staffMsgs, setStaffMsgs] = useState<StaffMsgItem[]>([]);
  const [staffInput, setStaffInput] = useState("");
  const [notice, setNotice] = useState("");

  const loadAll = () => {
    getAllSupportTickets().then(setTickets).catch(() => {});
    getAdminDisputes().then(setDisputes).catch(() => {});
    getStaffChat("SUPPORT_TO_ADMIN").then(setStaffMsgs).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  const filteredTickets = tickets.filter((tk) => channelFilter === "ALL" || tk.channel === channelFilter);

  async function onReply(e: FormEvent) {
    e.preventDefault();
    if (!activeTicket || !reply.trim()) return;
    await sendTicketMessage(activeTicket.id, reply.trim());
    setReply("");
    getTicketMessages(activeTicket.id).then(setTicketMsgs).catch(() => {});
  }

  async function onSendAdminChat(e: FormEvent) {
    e.preventDefault();
    if (!staffInput.trim()) return;
    await sendStaffChat("SUPPORT_TO_ADMIN", staffInput.trim());
    setStaffInput("");
    getStaffChat("SUPPORT_TO_ADMIN").then(setStaffMsgs).catch(() => {});
  }

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-gold">{txt.title}</h2>
        {notice && <span className="px-3 py-1 rounded-xl bg-gold/15 text-gold font-bold">{notice}</span>}
      </div>

      <div className="flex flex-wrap gap-2 font-bold">
        {([
          ["tickets", txt.tabTickets],
          ["disputes", txt.tabDisputes],
          ["adminChat", txt.tabAdminChat],
        ] as const).map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`px-4 py-2 rounded-xl border ${tab === k ? "gold-gradient text-obsidian border-gold" : "bg-surface border-white/10 text-gray-300"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "tickets" && (
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex gap-1.5">
              {(["ALL", "CHAT", "CALL"] as const).map((c) => (
                <button key={c} type="button" onClick={() => setChannelFilter(c)} className={`px-3 py-1 rounded-lg border ${channelFilter === c ? "border-gold text-gold" : "border-white/10 text-gray-400"}`}>
                  {c === "ALL" ? txt.all : c}
                </button>
              ))}
            </div>
            {filteredTickets.length === 0 ? (
              <div className="bg-surface border border-white/10 rounded-2xl p-4 text-gray-400">{txt.empty}</div>
            ) : filteredTickets.map((tk) => (
              <button
                key={tk.id}
                type="button"
                onClick={() => { setActiveTicket(tk); getTicketMessages(tk.id).then(setTicketMsgs).catch(() => {}); }}
                className={`w-full text-left p-3.5 rounded-2xl border ${activeTicket?.id === tk.id ? "bg-gold/10 border-gold" : "bg-surface border-white/10"}`}
              >
                <div className="flex justify-between font-bold">
                  <span className="font-mono text-gold">{tk.ticketCode} · {tk.channel}</span>
                  <span className="text-emerald-400">{tk.status}</span>
                </div>
                <div className="text-white font-semibold mt-1">{tk.subject}</div>
                <div className="text-gray-400 mt-0.5">{tk.category}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-surface border border-white/10 rounded-2xl p-5 space-y-3">
            {!activeTicket ? (
              <p className="text-gray-400">{txt.tabTickets}</p>
            ) : (
              <>
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div className="font-bold text-white">{activeTicket.ticketCode}: {activeTicket.subject}</div>
                  <div className="flex gap-2">
                    <button type="button" onClick={async () => { await updateTicketStatus(activeTicket.id, "ESCALATED_TO_ADMIN", "Escalated by Support"); setNotice("Escalated!"); loadAll(); }} className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-bold">{txt.escalateAdminBtn}</button>
                    <button type="button" onClick={async () => { await updateTicketStatus(activeTicket.id, "RESOLVED", "Resolved by Support"); setNotice("Resolved!"); loadAll(); }} className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold">{txt.resolveBtn}</button>
                  </div>
                </div>
                <div className="h-44 overflow-y-auto bg-obsidian rounded-xl p-3 space-y-2">
                  {ticketMsgs.map((m) => <div key={m.id} className="bg-surfaceLight rounded-lg px-3 py-1.5 text-gray-200">{m.body}</div>)}
                </div>
                <form onSubmit={onReply} className="flex gap-2">
                  <input value={reply} onChange={(e) => setReply(e.target.value)} className="flex-1 bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
                  <button type="submit" className="gold-gradient text-obsidian font-bold px-4 rounded-xl">{txt.send}</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {tab === "disputes" && (
        <div className="space-y-2.5">
          {disputes.map((d) => (
            <div key={d.id} className="bg-surface border border-gold/20 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white">{d.escalationTier} · {d.status}</div>
                <div className="text-gray-400">{d.reason}</div>
              </div>
              <button type="button" onClick={async () => { await escalateDispute(d.id); setNotice("Escalated!"); loadAll(); }} className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 font-bold">Escalate</button>
            </div>
          ))}
        </div>
      )}

      {tab === "adminChat" && (
        <div className="bg-surface border border-gold/20 rounded-2xl p-5 space-y-3">
          <div className="font-bold text-gold">{txt.adminChatTitle}</div>
          <div className="h-52 overflow-y-auto bg-obsidian rounded-xl p-3 space-y-2">
            {staffMsgs.map((m) => (
              <div key={m.id} className="bg-surfaceLight rounded-xl px-3 py-2">
                <div className="text-[10px] text-gold font-bold">{m.senderName} ({m.senderRole})</div>
                <div className="text-gray-200 mt-0.5">{m.body}</div>
              </div>
            ))}
          </div>
          <form onSubmit={onSendAdminChat} className="flex gap-2">
            <input value={staffInput} onChange={(e) => setStaffInput(e.target.value)} className="flex-1 bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="gold-gradient text-obsidian font-bold px-4 rounded-xl">{txt.send}</button>
          </form>
        </div>
      )}
    </div>
  );
}
