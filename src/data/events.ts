// =============================================
// EVENTS DATA — single source of truth.
// Edit here to update both the events list and the booking dropdown.
//
// Dated events use `date: new Date('YYYY-MM-DD')` so we can sort,
// filter past events, and emit structured data for search engines.
// Recurring/undated experiences (Weekly, TBA) omit `date` and use
// `displayMonth`/`displayDay` to control the date-box text.
// =============================================

/** Where an event happens. Most are at the farm, so this is only set on the
 *  exceptions — the display line and the Event JSON-LD both fall back to
 *  FARM_LOCATION when it is absent. Getting this wrong sends people to the
 *  wrong place and puts false structured data in front of Google. */
export interface EventLocation {
  name: string;
  street?: string;
  locality: string;
  region: string;
  postalCode?: string;
}

export const FARM_LOCATION: EventLocation = {
  name: 'Glitter Hooves Farm',
  locality: 'Kittrell',
  region: 'NC',
  postalCode: '27544',
};

/** Sections of the events page, in display order. A section with no
 *  current events is not shown, so a seasonal one like Christmas simply
 *  disappears once its last event has passed. */
export const EVENT_GROUPS = [
  { id: 'christmas',  title: 'Christmas at the Farm' },
  { id: 'upcoming',   title: 'Upcoming events' },
  { id: 'year-round', title: 'Year-round' },
  { id: 'give-back',  title: 'Give back' },
] as const;

export type EventGroupId = (typeof EVENT_GROUPS)[number]['id'];

export interface Event {
  /** Real date if known. Omit for recurring/undated experiences. */
  date?: Date;
  /** Last day of a multi-day event. The event stays listed through this
   *  day rather than dropping off after `date`. */
  endDate?: Date;
  /** Override for the small top label in the date box (defaults to short month name from `date`). */
  displayMonth?: string;
  /** Override for the large number in the date box (defaults to day-of-month from `date`; empty string hides it). */
  displayDay?: string;

  /** URL fragment for sharing a single event: /events/#teen-reset.
   *
   *  Set it explicitly rather than deriving it from the title — a derived
   *  slug silently breaks every link already shared the moment the title
   *  is reworded. Once published, treat a slug as permanent.
   *
   *  When you add an event, tell the owner its share URL:
   *      https://glitterhoovesfairytails.org/events/#<slug>
   *  That link is the whole point of the slug — it is what goes in Facebook
   *  posts and Eventbrite descriptions. */
  slug: string;
  title: string;
  /** Everything below is optional: a listing can be as little as a title
   *  and a date, and each part renders only when it is present. */
  time?: string;
  price?: string;
  seats?: string;
  /** A sentence or two describing the event. */
  details?: string;
  /** Short bullet points: what's included, what to expect. */
  includes?: string[];
  rsvpUrl?: string;
  /** Several booking buttons on one row, for an event sold as separate
   *  listings (one per night or per day). Use instead of `rsvpUrl`. */
  rsvpLinks?: { label: string; url: string }[];
  /** Which section of the events page the event appears in. Omit for an
   *  ordinary one-off event; it lands under "Upcoming events". */
  group?: EventGroupId;
  /** Only for events NOT at the farm. Defaults to FARM_LOCATION. */
  location?: EventLocation;
}

/** The farm is in Kittrell, NC. Event dates always mean this timezone, never
 *  the timezone of whatever machine happens to run the build. */
const FARM_TZ = 'America/New_York';

/**
 * Build a Date standing for a calendar day, from its 'YYYY-MM-DD' parts.
 *
 * Do not use `new Date('2026-06-27')` for event dates. The ES spec parses a
 * date-only ISO string as UTC midnight, so in any timezone west of UTC it
 * renders as the previous day. Constructing from parts keeps the calendar day
 * intact wherever the code runs.
 *
 * The resulting Date is machine-local midnight, which is deliberate: it makes
 * the display helpers below (`getMonth`, `getDate`, `toLocaleDateString`)
 * report the intended calendar day on any machine. Only "is this event past?"
 * needs true timezone awareness, and that is `todayAtFarm()`'s job.
 */
function localDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Today's calendar date at the farm, as 'YYYY-MM-DD'.
 *
 * The deploy builds on GitHub Actions in UTC, so a plain `new Date()` rolls
 * over to tomorrow at 8pm ET and would retire an event while it is still
 * happening. Asking Intl for the date in FARM_TZ pins it to the farm's own
 * day and handles DST for free. The 'en-CA' locale formats as YYYY-MM-DD.
 */
export function todayAtFarm(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FARM_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

const RAW_EVENTS: Event[] = [
  { date: localDate('2026-06-27'), slug: 'founders-fairy-folklore', title: 'Founders Fairy & Folklore Farm Day', time: '10am-2pm',       price: '$25/person, or family 4 pack for $75',                              seats: '25 spots left',     rsvpUrl: 'https://www.eventbrite.com/e/founders-fairy-folklore-farm-day-tickets-1990928407461?aff=oddtdtcreator' },
  { date: localDate('2026-06-30'), slug: 'gentle-hooves-pilot', title: 'Gentle Hooves 4 Week Pilot Programs', time: 'Varies by date', price: '$99',                                                               seats: 'ALMOST FULL!' },
  { date: localDate('2026-07-25'), slug: 'witchy-woodland-farm-night', title: 'Witchy Woodland Farm Night',          time: 'TBA',            price: '$45/person',                                                        seats: '19 spots left',     rsvpUrl: 'https://www.eventbrite.com/e/witchy-woodland-farm-night-tickets-1991739150415?aff=oddtdtcreator' },
  { date: localDate('2026-08-29'), slug: 'chill-act-durham', title: 'Chill Act North Carolina — Durham', time: '8 AM – 6 PM',    price: 'Free',                                                             seats: 'Free admission',    rsvpUrl: 'https://www.chillact.com/event-details/chill-act-north-carolina-durham',
    location: { name: 'Durham Convention Center', street: '301 W Morgan St', locality: 'Durham', region: 'NC', postalCode: '27701' } },
  { date: localDate('2026-09-05'), slug: 'splash-into-school', title: 'Splash Into School',                 time: '12–3 PM',        price: '$20/child · adults & under 2 free',                                 seats: '35 tickets available', rsvpUrl: 'https://www.eventbrite.com/e/splash-into-school-tickets-1997153712516' },
  { date: localDate('2026-10-03'), slug: 'witchy-woodland-harvest-moon', title: 'Witchy Woodland: Harvest Moon Edition', time: '7:30–10:30 PM', price: '$45 early bird (first 10) · $55 general', seats: 'Advance tickets only', rsvpUrl: 'https://www.eventbrite.com/e/witchy-woodland-harvest-moon-edition-tickets-2000487364559?aff=erelpanelorg' },
  // ---- Christmas at the Farm 2026 ----
  { date: localDate('2026-10-01'), endDate: localDate('2026-12-31'), displayMonth: 'Oct–Dec', displayDay: '', slug: 'hooves-through-the-holidays-toy-drive', group: 'give-back', title: 'Hooves Through the Holidays Toy Drive',
    details: 'Collecting new items for children and teens in foster care and kinship families.' },
  // Twinkling Trails is sold as a separate Eventbrite listing per night of the
  // week, so one row carries a booking button for each.
  { date: localDate('2026-12-03'), endDate: localDate('2026-12-24'), displayMonth: 'Dec 3–24', displayDay: '', slug: 'twinkling-trails', title: 'Twinkling Trails', group: 'christmas',
    time: 'Thursdays, Fridays & Sundays · 5–7 PM',
    price: '$15/person (ages 3+) · $50 family of four · under 3 free', seats: 'Advance reservations required',
    details: 'A sensory-friendly Christmas village with twinkling lights, hands-on activities, goats, hot cocoa, and Santa on select nights. Entirely outdoors, so dress warmly.',
    rsvpLinks: [
      { label: 'Thursdays', url: 'https://www.eventbrite.com/e/hooves-through-the-holidays-twinkling-trails-tickets-2005575624682' },
      { label: 'Fridays',   url: 'https://www.eventbrite.com/e/hooves-through-the-holidays-twinkling-trails-friday-tickets-2005589914423' },
      { label: 'Sundays',   url: 'https://www.eventbrite.com/e/hooves-through-the-holidays-twinkling-trails-sunday-tickets-2005589895366' },
    ] },
  { date: localDate('2026-12-05'), slug: 'pajamas-and-pasture-christmas', group: 'christmas', title: 'Pajamas & Pasture: Christmas Edition', time: '6:00–8:30 PM',
    details: 'Cozy movie night on the farm with hot cocoa, goats, and Christmas cheer.' },
  { date: localDate('2026-12-12'), endDate: localDate('2026-12-13'), displayMonth: 'Dec 12–13', displayDay: '', slug: 'christmas-without-the-chaos', group: 'christmas', title: 'Christmas Without the Chaos', time: '3:30–6:30 PM',
    details: 'A sensory-friendly holiday experience.',
    rsvpLinks: [
      { label: 'Dec 12', url: 'https://www.eventbrite.com/e/christmas-without-the-chaos-dec-12th-tickets-2004972541845' },
      { label: 'Dec 13', url: 'https://www.eventbrite.com/e/christmas-without-the-chaos-dec-13th-tickets-2004973017267' },
    ] },
  // endDate is a placeholder: the flyer gives no last Friday. Update it once known.
  { date: localDate('2026-11-28'), endDate: localDate('2026-12-31'), displayMonth: 'Fridays', displayDay: '', slug: 'christmas-farm-visits', group: 'christmas', title: 'Christmas Farm Visits', time: 'Starting Nov 28 · 5:30–7:30 PM', price: '$25 per family (up to 5 people)',
    includes: ['Christmas lights & décor', 'Goat visits', 'Christmas photo spots', 'Take all the pictures you want with your own phone or camera'] },
  { displayMonth: 'Select dates', displayDay: '', slug: 'santa-at-the-farm', group: 'christmas', title: 'Santa at the Farm', price: '$40 per family (up to 5 people)',
    includes: ['Everything in the Christmas Farm Visit', 'Visit with Santa', 'Own-phone photos', 'Relaxed, sensory-friendly setting'] },
  { displayMonth: 'By appt', displayDay: '', slug: 'private-santa-experience', group: 'christmas', title: 'Private Santa Experience', price: '$75 per family (up to 5 people) · $5 each additional',
    includes: ['Private 15–20 minute Santa visit', 'Christmas farm experience', 'No lines, no rushing', 'Calmer, more personal experience'] },
  { displayMonth: 'TBA', displayDay: '', slug: 'free-photo-visits-foster-kinship', group: 'christmas', title: 'Free Photo Visits for Foster & Kinship Families', price: 'Free', seats: 'Registration required',
    details: 'Two select dates, to be announced. Sponsored through Hooves Through the Holidays.' },
  { displayMonth: 'Sundays', displayDay: '', slug: 'teen-reset', group: 'year-round', title: 'Teen Reset',                time: '3–5 PM',         price: '$125/month · $110 founding family rate',                            seats: 'Small Group',                 rsvpUrl: 'https://form.jotform.com/261996546533066' },
  { displayMonth: 'Weekly', displayDay: '', slug: 'farm-connection-visits', group: 'year-round', title: 'Farm Connection Visits',     time: 'Varies',         price: '$45 includes 1 adult & 1 child · Additional: $30/child, $10/adult', seats: 'Private Experience' },
];

// -------------------- helpers --------------------

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function eventMonthLabel(ev: Event): string {
  if (ev.displayMonth !== undefined) return ev.displayMonth;
  if (ev.date) return MONTHS_SHORT[ev.date.getMonth()];
  return '';
}

export function eventDayLabel(ev: Event): string {
  if (ev.displayDay !== undefined) return ev.displayDay;
  if (ev.date) return String(ev.date.getDate());
  return '';
}

/** Format e.g. "Sat, June 27". Only meaningful for dated events. */
export function eventLongDate(ev: Event): string {
  if (!ev.date) return '';
  return ev.date.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' });
}

/**
 * An event's calendar day as 'YYYY-MM-DD', read from local date parts. Used
 * both for schema.org `startDate` and for the past-event comparison below.
 *
 * Not `toISOString()` — that converts to UTC first and can land on the wrong
 * day, the mirror image of the trap `localDate` above exists to avoid.
 */
export function toISODate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// -------------------- filtering + sorting --------------------

// Events with a date sort chronologically; recurring/undated events go last.
// An event stays listed through the whole of its own day at the farm and drops
// off the following day. Both sides of the comparison are 'YYYY-MM-DD' strings,
// which sort lexicographically the same way they sort chronologically, so this
// is a plain calendar-day comparison with no clock or timezone left in it.
function sortAndFilter(events: Event[]): Event[] {
  const today = todayAtFarm();
  return events
    .filter(ev => !ev.date || toISODate(ev.endDate ?? ev.date) >= today)
    .sort((a, b) => {
      if (a.date && b.date) return a.date.getTime() - b.date.getTime();
      if (a.date) return -1;
      if (b.date) return 1;
      return 0;
    });
}

// Slugs are the shareable anchors, so a duplicate would silently point two
// events at one id and send half the shared links to the wrong row. Fail the
// build instead.
const duplicateSlugs = RAW_EVENTS
  .map(ev => ev.slug)
  .filter((slug, i, all) => all.indexOf(slug) !== i);
if (duplicateSlugs.length) {
  throw new Error(`Duplicate event slug(s): ${[...new Set(duplicateSlugs)].join(', ')}`);
}

/** Every event, including past ones. The list uses EVENTS; this exists so a
 *  shared link to a finished event can still resolve if we ever want it to. */
export const ALL_EVENTS: Event[] = RAW_EVENTS;

export const EVENTS: Event[] = sortAndFilter(RAW_EVENTS);

/** EVENTS split into the page's sections, in EVENT_GROUPS order, with empty
 *  sections dropped. Order within a section is EVENTS' order. */
export const EVENT_SECTIONS = EVENT_GROUPS
  .map(group => ({ ...group, events: EVENTS.filter(ev => (ev.group ?? 'upcoming') === group.id) }))
  .filter(section => section.events.length > 0);
