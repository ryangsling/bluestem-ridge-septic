import type { BookingConfirmation } from "@/lib/booking/types";

export type ChatTurn = { role: "user" | "assistant"; text: string };

export type ChatReply = { reply: string; confirmation?: BookingConfirmation };
