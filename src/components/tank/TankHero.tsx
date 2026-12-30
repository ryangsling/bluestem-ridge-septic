"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { AskButton } from "@/components/assistant/AskButton";
import { BookButton } from "@/components/BookButton";
import { inputClass } from "@/components/button-styles";
import { TankDrawing } from "@/components/tank/TankDrawing";
import { business } from "@/config/business";
import { fill } from "@/lib/template";
import { cn } from "@/lib/utils";
import truck from "../../../public/hill-country-pump-truck.webp";

const { hero, tankFill, pricing, cta, emergency } = business;

const toneClass = { ok: "bg-leaf", due: "bg-lamp", late: "bg-alarm", risk: "bg-alarm" } as const;

function yearsLabel(years: number): string {
  if (years === 0) return hero.yearsNow;
  if (years === 1) return hero.yearsOne;
  return fill(years === hero.maxYears ? hero.yearsMax : hero.yearsMany, { years });
}

/** The hero: drag to your last pump-out, watch the tank fill. */
export function TankHero() {
  const id = useId();
  const [years, setYears] = useState(4);
  const [people, setPeople] = useState<string>("3-4");

  const rate = tankFill.people.find((entry) => entry.key === people)?.rate ?? 1;
  const score = years * rate;
  const level = tankFill.levels.find((entry) => score < entry.below) ?? tankFill.levels[tankFill.levels.length - 1];

  return (
    // --ground is how much of the drawing sits above the ground line. The photo
    // reaches down to that line; below it is soil.
    <section className="grid bg-deep text-paper [--drawing:15.5rem] [--ground:calc(var(--drawing)*0.2744)] [--lift:0rem] lg:grid-cols-[minmax(2rem,1fr)_minmax(0,46rem)_minmax(0,30rem)_minmax(2rem,1fr)] lg:[--drawing:25rem] lg:[--lift:7rem]">
      <div className="relative col-span-full row-start-1 mb-[calc(var(--lift)-var(--ground))] overflow-hidden">
        <Image src={truck} alt="" fill preload sizes="100vw" placeholder="blur" className="object-cover object-[63%_60%] lg:object-[center_59%]" />
        <div className="absolute inset-0 bg-linear-to-b from-deep/80 via-deep/65 to-deep/30 lg:bg-linear-to-r lg:from-deep/90 lg:via-deep/50 lg:to-deep/25" />
      </div>

      <div className="relative row-start-1 px-5 pt-24 pb-6 max-lg:col-start-1 lg:col-start-2 lg:self-center lg:px-0 lg:pt-24 lg:pr-16 lg:pb-32">
        <p className="mb-3 max-w-[32ch] font-semibold text-paper lg:mb-4 lg:max-w-none lg:text-lg">{hero.serviceLine}</p>
        <h1 className="type-display">{hero.heading}</h1>
        <p className="mt-4 max-w-[34ch] text-lg leading-snug lg:mt-7 lg:text-2xl">{hero.text}</p>
      </div>

      <div className="relative h-(--drawing) overflow-hidden lg:col-span-full lg:row-start-2 lg:-mt-(--lift)">
        <TankDrawing
          level={Math.min(score / 10, 1)}
          backingUp={level.tone === "risk"}
          label={fill(hero.diagramLabel, { status: `${level.title}.` })}
        />
      </div>

      <div className="rounded-t-3xl bg-paper px-5 pt-5 pb-7 text-ink lg:relative lg:z-10 lg:col-start-3 lg:row-start-1 lg:mt-26 lg:mb-10 lg:self-end lg:rounded-3xl lg:p-7">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor={`${id}-years`} className="font-medium">
            {hero.sliderLabel}
          </label>
          <output htmlFor={`${id}-years`} className="type-h3 tabular-nums">
            {yearsLabel(years)}
          </output>
        </div>
        <input
          id={`${id}-years`}
          type="range"
          min={0}
          max={hero.maxYears}
          step={1}
          value={years}
          aria-valuetext={yearsLabel(years)}
          onChange={(event) => setYears(Number(event.target.value))}
          className="tank-slider"
        />

        <div aria-live="polite">
          <p className="type-h3 flex items-center gap-2">
            <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", toneClass[level.tone])} />
            {level.title}
          </p>
          <div className="mt-1 flex items-end justify-between gap-4">
            <p className="type-small text-muted-foreground">{level.text}</p>
            <p className="shrink-0 text-right">
              <span className="type-small block text-muted-foreground">{hero.priceLabel}</span>
              <span className="text-[1.75rem] leading-none font-medium tracking-[-0.03em] tabular-nums">
                {pricing.pumpOut}
              </span>
            </p>
          </div>
        </div>

        <label htmlFor={`${id}-people`} className="mt-5 flex items-center justify-between gap-4 font-medium">
          {hero.peopleLabel}
          <select
            id={`${id}-people`}
            value={people}
            onChange={(event) => setPeople(event.target.value)}
            className={cn(inputClass, "w-36")}
          >
            {tankFill.people.map((entry) => (
              <option key={entry.key} value={entry.key}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <BookButton>{cta.book}</BookButton>
          <AskButton variant="alarm" message={emergency.openingMessage}>
            {cta.emergency}
          </AskButton>
        </div>
        <p className="type-small mt-4 text-muted-foreground">{hero.disclaimer}</p>
      </div>
    </section>
  );
}
