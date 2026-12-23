export type PropertyType = 'rental' | 'property' | 'guesthouse';

export const PROPERTY_TYPES: PropertyType[] = ['rental', 'property', 'guesthouse'];

export const PROPERTY_TYPE_LABEL: Record<PropertyType, string> = {
  rental: 'Rental',
  property: 'For sale / land',
  guesthouse: 'Guesthouse',
};

export function toPropertyType(v: unknown): PropertyType {
  return v === 'property' || v === 'guesthouse' ? v : 'rental';
}

export function isPropertyType(v: unknown): v is PropertyType {
  return v === 'rental' || v === 'property' || v === 'guesthouse';
}

/** Maps the legacy UI labels ("Rentals" / "Properties" / "Guesthouses") to DB values. */
export function fromLegacyLabel(v: unknown): PropertyType {
  const s = String(v ?? '').toLowerCase();
  if (s.startsWith('propert')) return 'property';
  if (s.startsWith('guest')) return 'guesthouse';
  return 'rental';
}
