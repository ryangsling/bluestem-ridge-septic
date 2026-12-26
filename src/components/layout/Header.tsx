import Link from "next/link";
import { Phone } from "lucide-react";

import { BookButton } from "@/components/BookButton";
import { business } from "@/config/business";

/** Three blades of bluestem on the ground line. */
export function Logo() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2 leading-none">
      <svg viewBox="0 0 34 34" aria-hidden="true" className="size-8" fill="none" strokeLinecap="round">
        <path d="M17 27C17 17 17 11 19 4M13 27C12 20 10 15 5 11M21 27C22 21 25 17 30 14" strokeWidth="2.5" stroke="currentColor" />
        <path d="M3 29.5H31" strokeWidth="3" className="stroke-lamp" />
      </svg>
      <span className="text-lg font-medium tracking-[-0.03em] lg:text-xl">{business.name}</span>
    </Link>
  );
}

export function DemoBanner() {
  const { demo } = business;
  return (
    <aside aria-label={demo.label} className="bg-lamp text-ink">
      <p className="container-site type-small py-1.5">
        <strong className="font-semibold">{demo.label}.</strong> {demo.banner}{" "}
        <a href={demo.link.href} className="font-semibold whitespace-nowrap underline underline-offset-4">
          {demo.link.text}
        </a>
      </p>
    </aside>
  );
}

/** Floats over the page: every page starts with a dark section behind it. */
export function Header() {
  const { nav, cta, contact, demo } = business;
  return (
    <header className="sticky top-3 z-40 -mb-[4.25rem] px-3 pt-3 lg:px-8">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 rounded-full bg-deep/85 pr-2 pl-4 text-paper backdrop-blur-md lg:pl-5">
        <Logo />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-8">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center underline-offset-8 hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4">
          <a
            href={contact.phoneHref}
            aria-label={`${cta.call} ${demo.phoneLabel} ${contact.phoneDisplay}`}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full tabular-nums underline-offset-4 hover:underline"
          >
            <Phone aria-hidden="true" className="size-5" />
            <span className="hidden sm:inline">
              {demo.phoneLabel} {contact.phoneDisplay}
            </span>
          </a>
          <BookButton className="hidden min-h-10 lg:inline-flex">{cta.book}</BookButton>
        </div>
      </div>
    </header>
  );
}
