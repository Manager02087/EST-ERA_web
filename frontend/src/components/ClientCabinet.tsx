"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  cancelOrder, ChatMsg, confirmOrder, createOrder, createSupportTicket,
  getMyOrders, getMySaved, getMySupportTickets, getMyWallet, getOrderChat,
  getOrderProofs, getPublicServices, getTicketMessages, grantSupportChat,
  openOrderDispute, OrderItem, sendOrderChat, sendTicketMessage, ServiceItem,
  SupportTicketItem, topUpWallet, unsaveMaster, unsaveService, UserProfile,
  validatePromo,
} from "@/lib/api";
import { Lang, useI18n } from "@/lib/i18n";

const L: Record<Lang, Record<string, string>> = {
  uz: {
    tabCategories: "Barcha 20 ta xizmat",
    tabSaved: "Saqlangan (Saved)",
    tabOrders: "Buyurtmalar",
    tabWallet: "Hamyon",
    tabSupport: "Support Chat",
    newOrderTitle: "Yangi buyurtma yaratish (3 bosqichli Escrow 2% / 98%)",
    district: "Tuman",
    address: "Aniq manzil",
    amount: "Summa (UZS)",
    promo: "Promo-kod (ixtiyoriy)",
    checkPromo: "Tekshirish",
    createOrderBtn: "Buyurtma berish",
    savedServices: "Saqlangan xizmatlar",
    savedMasters: "Saqlangan ustalar",
    remove: "O'chirish",
    emptySaved: "Hozircha saqlangan elementlar yo'q.",
    walletBalance: "Hamyon balansi",
    topUpBtn: "Hamyonni to'ldirish (Test)",
    txHistory: "Tranzaksiyalar tarixi",
    supportTitle: "Support bilan bog'lanish (Chat / Qo'ng'iroq)",
    subject: "Mavzu",
    message: "Muammo tavsifi",
    openTicket: "Murojaat yuborish",
    send: "Yuborish",
    confirmBtn: "Tasdiqlash",
    supportAccessBtn: "Supportga chat ruxsati",
    disputeBtn: "Nizo ochish",
    cancelBtn: "Bekor qilish (GPS)",
  },
  ru: {
    tabCategories: "Все 20 услуг",
    tabSaved: "Сохранённые (Saved)",
    tabOrders: "Заказы",
    tabWallet: "Кошелёк",
    tabSupport: "Support Чат",
    newOrderTitle: "Создать заказ (3-этапный Escrow 2% / 98%)",
    district: "Район",
    address: "Точный адрес",
    amount: "Сумма (UZS)",
    promo: "Промокод (необязательно)",
    checkPromo: "Проверить",
    createOrderBtn: "Оформить заказ",
    savedServices: "Сохранённые услуги",
    savedMasters: "Сохранённые мастера",
    remove: "Удалить",
    emptySaved: "Пока нет сохранённых элементов.",
    walletBalance: "Баланс кошелька",
    topUpBtn: "Пополнить кошелёк (Тест)",
    txHistory: "История транзакций",
    supportTitle: "Связь с поддержкой (Чат / Звонок)",
    subject: "Тема",
    message: "Описание проблемы",
    openTicket: "Отправить обращение",
    send: "Отправить",
    confirmBtn: "Подтвердить",
    supportAccessBtn: "Доступ Support к чату",
    disputeBtn: "Открыть спор",
    cancelBtn: "Отменить (GPS)",
  },
  en: {
    tabCategories: "All 20 Services",
    tabSaved: "Saved Items",
    tabOrders: "Orders",
    tabWallet: "Wallet",
    tabSupport: "Support Chat",
    newOrderTitle: "Create Order (3-Stage Escrow 2% / 98%)",
    district: "District",
    address: "Street Address",
    amount: "Amount (UZS)",
    promo: "Promo Code (optional)",
    checkPromo: "Apply",
    createOrderBtn: "Place Order",
    savedServices: "Saved Services",
    savedMasters: "Saved Masters",
    remove: "Remove",
    emptySaved: "No saved items yet.",
    walletBalance: "Wallet Balance",
    topUpBtn: "Top Up Wallet (Test)",
    txHistory: "Transaction History",
    supportTitle: "Contact Support (Chat / Call)",
    subject: "Subject",
    message: "Describe your issue",
    openTicket: "Submit Ticket",
    send: "Send",
    confirmBtn: "Confirm",
    supportAccessBtn: "Grant Support Chat",
    disputeBtn: "Open Dispute",
    cancelBtn: "Cancel (GPS)",
  },
};

export function ClientCabinet({ user }: { user: UserProfile }) {
  const { lang } = useI18n();
  const txt = L[lang];

  const [tab, setTab] = useState<"categories" | "saved" | "orders" | "wallet" | "support">("categories");
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [saved, setSaved] = useState<{ serviceIds: number[]; masterIds: string[] }>({ serviceIds: [], masterIds: [] });
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [orderChat, setOrderChat] = useState<ChatMsg[]>([]);
  const [orderProofsCount, setOrderProofsCount] = useState(0);
  const [chatInput, setChatInput] = useState("");
  const [wallet, setWallet] = useState<{ walletUzs: number; transactions: { id: string; txType: string; amountUzs: number; provider: string; note: string }[] }>({ walletUzs: user.walletUzs, transactions: [] });
  const [topUpAmount, setTopUpAmount] = useState(200000);
  const [topUpProvider, setTopUpProvider] = useState("CLICK");
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [activeTicket, setActiveTicket] = useState<SupportTicketItem | null>(null);
  const [ticketMsgs, setTicketMsgs] = useState<{ id: string; body: string }[]>([]);
  const [ticketReply, setTicketReply] = useState("");
  const [ticketChannel, setTicketChannel] = useState<"CHAT" | "CALL">("CHAT");
  const [ticketCategory, setTicketCategory] = useState("ORDER");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketFirstMsg, setTicketFirstMsg] = useState("");
  const [notice, setNotice] = useState("");

  // Order form
  const [serviceId, setServiceId] = useState(1);
  const [district, setDistrict] = useState("Chilonzor");
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState(250000);
  const [promoCode, setPromoCode] = useState("");
  const [finalAmount, setFinalAmount] = useState(250000);

  const loadAll = () => {
    getPublicServices().then(setServices).catch(() => {});
    getMySaved().then(setSaved).catch(() => {});
    getMyOrders().then(setOrders).catch(() => {});
    getMyWallet().then((w) => setWallet({ walletUzs: w.walletUzs, transactions: w.transactions || [] })).catch(() => {});
    getMySupportTickets().then(setTickets).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  const getSrvName = (s: ServiceItem) => (lang === "uz" ? s.nameUz : lang === "ru" ? s.nameRu : s.nameEn);

  async function onCreateOrder(e: FormEvent) {
    e.preventDefault();
    try {
      const o = await createOrder({ serviceId, tashkentDistrict: district, addressText: address, amountUzs: finalAmount, paymentMethod: "TEST_MODE" });
      setNotice(`${o.orderCode} — Escrow OK!`);
      setAddress("");
      loadAll();
      setTab("orders");
    } catch (err) {
      setNotice((err as Error).message);
    }
  }

  async function openOrder(o: OrderItem) {
    setSelectedOrder(o);
    getOrderChat(o.id).then(setOrderChat).catch(() => setOrderChat([]));
    getOrderProofs(o.id).then((p) => setOrderProofsCount(p.items.length)).catch(() => setOrderProofsCount(0));
  }

  async function onSendOrderMsg(e: FormEvent) {
    e.preventDefault();
    if (!selectedOrder || !chatInput.trim()) return;
    await sendOrderChat(selectedOrder.id, chatInput.trim());
    setChatInput("");
    openOrder(selectedOrder);
  }

  async function onTopUp(e: FormEvent) {
    e.preventDefault();
    await topUpWallet(topUpAmount, topUpProvider);
    setNotice(`+${topUpAmount.toLocaleString("ru-RU")} UZS (${topUpProvider})`);
    loadAll();
  }

  async function onCreateTicket(e: FormEvent) {
    e.preventDefault();
    const t = await createSupportTicket({ channel: ticketChannel, category: ticketCategory, subject: ticketSubject, firstMessage: ticketFirstMsg });
    setNotice(`${t.ticketCode} OK`);
    setTicketSubject("");
    setTicketFirstMsg("");
    loadAll();
  }

  async function openTicket(t: SupportTicketItem) {
    setActiveTicket(t);
    getTicketMessages(t.id).then(setTicketMsgs).catch(() => setTicketMsgs([]));
  }

  async function onReplyTicket(e: FormEvent) {
    e.preventDefault();
    if (!activeTicket || !ticketReply.trim()) return;
    await sendTicketMessage(activeTicket.id, ticketReply.trim());
    setTicketReply("");
    openTicket(activeTicket);
  }

  return (
    <div className="space-y-6">
      {notice && <div className="bg-gold/15 border border-gold/40 text-gold text-xs font-bold px-4 py-2.5 rounded-xl">{notice}</div>}

      {/* 5 Client Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-bold">
        {([
          ["categories", txt.tabCategories],
          ["saved", txt.tabSaved],
          ["orders", txt.tabOrders],
          ["wallet", txt.tabWallet],
          ["support", txt.tabSupport],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl border transition ${
              tab === k ? "gold-gradient text-obsidian border-gold" : "bg-surface border-white/10 text-gray-300 hover:border-white/30"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: ALL 20 SERVICES + DIRECT ORDER */}
      {tab === "categories" && (
        <form onSubmit={onCreateOrder} className="bg-surface border border-gold/25 rounded-3xl p-6 space-y-4 text-xs">
          <h2 className="text-base font-extrabold text-gold">{txt.newOrderTitle}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <select
              value={serviceId}
              onChange={(e) => {
                const id = Number(e.target.value);
                setServiceId(id);
                const found = services.find((s) => s.id === id);
                if (found) { setAmount(found.basePriceUzs); setFinalAmount(found.basePriceUzs); }
              }}
              className="bg-obsidian border border-white/15 rounded-xl px-3 py-2.5 text-white"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>{getSrvName(s)} ({s.basePriceUzs.toLocaleString("ru-RU")} UZS)</option>
              ))}
            </select>
            <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={txt.district} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2.5 text-white" />
            <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder={txt.address} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2.5 text-white" />
            <input type="number" min={50000} value={amount} onChange={(e) => { const v = Number(e.target.value); setAmount(v); setFinalAmount(v); }} placeholder={txt.amount} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2.5 text-white" />
            <div className="flex gap-1.5">
              <input value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder={txt.promo} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2.5 text-white uppercase" />
              <button
                type="button"
                onClick={async () => {
                  try {
                    const r = await validatePromo(promoCode, amount);
                    setFinalAmount(r.finalAmountUzs);
                    setNotice(`-${r.discountUzs.toLocaleString("ru-RU")} UZS`);
                  } catch {
                    setNotice("Invalid promo");
                  }
                }}
                className="px-3 rounded-xl bg-white/10 text-gold font-bold"
              >
                {txt.checkPromo}
              </button>
            </div>
            <button type="submit" className="gold-gradient text-obsidian font-extrabold rounded-xl py-2.5">
              {txt.createOrderBtn} ({finalAmount.toLocaleString("ru-RU")} UZS)
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SAVED SERVICES & MASTERS */}
      {tab === "saved" && (
        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <div className="bg-surface border border-white/10 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-gold">{txt.savedServices}</h3>
            {saved.serviceIds.length === 0 ? (
              <p className="text-gray-400">{txt.emptySaved}</p>
            ) : saved.serviceIds.map((id) => {
              const s = services.find((x) => x.id === id);
              return (
                <div key={id} className="flex items-center justify-between bg-obsidian rounded-xl px-3 py-2">
                  <span className="text-white font-semibold">{s ? getSrvName(s) : `#${id}`}</span>
                  <button type="button" onClick={async () => { await unsaveService(id); loadAll(); }} className="text-rose-400 font-bold">{txt.remove}</button>
                </div>
              );
            })}
          </div>
          <div className="bg-surface border border-white/10 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-gold">{txt.savedMasters}</h3>
            {saved.masterIds.length === 0 ? (
              <p className="text-gray-400">{txt.emptySaved}</p>
            ) : saved.masterIds.map((id) => (
              <div key={id} className="flex items-center justify-between bg-obsidian rounded-xl px-3 py-2">
                <span className="font-mono text-gray-200">{id.slice(0, 8)}...</span>
                <button type="button" onClick={async () => { await unsaveMaster(id); loadAll(); }} className="text-rose-400 font-bold">{txt.remove}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS + CHAT + ESCROW ACTIONS */}
      {tab === "orders" && (
        <div className="grid lg:grid-cols-12 gap-4 text-xs">
          <div className="lg:col-span-5 space-y-2">
            {orders.map((o) => (
              <button key={o.id} type="button" onClick={() => openOrder(o)} className={`w-full text-left p-4 rounded-2xl border ${selectedOrder?.id === o.id ? "bg-gold/10 border-gold" : "bg-surface border-white/10"}`}>
                <div className="flex justify-between font-bold">
                  <span className="text-gold font-mono">{o.orderCode}</span>
                  <span className="text-emerald-400">{o.status}</span>
                </div>
                <div className="text-gray-300 mt-1">{o.tashkentDistrict} — {o.addressText}</div>
                <div className="text-white font-bold mt-1">{o.totalAmountUzs.toLocaleString("ru-RU")} UZS</div>
              </button>
            ))}
          </div>
          <div className="lg:col-span-7 bg-surface border border-white/10 rounded-2xl p-5 space-y-4">
            {!selectedOrder ? (
              <p className="text-gray-400">{txt.tabOrders}</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={async () => { await confirmOrder(selectedOrder.id); setNotice("Confirmed!"); loadAll(); }} className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold">{txt.confirmBtn}</button>
                  <button type="button" onClick={async () => { await grantSupportChat(selectedOrder.id); setNotice("Support unlocked!"); }} className="px-3 py-1.5 rounded-xl bg-gold/15 text-gold font-bold">{txt.supportAccessBtn}</button>
                  <button type="button" onClick={async () => { await openOrderDispute(selectedOrder.id, "Client dispute"); setNotice("Dispute opened"); loadAll(); }} className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 font-bold">{txt.disputeBtn}</button>
                  <button type="button" onClick={async () => { await cancelOrder(selectedOrder.id); setNotice("Cancelled"); loadAll(); }} className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 font-bold">{txt.cancelBtn}</button>
                  <span className="ml-auto text-gray-400">Proofs: {orderProofsCount}</span>
                </div>
                <div className="h-44 overflow-y-auto bg-obsidian rounded-xl p-3 space-y-2">
                  {orderChat.map((m) => <div key={m.id} className="bg-surfaceLight rounded-lg px-3 py-1.5 text-gray-200">{m.body}</div>)}
                </div>
                <form onSubmit={onSendOrderMsg} className="flex gap-2">
                  <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} className="flex-1 bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
                  <button type="submit" className="gold-gradient text-obsidian font-bold px-4 rounded-xl">{txt.send}</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: WALLET */}
      {tab === "wallet" && (
        <div className="grid md:grid-cols-12 gap-4 text-xs">
          <form onSubmit={onTopUp} className="md:col-span-5 bg-surface border border-gold/25 rounded-2xl p-5 space-y-3">
            <div className="text-gray-400">{txt.walletBalance}</div>
            <div className="text-2xl font-extrabold text-gold">{wallet.walletUzs.toLocaleString("ru-RU")} UZS</div>
            <input type="number" min={10000} step={10000} value={topUpAmount} onChange={(e) => setTopUpAmount(Number(e.target.value))} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <select value={topUpProvider} onChange={(e) => setTopUpProvider(e.target.value)} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
              <option value="CLICK">Click (Test)</option>
              <option value="PAYME">Payme (Test)</option>
              <option value="UZUM">Uzum Bank (Test)</option>
            </select>
            <button type="submit" className="w-full gold-gradient text-obsidian font-bold py-2.5 rounded-xl">{txt.topUpBtn}</button>
          </form>
          <div className="md:col-span-7 bg-surface border border-white/10 rounded-2xl p-5 space-y-2">
            <h3 className="font-bold text-white mb-2">{txt.txHistory}</h3>
            {wallet.transactions.map((tx) => (
              <div key={tx.id} className="flex justify-between bg-obsidian rounded-xl px-3 py-2">
                <span className="text-gray-300">{tx.txType} · {tx.provider}</span>
                <span className="font-bold text-emerald-400">{tx.amountUzs.toLocaleString("ru-RU")} UZS</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SUPPORT CHAT */}
      {tab === "support" && (
        <div className="grid lg:grid-cols-12 gap-4 text-xs">
          <form onSubmit={onCreateTicket} className="lg:col-span-5 bg-surface border border-gold/20 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-gold">{txt.supportTitle}</h3>
            <div className="grid grid-cols-2 gap-2">
              <select value={ticketChannel} onChange={(e) => setTicketChannel(e.target.value as "CHAT" | "CALL")} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
                <option value="CHAT">CHAT</option>
                <option value="CALL">CALL</option>
              </select>
              <select value={ticketCategory} onChange={(e) => setTicketCategory(e.target.value)} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
                <option value="ORDER">ORDER</option>
                <option value="PAYMENT">PAYMENT</option>
                <option value="TECHNICAL">TECHNICAL</option>
                <option value="COMPLAINT">COMPLAINT</option>
              </select>
            </div>
            <input required value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder={txt.subject} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <textarea required value={ticketFirstMsg} onChange={(e) => setTicketFirstMsg(e.target.value)} placeholder={txt.message} rows={3} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="w-full gold-gradient text-obsidian font-bold py-2.5 rounded-xl">{txt.openTicket}</button>
          </form>

          <div className="lg:col-span-7 bg-surface border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              {tickets.map((tk) => (
                <button key={tk.id} type="button" onClick={() => openTicket(tk)} className={`px-3 py-1.5 rounded-xl border ${activeTicket?.id === tk.id ? "border-gold text-gold bg-gold/10" : "border-white/10 text-gray-300"}`}>
                  {tk.ticketCode} ({tk.status})
                </button>
              ))}
            </div>
            {activeTicket && (
              <>
                <div className="h-44 overflow-y-auto bg-obsidian rounded-xl p-3 space-y-2">
                  {ticketMsgs.map((m) => <div key={m.id} className="bg-surfaceLight rounded-lg px-3 py-1.5 text-gray-200">{m.body}</div>)}
                </div>
                <form onSubmit={onReplyTicket} className="flex gap-2">
                  <input value={ticketReply} onChange={(e) => setTicketReply(e.target.value)} className="flex-1 bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
                  <button type="submit" className="gold-gradient text-obsidian font-bold px-4 rounded-xl">{txt.send}</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
