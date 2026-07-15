import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "理想の街への第一歩",
  description: "京都・大阪・神戸の暮らしと防災を調べ、近くの避難所を確認できるSDGs 11学習プロジェクトです。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
