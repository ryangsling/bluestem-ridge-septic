import { business } from "@/config/business";

/** Mark practice calls before returning a join token. Webhooks use Cartesia's call ID. */
export async function practiceCall(callId: unknown, register = false): Promise<boolean> {
  if (!callId && !register) return false;
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY } = process.env;
  if (!register && !process.env.WYATT_PRACTICE_LINKS) return false;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SECRET_KEY ||
      typeof callId !== "string" || !/^[\w-]{1,128}$/.test(callId)) {
    throw new Error("Practice call lookup unavailable");
  }
  const endpoint = new URL("/rest/v1/septic_demo_practice", SUPABASE_URL);
  if (!register) endpoint.searchParams.set("call_id", `eq.${callId}`);
  const response = await fetch(endpoint, {
    method: register ? "POST" : "GET",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      "x-septic-demo": SUPABASE_SECRET_KEY,
      "Content-Type": "application/json",
    },
    body: register ? JSON.stringify({ call_id: callId }) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Practice call lookup failed: ${response.status}`);
  return register || (await response.json()).length > 0;
}

export function practiceSession(code: string, localIntro = false) {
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
      initial_message: localIntro ? business.practice.greeting
        : `${business.assistant.call.disclosure} ${business.practice.greeting}`,
      initial_message_interruptions: "ignore",
      instructions: business.practice.instructions,
    },
  };
}
