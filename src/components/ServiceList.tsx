"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Accordion } from "radix-ui";

import { BookButton } from "@/components/BookButton";
import { buttonClasses } from "@/components/button-styles";
import { business } from "@/config/business";

const { services, servicesSection, servicePage, booking } = business;

/** One row per service with its price. The open row shows the rest. */
export function ServiceList() {
  return (
    <Accordion.Root type="single" collapsible defaultValue={services[0].slug} className="grid gap-2">
      {services.map((service) => (
        <Accordion.Item
          key={service.slug}
          value={service.slug}
          className="group rounded-3xl bg-paper transition-colors duration-200 data-[state=open]:bg-ink data-[state=open]:text-paper"
        >
          <Accordion.Header>
            <Accordion.Trigger className="grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 rounded-3xl px-5 py-5 text-left lg:grid-cols-[1fr_17rem_auto] lg:px-8 lg:py-6">
              <span className="text-[1.625rem] leading-tight font-medium tracking-[-0.035em] lg:text-[2rem]">{service.name}</span>
              <span className="text-lg tabular-nums max-lg:col-start-1">
                <span className="sr-only">{servicesSection.priceHeading}: </span>
                {service.price}
              </span>
              <Plus
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-7 transition-transform duration-200 group-data-[state=open]:rotate-45 max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1"
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-closed:animate-accordion-up data-open:animate-accordion-down">
            <div className="grid gap-8 px-5 pt-2 pb-7 lg:grid-cols-[1fr_24rem] lg:gap-14 lg:px-8 lg:pb-9">
              <div className="flex flex-col items-start">
                <p className="max-w-[52ch] text-lg">{service.description}</p>
                <div className="mt-6 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
                  <BookButton service={service.name}>{booking.heading}</BookButton>
                  <Link href={`/services/${service.slug}`} className={buttonClasses("light")}>
                    {servicesSection.details}
                    <span className="sr-only">: {service.name}</span>
                  </Link>
                </div>
              </div>
              <div>
                <p className="font-medium">{servicePage.includesHeading}</p>
                <ul className="mt-2">
                  {service.includes.map((item) => (
                    <li key={item} className="border-t border-paper/20 py-2">{item}</li>
                  ))}
                  <li className="flex justify-between gap-4 border-t border-paper/20 py-2">
                    <span>{servicesSection.timeHeading}</span>
                    <span>{service.duration}</span>
                  </li>
                </ul>
              </div>
            </div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
