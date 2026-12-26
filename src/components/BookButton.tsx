"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { buttonClasses, type ButtonVariant } from "@/components/button-styles";
import { business } from "@/config/business";
import { setBookingPrefill, type BookingPrefill } from "@/lib/booking/prefill";

/** Goes to the booking form on the home page, with the service filled in. */
export function BookButton({
  service,
  address,
  variant,
  className,
  children,
}: BookingPrefill & { variant?: ButtonVariant; className?: string; children: ReactNode }) {
  return (
    <Link
      href={`/#${business.booking.anchor}`}
      onClick={() => {
        if (service || address) setBookingPrefill({ service, address });
      }}
      className={buttonClasses(variant, className)}
    >
      {children}
    </Link>
  );
}
