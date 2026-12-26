import { CalendarCheck, MessageCircle, Phone } from "lucide-react";

import { AskButton } from "@/components/assistant/AskButton";
import { BookButton } from "@/components/BookButton";
import { buttonClasses } from "@/components/button-styles";
import { business } from "@/config/business";

/** Fixed bar on phones: call, ask, book. */
export function ActionBar() {
  const { cta, contact } = business;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-paper px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="grid grid-cols-[1fr_1.35fr_1fr] gap-2">
        <a href={contact.phoneHref} className={buttonClasses("outline", "px-2")}>
          <Phone aria-hidden="true" className="size-5" />
          {cta.call}
        </a>
        <AskButton variant="dark" className="px-2">
          <MessageCircle aria-hidden="true" className="size-5" />
          {cta.ask}
        </AskButton>
        <BookButton className="px-2">
          <CalendarCheck aria-hidden="true" className="size-5" />
          {cta.bookShort}
        </BookButton>
      </div>
    </div>
  );
}
