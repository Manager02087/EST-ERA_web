"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMe, UserProfile } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { ClientCabinet } from "@/components/ClientCabinet";
import { MasterCabinet } from "@/components/MasterCabinet";
import { SupportPortal } from "@/components/SupportPortal";
import { AdminPortal } from "@/components/AdminPortal";
import { SuperAdminPortal } from "@/components/SuperAdminPortal";

export default function ProfilePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    getMe()
      .then(setUser)
      .catch(() => router.push("/auth"));
  }, [router]);

  function onLogout() {
    localStorage.removeItem("estera_jwt");
    router.push("/auth");
    router.refresh();
  }

  if (!user) return <div className="text-sm text-gray-400">{t("authLoading")}</div>;

  const isSupport = user.role.startsWith("SUPPORT_");
  const isAdmin = user.role.startsWith("ADMIN_");
  const isSuper = user.role === "SUPER_ADMIN";

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-gold/25 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-gold font-bold px-2.5 py-0.5 rounded-lg bg-gold/10">{user.role}</span>
          <h1 className="text-2xl font-extrabold text-white mt-1">{user.fullName}</h1>
          <p className="text-xs text-gray-400">{user.phone}</p>
        </div>
        <button type="button" onClick={onLogout} className="px-4 py-2 rounded-xl border border-rose-500/40 text-rose-300 text-xs font-bold">
          {t("logout")}
        </button>
      </div>

      {user.role === "CLIENT" && <ClientCabinet user={user} />}
      {user.role === "MASTER" && <MasterCabinet user={user} />}
      {isSupport && <SupportPortal />}
      {isAdmin && <AdminPortal />}
      {isSuper && <SuperAdminPortal />}
    </div>
  );
}
