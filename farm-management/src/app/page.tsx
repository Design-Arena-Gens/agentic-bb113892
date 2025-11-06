import { getFarmSnapshot } from "@/lib/store";
import { FarmDashboard } from "@/components/dashboard/farm-dashboard";

export default async function Home() {
  const snapshot = await getFarmSnapshot();
  return <FarmDashboard snapshot={snapshot} />;
}
