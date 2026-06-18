import Link from "next/link";

const footerLinks = [
  { href: "/", label: "ホーム" },
  { href: "/#sdgs", label: "SDGs 11とは" },
  { href: "/#statistics", label: "統計データ" },
  { href: "/shelters", label: "近くの避難所を探す" },
  { href: "/#guide", label: "防災ガイド" }
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-mark">11</span>
          <div>
            <strong>理想の街への第一歩</strong>
            <p>SDGs 11「住み続けられるまちづくりを」について考える学習プロジェクト</p>
          </div>
        </div>
        <nav className="footer-nav" aria-label="フッターメニュー">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <a className="back-to-top" href="#" aria-label="ページ上部へ戻る">
          ↑
        </a>
      </div>
      <p className="copyright">© 2026 理想の街への第一歩</p>
    </footer>
  );
}
