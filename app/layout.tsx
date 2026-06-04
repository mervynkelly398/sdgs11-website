import type { Metadata } from "next";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "理想の街への第一歩",
  description: "SDGs 11をテーマに、持続可能な街づくりと近くの避難所を探すウェブサイトです。"
};

const navItems = [
  { href: "/", label: "ホーム" },
  { href: "/#sdgs", label: "SDGs 11とは" },
  { href: "/#interviews", label: "インタビュー" },
  { href: "/#statistics", label: "統計データ" },
  { href: "/#ideal-city", label: "理想の街" },
  { href: "/shelters", label: "近くの避難所を探す" },
  { href: "/#guide", label: "防災ガイド" },
  { href: "/#contact", label: "お問い合わせ" }
];

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <header className="site-header">
          <Link className="brand" href="/" aria-label="ホームへ移動">
            <span className="brand-mark">11</span>
            <span>
              <strong>理想の街への第一歩</strong>
              <small>住み続けられるまちづくりを</small>
            </span>
          </Link>
          <nav className="site-nav" aria-label="主要メニュー">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        {children}
        <footer className="site-footer">
          <p>理想の街への第一歩｜SDGs 11 学習プロジェクト</p>
        </footer>
      </body>
    </html>
  );
}
