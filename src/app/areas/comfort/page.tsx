import type { Metadata } from "next";
import Link from "next/link";

import { buttonClasses } from "@/components/button-styles";
import { business } from "@/config/business";

const { comfort, booking, cta, demo } = business;

export const metadata: Metadata = { title: comfort.title, description: comfort.intro };

export default function ComfortPage() {
  return (
    <>
      <section className="bg-deep pt-28 pb-12 text-paper lg:pt-36 lg:pb-20">
        <div className="container-site">
          <p className="mb-3 font-semibold">{demo.label}</p>
          <h1 className="type-display">{comfort.title}</h1>
          <p className="mt-5 max-w-[55ch] text-lg lg:text-xl">{comfort.intro}</p>
          <Link href={`/#${booking.anchor}`} className={buttonClasses("main", "mt-6")}>{cta.book}</Link>
        </div>
      </section>
      <section className="section-y">
        <div className="container-site grid gap-8 sm:grid-cols-2 lg:gap-14">
          {comfort.sections.map(({ heading, text }) => (
            <div key={heading} className="border-t border-border pt-4">
              <h2 className="type-h3">{heading}</h2>
              <p className="mt-3 max-w-[50ch]">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
