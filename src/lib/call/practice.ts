import { business } from "@/config/business";

export function practiceSession(code: string) {
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(code)) return null;
  const links = JSON.parse(process.env.WYATT_PRACTICE_LINKS || "{}") as Record<string, { company: string; town: string }>;
  const company = Object.hasOwn(links, code) ? links[code] : undefined;
  if (!company?.company || !company.town) return null;

  return {
    dynamic_variables: {
      practice_mode: true,
      practice_company: company.company,
      practice_town: company.town,
    },
    config_overrides: {
      initial_message: business.practice.greeting,
      initial_message_interruptions: "ignore",
      instructions: business.practice.instructions,
    },
  };
}
