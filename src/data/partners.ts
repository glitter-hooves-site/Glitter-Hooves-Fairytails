// Community partners shown on /partners/. Add one entry per partner.

export interface Partner {
  name: string;
  url: string;
  description: string;
}

export const PARTNERS: Partner[] = [
  {
    name: 'Raleigh Parent',
    url: 'https://www.raleighparent.com/',
    description: 'A local guide for Triangle families: events, things to do, camps, classes, and deals around Raleigh, Durham, and Chapel Hill.',
  },
];
