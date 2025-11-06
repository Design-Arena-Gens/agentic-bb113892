import { CloudSun, Radar, SatelliteDish } from "lucide-react";
import dayjs from "dayjs";
import { IntegrationData } from "@/lib/types";

type TopNavProps = {
  integration: IntegrationData;
};

export function TopNav({ integration }: TopNavProps) {
  const { weather, market } = integration;

  return (
    <header className="sticky top-0 z-50 flex h-24 items-center justify-between border-b border-white/10 bg-slate-950/70 px-8 backdrop-blur">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
          Sitamarhi Commercial Goatery
        </p>
        <h1 className="text-2xl font-semibold text-white">
          Integrated Farm Command Center
        </h1>
        <p className="text-sm text-slate-400">
          {dayjs(weather.fetchedAt).format("dddd, DD MMM YYYY • hh:mm A")}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <CloudSun className="h-5 w-5 text-amber-300" />
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-300">
              Weather Intelligence
            </p>
            <p className="text-sm text-white">
              {weather.temperatureC}°C • {weather.humidity}% RH • Rain{" "}
              {weather.rainfallMm} mm
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
          <Radar className="h-5 w-5 text-emerald-300" />
          <div>
            <p className="text-xs uppercase tracking-wide text-emerald-200">
              Market Index
            </p>
            <p className="text-sm text-white">
              Meat ₹{market.meatPriceInrPerKg}/kg • Milk ₹
              {market.milkPriceInrPerLitre}/L
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 lg:flex">
          <SatelliteDish className="h-5 w-5 text-cyan-300" />
          <div>
            <p className="text-xs uppercase tracking-wide text-cyan-200">
              Govt Programs
            </p>
            <p className="text-sm text-white">
              {integration.governmentSchemes.length} active opportunities
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
