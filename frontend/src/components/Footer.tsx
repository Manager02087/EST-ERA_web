"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-white/10 bg-[#08090C] py-6 text-xs text-gray-400">
      <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3">
        <span>{t("footerCopy")}</span>
        <div className="flex gap-4">
          <Link href="/legal" className="hover:text-gold transition">{t("footerLegal")}</Link>
          <Link href="/profile" className="hover:text-gold transition">{t("navProfile")}</Link>
        </div>
      </div>
    </footer>
  );
}
