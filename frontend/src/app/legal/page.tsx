"use client";

import { useI18n } from "@/lib/i18n";

export default function LegalPage() {
  const { lang } = useI18n();
  return (
    <div className="max-w-3xl space-y-6 text-sm text-gray-300">
      <h1 className="text-2xl font-extrabold text-gold">
        {lang === "uz" ? "EST-ERA Yuridik Hujjatlar va Escrow Qoidalari" : lang === "ru" ? "Юридические документы и правила Escrow EST-ERA" : "EST-ERA Legal Documents & Escrow Policy"}
      </h1>
      <section className="bg-surface border border-white/10 rounded-2xl p-5 space-y-2">
        <h2 className="text-base font-bold text-white">1. 3-Stage Escrow (2% / 98%)</h2>
        <p>
          {lang === "uz"
            ? "Har bir buyurtma summasi xavfsiz Escrow hisobida muzlatiladi. Usta 40 MB gacha foto/video va report.txt yuklab, ikki tomonlama tasdiqlash bajarilgach 98% ustaga, 2% EST-ERA platformasiga o'tadi."
            : lang === "ru"
            ? "Сумма заказа замораживается на защищённом Escrow-счёте. После загрузки отчёта до 40 МБ (фото/видео/report.txt) и двустороннего подтверждения 98% переводится мастеру, 2% — платформе EST-ERA."
            : "Every order amount is held in Escrow. Once the Master uploads up to 40 MB of proof (photo/video/report.txt) and both parties confirm, 98% is released to the Master and 2% to EST-ERA."}
        </p>
      </section>
      <section className="bg-surface border border-white/10 rounded-2xl p-5 space-y-2">
        <h2 className="text-base font-bold text-white">2. GPS Haversine Cancellation Policy</h2>
        <p>
          {lang === "uz"
            ? "Usta yo'lga chiqishidan oldin bekor qilinsa — mijozga 100% qaytariladi. Usta yo'lda bo'lsa, GPS masofasiga qarab mijozga 50%–70% qaytariladi, ustaga 30%–50% kompensatsiya beriladi."
            : lang === "ru"
            ? "При отмене до выезда мастера возвращается 100%. Если мастер в пути, по GPS-дистанции Haversine клиенту возвращается 50%–70%, а мастеру компенсируется 30%–50%."
            : "Cancelling before the Master departs refunds 100% to the Client. While en route, Haversine GPS distance splits 50%–70% refund to Client and 30%–50% compensation to Master."}
        </p>
      </section>
    </div>
  );
}
