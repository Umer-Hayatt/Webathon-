// Appointment slots from a clinic's working days and hours, minus taken times.

const TZ = {
  Pakistan: { name: "Asia/Karachi", offset: 5 },
  Turkey: { name: "Europe/Istanbul", offset: 3 },
  Thailand: { name: "Asia/Bangkok", offset: 7 },
  "United Arab Emirates": { name: "Asia/Dubai", offset: 4 },
  Malaysia: { name: "Asia/Kuala_Lumpur", offset: 8 },
  Hungary: { name: "Europe/Budapest", offset: 1 },
};
export const tzFor = (country) => TZ[country] || TZ.Pakistan;

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toMin = (t) => {
  const [h, m] = String(t || "0:0").split(":").map(Number);
  return h * 60 + (m || 0);
};

/**
 * Next `days` days of free slots.
 * earliestMinutes: skip slots before open + this (patient travelling the same morning).
 * Returns [{ key, label, slots: [{ iso, label }] }]
 */
export function buildSlots({ clinic, taken = [], days = 7, now = new Date(), earliestMinutes = 0, startDay = 1 }) {
  const { offset } = tzFor(clinic.country);
  const workDays = clinic.working_days?.length ? clinic.working_days : [1, 2, 3, 4, 5, 6];
  const open = toMin(clinic.open_time || "10:00"), close = toMin(clinic.close_time || "18:00");
  const step = Number(clinic.slot_minutes) || 30;
  const takenSet = new Set(taken.map((t) => new Date(t).getTime()));
  const localNow = new Date(now.getTime() + offset * 3600e3); // clinic-local wall clock, read via UTC getters
  const out = [];
  for (let d = startDay; d <= startDay + days + 7 && out.length < days; d++) { // from tomorrow by default
    const day = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate() + d));
    if (!workDays.includes(day.getUTCDay())) continue;
    const slots = [];
    for (let m = open + earliestMinutes; m + step <= close; m += step) {
      const utc = day.getTime() + m * 60e3 - offset * 3600e3;
      if (takenSet.has(utc)) continue;
      const hh = Math.floor(m / 60), mm = m % 60;
      slots.push({ iso: new Date(utc).toISOString(), label: `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}` });
    }
    if (slots.length) {
      out.push({
        key: day.toISOString().slice(0, 10),
        label: `${DAY_NAMES[day.getUTCDay()]} ${day.getUTCDate()} ${day.toLocaleString("en-GB", { month: "short", timeZone: "UTC" })}`,
        slots,
      });
    }
  }
  return out;
}

export function formatAppointment(iso, country) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: tzFor(country).name, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
  });
}
