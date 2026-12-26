import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AskButton } from "@/components/assistant/AskButton";
import { BookButton } from "@/components/BookButton";
import { linkClass } from "@/components/button-styles";
import { FaqList } from "@/components/FaqList";
import { business, type Service } from "@/config/business";

const services: readonly Service[] = business.services;
const { servicePage, booking, cta } = business;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

async function findService(params: PageProps<"/services/[slug]">["params"]) {
  const { slug } = await params;
  return services.find((service) => service.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = await findService(params);
  return service ? { title: service.name, description: `${service.summary} ${service.price}.` } : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const service = await findService(params);
  if (!service) notFound();

  return (
    <>
      <section className="bg-deep text-paper">
        <div className="container-site pt-28 pb-12 lg:pt-40 lg:pb-20">
          <Link href="/#services" className={linkClass}>
            {servicePage.back}
          </Link>
          <h1 className="type-display mt-6">{service.name}</h1>
          <p className="mt-4 max-w-[55ch] text-lg lg:text-xl">{service.description}</p>
          <p className="mt-8 text-3xl font-medium tracking-[-0.035em] tabular-nums">{service.price}</p>
          <p>{service.duration}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BookButton service={service.name}>{booking.heading}</BookButton>
            <AskButton variant="light">{cta.ask}</AskButton>
          </div>
        </div>
      </section>
      <section className="section-y">
        <div className="container-site grid gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="type-h2">{servicePage.includesHeading}</h2>
            <ul className="mt-6 border-t border-border">
              {service.includes.map((item) => (
                <li key={item} className="border-b border-border py-3 text-lg">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="type-h2">{servicePage.faqHeading}</h2>
            <div className="mt-6">
              <FaqList items={service.faqs} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
