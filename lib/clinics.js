/** Load approved clinics with prices (as a map) and rating stats. */
export async function loadClinics(supabase, { ids } = {}) {
  let q = supabase.from("clinics").select("*, clinic_prices(treatment, price_usd)").eq("status", "approved");
  if (ids) q = q.in("id", ids);
  const [{ data: clinics }, { data: stats }] = await Promise.all([q, supabase.from("clinic_stats").select("*")]);
  const byId = Object.fromEntries((stats || []).map((s) => [s.clinic_id, s]));
  return (clinics || []).map((c) => ({
    ...c,
    prices: Object.fromEntries((c.clinic_prices || []).map((p) => [p.treatment, Number(p.price_usd)])),
    avg_rating: Number(byId[c.id]?.avg_rating || 0),
    review_count: Number(byId[c.id]?.review_count || 0),
  }));
}
