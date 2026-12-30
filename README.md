# Bluestem Ridge Septic (Incodet demo)

A demo website for a made-up Texas septic company. Visitors can see a price
range, chat with Wyatt (the AI dispatcher), talk to him in the browser, call
him, and book a visit. Telegram delivery is recorded on the booking and retried once if it fails.

All text, prices, towns and opening hours are in `src/config/business.ts`.
The chat reads the same file, so changing a price there changes it everywhere
except the phone agent, which is set up in Cartesia.

## Put it online

1. **Supabase**: use `supabase/isolated-demo.sql` for the shared demo database.
   Set `SUPABASE_PUBLISHABLE_KEY` and use a random demo token for `SUPABASE_SECRET_KEY`.
   The SQL uses the token's SHA-256 digest. For a dedicated database without
   practice links, use `supabase/bookings.sql` and its service key instead.
2. **Telegram**: message @BotFather, send `/newbot`, and keep the token. Send
   your new bot any message, then open
   `https://api.telegram.org/bot<token>/getUpdates` and copy `chat.id`.
3. **Vercel**: import this repository, then add the values below in Settings,
   Environment Variables. Redeploy after adding or changing any of them.
4. **Domain**: in Vercel, Settings, Domains, add `septic.incodet.com`.
5. **Cartesia**: point the agent's three tools at
   `https://septic.incodet.com/api/availability` and `/api/book`, and give the
   two calendar tools an `emergency` query parameter (true for a backup).
   Map `call_id` to Cartesia's `system__conversation_id` on all three tools,
   in the query for availability and the JSON body for booking.
   Verify these mappings before enabling practice links.

| Variable | Where it comes from | Without it |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | openrouter.ai, Keys. Set a spend limit on the key. | Chat says it isn't switched on |
| `CARTESIA_API_KEY` | play.cartesia.ai, API Keys | "Talk to Wyatt" shows an error |
| `CARTESIA_AGENT_ID` | Already in `.env.example` | Same |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Step 2 | Bookings work, no alert |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Supabase, Settings, API Keys, secret key | Bookings are lost on restart |
| `WYATT_PRACTICE_LINKS` | Server-side JSON mapping opaque codes to `{"company":"Example Septic","town":"Comfort"}` records | Practice links are disabled |

Never put these in the code, a chat or a screenshot.

## Run it on your computer

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

## How booking works

- "Backup or overflow" can be booked today, 8 am to 8 pm, with 90 minutes' notice.
  Routine visits start tomorrow. The `closedDates` list applies to both.
- There is one pump-out price, `PUMP_OUT` at the top of `business.ts`.

## Before using this for a real client

- `demo` in `business.ts` holds the banner, the "Demo line" label and the area
  code note. `booking.showSampleBookings` makes up the "taken" slots. Remove both.
- `robots` in `src/app/layout.tsx`: the demo is hidden from Google on purpose.
- `src/lib/guard.ts` limits live in each server's memory. A busy site needs a
  shared store.
- Names, phone numbers and addresses are personal data. The client needs a
  privacy policy, and a decision on how long bookings are kept.

## Credits

- Hero photo: PxHere 922941, CC0 public domain. Tractors and a greenhouse were
  edited out.
- Typeface: Hanken Grotesk, SIL Open Font License (`src/app/fonts/OFL.txt`).
