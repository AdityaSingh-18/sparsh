export const PARTY_VENUES = [
  "Poolside Area",
  "Garden Lawn",
  "Banquet Hall",
  "Rooftop Area",
] as const;

export type PartyVenue =
  (typeof PARTY_VENUES)[number];

export type PartySelectedMenu =
  Record<string, string[]>;

export type PartyMenuCategory = {
  id: number;
  categoryName: string;
  maxSelection: number;
  items: string[];
  sortOrder: number;
  isActive: boolean;
};

export type PartyMenuResponse = {
  success: boolean;
  pricePerHead?: number;
  categories?: PartyMenuCategory[];
  error?: string;
};