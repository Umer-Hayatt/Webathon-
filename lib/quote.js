import { COUNTRIES, TREATMENTS, homePrice } from "./data";

function km(a, b) {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Estimated return flight in USD. Same country = domestic, same city = 0. */
export function flightCost({ fromCountry, fromCity, toCountry, toCity }) {
  if (fromCountry === toCountry) {
    if (fromCity && toCity && fromCity.trim().toLowerCase() === toCity.trim().toLowerCase()) return 0;
    return 90;
  }
  const a = COUNTRIES[fromCountry], b = COUNTRIES[toCountry];
  if (!a || !b) return 0;
  return Math.round((120 + km(a, b) * 0.085) / 10) * 10;
}

/**
 * Compare total trip cost at each clinic against the price at home.
 * clinics: [{ id, name, city, country, hotel_per_night, prices: { [treatment]: number }, avg_rating, review_count }]
 * Returns rows sorted by savings (best first).
 */
export function quote({ treatment, homeCountry, homeCity, clinics }) {
  const home = homePrice(homeCountry, treatment);
  const t = TREATMENTS[treatment];
  if (home == null || !t) return [];
  return clinics
    .filter((c) => c.prices?.[treatment] != null)
    .map((c) => {
      const clinicCost = Number(c.prices[treatment]);
      const sameCity = homeCity && c.city && homeCity.trim().toLowerCase() === c.city.trim().toLowerCase() && homeCountry === c.country;
      const flight = flightCost({ fromCountry: homeCountry, fromCity: homeCity, toCountry: c.country, toCity: c.city });
      const hotel = sameCity ? 0 : Number(c.hotel_per_night || 0) * t.nights;
      const travelCost = flight + hotel;
      const totalCost = clinicCost + travelCost;
      const savings = home - totalCost;
      return {
        clinic: c,
        homeCost: home,
        clinicCost,
        flight,
        hotel,
        nights: sameCity ? 0 : t.nights,
        travelCost,
        totalCost,
        savings,
        savingsPct: Math.round((savings / home) * 100),
      };
    })
    .sort((a, b) => b.savings - a.savings);
}

export const money = (n) =>
  (Number(n) < 0 ? "-$" : "$") + Math.abs(Math.round(Number(n))).toLocaleString("en-US");
