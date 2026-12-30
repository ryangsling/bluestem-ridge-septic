import Link from "next/link";

import { AskButton } from "@/components/assistant/AskButton";
import { BookButton } from "@/components/BookButton";
import { business } from "@/config/business";

const link = "inline-flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-9";

export function Footer() {
  const { footer, closing, contact, cta, hours, services, serviceArea } = business;
  return (
    // Bottom padding on phones clears the action bar.
    <footer className="overflow-hidden bg-deep pb-24 text-paper md:pb-0">
      <div className="container-site pt-16 lg:pt-28">
        <h2 className="type-display">{closing.heading}</h2>
        <p className="mt-4 text-lg lg:text-2xl">{closing.text}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <BookButton>{cta.book}</BookButton>
          <AskButton variant="light">{cta.ask}</AskButton>
        </div>

        <div className="mt-16 grid gap-10 border-t border-paper/20 pt-10 sm:grid-cols-2 lg:mt-24 lg:grid-cols-3">
          <div>
            <h3 className="type-h3">{footer.contactHeading}</h3>
            <a href={contact.phoneHref} className="mt-3 inline-flex min-h-11 items-center text-2xl font-medium tracking-[-0.03em] tabular-nums underline-offset-4 hover:underline">
              {contact.phoneDisplay}
            </a>
            <p className="type-small max-w-xs text-paper/80">{business.demo.phoneNote}</p>
            <dl className="mt-4 max-w-xs">
              {hours.map((entry) => (
                <div key={entry.days} className="flex justify-between gap-4 py-1">
                  <dt>{entry.days}</dt>
                  <dd className="tabular-nums">{entry.hours}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 max-w-xs">{business.hoursNote}</p>
          </div>
          <div>
            <h3 className="type-h3">{footer.servicesHeading}</h3>
            <ul className="mt-3">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href={`/services/${service.slug}`} className={link}>
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="type-h3">{footer.areaHeading}</h3>
            <ul className="mt-3 grid grid-cols-2 gap-y-2">
              {serviceArea.towns.map((town) => (
                <li key={town}>{town}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-x-6 gap-y-2">
          <a href={business.demo.link.href} className="underline underline-offset-4">
            {footer.rights}
          </a>
          <Link href={business.privacy.href} className="underline underline-offset-4">
            {business.privacy.title}
          </Link>
        </div>
      </div>
      {/* The name, set as wide as the page and cut by the bottom edge. */}
      <p aria-hidden="true" className="mt-8 -mb-[0.24em] text-center text-[14.6vw] leading-none font-medium tracking-[-0.06em] whitespace-nowrap select-none">
        {business.shortName}
      </p>
    </footer>
  );
}
