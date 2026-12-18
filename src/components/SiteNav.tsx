"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

// `suffix` : fin du libellé, masquée sur téléphone faute de place.
type Tab = { label: string; suffix?: string; href: string };

const TABS: Tab[] = [
  { label: "Accueil", href: "/" },
  { label: "Certification", href: "/certification" },
  { label: "Catalogue", suffix: " IT Masterclass", href: "/catalogue" },
  { label: "Partenaire", href: "/partenaire" },
];

const MEMBER_HREF = "/connexion";

export function SiteNav() {
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href;

  return (
    <header className="sticky top-0 z-40 h-26 border-b md:h-16 border-slate-200/70 bg-white">
      <nav
        aria-label="Navigation principale"
        className="mx-auto flex h-full max-w-6xl flex-wrap content-center items-center justify-between gap-x-4 gap-y-2 px-5 sm:px-8"
      >
        <Link href="/" aria-label="Box.academy — Accueil">
          <Logo />
        </Link>

        <ul className="order-last flex w-full items-center justify-between md:order-none md:w-auto md:gap-2">
          {TABS.map((tab) => {
            const active = isActive(tab.href);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-block rounded-full px-2.5 py-1.5 text-sm font-medium transition sm:px-4 md:py-2 ${
                    active
                      ? "bg-brand-50 text-brand-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                  }`}
                >
                  {tab.label}
                  {tab.suffix && <span className="hidden md:inline">{tab.suffix}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        <Link
          href={MEMBER_HREF}
          aria-label="Connexion — espace membre"
          title="Espace membre"
          className="text-brand-600 transition hover:text-brand-700"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="10" r="3.2" />
            <path d="M6.5 18.5a6 6 0 0 1 11 0" />
          </svg>
        </Link>
      </nav>
    </header>
  );
}
