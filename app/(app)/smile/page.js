import { PageTitle } from "@/components/bits";
import { SmileVisualizer } from "@/components/smile-visualizer";

export const metadata = { title: "Smile Visualizer · Global Smile" };

export default async function SmilePage({ searchParams }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Smile Visualizer" subtitle="Choose a treatment and see what it changes, before you book or travel." />
      <SmileVisualizer initialTreatment={sp.treatment} />
    </div>
  );
}
