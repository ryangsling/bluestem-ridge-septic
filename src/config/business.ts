/**
 * Single source of truth for all business content on the site, including what
 * the chat assistant knows. Components never hardcode business text.
 *
 * Bluestem Ridge Septic is a fictional company used by Incodet as a demo. The
 * phone number is real and answered by the AI dispatcher. Prices are examples.
 * There are deliberately no reviews, licence numbers or years in business.
 */

export type Faq = { question: string; answer: string };

export type Service = {
  slug: string;
  name: string;
  /** Shown beside the name in the service list. */
  price: string;
  duration: string;
  summary: string;
  description: string;
  includes: string[];
  faqs: Faq[];
};

/** The one pump-out price. Every page, the chat and the phone agent quote this. */
const PUMP_OUT = "$325 to $450";
/** Added to an emergency visit, any day of the week. */
const EMERGENCY_FEE = "$150";

export const business = {
  name: "Bluestem Ridge Septic",
  shortName: "Bluestem Ridge",
  region: "Texas Hill Country",
  description:
    "Septic pump-outs, inspections and repairs in the Texas Hill Country. See a price range and book a visit online.",

  demo: {
    label: "Demo by Incodet",
    banner: "This isn't a real company, so no truck will come.",
    link: { text: "Get one like this", href: "https://www.incodet.com/septic#pricing" },
    bookingNote: "Demo booking. Please use a made-up name and number.",
    phoneLabel: "Demo line",
    phoneNote: "This is our demo line, so the area code isn't local. On your site it would be your own number.",
  },

  contact: {
    phoneDisplay: "(218) 583-6908",
    phoneHref: "tel:+12185836908",
  },

  hoursHeading: "Office hours",
  hours: [
    { days: "Monday to Friday", hours: "7:00 am to 5:00 pm", schema: { dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "07:00", closes: "17:00" } },
    { days: "Saturday", hours: "8:00 am to 1:00 pm", schema: { dayOfWeek: ["Saturday"], opens: "08:00", closes: "13:00" } },
    { days: "Sunday", hours: "Closed" },
  ],
  hoursNote: "Emergency visits are available 8\u00a0am to 8\u00a0pm, including Sundays, except on scheduled holidays. The phone is answered at any hour.",

  nav: [
    { label: "Services", href: "/#services" },
    { label: "Service area", href: "/#area" },
    { label: "Questions", href: "/#questions" },
  ],

  cta: {
    book: "Book a pump-out",
    bookShort: "Book",
    call: "Call",
    ask: "Ask Wyatt",
    talk: "Talk to Wyatt",
    emergency: "It's backing up now",
  },

  hero: {
    serviceLine: "Septic pump-outs in Comfort and the Hill Country",
    heading: "How full is your septic tank?",
    text: "Slide to your last pump-out to see where you stand and what it costs.",
    sliderLabel: "Last pumped",
    yearsNow: "This year",
    yearsOne: "1 year ago",
    yearsMany: "{years} years ago",
    yearsMax: "{years}+ years ago",
    maxYears: 12,
    peopleLabel: "People at home",
    priceLabel: "Pump-out, most homes",
    disclaimer: "Example price and a rough guide. Bigger tanks and buried lids cost more, and the driver tells you before starting.",
    diagramLabel: "Cutaway drawing of a septic tank. {status}",
    parts: {
      scum: "Scum",
      water: "Clear water",
      sludge: "Sludge",
      field: "Drain field",
      limit: "Pump before this line",
      depth: "{inches} in",
    },
  },

  practice: {
    greeting: "I'll answer as {{practice_company}} in {{practice_town}} for about a minute. Nothing gets booked. Go ahead and be your customer.",
    instructions: "You are Wyatt, an AI receptionist practicing for {{practice_company}} in {{practice_town}}. This is a demo. Use only what the caller tells you. Never call tools, collect private details, make a booking or promise a visit. If asked about a price or an open time, say: On your real setup I'd use your prices and your calendar here. If a dangerous situation sounds real, stop pretending and ask whether it's real.",
    seconds: 60,
    toolsDisabled: "Booking tools are unavailable during practice calls.",
  },

  /** How fast the tank in the drawing fills, by household size. */
  tankFill: {
    people: [
      { key: "1-2", label: "1 or 2", rate: 0.75 },
      { key: "3-4", label: "3 or 4", rate: 1 },
      { key: "5+", label: "5 or more", rate: 1.35 },
    ],
    /** Matched top to bottom on years x rate. */
    levels: [
      { below: 3, tone: "ok", title: "You have room", text: "Most homes pump every 3 to 5 years." },
      { below: 5, tone: "due", title: "Due for a pump-out", text: "A good time to book, before it's urgent." },
      { below: 8, tone: "late", title: "Overdue", text: "Solids can start reaching your drain field." },
      { below: Infinity, tone: "risk", title: "At risk of backing up", text: "Book soon, and go easy on water until then." },
    ],
  },

  pricing: { pumpOut: PUMP_OUT, emergencyFee: EMERGENCY_FEE },

  emergency: {
    heading: "Backing up at 2\u00a0am? Wyatt picks up.",
    text: "He's our AI dispatcher. He'll tell you what to do right now, then book the first open visit, today if there's one left.",
    steps: [
      { title: "Stop running water", text: "Washer, dishwasher and showers too. That often stops it." },
      { title: "Leave the tank lid closed", text: "Gas in a septic tank can kill in seconds. Keep kids and animals away." },
      { title: "Call, talk or type", text: "Tell Wyatt what you're seeing. He books it while you're on the line." },
    ],
    openingMessage: "Sewage is backing up at my house.",
  },

  promise: {
    text: "We open the tank, measure it, and tell you the price before the pump starts. You decide from there.",
    points: [
      { title: "Price first", text: "One range online, the exact price on site, in writing." },
      { title: "Both sides pumped", text: "Most tanks have two compartments. We empty both and check the baffles." },
      { title: "A record you can keep", text: "Tank size, lid location, sludge depth and the date to pump next." },
    ],
  },

  servicesSection: {
    heading: "What we do, and what it costs",
    text: "Ranges are for a typical home.",
    details: "More about this",
    priceHeading: "Price range",
    timeHeading: "Time on site",
  },

  services: [
    {
      slug: "pump-out",
      name: "Septic pump-out",
      price: PUMP_OUT,
      duration: "About 1 hour",
      summary: "Empty the tank, rinse it, and check the baffles.",
      description:
        "We pump out both compartments, rinse the walls, and look at the baffles and water level while the tank is open. You get a note of what we found and when to pump next.",
      includes: [
        "Both compartments pumped, not just the first",
        "Sludge and scum measured before we start",
        "Inlet and outlet baffles checked",
        "Lids set back and the ground raked",
        "A reminder date for the next pump-out",
      ],
      faqs: [
        { question: "How often should I pump my tank?", answer: "Every 3 to 5 years for most homes. A small tank or a big household needs it sooner." },
        { question: "Do I need to be home?", answer: "No, as long as the lids are uncovered, gates are open and dogs are inside." },
        { question: "How close does the truck need to get?", answer: "Within about 100 feet of the tank. Tell us about soft ground, low branches or a narrow gate when you book." },
      ],
    },
    {
      slug: "backup",
      name: "Backup or overflow",
      price: `${PUMP_OUT} plus ${EMERGENCY_FEE}`,
      duration: "1 to 2 hours",
      summary: "Sewage in the house or on the lawn, day or night.",
      description:
        "We pump the tank to stop the backup, then find out why it happened: a full tank, a blocked line, a failed pump or a wet drain field.",
      includes: [
        "Same-day visit when there's a slot, Sundays too",
        "Tank pumped to bring the level down",
        "Line between house and tank checked",
        "A plain answer on the cause",
        "A written price before any repair",
      ],
      faqs: [
        { question: "What should I do until you get here?", answer: "Stop running water, keep people and pets away from the sewage, and leave the tank lid closed." },
        { question: "Is it the tank or a blocked pipe?", answer: "If every drain is slow, it's usually the tank or the main line. If it's one sink, it's more likely that pipe." },
      ],
    },
    {
      slug: "home-sale-inspection",
      name: "Home-sale inspection",
      price: "$350 to $550",
      duration: "1 to 2 hours",
      summary: "A written report in time for closing.",
      description:
        "Buying or selling, you need to know the system works before closing day. We open the tank, run water through the system, walk the drain field and write it up.",
      includes: [
        "Tank opened and measured",
        "Flow test from the house",
        "Drain field walked for wet spots",
        "Written report with photos",
        "Booked around your closing date",
      ],
      faqs: [
        { question: "How far ahead should I book?", answer: "A week before closing is comfortable. Tell us the closing date and we'll work back from it." },
        { question: "Does the tank need pumping too?", answer: "Often, yes. We can do both in one visit." },
      ],
    },
    {
      slug: "repairs",
      name: "Repairs",
      price: "Priced on site",
      duration: "Depends on the job",
      summary: "Baffles, lids, risers, pumps and lines.",
      description:
        "Most septic repairs are small parts that fail quietly. We show you the part, give you a written price, and fix it once you say yes.",
      includes: [
        "Broken baffles and tees replaced",
        "Cracked lids swapped",
        "Risers fitted, so nobody digs next time",
        "Pumps and floats replaced",
        "Crushed or root-filled lines repaired",
      ],
      faqs: [
        { question: "What is a riser?", answer: "A pipe that brings the tank lid up to ground level. It saves digging on every future visit." },
        { question: "Can you price it over the phone?", answer: "Not honestly. We look first, then give you a written price before we start." },
      ],
    },
    {
      slug: "aerobic-service",
      name: "Aerobic system service",
      price: "$90 to $150",
      duration: "About 45 minutes",
      summary: "Air pump, spray heads, chlorine and alarm.",
      description:
        "Aerobic systems need regular checks to keep treating water properly. We test the air pump and alarm, clean the spray heads and check the chlorine.",
      includes: [
        "Air pump tested",
        "Alarm and floats tested",
        "Spray heads cleaned and aimed",
        "Chlorine level checked",
        "Sludge measured",
      ],
      faqs: [
        { question: "My red light is on. What does it mean?", answer: "The tank is high or the air pump has stopped. Cut back on water, leave the power on, and book a visit." },
        { question: "How often does it need service?", answer: "Many Texas counties expect a check every four months. Your permit will say." },
      ],
    },
    {
      slug: "drain-field-check",
      name: "Drain field check",
      price: "$150 to $300",
      duration: "About 1 hour",
      summary: "Wet spots, smells, or extra-green grass.",
      description:
        "A soggy patch can mean a full tank, a broken line or a tired drain field. We find out which before anyone talks about replacing it.",
      includes: [
        "Field walked and probed",
        "Tank level compared with the field",
        "Distribution box checked",
        "Photos of anything we find",
        "Options in writing, cheapest first",
      ],
      faqs: [
        { question: "Does a wet field mean I need a new one?", answer: "Not always. A full tank or a broken line can look the same, and both cost far less to fix." },
        { question: "Can I drive over it?", answer: "Please don't. Weight crushes the pipes and packs the soil." },
      ],
    },
    {
      slug: "tank-locating",
      name: "Find my tank",
      price: "$100 to $250",
      duration: "Under 1 hour",
      summary: "Tank, lids and lines found and marked.",
      description:
        "No map and no idea where to dig? We trace the pipe from the house, mark the tank, lids and drain field, and draw you a simple map to keep.",
      includes: [
        "Pipe traced from the house",
        "Tank and lids marked on the ground",
        "Drain field edges marked",
        "A sketch map for your records",
        "Depth of the lids noted",
      ],
      faqs: [
        { question: "Will you dig up my yard?", answer: "No. We mark the spots, and only dig a lid if you ask us to." },
        { question: "Is it included with a pump-out?", answer: "Often, yes. If the tank is easy to find we don't charge for finding it." },
      ],
    },
    {
      slug: "new-systems",
      name: "New septic systems",
      price: "Quoted after a site visit",
      duration: "2 to 5 days to install",
      summary: "Design, permit and installation for new or failed systems.",
      description:
        "Building on land without a sewer, or replacing a system that has failed. We look at the soil and the space, design a system that fits, handle the permit and install it.",
      includes: [
        "Site visit and soil check",
        "System designed for your lot and household",
        "County permit handled",
        "Installation and final inspection",
        "Walk-through on how to look after it",
      ],
      faqs: [
        { question: "What decides the cost?", answer: "Mostly soil and space. Clay or rock needs a different system from sandy ground." },
        { question: "How long does the permit take?", answer: "It depends on the county. We file it and tell you the date they give us." },
      ],
    },
  ] satisfies Service[],

  serviceArea: {
    heading: "Do we cover your road?",
    text: "We run trucks across the Hill Country, north and west of San Antonio.",
    towns: [
      "Comfort",
      "Bulverde",
      "Spring Branch",
      "Blanco",
      "Wimberley",
      "Dripping Springs",
      "Canyon Lake",
    ],
  },

  trust: [
    "Your Google reviews go here",
    "Your licence number goes here",
    "Your crew and truck photos go here",
  ],

  comfort: {
    town: "Comfort",
    href: "/areas/comfort",
    title: "Septic service in Comfort",
    intro: `A routine pump-out is ${PUMP_OUT} for most homes in our Comfort service area. If you live outside Comfort along I-10, tell us which exit leads to your driveway and where the truck can turn around.`,
    sections: [
      {
        heading: "Tell us how to reach the tank",
        text: "For properties off a county road, let us know about gates, tight turns and steep or soft driveways when you book. If you know where the tank lids are, describe their location. Leave them closed.",
      },
      {
        heading: "Check the address before you book",
        text: "If you've just moved in and aren't sure whether the house has septic or city sewer, check the property records or ask the seller before scheduling a pump-out.",
      },
    ],
  },

  privacy: {
    href: "/privacy",
    title: "Privacy notice",
    heading: "Your details on this demo",
    shortNotice: "This is a demo. Calls with Wyatt, our AI dispatcher, are recorded. Please don't share real private details.",
    linkText: "How we handle your details",
    intro: "Bluestem Ridge Septic is a demonstration run by Incodet. It is not a real septic company, and no truck will come. If you have a real septic problem, please call a local company.",
    sections: [
      { heading: "When you call or chat", text: "Wyatt is an AI, not a person. Calls are recorded and turned into text. We use this to run the demo and fix mistakes." },
      { heading: "When you book", text: "We save the name, phone number, address, visit time and notes you give. The Incodet team gets an alert with those details, the way a real owner would." },
      { heading: "What we don't do", text: "We don't sell your details. We don't call, text or email you because you tried the demo, unless you ask us to." },
      { heading: "Who handles the data for us", text: "Cartesia runs the calls. Supabase stores bookings when configured. Telegram delivers our alerts. Vercel hosts this site. OpenRouter passes website chat messages to an OpenAI or Anthropic model." },
      { heading: "How long we keep it", text: "An hourly cleanup removes demo bookings older than 14 days. Telegram alerts stay in our chat until manually deleted. Cartesia stores call recordings and transcripts. We have no confirmed automatic deletion date for those records. Our Cartesia account allows data to be used to improve its models." },
      { heading: "Deleting your details", text: "Email ahmedalif1371@gmail.com with the phone number you gave or your booking reference. We aim to respond within 7 days, delete matching records we control and explain any limits on deletion." },
    ],
    updated: "Last updated: December 30, 2026",
  },

  coverage: {
    heading: "Check your ZIP code",
    label: "ZIP code",
    placeholder: "78013",
    submit: "Check",
    invalid: "Enter a 5-digit ZIP code.",
    yes: "Yes, we cover {zip}",
    yesText: "Pick a time that suits you.",
    no: "We don't get out to {zip}",
    noText: "A company closer to you will be quicker and cheaper.",
    cta: "Book a pump-out",
    zips: ["78013", "78070", "78133", "78163", "78606", "78620", "78676"],
  },

  faqSection: { heading: "Common questions" },
  faqs: [
    { question: "How much does a pump-out cost?", answer: `${PUMP_OUT} for most homes. A tank over 1,250 gallons or buried lids cost more, and the driver tells you before starting. A same-day emergency visit adds ${EMERGENCY_FEE}.` },
    { question: "How do I know it needs pumping?", answer: "Slow drains all over the house, gurgling, a smell outside, or wet ground near the tank. If it has been more than 5 years, book before you see any of those." },
    { question: "I don't know where my tank is.", answer: "That's common. The driver can usually find it from where the pipe leaves the house." },
    { question: "I don't know what size it is.", answer: "That's fine. The driver measures it and confirms the price before pumping." },
    { question: "Can I open the lid and look?", answer: "Please don't. Gas inside a septic tank can knock a person out in seconds. Leave it to the driver." },
    { question: "What shouldn't go down the drain?", answer: "Wipes, grease, paint, and anything labelled flushable that isn't toilet paper." },
  ] satisfies Faq[],

  booking: {
    voice: {
      pending: "Pending transcript verification after hangup. Say once that the request is pending. If asked, explain that a real owner would normally call to confirm, but this demo sends no callbacks. Do not retry.",
      phoneAccepted: "Phone format accepted. Keep these digits and continue with the next missing detail.",
      phoneRetry: "Stop. Ask only for the best ten-digit US callback number again, one digit at a time. Wait for a replacement and validate it before asking for any other details.",
      houseNumber: "Ask once for the house number. If the caller says there is none, keep the street and town, add No house number to notes for owner review and prepare a new readback. Never invent a number.",
      review: "Read readback verbatim, including every detail. Wait for a separate explicit yes. Only then call book_visit again with identical details, appending [YES] to notes. If corrected, review everything again. Nothing has been booked.",
      missing: "Ask for the missing or unclear detail. Confirm the spelling of the first and last name, the house number, street and a town in the service area.",
      unavailable: "I couldn't verify the confirmation. Nothing has been booked. Please try again.",
      readback: "Please confirm: {name}, {phone}, {address}. {service}, {day}, {date} at {time}, Central time. Price: {price}.{notes} Should I book this demo visit? Please say yes or no.",
      notes: " Notes: {notes}.",
    },
    /** The section's id, so any page can link to it. */
    anchor: "book",
    heading: "Book a visit",
    text: "Pick a day and a time. It takes about a minute.",
    timeZone: "America/Chicago",
    slotMinutes: 60,
    daysAhead: 14,
    /** MM-DD repeats annually. YYYY-MM-DD closes a single date. */
    closedDates: ["01-01"],
    /** Same-day visits for this service only, every day of the week. */
    emergency: { service: "Backup or overflow", open: "08:00", close: "20:00", noticeMinutes: 90 },
    /** Demo only: shows about a third of the slots as already taken. */
    showSampleBookings: true,
    workingHours: [
      { day: 1, open: "08:00", close: "17:00" },
      { day: 2, open: "08:00", close: "17:00" },
      { day: 3, open: "08:00", close: "17:00" },
      { day: 4, open: "08:00", close: "17:00" },
      { day: 5, open: "08:00", close: "17:00" },
      { day: 6, open: "09:00", close: "13:00" },
    ],
    emergencyNote: "Emergency visits run 8\u00a0am to 8\u00a0pm, Sundays too, except on scheduled holidays.",
    invalidPhone: "Enter a valid ten-digit US phone number.",
    today: "Today",
    dayLegend: "Pick a day",
    slotLegend: "Pick a time",
    detailsLegend: "Your details",
    loadingDays: "Loading days",
    loadingSlots: "Loading times",
    noSlots: "No times left on this day. Pick another.",
    closedLabel: "Closed",
    serviceLabel: "What do you need?",
    defaultService: "Septic pump-out",
    addressLabel: "Property address",
    confirm: "Book this visit",
    confirming: "Booking",
    confirmedHeading: "Booked for {when}",
    confirmedText: "Leave the lids uncovered if you can, and keep dogs inside.",
    demoNote: "This is a demo, so no truck will come.",
    bookAnother: "Book another time",
    loadError: "The calendar didn't load. Try again, or call us.",
    slotTakenError: "Someone just took that time. Pick another.",
    submitError: "The visit wasn't booked. Try again, or call us.",
  },

  /**
   * Wyatt, who answers the chat here and the phone through Cartesia. Keep the
   * name and facts in step with the Cartesia agent.
   */
  assistant: {
    name: "Wyatt",
    role: "AI dispatcher, demo",
    launcher: "Ask Wyatt",
    greeting: "Hi, I'm Wyatt, the AI dispatcher. Ask me about prices, your road, or a time to come out.",
    suggestions: [
      "What does a pump-out cost?",
      "Do you cover Comfort?",
      "My drains are backing up",
      "Book a visit",
    ],
    inputLabel: "Your message",
    placeholder: "Type a message",
    send: "Send",
    typing: "Wyatt is typing",
    close: "Close",
    talk: "Talk instead",
    backToChat: "Back to chat",
    booked: "Booked",
    errors: {
      not_configured: "Chat isn't switched on yet. Please call us instead.",
      too_many: "That's a lot of messages in a short time. Try again in a few minutes, or call us.",
      failed: "That didn't go through. Try again, or call us.",
    },
    call: {
      disclosure: "This is Wyatt, the AI on Incodet's demo line, and calls are recorded.",
      openingQuestion: "Should I answer as Bluestem Ridge Septic, or as your own company?",
      intro: "Talk to Wyatt here, just like a phone call.",
      start: "Start talking",
      startAgain: "Call again",
      connecting: "Connecting",
      listening: "Listening",
      speaking: "Wyatt is speaking",
      muted: "You're muted",
      mute: "Mute",
      unmute: "Unmute",
      hangUp: "Hang up",
      ended: "Call ended.",
      notice: "Uses your microphone. Calls are recorded.",
      orCall: "Or call",
      errors: {
        mic: "We can't use your microphone. Allow it in your browser settings, then try again.",
        busy: "That's a lot of calls in a few minutes. Try again shortly.",
        failed: "The call didn't connect. Try again, or phone us.",
      },
      /** Hard stop, so a forgotten tab doesn't run up a bill. */
      maxSeconds: 300,
    },
  },

  servicePage: {
    includesHeading: "What's included",
    faqHeading: "Questions about this",
    back: "All services",
  },

  closing: {
    heading: "Ready when you are",
    text: "Book in a minute, or ask first.",
  },

  footer: {
    rights: "Demo website by Incodet. Not a real company.",
    servicesHeading: "Services",
    areaHeading: "Service area",
    contactHeading: "Contact",
  },

  seo: {
    siteUrl: "https://septic.incodet.com",
    title: "Bluestem Ridge Septic (demo) | Septic pump-outs in the Texas Hill Country",
    titleTemplate: "%s | Bluestem Ridge Septic (demo)",
    shareLabel: "Sample site by Incodet",
    shareImage: { url: "/septic-share.png", width: 1200, height: 630 },
  },
} as const;

export type Business = typeof business;
