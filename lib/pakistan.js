// Pakistan-first trip costing: road fares, visits, companions, optional stay.
// All estimates. Prices in the DB stay in USD; Pakistani patients see PKR.

export const PKR_PER_USD = 280;

// lat/lon + average budget hotel night (PKR) per city/town.
export const PK_CITIES = {
  Islamabad: { lat: 33.6844, lon: 73.0479, hotel: 7000 },
  Rawalpindi: { lat: 33.5651, lon: 73.0169, hotel: 5000 },
  Lahore: { lat: 31.5204, lon: 74.3587, hotel: 6000 },
  Karachi: { lat: 24.8607, lon: 67.0011, hotel: 6500 },
  Faisalabad: { lat: 31.4504, lon: 73.135, hotel: 4500 },
  Multan: { lat: 30.1575, lon: 71.5249, hotel: 4500 },
  Peshawar: { lat: 34.0151, lon: 71.5249, hotel: 4500 },
  Quetta: { lat: 30.1798, lon: 66.975, hotel: 4500 },
  Gujranwala: { lat: 32.1877, lon: 74.1945, hotel: 4000 },
  Sialkot: { lat: 32.4945, lon: 74.5229, hotel: 4500 },
  Sargodha: { lat: 32.0836, lon: 72.6711, hotel: 3500 },
  Bahawalpur: { lat: 29.3544, lon: 71.6911, hotel: 3500 },
  Hyderabad: { lat: 25.396, lon: 68.3578, hotel: 4000 },
  Sukkur: { lat: 27.7052, lon: 68.8574, hotel: 3500 },
  Larkana: { lat: 27.557, lon: 68.2264, hotel: 3000 },
  Abbottabad: { lat: 34.1688, lon: 73.2215, hotel: 4500 },
  Mardan: { lat: 34.1986, lon: 72.0404, hotel: 3000 },
  Nowshera: { lat: 34.0153, lon: 71.9747, hotel: 3000 },
  Swat: { lat: 34.7717, lon: 72.3602, hotel: 4000 },
  Jhelum: { lat: 32.9425, lon: 73.7257, hotel: 3500 },
  Gujrat: { lat: 32.5739, lon: 74.079, hotel: 3500 },
  Chakwal: { lat: 32.93, lon: 72.855, hotel: 3000 },
  Talagang: { lat: 32.9277, lon: 72.415, hotel: 2500 },
  Mianwali: { lat: 32.5839, lon: 71.537, hotel: 3000 },
  Khushab: { lat: 32.2967, lon: 72.3525, hotel: 2500 },
  Jauharabad: { lat: 32.29, lon: 72.28, hotel: 2500 },
  Bhakkar: { lat: 31.6253, lon: 71.0657, hotel: 2500 },
  Jhang: { lat: 31.2681, lon: 72.3181, hotel: 2500 },
  Sahiwal: { lat: 30.6682, lon: 73.1114, hotel: 3000 },
  Okara: { lat: 30.8138, lon: 73.4534, hotel: 2500 },
  Kasur: { lat: 31.1187, lon: 74.4467, hotel: 2500 },
  "Dera Ghazi Khan": { lat: 30.0459, lon: 70.6403, hotel: 3000 },
  "Dera Ismail Khan": { lat: 31.8314, lon: 70.9019, hotel: 3000 },
  "Rahim Yar Khan": { lat: 28.4202, lon: 70.2952, hotel: 3000 },
  Muzaffarabad: { lat: 34.37, lon: 73.4711, hotel: 4000 },
  Mirpur: { lat: 33.1484, lon: 73.7518, hotel: 4000 },
  Gilgit: { lat: 35.9208, lon: 74.308, hotel: 5000 },
  Gwadar: { lat: 25.1264, lon: 62.3225, hotel: 5000 },
};
export const PK_CITY_NAMES = Object.keys(PK_CITIES).sort();

// How many trips to the clinic a treatment usually needs.
export const VISITS = {
  "Dental Implant": 3,
  "Veneers (per tooth)": 2,
  Braces: 6,
  "Root Canal": 2,
  Crown: 2,
  "Teeth Whitening": 1,
  "Gum Treatment": 2,
  "Full Smile Makeover": 3,
};

// Known one-way coach fares (PKR). Everything else is estimated from road distance.
const KNOWN_FARES = {
  "Jauharabad|Islamabad": 2000,
  "Lahore|Islamabad": 2500,
  "Karachi|Lahore": 7500,
  "Sargodha|Lahore": 1600,
  "Multan|Lahore": 2700,
  "Peshawar|Islamabad": 1300,
  "Faisalabad|Lahore": 1300,
};
const RS_PER_KM = 9; // coach / wagon average
const ROAD_FACTOR = 1.3; // straight line → road

export function findCity(name) {
  if (!name) return null;
  const k = PK_CITY_NAMES.find((c) => c.toLowerCase() === String(name).trim().toLowerCase());
  return k ? { name: k, ...PK_CITIES[k] } : null;
}

export function nearestCity(lat, lon) {
  let best = null;
  for (const name of PK_CITY_NAMES) {
    const d = straightKm({ lat, lon }, PK_CITIES[name]);
    if (!best || d < best.d) best = { name, d };
  }
  return best?.name;
}

function straightKm(a, b) {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Road trip between two Pakistani cities: km, hours, one-way fare per person (PKR). */
export function roadTrip(fromName, toName) {
  const a = findCity(fromName), b = findCity(toName);
  if (!a || !b) return null;
  if (a.name === b.name) return { km: 0, hours: 0, fare: 200, known: false }; // local rickshaw
  const km = Math.round(straightKm(a, b) * ROAD_FACTOR);
  const known = KNOWN_FARES[`${a.name}|${b.name}`] ?? KNOWN_FARES[`${b.name}|${a.name}`];
  const fare = known ?? Math.max(300, Math.round((km * RS_PER_KM) / 50) * 50);
  return { km, hours: Math.round((km / 55) * 10) / 10, fare, known: known != null };
}

/**
 * Domestic trip cost in PKR.
 * people = patient + companions; stay = needs a hotel night per visit.
 */
export function pkTrip({ treatment, fromCity, toCity, people = 1, stay = false }) {
  const trip = roadTrip(fromCity, toCity);
  if (!trip) return null;
  const visits = VISITS[treatment] || 1;
  const travel = trip.fare * 2 * visits * people;
  const sameCity = trip.km === 0;
  const nights = stay && !sameCity ? visits : 0;
  const rooms = Math.ceil(people / 2);
  const hotelNight = findCity(toCity)?.hotel || 3500;
  const hotel = nights * hotelNight * rooms;
  return { ...trip, visits, people, nights, hotelNight, travel, hotel };
}

export const toUsd = (pkr) => pkr / PKR_PER_USD;
