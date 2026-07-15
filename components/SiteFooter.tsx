import Link from "next/link";

const footerLinks = [
  { href: "/", label: "ホーム" },
  { href: "/#sdgs", label: "SDGs 11とは" },
  { href: "/#interviews", label: "聞き取り" },
  { href: "/#statistics", label: "調査データ" },
  { href: "/shelters", label: "近くの避難所を探す" },
  { href: "/#guide", label: "防災ガイド" }
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-mark">24</span>
          <div>
            <strong>理想の街への第一歩</strong>
            <p>京都・大阪・神戸の暮らしと防災を調べる、SDGs 11学習プロジェクト</p>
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
