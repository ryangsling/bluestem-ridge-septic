import type { Metadata } from "next";

import { business } from "@/config/business";

const { privacy } = business;

export const metadata: Metadata = { title: privacy.title };

export default function PrivacyPage() {
  return (
    <>
      <section className="bg-deep pt-28 pb-12 text-paper lg:pt-36 lg:pb-20">
        <div className="container-site">
          <h1 className="type-display">{privacy.heading}</h1>
          <p className="mt-5 max-w-[55ch] text-lg">{privacy.draft}</p>
        </div>
      </section>
      <div className="section-y container-site">
        <div className="grid max-w-[70ch] gap-8">
          <p>{privacy.intro}</p>
          {privacy.sections.map(({ heading, text }) => (
            <section key={heading}>
              <h2 className="type-h3">{heading}</h2>
              <p className="mt-2">{text}</p>
            </section>
          ))}
          <p>{privacy.updated}</p>
        </div>
      </div>
    </>
  );
}
