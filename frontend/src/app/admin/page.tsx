"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminRedirectPage() {
  const router = useRouter();
  useEffect(() => { router.replace("/profile"); }, [router]);
  return <div className="text-sm text-gray-400">Loading EST-ERA Console...</div>;
}
