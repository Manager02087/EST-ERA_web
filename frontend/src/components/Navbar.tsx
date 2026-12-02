"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { getMe, UserProfile } from "@/lib/api";
import { Lang, useI18n } from "@/lib/i18n";

export function Navbar() {
  const { lang, setLang, t } = useI18n();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("estera_jwt") : null;
    if (token) {
      getMe().then(setUser).catch(() => setUser(null));
    }
  }, []);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    router.push(search.trim() ? `/?q=${encodeURIComponent(search.trim())}` : "/");
  }

  return (
    <header className="sticky top-0 z-40 bg-obsidian/95 backdrop-blur-md border-b border-gold/20">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand + 1. Xizmatlar */}
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/brand/favicon-64.png" alt="EST-ERA" className="w-9 h-9 rounded-xl border border-gold/40" />
            <div>
              <div className="font-extrabold text-gold tracking-wide leading-none">EST-ERA</div>
              <div className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">{t("brandSub")}</div>
            </div>
          </Link>
          <Link href="/" className="hidden sm:inline-block px-3 py-1.5 rounded-xl text-xs font-bold text-gray-200 hover:text-gold hover:bg-white/5 transition">
            {t("navServices")}
          </Link>
        </div>

        {/* 2. Qidiruv funksiyasi */}
        <form onSubmit={onSearch} className="flex-1 min-w-[180px] max-w-md">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("navSearchPlaceholder")}
            className="w-full bg-surface border border-white/15 focus:border-gold rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:outline-none transition"
          />
        </form>

        {/* 3. Tillar (UZ/RU/EN) + 4. Profil */}
        <div className="flex items-center gap-2">
          <div className="flex bg-surface border border-white/10 rounded-xl p-0.5">
            {(["uz", "ru", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold uppercase transition ${
                  lang === l ? "gold-gradient text-obsidian" : "text-gray-400 hover:text-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {user ? (
            <Link
              href="/profile"
              className="px-3.5 py-2 rounded-xl gold-gradient text-obsidian text-xs font-extrabold flex items-center gap-1.5"
            >
              <span>{user.fullName.split(" ")[0]}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-obsidian/20">{user.role}</span>
            </Link>
          ) : (
            <Link href="/auth" className="px-3.5 py-2 rounded-xl gold-gradient text-obsidian text-xs font-extrabold">
              {t("navLogin")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
