import type { Metadata } from "next";
import { I18nProvider } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "EST-ERA — 24/7 VIP Service Marketplace (UZ / RU / EN)",
  description: "Toshkent bo'ylab 20 ta xizmat, 3 bosqichli Escrow himoyasi va 24/7 uzluksiz web + mobil ekotizim.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className="dark">
      <body className="min-h-screen flex flex-col bg-obsidian text-gray-100 antialiased">
        <I18nProvider>
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">{children}</main>
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
