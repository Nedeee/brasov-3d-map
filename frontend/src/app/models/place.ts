export type Lang = 'en' | 'ro';

export type Category =
  'history' | 'religion' | 'museum' | 'nature' | 'education' | 'transport' | 'culture';

export const CATEGORIES: readonly Category[] = [
  'history',
  'religion',
  'museum',
  'nature',
  'education',
  'transport',
  'culture',
];

export type LocalText = Record<Lang, string>;

export interface Place {
  slug: string;
  category: Category;
  lat: number;
  lng: number;
  name: LocalText;
  description: LocalText;
  address: string;
  openingHours: LocalText;
}
