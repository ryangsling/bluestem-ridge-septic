import { Mic, Phone } from "lucide-react";
import Link from "next/link";

import { AskButton } from "@/components/assistant/AskButton";
import { BookingWidget } from "@/components/BookingWidget";
import { buttonClasses } from "@/components/button-styles";
import { FaqList } from "@/components/FaqList";
import { ServiceList } from "@/components/ServiceList";
import { TankHero } from "@/components/tank/TankHero";
import { ZipChecker } from "@/components/ZipChecker";
import { business } from "@/config/business";

const { booking, services, servicesSection, emergency, promise, serviceArea, coverage, faqSection, faqs, contact, cta, demo } = business;

function BusinessDetails() {
  const { name, demo, seo, hours, serviceArea, services, contact } = business;
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name,
    url: seo.siteUrl,
    description: `${demo.label}. ${demo.banner} ${business.description}`,
    telephone: contact.phoneHref.slice(4),
    areaServed: serviceArea.towns.map((town) => ({ "@type": "City", name: town })),
    openingHoursSpecification: hours.flatMap((entry) =>
      "schema" in entry ? [{ "@type": "OpeningHoursSpecification", ...entry.schema }] : [],
    ),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: business.footer.servicesHeading,
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: service.name },
      })),
    },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

function Emergency() {
  return (
    <section className="bg-deep text-paper">
      <div className="container-site pt-14 pb-16 lg:pt-20 lg:pb-28">
        <div className="lg:grid lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-14">
          <h2 className="type-h2">{emergency.heading}</h2>
          <p className="mt-4 text-lg lg:mt-0 lg:text-xl">{emergency.text}</p>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={contact.phoneHref} className={buttonClasses("main")}>
            <Phone aria-hidden="true" className="size-5" />
            {contact.phoneDisplay}
          </a>
          <AskButton variant="light" mode="call">
            <Mic aria-hidden="true" className="size-5" />
            {cta.talk}
          </AskButton>
        </div>
        <p className="type-small mt-4 max-w-[60ch] text-paper/80">{demo.phoneNote}</p>
        <ol className="mt-12 grid gap-7 lg:mt-20 lg:grid-cols-3 lg:gap-10">
          {emergency.steps.map((step, index) => (
            <li key={step.title} className="border-t border-paper/25 pt-4">
              <h3 className="type-h3 lg:text-2xl">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-2 max-w-[42ch] text-paper/80">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Promise() {
  return (
    <section className="section-y">
      <div className="container-site">
        <p className="max-w-[24ch] text-[2.125rem] leading-[1.08] font-medium tracking-[-0.04em] sm:max-w-[30ch] lg:max-w-[28ch] lg:text-[4rem] lg:leading-[1.03]">
          {promise.text}
        </p>
        <ul className="mt-12 grid gap-7 lg:mt-20 lg:grid-cols-3 lg:gap-10">
          {promise.points.map((point) => (
            <li key={point.title} className="border-t border-ink pt-4">
              <h3 className="type-h3 lg:text-2xl">{point.title}</h3>
              <p className="mt-2 max-w-[42ch] text-muted-foreground">{point.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="section-y bg-mist">
      <div className="container-site">
        <h2 className="type-h2">{servicesSection.heading}</h2>
        <p className="mt-3 text-lg">{servicesSection.text}</p>
        <div className="mt-8 lg:mt-14">
          <ServiceList />
        </div>
      </div>
    </section>
  );
}

function Trust() {
  return (
    <div className="container-site pb-14 lg:pb-24">
      <ul className="grid gap-4 sm:grid-cols-3">
        {business.trust.map((label) => (
          <li key={label} className="grid min-h-24 place-items-center rounded-2xl border border-dashed border-muted-foreground px-5 py-5 text-center font-medium">
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Booking() {
  return (
    <section id={booking.anchor} className="section-y bg-ink text-paper">
      <div className="container-site grid gap-8 lg:grid-cols-[4fr_8fr] lg:gap-14">
        <div>
          <h2 className="type-h2">{booking.heading}</h2>
          <p className="mt-3 text-lg">{booking.text}</p>
          <div className="mt-6 hidden flex-wrap gap-3 lg:flex">
            <AskButton variant="light">{cta.ask}</AskButton>
            <AskButton variant="light" mode="call">
              {cta.talk}
            </AskButton>
          </div>
        </div>
        <BookingWidget config={booking} services={services.map((service) => service.name)} />
      </div>
    </section>
  );
}

function Area() {
  return (
    <section id="area" className="section-y">
      <div className="container-site grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
        <div>
          <h2 className="type-h2">{serviceArea.heading}</h2>
          <p className="mt-3 text-lg">{serviceArea.text}</p>
          <div className="mt-8">
            <ZipChecker config={coverage} />
          </div>
        </div>
        <ul className="grid grid-cols-2 content-start gap-x-6 lg:gap-x-10">
          {serviceArea.towns.map((town) => (
            <li key={town} className="border-t border-border py-3 text-xl leading-tight font-medium tracking-[-0.035em] lg:py-5 lg:text-[2rem]">
              {town === business.comfort.town ? (
                <Link href={business.comfort.href} className="underline decoration-1 underline-offset-4">{town}</Link>
              ) : town}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section id="questions" className="section-y bg-mist">
      <div className="container-site grid gap-8 lg:grid-cols-[4fr_8fr] lg:gap-14">
        <h2 className="type-h2">{faqSection.heading}</h2>
        <FaqList items={faqs} />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <BusinessDetails />
      <TankHero />
      <Emergency />
      <Promise />
      <Trust />
      <Services />
      <Booking />
      <Area />
      <Questions />
    </>
  );
}
