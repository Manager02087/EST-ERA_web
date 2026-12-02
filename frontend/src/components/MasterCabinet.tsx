"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createPromo, createSupportTicket, deleteMasterOffer, getMyMasterOffers,
  getMySupportTickets, getMyWallet, getPublicServices, getTicketMessages,
  saveMasterOffer, sendTicketMessage, ServiceItem, SupportTicketItem,
  updateBankAccount, uploadOrderProof, UserProfile, withdrawWallet,
} from "@/lib/api";
import { Lang, useI18n } from "@/lib/i18n";

const L: Record<Lang, Record<string, string>> = {
  uz: {
    tabServices: "Xizmatlarim",
    tabPromos: "Promokodlar",
    tabAccount: "Hisob raqami va Escrow",
    tabProofs: "40 MB Isbot yuklash",
    tabSupport: "Support Chat",
    addServiceTitle: "Kategoriya bo'yicha xizmatingizni joylang",
    priceLabel: "Narxingiz (UZS)",
    descUz: "Tavsif (UZ)",
    descRu: "Tavsif (RU)",
    descEn: "Tavsif (EN)",
    saveOfferBtn: "Xizmatni joylash",
    promoTitle: "Mijozlar uchun Skidka / Promokod yaratish",
    createPromoBtn: "Promokod yaratish",
    availableBalance: "Yechib olishga tayyor (98% ulush)",
    escrowPending: "Escrow da muzlatilgan",
    totalEarned: "Jami daromad",
    bankCardLabel: "To'lov kartasi / Hisob raqami (maskalangan)",
    saveBankBtn: "Hisobni saqlash",
    withdrawBtn: "Pul yechish so'rovi",
    escrowRule: "EST-ERA qoidasi: har bir yakunlangan buyurtmadan 98% usta hisobiga, 2% platformaga o'tadi.",
    proofTitle: "Buyurtma bo'yicha foto / video / report.txt yuklash (maks. 40 MB)",
    supportTitle: "Usta Support Chati (Chat / Qo'ng'iroq)",
    send: "Yuborish",
  },
  ru: {
    tabServices: "Мои услуги",
    tabPromos: "Промокоды",
    tabAccount: "Счёт и контроль Escrow",
    tabProofs: "Загрузка отчётов (40 МБ)",
    tabSupport: "Support Чат",
    addServiceTitle: "Опубликуйте свою услугу в категории",
    priceLabel: "Ваша цена (UZS)",
    descUz: "Описание (UZ)",
    descRu: "Описание (RU)",
    descEn: "Описание (EN)",
    saveOfferBtn: "Сохранить услугу",
    promoTitle: "Создать скидку / промокод для клиентов",
    createPromoBtn: "Создать промокод",
    availableBalance: "Доступно к выводу (98%)",
    escrowPending: "В Escrow (ожидание)",
    totalEarned: "Всего заработано",
    bankCardLabel: "Карта / Расчётный счёт (маска)",
    saveBankBtn: "Сохранить счёт",
    withdrawBtn: "Запросить вывод",
    escrowRule: "Правило EST-ERA: 98% поступает мастеру после подтверждения, 2% — комиссия платформы.",
    proofTitle: "Загрузка фото / видео / report.txt по заказу (макс. 40 МБ)",
    supportTitle: "Support Чат для мастера",
    send: "Отправить",
  },
  en: {
    tabServices: "My Services",
    tabPromos: "Promo Codes",
    tabAccount: "Account & Escrow Control",
    tabProofs: "40 MB Proof Upload",
    tabSupport: "Support Chat",
    addServiceTitle: "Publish Your Service in a Category",
    priceLabel: "Your Price (UZS)",
    descUz: "Description (UZ)",
    descRu: "Description (RU)",
    descEn: "Description (EN)",
    saveOfferBtn: "Publish Service",
    promoTitle: "Create Client Discount / Promo Code",
    createPromoBtn: "Create Promo",
    availableBalance: "Available to Withdraw (98%)",
    escrowPending: "Held in Escrow",
    totalEarned: "Total Earned",
    bankCardLabel: "Payout Card / Account (Masked)",
    saveBankBtn: "Save Account",
    withdrawBtn: "Request Payout",
    escrowRule: "EST-ERA Rule: 98% is released to Master upon dual confirmation, 2% platform fee.",
    proofTitle: "Upload Order Photo / Video / report.txt (Max 40 MB)",
    supportTitle: "Master Support Chat",
    send: "Send",
  },
};

export function MasterCabinet({ user }: { user: UserProfile }) {
  const { lang } = useI18n();
  const txt = L[lang];

  const [tab, setTab] = useState<"services" | "promos" | "account" | "proofs" | "support">("services");
  const [allServices, setAllServices] = useState<ServiceItem[]>([]);
  const [myOffers, setMyOffers] = useState<{ serviceId: number; customPriceUzs: number; descriptionUz?: string }[]>([]);
  const [serviceId, setServiceId] = useState(1);
  const [customPrice, setCustomPrice] = useState(200000);
  const [descUz, setDescUz] = useState("");
  const [descRu, setDescRu] = useState("");
  const [descEn, setDescEn] = useState("");

  // Promo
  const [promoCode, setPromoCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED_UZS">("PERCENT");
  const [discountValue, setDiscountValue] = useState(10);
  const [validHours, setValidHours] = useState(48);

  // Account & Escrow
  const [wallet, setWallet] = useState({ walletUzs: user.walletUzs, bankAccountMasked: user.bankAccountMasked || "", escrowPendingUzs: 0, totalEarnedUzs: 0 });
  const [bankInput, setBankInput] = useState(user.bankAccountMasked || "");
  const [withdrawAmount, setWithdrawAmount] = useState(100000);

  // Proofs
  const [proofOrderId, setProofOrderId] = useState("");
  const [proofType, setProofType] = useState<"PHOTO" | "VIDEO" | "REPORT_TXT">("PHOTO");

  // Support
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [activeTicket, setActiveTicket] = useState<SupportTicketItem | null>(null);
  const [ticketMsgs, setTicketMsgs] = useState<{ id: string; body: string }[]>([]);
  const [subject, setSubject] = useState("");
  const [firstMsg, setFirstMsg] = useState("");
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");

  const loadAll = () => {
    getPublicServices().then(setAllServices).catch(() => {});
    getMyMasterOffers().then(setMyOffers).catch(() => {});
    getMyWallet().then((w) => {
      setWallet({ walletUzs: w.walletUzs, bankAccountMasked: w.bankAccountMasked, escrowPendingUzs: w.escrowPendingUzs, totalEarnedUzs: w.totalEarnedUzs });
      setBankInput(w.bankAccountMasked || "");
    }).catch(() => {});
    getMySupportTickets().then(setTickets).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  async function onSaveOffer(e: FormEvent) {
    e.preventDefault();
    await saveMasterOffer({ serviceId, customPriceUzs: customPrice, descriptionUz: descUz, descriptionRu: descRu || descUz, descriptionEn: descEn || descUz });
    setNotice("Service published!");
    setDescUz(""); setDescRu(""); setDescEn("");
    loadAll();
  }

  async function onCreatePromo(e: FormEvent) {
    e.preventDefault();
    await createPromo({ code: promoCode, discountType, discountValue, validHours, maxUses: 50 });
    setNotice(`Promo ${promoCode.toUpperCase()} created!`);
    setPromoCode("");
  }

  return (
    <div className="space-y-6">
      {notice && <div className="bg-gold/15 border border-gold/40 text-gold text-xs font-bold px-4 py-2.5 rounded-xl">{notice}</div>}

      <div className="flex flex-wrap gap-2 text-xs font-bold">
        {([
          ["services", txt.tabServices],
          ["promos", txt.tabPromos],
          ["account", txt.tabAccount],
          ["proofs", txt.tabProofs],
          ["support", txt.tabSupport],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl border transition ${
              tab === k ? "gold-gradient text-obsidian border-gold" : "bg-surface border-white/10 text-gray-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: MASTER SERVICES */}
      {tab === "services" && (
        <div className="space-y-4 text-xs">
          <form onSubmit={onSaveOffer} className="bg-surface border border-gold/25 rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <h3 className="sm:col-span-2 lg:col-span-3 font-bold text-gold text-sm">{txt.addServiceTitle}</h3>
            <select value={serviceId} onChange={(e) => setServiceId(Number(e.target.value))} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
              {allServices.map((s) => <option key={s.id} value={s.id}>{lang === "uz" ? s.nameUz : lang === "ru" ? s.nameRu : s.nameEn}</option>)}
            </select>
            <input type="number" min={50000} value={customPrice} onChange={(e) => setCustomPrice(Number(e.target.value))} placeholder={txt.priceLabel} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <input required value={descUz} onChange={(e) => setDescUz(e.target.value)} placeholder={txt.descUz} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <input value={descRu} onChange={(e) => setDescRu(e.target.value)} placeholder={txt.descRu} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <input value={descEn} onChange={(e) => setDescEn(e.target.value)} placeholder={txt.descEn} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="gold-gradient text-obsidian font-bold rounded-xl py-2">{txt.saveOfferBtn}</button>
          </form>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {myOffers.map((o) => {
              const s = allServices.find((x) => x.id === o.serviceId);
              return (
                <div key={o.serviceId} className="bg-surface border border-white/10 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">{s ? (lang === "uz" ? s.nameUz : lang === "ru" ? s.nameRu : s.nameEn) : `#${o.serviceId}`}</div>
                    <div className="text-gold font-bold mt-0.5">{o.customPriceUzs?.toLocaleString("ru-RU")} UZS</div>
                  </div>
                  <button type="button" onClick={async () => { await deleteMasterOffer(o.serviceId); loadAll(); }} className="text-rose-400 font-bold">✕</button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: PROMO CODES */}
      {tab === "promos" && (
        <form onSubmit={onCreatePromo} className="bg-surface border border-gold/25 rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <h3 className="sm:col-span-2 lg:col-span-5 font-bold text-gold text-sm">{txt.promoTitle}</h3>
          <input required value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="VIP20" className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white uppercase" />
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "PERCENT" | "FIXED_UZS")} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
            <option value="PERCENT">%</option>
            <option value="FIXED_UZS">UZS</option>
          </select>
          <input type="number" min={1} value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
          <input type="number" min={1} value={validHours} onChange={(e) => setValidHours(Number(e.target.value))} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
          <button type="submit" className="gold-gradient text-obsidian font-bold rounded-xl py-2">{txt.createPromoBtn}</button>
        </form>
      )}

      {/* TAB 3: ACCOUNT & ESCROW CONTROL */}
      {tab === "account" && (
        <div className="space-y-4 text-xs">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="bg-surface border border-gold/25 rounded-2xl p-4"><div className="text-gray-400">{txt.availableBalance}</div><div className="text-xl font-extrabold text-gold mt-1">{wallet.walletUzs.toLocaleString("ru-RU")} UZS</div></div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4"><div className="text-gray-400">{txt.escrowPending}</div><div className="text-xl font-extrabold text-amber-400 mt-1">{wallet.escrowPendingUzs.toLocaleString("ru-RU")} UZS</div></div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4"><div className="text-gray-400">{txt.totalEarned}</div><div className="text-xl font-extrabold text-emerald-400 mt-1">{wallet.totalEarnedUzs.toLocaleString("ru-RU")} UZS</div></div>
          </div>
          <p className="text-gray-400">{txt.escrowRule}</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
              <label className="block text-gray-300 font-bold">{txt.bankCardLabel}</label>
              <input value={bankInput} onChange={(e) => setBankInput(e.target.value)} placeholder="8600 **** **** 1234" className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
              <button type="button" onClick={async () => { await updateBankAccount(bankInput); setNotice("Account saved!"); loadAll(); }} className="gold-gradient text-obsidian font-bold px-4 py-2 rounded-xl">{txt.saveBankBtn}</button>
            </div>
            <div className="bg-surface border border-white/10 rounded-2xl p-4 space-y-2">
              <label className="block text-gray-300 font-bold">{txt.withdrawBtn}</label>
              <input type="number" min={10000} value={withdrawAmount} onChange={(e) => setWithdrawAmount(Number(e.target.value))} className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
              <button type="button" onClick={async () => { try { await withdrawWallet(withdrawAmount); setNotice("Payout requested!"); loadAll(); } catch (e) { setNotice((e as Error).message); } }} className="bg-emerald-500/20 text-emerald-300 font-bold px-4 py-2 rounded-xl">{txt.withdrawBtn}</button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 40 MB PROOF UPLOAD */}
      {tab === "proofs" && (
        <div className="bg-surface border border-gold/20 rounded-2xl p-5 space-y-3 text-xs">
          <h3 className="font-bold text-gold">{txt.proofTitle}</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <input value={proofOrderId} onChange={(e) => setProofOrderId(e.target.value)} placeholder="Order UUID" className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <select value={proofType} onChange={(e) => setProofType(e.target.value as "PHOTO" | "VIDEO" | "REPORT_TXT")} className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white">
              <option value="PHOTO">PHOTO</option>
              <option value="VIDEO">VIDEO</option>
              <option value="REPORT_TXT">report.txt</option>
            </select>
            <input
              type="file"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f || !proofOrderId) return;
                try {
                  await uploadOrderProof(proofOrderId, proofType, f);
                  setNotice("Proof uploaded!");
                } catch (err) {
                  setNotice((err as Error).message);
                }
              }}
              className="text-gray-300"
            />
          </div>
        </div>
      )}

      {/* TAB 5: SUPPORT CHAT */}
      {tab === "support" && (
        <div className="grid lg:grid-cols-12 gap-4 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createSupportTicket({ channel: "CHAT", category: "ORDER", subject, firstMessage: firstMsg });
              setSubject(""); setFirstMsg(""); setNotice("Ticket sent!"); loadAll();
            }}
            className="lg:col-span-5 bg-surface border border-gold/20 rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-bold text-gold">{txt.supportTitle}</h3>
            <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <textarea required value={firstMsg} onChange={(e) => setFirstMsg(e.target.value)} rows={3} placeholder="Message" className="w-full bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="w-full gold-gradient text-obsidian font-bold py-2 rounded-xl">{txt.send}</button>
          </form>
          <div className="lg:col-span-7 bg-surface border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              {tickets.map((tk) => (
                <button key={tk.id} type="button" onClick={() => { setActiveTicket(tk); getTicketMessages(tk.id).then(setTicketMsgs).catch(() => {}); }} className={`px-3 py-1.5 rounded-xl border ${activeTicket?.id === tk.id ? "border-gold text-gold" : "border-white/10 text-gray-300"}`}>
                  {tk.ticketCode} ({tk.status})
                </button>
              ))}
            </div>
            {activeTicket && (
              <>
                <div className="h-40 overflow-y-auto bg-obsidian rounded-xl p-3 space-y-2">
                  {ticketMsgs.map((m) => <div key={m.id} className="bg-surfaceLight rounded-lg px-3 py-1.5 text-gray-200">{m.body}</div>)}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!reply.trim()) return;
                    await sendTicketMessage(activeTicket.id, reply.trim());
                    setReply("");
                    getTicketMessages(activeTicket.id).then(setTicketMsgs).catch(() => {});
                  }}
                  className="flex gap-2"
                >
                  <input value={reply} onChange={(e) => setReply(e.target.value)} className="flex-1 bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-white" />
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
