import { cn } from "@/lib/utils";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[1.0625rem] leading-none font-medium whitespace-nowrap transition-colors duration-150 disabled:opacity-60";

const variants = {
  /** The main action. One per view. */
  main: "bg-lamp text-ink hover:bg-lamp-dark",
  dark: "bg-ink text-paper hover:bg-ink/85",
  outline: "border border-ink text-ink hover:bg-ink/5",
  /** For photos and dark sections. */
  light: "border border-paper/60 text-paper hover:bg-paper/10",
  alarm: "border border-alarm text-alarm hover:bg-alarm/5",
} as const;

export type ButtonVariant = keyof typeof variants;

export function buttonClasses(variant: ButtonVariant = "main", className?: string) {
  return cn(base, variants[variant], className);
}

export const linkClass = "font-medium underline underline-offset-4 hover:decoration-2";

export const inputClass =
  "h-12 w-full rounded-xl border border-input bg-paper px-3 text-[1.0625rem] text-foreground aria-invalid:border-destructive";

/** Toggle button for pickers (days, times). Pair with aria-pressed. */
export const choiceClass =
  "rounded-xl border border-input bg-paper text-foreground transition-colors duration-150 hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground disabled:cursor-not-allowed disabled:border-border disabled:bg-mist disabled:text-muted-foreground disabled:hover:border-border";
