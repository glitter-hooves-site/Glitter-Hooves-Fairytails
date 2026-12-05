// Community partners shown on /partners/. Add one entry per partner.
// Every partner is a sponsor or a promotion exchange, so the page marks all
// links rel="sponsored" as Google requires.
// `url` is optional: a partner without a confirmed website shows as a name
// only until one is added.

export interface Partner {
  name: string;
  url?: string;
}

export const PARTNERS: Partner[] = [
  // Partners with a website first; the rest follow as names only.
  // Twinkling Trails sponsors come from the farm's Facebook thank-you post.
  { name: 'Hair Undone', url: 'https://www.hairundone.com/' },
  { name: 'Broken Lead Wood Works', url: 'https://www.brokenleadwoodworks.com/' },
  { name: 'Two Dachshund Farm', url: 'https://twodachshundfarm.com/' },
  { name: 'Raleigh Parent', url: 'https://www.raleighparent.com/events/' },
  { name: 'Dolan Design HVAC & Plumbing' },
  { name: 'Timber Moon Designs' },
  { name: 'Sweetlilbands' },
  { name: 'Thrifties of Louisburg' },
  { name: 'Hunt Forest Resources, LLC' },
];
