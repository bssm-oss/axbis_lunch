export const restaurants = [
  { id: "b7", name: "웍스" },
  { id: "b11", name: "툴" },
] as const;

export type Restaurant = (typeof restaurants)[number]["id"];

export function isRestaurant(value: unknown): value is Restaurant {
  return restaurants.some(({ id }) => id === value);
}
