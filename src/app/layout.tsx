import type { Metadata } from "next";
import localFont from "next/font/local";

import { Assistant } from "@/components/assistant/Assistant";
import { ActionBar } from "@/components/layout/ActionBar";
import { Footer } from "@/components/layout/Footer";
import { DemoBanner, Header } from "@/components/layout/Header";
import { business } from "@/config/business";
import "./globals.css";

const hanken = localFont({
  src: "./fonts/hanken-grotesk-latin-wght-normal.woff2",
  variable: "--font-hanken",
  weight: "100 900",
  display: "swap",
});

const { seo, description } = business;

export const metadata: Metadata = {
  metadataBase: new URL(seo.siteUrl),
  title: { default: seo.title, template: seo.titleTemplate },
  description,
  openGraph: {
    type: "website",
    siteName: business.name,
    title: seo.title,
    description,
    images: [{ ...seo.shareImage, alt: `${business.hero.heading} ${seo.shareLabel}` }],
  },
  // A made-up company must not turn up when someone searches for a real one.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-paper focus:px-4 focus:py-3 focus:font-medium">
          Skip to content
        </a>
        <DemoBanner />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <ActionBar />
        <Assistant />
      </body>
    </html>
  );
}
