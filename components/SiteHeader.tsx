"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MapPinIcon } from "./Icons";

const navItems = [
  { href: "/", label: "ホーム", sectionId: "home" },
  { href: "/#sdgs", label: "SDGs 11とは", sectionId: "sdgs" },
  { href: "/#interviews", label: "インタビュー", sectionId: "interviews" },
  { href: "/#statistics", label: "統計データ", sectionId: "statistics" },
  { href: "/#ideal-city", label: "理想の街", sectionId: "ideal-city" },
  { href: "/shelters", label: "近くの避難所を探す", sectionId: "shelters", cta: true },
  { href: "/#guide", label: "防災ガイド", sectionId: "guide" },
  { href: "/#contact", label: "お問い合わせ", sectionId: "contact" }
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(pathname === "/shelters" ? "shelters" : "home");

  const homeSectionIds = useMemo(() => navItems.filter((item) => item.href.startsWith("/#") || item.href === "/").map((item) => item.sectionId), []);

  useEffect(() => {
    setIsOpen(false);
    setActiveSection(pathname === "/shelters" ? "shelters" : "home");
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("nav-lock", isOpen);
    return () => document.body.classList.remove("nav-lock");
  }, [isOpen]);

  useEffect(() => {
    if (pathname !== "/") return;

    const sections = homeSectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.16, 0.32, 0.56]
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [homeSectionIds, pathname]);

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="ホームへ移動" onClick={() => setIsOpen(false)}>
        <span className="brand-mark">11</span>
        <span>
          <strong>理想の街への第一歩</strong>
          <small>住み続けられるまちづくりを</small>
        </span>
      </Link>
      <button
        className={`menu-toggle${isOpen ? " is-open" : ""}`}
        type="button"
        aria-label={isOpen ? "メニューを閉じる" : "メニューを開く"}
        aria-expanded={isOpen}
        aria-controls="site-nav"
        onClick={() => setIsOpen((value) => !value)}
      >
        <span />
        <span />
        <span />
      </button>
      <nav id="site-nav" className={`site-nav${isOpen ? " is-open" : ""}`} aria-label="主要メニュー">
        {navItems.map((item) => {
          const isActive = item.sectionId === activeSection;
          return (
            <Link
              className={`${isActive ? "is-active" : ""}${item.cta ? " nav-cta" : ""}`}
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
            >
              {item.cta ? <MapPinIcon className="nav-icon" /> : null}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
