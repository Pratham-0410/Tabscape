// Time zones for "time in …" (search's instant answers): states, countries and any town.
// States and countries are worked out here, offline. A town the browser doesn't know is looked up
// with the city search that weather already uses (js/weather.js → searchPlaces); pickPlace() then
// chooses the right one. That search only knows towns: ask it for California and it answers with a
// small town in Missouri, so the lists here always come first. No page APIs, so tests run in Node.

/** "São Paulo" → "sao paulo": how names are compared. */
export const plainName = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/&/g, ' and ').replace(/[’'`.]/g, '').replace(/\s+/g, ' ').trim();
const title = (s) => s.replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase()).replace(/\b(And|Of|The)\b/g, (w) => w.toLowerCase());

// US states by code. A * marks one split between two zones: its zone here is where most people live.
const US = {
  'America/New_York': 'ct connecticut, de delaware, fl florida*, ga georgia, in indiana*, me maine, md maryland, ma massachusetts, mi michigan*, nh new hampshire, nj new jersey, ny new york state, nc north carolina, oh ohio, pa pennsylvania, ri rhode island, sc south carolina, vt vermont, va virginia, wv west virginia, ky kentucky*, dc washington dc',
  'America/Chicago': 'al alabama, ar arkansas, il illinois, ia iowa, ks kansas*, la louisiana, mn minnesota, ms mississippi, mo missouri, ne nebraska*, nd north dakota*, ok oklahoma, sd south dakota*, tn tennessee*, tx texas*, wi wisconsin',
  'America/Denver': 'co colorado, id idaho*, mt montana, nm new mexico, ut utah, wy wyoming',
  'America/Phoenix': 'az arizona',
  'America/Los_Angeles': 'ca california, nv nevada, or oregon*, wa washington state',
  'America/Anchorage': 'ak alaska*',
  'Pacific/Honolulu': 'hi hawaii',
};
const REGIONS = {
  Canada: {
    'America/Toronto': 'ontario*, quebec*', 'America/Vancouver': 'british columbia*', 'America/Edmonton': 'alberta',
    'America/Winnipeg': 'manitoba', 'America/Regina': 'saskatchewan', 'America/Halifax': 'nova scotia, new brunswick, prince edward island',
    'America/St_Johns': 'newfoundland', 'America/Whitehorse': 'yukon',
  },
  Australia: {
    'Australia/Sydney': 'new south wales, nsw, act', 'Australia/Melbourne': 'victoria', 'Australia/Brisbane': 'queensland',
    'Australia/Adelaide': 'south australia', 'Australia/Perth': 'western australia', 'Australia/Hobart': 'tasmania', 'Australia/Darwin': 'northern territory',
  },
  India: {
    'Asia/Kolkata': 'andhra pradesh, arunachal pradesh, assam, bihar, chhattisgarh, goa, gujarat, haryana, himachal pradesh, jharkhand, karnataka, kerala, madhya pradesh, maharashtra, manipur, meghalaya, mizoram, nagaland, odisha, punjab, rajasthan, sikkim, tamil nadu, telangana, tripura, uttar pradesh, uttarakhand, west bengal, kashmir, jammu and kashmir, ladakh, puducherry, andaman and nicobar islands, lakshadweep',
  },
  UK: { 'Europe/London': 'scotland, wales, northern ireland' },
  Indonesia: { 'Asia/Makassar': 'bali, lombok', 'Asia/Jakarta': 'java, sumatra' },
  Japan: { 'Asia/Tokyo': 'hokkaido, okinawa' },
  Germany: { 'Europe/Berlin': 'bavaria' },
  Italy: { 'Europe/Rome': 'tuscany, sicily, sardinia' },
  Spain: { 'Europe/Madrid': 'catalonia, andalusia', 'Atlantic/Canary': 'canary islands' },
};
// Countries with several zones: the one most people mean, with its city named.
const MAIN_ZONE = {
  US: 'America/New_York', CA: 'America/Toronto', AU: 'Australia/Sydney', RU: 'Europe/Moscow', BR: 'America/Sao_Paulo',
  MX: 'America/Mexico_City', ID: 'Asia/Jakarta', CN: 'Asia/Shanghai', ES: 'Europe/Madrid', PT: 'Europe/Lisbon',
  CL: 'America/Santiago', AR: 'America/Argentina/Buenos_Aires', NZ: 'Pacific/Auckland', EC: 'America/Guayaquil', GL: 'America/Nuuk',
  KZ: 'Asia/Almaty', MN: 'Asia/Ulaanbaatar', CD: 'Africa/Kinshasa', UA: 'Europe/Kiev', MY: 'Asia/Kuala_Lumpur', DE: 'Europe/Berlin',
  PG: 'Pacific/Port_Moresby', PF: 'Pacific/Tahiti', KI: 'Pacific/Tarawa', FM: 'Pacific/Pohnpei', UZ: 'Asia/Tashkent', CY: 'Asia/Nicosia', XK: 'Europe/Belgrade',
};
const SPREAD = new Set(['US', 'CA', 'AU', 'RU', 'BR', 'MX', 'ID']); // wide enough that the city is worth saying
const COUNTRY_ALIASES = {
  usa: 'US', us: 'US', america: 'US', 'united states of america': 'US', turkey: 'TR', burma: 'MM', 'czech republic': 'CZ',
  'ivory coast': 'CI', holland: 'NL', vatican: 'VA', 'hong kong': 'HK', macau: 'MO', macao: 'MO', palestine: 'PS',
  'dr congo': 'CD', 'democratic republic of the congo': 'CD', congo: 'CG', swaziland: 'SZ', macedonia: 'MK', 'cape verde': 'CV', 'east timor': 'TL',
};

let known = null; // plain name → { name, tz }
const usCodes = {};
function build() {
  known = new Map();
  const add = (list, tz, country) => {
    for (const part of list.split(',')) {
      const [, code, raw] = country === 'USA' ? part.trim().match(/^(\w\w) (.+)$/) : [null, '', part.trim()];
      const n = raw.replace('*', '');
      const label = n === 'washington dc' ? 'Washington, D.C.' : `${/^(nsw|act)$/.test(n) ? n.toUpperCase() : title(n)}, ${country}`;
      const hit = { name: raw.endsWith('*') ? `Most of ${label}` : label, tz };
      known.set(n, hit);
      if (code) usCodes[code] = n.replace(/ state$/, '');
    }
  };
  for (const [tz, list] of Object.entries(US)) add(list, tz, 'USA');
  known.set('washington', known.get('washington state'));
  for (const [country, zones] of Object.entries(REGIONS)) for (const [tz, list] of Object.entries(zones)) add(list, tz, country);

  // Every country, from the browser's own lists.
  let names;
  try { names = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' }); } catch { return; }
  const zoneOf = (cc) => {
    if (MAIN_ZONE[cc]) return MAIN_ZONE[cc];
    try { const l = new Intl.Locale(`und-${cc}`); return (l.getTimeZones?.() || l.timeZones || [])[0]; } catch { return null; }
  };
  const country = (cc, key, shown) => {
    const tz = zoneOf(cc);
    if (!tz || known.has(key)) return;
    known.set(key, { name: SPREAD.has(cc) ? `${tz.split('/').pop().replace(/_/g, ' ')}, ${shown}` : shown, tz });
  };
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (const a of AZ) for (const b of AZ) {
    const cc = a + b;
    if (cc === 'AQ' || cc === 'UM') continue;
    const n = names.of(cc);
    if (!n) continue;
    const shown = n.replace(/ \(.*\)$/, '').replace(/ SAR China$/, '');
    country(cc, plainName(shown), shown);
  }
  for (const [n, cc] of Object.entries(COUNTRY_ALIASES)) country(cc, n, /^usa?$/.test(n) ? 'USA' : title(n));
}

/** A state, province or country → { name, tz }, or null. */
export function regionZone(text) {
  if (!known) build();
  const q = plainName(text).replace(/^the /, '').replace(/, /g, ' ');
  return known.get(q) || known.get(q.replace(/ (?:usa?|india|canada|australia|state)$/, '')) || null;
}

/** The ways to read a typed place, likeliest first: "paris texas" is Paris in Texas. */
export function readPlace(text) {
  const q = String(text || '').replace(/\s+/g, ' ').trim();
  const comma = q.indexOf(',');
  if (comma > 0) return [{ name: q.slice(0, comma).trim(), within: q.slice(comma + 1).trim() }];
  const w = q.split(' ');
  const out = [{ name: q, within: '' }];
  for (let n = 1; n <= 2 && n < w.length; n++) out.push({ name: w.slice(0, -n).join(' '), within: w.slice(-n).join(' ') });
  return out;
}

/**
 * The town meant, out of the city search's results → { name, tz, exact, people }, or null.
 * results: [{ name, region, area, country, code, tz, people }]. Same-named towns: the biggest one.
 */
export function pickPlace(results, { name, within = '' }) {
  if (!known) build();
  const q = plainName(name);
  let list = (results || []).filter((r) => r.tz);
  if (within) {
    const w = plainName(within), full = usCodes[w];
    const alias = COUNTRY_ALIASES[w] || { uk: 'GB', england: 'GB', scotland: 'GB', uae: 'AE' }[w];
    list = list.filter((r) => [r.region, r.area, r.country].some((x) => { const p = plainName(x); return p && (p === w || p === full || (w.length > 3 && p.startsWith(w))); })
      || (alias && r.code === alias) || plainName(r.code) === w);
  }
  if (!list.length) return null;
  const same = list.filter((r) => plainName(r.name) === q);
  const hit = same.length ? same.reduce((a, b) => ((b.people || 0) > (a.people || 0) ? b : a)) : list[0];
  // Namesakes in one country on one clock ("Manali"): the country says enough. Otherwise say which.
  const plain = !within && same.length > 1 && same.every((r) => r.country === hit.country && r.tz === hit.tz);
  const where = plain ? hit.country : [hit.region !== hit.name && hit.region, hit.country === 'United States' ? 'USA' : hit.country].filter(Boolean).join(', ');
  return { name: where ? `${hit.name}, ${where}` : hit.name, tz: hit.tz, exact: same.length > 0, people: hit.people || 0 };
}
