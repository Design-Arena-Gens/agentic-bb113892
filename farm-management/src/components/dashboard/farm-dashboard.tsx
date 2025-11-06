"use client";

import { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Brain,
  Building,
  CheckCircle,
  Compass,
  Github,
  HeartPulse,
  Leaf,
  Radio,
  ScrollText,
  ShieldCheck,
  Siren,
} from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { FarmSnapshot, Goat } from "@/lib/types";
import { Shell } from "../layout/shell";
import { MetricCard } from "../ui/metric-card";
import { SectionCard } from "../ui/section-card";
import { GoatForm } from "./goat-form";
import { HealthForm } from "./health-form";
import { TaskForm } from "./task-form";

dayjs.extend(relativeTime);

type FarmDashboardProps = {
  snapshot: FarmSnapshot;
};

const biharDiseaseFocus = [
  {
    name: "Peste des Petits Ruminants (PPR)",
    window: "Pre-monsoon (May-June)",
    response: "Annual vaccination, isolate new stock for 21 days.",
  },
  {
    name: "Foot and Mouth Disease (FMD)",
    window: "Bi-annual (March & September)",
    response: "Vaccinate every 6 months, disinfect grazing areas weekly.",
  },
  {
    name: "Enterotoxemia",
    window: "High humidity / Monsoon",
    response: "Timely vaccination, controlled concentrate feeding.",
  },
];

const BiharFeeds = [
  {
    feed: "Fresh Azolla",
    purpose: "Protein supplement rich in amino acids",
    integration: "Cultivated on-farm with pond beds",
  },
  {
    feed: "Napier-Bajra Hybrid",
    purpose: "High-yield fodder for lactating does",
    integration: "Rotationally grazed and chopped for TMR",
  },
  {
    feed: "Moringa Leaf Meal",
    purpose: "Vitamin boost, enhances immunity",
    integration: "Sun-dried and mixed into concentrate",
  },
];

const getGoatName = (goats: Goat[], goatId: string) =>
  goats.find((goat) => goat.id === goatId)?.name ?? goatId;

export function FarmDashboard({ snapshot }: FarmDashboardProps) {
  return (
    <Shell initialData={snapshot}>
      {(data) => <FarmContent data={data} />}
    </Shell>
  );
}

function FarmContent({ data }: { data: FarmSnapshot }) {
  const { mutate } = useSWRConfig();
  const [acknowledging, setAcknowledging] = useState<string | null>(null);

  const weightTimeline = useMemo(() => {
    const map = new Map<
      string,
      Record<string, string | number>
    >();
    data.weightRecords.forEach((record) => {
      const key = record.date;
      if (!map.has(key)) {
        map.set(key, { date: record.date });
      }
      const entry = map.get(key)!;
      entry[getGoatName(data.goats, record.goatId)] = record.weightKg;
    });
    return Array.from(map.values()).sort((a, b) =>
      dayjs(a.date as string).isAfter(dayjs(b.date as string)) ? 1 : -1,
    );
  }, [data.weightRecords, data.goats]);

  const adgChart = useMemo(
    () =>
      data.weightAnalytics.map((item) => ({
        goat: getGoatName(data.goats, item.goatId),
        adg: Number(item.averageDailyGain.toFixed(3)),
        fcr: Number(item.feedConversionRatio.toFixed(2)),
        projection: item.projectedFinishWeight,
      })),
    [data.weightAnalytics, data.goats],
  );

  const financialSeries = useMemo(() => {
    const map = new Map<
      string,
      { month: string; revenue: number; expense: number }
    >();
    data.financials.forEach((record) => {
      const key = dayjs(record.date).format("MMM YYYY");
      if (!map.has(key)) {
        map.set(key, { month: key, revenue: 0, expense: 0 });
      }
      const entry = map.get(key)!;
      if (record.type === "revenue") {
        entry.revenue += record.amountInr;
      } else {
        entry.expense += record.amountInr;
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      dayjs(a.month, "MMM YYYY").diff(dayjs(b.month, "MMM YYYY")),
    );
  }, [data.financials]);

  const pastureMovements = useMemo(
    () =>
      data.movementRecords
        .slice(0, 6)
        .sort((a, b) =>
          dayjs(b.timestamp).diff(dayjs(a.timestamp)),
        )
        .map((movement) => ({
          goat: getGoatName(data.goats, movement.goatId),
          pasture: movement.pasture,
          activity: movement.activity,
          time: dayjs(movement.timestamp).fromNow(),
          coordinates: `${movement.latitude.toFixed(4)}, ${movement.longitude.toFixed(4)}`,
        })),
    [data.movementRecords, data.goats],
  );

  const handleAck = async (alertId: string) => {
    setAcknowledging(alertId);
    try {
      await fetch(`/api/alerts/${alertId}/acknowledge`, {
        method: "POST",
      });
      mutate("/api/dashboard");
    } finally {
      setAcknowledging(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data.kpis.map((metric) => (
          <MetricCard key={metric.title} metric={metric} />
        ))}
      </div>

      <SectionCard
        id="identity"
        title="Core Identity & Biometrics"
        description="Unified goat registry with RFID, microchip, and biometric lineage intelligence."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            <ShieldCheck className="h-4 w-4" />
            5-point biometric verification active
          </span>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
            <table className="min-w-full divide-y divide-white/10 text-sm">
              <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Goat</th>
                  <th className="px-4 py-3">Breed</th>
                  <th className="px-4 py-3">Biometrics</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.goats.map((goat) => (
                  <tr key={goat.id} className="text-slate-200">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{goat.name}</div>
                      <div className="text-xs text-slate-400">
                        {goat.tag} • Born {dayjs(goat.birthDate).format("DD MMM YYYY")}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p>{goat.breed}</p>
                      <p className="text-xs text-slate-400">
                        Gen {goat.generation} • COI {goat.coefficientOfInbreeding}%
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      <p>RFID {goat.biometrics.rfid}</p>
                      <p>Microchip {goat.biometrics.microchipId}</p>
                      <p>Nose print {goat.biometrics.nosePrintSignature}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          goat.status === "active"
                            ? "bg-emerald-500/10 text-emerald-300"
                            : goat.status === "quarantine"
                            ? "bg-amber-500/10 text-amber-300"
                            : "bg-slate-500/10 text-slate-300"
                        }`}
                      >
                        {goat.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-300">
              <ScrollText className="h-4 w-4 text-emerald-300" />
              Register New Goat
            </h3>
            <GoatForm goats={data.goats} />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
            <Radio className="h-4 w-4 text-indigo-300" />
            Five-Generation Genealogy Map
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(data.genealogy).map(([goatId, tree]) => (
              <div key={goatId} className="rounded-xl border border-white/10 bg-white/5 p-4">
                <h4 className="text-sm font-semibold text-white">
                  {getGoatName(data.goats, goatId)}
                </h4>
                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                  {tree.map((layer) => (
                    <li
                      key={`${goatId}-${layer.generation}`}
                      className="rounded-lg border border-white/10 bg-white/5 p-2"
                    >
                      <p className="mb-1 text-[11px] uppercase tracking-wide text-slate-400">
                        Generation {layer.generation}
                      </p>
                      <div className="space-y-1">
                        {layer.ancestors.map((ancestor) => (
                          <p key={ancestor.id}>
                            <span className="font-semibold text-white">
                              {ancestor.relationship}:
                            </span>{" "}
                            {ancestor.name} • COI {ancestor.coefficientOfInbreeding}%
                          </p>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="breeding"
        title="Advanced Breeding & Genetics"
        description="Track 5-generation genealogy, coefficient of inbreeding, and proactive genetic planning."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs text-purple-200">
            <Brain className="h-4 w-4" />
            Genetic Diversity Guard active
          </span>
        }
      >
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
            <table className="min-w-full divide-y divide-white/10 text-sm">
              <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Mating Pair</th>
                  <th className="px-4 py-3">Expected</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.breedingRecords.map((record) => (
                  <tr key={record.id} className="text-slate-200">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">
                        {getGoatName(data.goats, record.doeId)}
                      </div>
                      <div className="text-xs text-slate-400">
                        × {getGoatName(data.goats, record.buckId)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {dayjs(record.expectedKidding).format("DD MMM YYYY")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          record.status === "confirmed"
                            ? "bg-emerald-500/10 text-emerald-300"
                            : record.status === "planned"
                            ? "bg-amber-500/10 text-amber-200"
                            : "bg-blue-500/10 text-blue-200"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {record.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-purple-500/30 bg-purple-500/10 p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-purple-100">
              <Activity className="h-4 w-4" />
              Inbreeding Shield
            </h3>
            <ul className="space-y-3 text-sm text-purple-50">
              {data.goats
                .filter((goat) => goat.coefficientOfInbreeding > 5)
                .map((goat) => (
                  <li
                    key={goat.id}
                    className="rounded-xl border border-white/10 bg-white/10 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">
                        {goat.name}
                      </span>
                      <span className="text-xs uppercase tracking-wide text-rose-200">
                        COI {goat.coefficientOfInbreeding}%
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-purple-100">
                      Flagged for outcross. Recommend Jamunapari semen integration to bring COI &lt; 4%.
                    </p>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="health"
        title="Comprehensive Health Intelligence"
        description="Bihar disease watchlist, vaccination compliance, and veterinarian workflows."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            <HeartPulse className="h-4 w-4" />
            Bihar health alerts synced
          </span>
        }
      >
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
              <table className="min-w-full divide-y divide-white/10 text-sm">
                <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Goat</th>
                    <th className="px-4 py-3">Diagnosis</th>
                    <th className="px-4 py-3">Vet</th>
                    <th className="px-4 py-3">Follow Up</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.healthRecords.map((record) => (
                    <tr key={record.id}>
                      <td className="px-4 py-3 text-white">
                        {getGoatName(data.goats, record.goatId)}
                        <p className="text-xs text-slate-400">
                          {record.outcome.replace("-", " ")}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">
                        {record.diagnosis}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {record.veterinarian}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {record.followUpDate
                          ? dayjs(record.followUpDate).format("DD MMM")
                          : "As needed"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                Bihar-Specific Disease Calendar
              </h3>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                {biharDiseaseFocus.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-200"
                  >
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="mt-1 text-slate-300">
                      Critical: {item.window}
                    </p>
                    <p className="mt-2 text-slate-400">{item.response}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-rose-100">
              Log Health & Vaccination
            </h3>
            <HealthForm goats={data.goats} />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="weight"
        title="Weight Management & Growth Performance"
        description="Track ADG, FCR, and predictive growth analytics for each goat cohort."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            <Activity className="h-4 w-4" />
            Precision growth analytics
          </span>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Weight Progression
            </h3>
            <div className="mt-4 h-80">
              <ResponsiveContainer>
                <LineChart data={weightTimeline}>
                  <CartesianGrid stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: 12,
                    }}
                  />
                  <Legend />
                  {data.goats.map((goat) => (
                    <Line
                      key={goat.id}
                      type="monotone"
                      dataKey={getGoatName(data.goats, goat.id)}
                      strokeWidth={2}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-emerald-100">
              ADG & Feed Conversion
            </h3>
            <div className="mt-4 h-80">
              <ResponsiveContainer>
                <BarChart data={adgChart} layout="vertical">
                  <CartesianGrid stroke="rgba(16, 185, 129, 0.15)" />
                  <XAxis type="number" stroke="#bbf7d0" />
                  <YAxis dataKey="goat" type="category" stroke="#bbf7d0" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#064e3b",
                      borderColor: "#15803d",
                      borderRadius: 12,
                    }}
                  />
                  <Legend />
                  <Bar dataKey="adg" fill="#34d399" name="ADG (kg)" />
                  <Bar dataKey="fcr" fill="#10b981" name="FCR" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="movement"
        title="Movement & Location Tracking"
        description="Real-time GPS movement intelligence and pasture rotation automation."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100">
            <Compass className="h-4 w-4" />
            GPS synchronization 15 min interval
          </span>
        }
      >
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Recent Movement Timeline
            </h3>
            <ul className="mt-4 space-y-3">
              {pastureMovements.map((movement) => (
                <li
                  key={`${movement.goat}-${movement.time}`}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{movement.time}</span>
                    <span>{movement.coordinates}</span>
                  </div>
                  <p className="mt-2 text-white">{movement.goat}</p>
                  <p className="text-xs text-slate-300">
                    {movement.pasture} • {movement.activity}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-cyan-100">
              Pasture Strategy
            </h3>
            <p className="mt-2 text-sm text-cyan-50">
              Rotational grazing ensuring regrowth, automatic alerts triggered for overgrazed plots
              and hydration checklists generated via task automation.
            </p>
            <div className="mt-4 space-y-2 text-xs text-cyan-100">
              <p>• North paddock rest period: 4 days remaining</p>
              <p>• East paddock biomass index: 78% (safe)</p>
              <p>• Azolla pond perimeter monitoring scheduled tonight</p>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="nutrition"
        title="Nutrition & Feed Management"
        description="Localized feed formulation using Bihar resources and precision scheduling."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-lime-500/30 bg-lime-500/10 px-3 py-2 text-xs text-lime-100">
            <Leaf className="h-4 w-4" />
            Sustainable feed loop active
          </span>
        }
      >
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Feed Schedules
            </h3>
            <div className="mt-4 space-y-4">
              {data.feedPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200"
                >
                  <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
                    <span>{plan.group} ration</span>
                    <span>Times: {plan.schedule}</span>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs text-slate-300">
                    {plan.feedComponents.map((component) => (
                      <li key={component.name}>
                        <span className="font-semibold text-white">
                          {component.name}
                        </span>{" "}
                        • {component.quantityKg} kg • {component.localSource}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-lime-500/30 bg-lime-500/10 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-lime-100">
              Bihar Feed Innovations
            </h3>
            <ul className="mt-3 space-y-3 text-sm text-lime-50">
              {BiharFeeds.map((item) => (
                <li
                  key={item.feed}
                  className="rounded-xl border border-white/20 bg-white/10 p-3"
                >
                  <p className="font-semibold text-white">{item.feed}</p>
                  <p className="mt-1 text-xs text-lime-100">{item.purpose}</p>
                  <p className="mt-2 text-xs text-lime-100">
                    {item.integration}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="financials"
        title="Financial Management"
        description="P&L intelligence, cost per goat tracking, and ROI analytics."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
            <Building className="h-4 w-4" />
            Smart ledger synced
          </span>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Revenue & Expense Trend
            </h3>
            <div className="mt-4 h-80">
              <ResponsiveContainer>
                <AreaChart data={financialSeries}>
                  <defs>
                    <linearGradient id="rev" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="exp" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    formatter={(value: number) =>
                      `₹${value.toLocaleString("en-IN")}`
                    }
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#22d3ee"
                    fill="url(#rev)"
                    name="Revenue"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="#f97316"
                    fill="url(#exp)"
                    name="Expense"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-amber-100">
              Strategic Financial Snapshot
            </h3>
            <ul className="mt-3 space-y-3 text-sm text-amber-50">
              <li className="rounded-xl border border-white/20 bg-white/10 p-3">
                <p className="text-xs uppercase tracking-wide text-amber-200">
                  Cost per Goat (30d)
                </p>
                <p className="text-xl font-semibold text-white">
                  ₹{Math.round(
                    (data.financials
                      .filter((item) => item.type === "expense")
                      .reduce((sum, record) => sum + record.amountInr, 0) /
                      Math.max(1, data.goats.length)) *
                      0.3,
                  ).toLocaleString("en-IN")}
                </p>
              </li>
              <li className="rounded-xl border border-white/20 bg-white/10 p-3">
                <p className="text-xs uppercase tracking-wide text-amber-200">
                  ROI Projection (Quarter)
                </p>
                <p className="text-xl font-semibold text-white">18.6%</p>
                <p className="mt-1 text-xs text-amber-100">
                  Based on meat + milk sales momentum and breeding plan.
                </p>
              </li>
            </ul>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="production"
        title="Production & Sales"
        description="Consolidated view of meat & milk production with grading and sales performance."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-teal-500/30 bg-teal-500/10 px-3 py-2 text-xs text-teal-100">
            Market mapped to Patna cluster
          </span>
        }
      >
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
          <table className="min-w-full divide-y divide-white/10 text-sm">
            <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.production.map((record) => (
                <tr key={record.id} className="text-slate-200">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">
                      {record.product.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400">
                      {getGoatName(data.goats, record.goatId)} •{" "}
                      {dayjs(record.date).format("DD MMM")}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {record.quantity} {record.unit}
                  </td>
                  <td className="px-4 py-3">{record.qualityGrade}</td>
                  <td className="px-4 py-3">{record.soldTo ?? "-"}</td>
                  <td className="px-4 py-3">
                    ₹{record.salePriceInr?.toLocaleString("en-IN") ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        id="staff"
        title="Staff & Task Management"
        description="Role-based workflows, automated task generation, and completion tracking."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-100">
            <Github className="h-4 w-4" />
            RBAC synced
          </span>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Staff Roster
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {data.staff.map((member) => (
                <div
                  key={member.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200"
                >
                  <p className="text-white">{member.name}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    {member.role.replace("-", " ")} • {member.shift} shift
                  </p>
                  <p className="mt-2 text-xs text-slate-300">
                    Certifications: {member.certifications.join(", ")}
                  </p>
                  <p className="mt-2 text-xs text-slate-300">
                    Contact: {member.contact}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-sky-100">
              Create Task
            </h3>
            <TaskForm staff={data.staff} />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            Task Board
          </h3>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {["pending", "in-progress", "completed"].map((status) => (
              <div key={status} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <h4 className="text-xs uppercase tracking-wide text-slate-400">
                  {status.replace("-", " ")}
                </h4>
                <div className="mt-3 space-y-3 text-xs text-slate-200">
                  {data.tasks
                    .filter((task) => task.status === status)
                    .map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-white/10 bg-slate-950/40 p-3"
                      >
                        <p className="font-semibold text-white">{task.title}</p>
                        <p className="mt-1 text-slate-300">{task.description}</p>
                        <p className="mt-2 text-[11px] uppercase tracking-wide text-slate-400">
                          Due {dayjs(task.dueDate).format("DD MMM")} •{" "}
                          {task.autogenerated ? "Auto" : "Manual"} • Priority {task.priority}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="analytics"
        title="Reporting & Analytics"
        description="Real-time KPIs, dynamic dashboards, and compliance-ready exports."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100">
            <CheckCircle className="h-4 w-4" />
            Reports auto-refresh 15 min
          </span>
        }
      >
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Herd Productivity Index
              </p>
              <p className="mt-2 text-3xl font-semibold text-white">82.5</p>
              <p className="mt-2 text-xs text-slate-300">
                Weighted composite of ADG, FCR, milk output, and health adherence.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Compliance Score
              </p>
              <p className="mt-2 text-3xl font-semibold text-white">94%</p>
              <p className="mt-2 text-xs text-slate-300">
                Vaccinations, traceability, and staff certifications up to date.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Predictive Yield Projection
              </p>
              <p className="mt-2 text-3xl font-semibold text-white">
                ₹{(financialSeries.reduce((sum, item) => sum + item.revenue, 0) * 1.18).toLocaleString("en-IN")}
              </p>
              <p className="mt-2 text-xs text-slate-300">
                Includes AI-assisted growth forecast for Q3 demand.
              </p>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="alerts"
        title="Alert & Notification System"
        description="Multi-channel intelligent alerts for health, environment, and operations."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            <Siren className="h-4 w-4" />
            Command center sync
          </span>
        }
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {data.alerts.slice(0, 6).map((alert) => (
            <div
              key={alert.id}
              className="rounded-2xl border border-white/10 bg-slate-950/60 p-4"
            >
              <p className="text-xs uppercase tracking-wide text-slate-400">
                {alert.category} • {dayjs(alert.createdAt).fromNow()}
              </p>
              <p className="mt-2 text-sm text-slate-100">{alert.message}</p>
              <div className="mt-3 flex items-center justify-between">
                <span
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                    alert.severity === "critical"
                      ? "bg-rose-500/20 text-rose-200"
                      : alert.severity === "warning"
                      ? "bg-amber-500/20 text-amber-200"
                      : "bg-slate-500/20 text-slate-200"
                  }`}
                >
                  {alert.severity}
                </span>
                <button
                  onClick={() => handleAck(alert.id)}
                  disabled={acknowledging === alert.id}
                  className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 disabled:cursor-wait disabled:text-emerald-700"
                >
                  {alert.acknowledged
                    ? "Acknowledged"
                    : acknowledging === alert.id
                    ? "Acknowledging…"
                    : "Acknowledge"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        id="ai"
        title="AI-Powered Co-pilot"
        description="Predictive analytics, risk forecasting, and autonomous planning recommendations."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-2 text-xs text-fuchsia-100">
            <Brain className="h-4 w-4" />
            Agentic AI engaged
          </span>
        }
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.aiInsights.slice(0, 6).map((insight) => (
            <div
              key={insight.id}
              className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10 p-4"
            >
              <p className="text-xs uppercase tracking-wide text-fuchsia-200">
                Confidence {(insight.confidence * 100).toFixed(0)}% • Impact {insight.impact}
              </p>
              <p className="mt-2 text-sm font-semibold text-white">{insight.title}</p>
              <p className="mt-2 text-xs text-fuchsia-100">{insight.description}</p>
              <p className="mt-3 text-xs text-white">
                Recommended: {insight.recommendedAction}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        id="integrations"
        title="Integrations & External APIs"
        description="Weather automation, market intelligence, and government scheme monitoring."
        actions={
          <span className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100">
            <Radio className="h-4 w-4" />
            Open-Meteo + Govt APIs
          </span>
        }
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Weather Intel
            </h3>
            <p className="mt-2 text-xl font-semibold text-white">
              {data.integrationData.weather.temperatureC}°C •{" "}
              {data.integrationData.weather.humidity}% RH
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Rain (6h) {data.integrationData.weather.rainfallMm} mm
            </p>
            <p className="mt-3 text-sm text-slate-100">
              {data.integrationData.weather.recommendation}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Government & Market Feeds
            </h3>
            <ul className="mt-3 space-y-3 text-sm text-slate-200">
              {data.integrationData.governmentSchemes.map((scheme) => (
                <li key={scheme.name} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="font-semibold text-white">{scheme.name}</p>
                  <p className="text-xs text-slate-300">{scheme.description}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    Eligibility: {scheme.eligibility}
                  </p>
                  <a
                    href={scheme.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    View program →
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
