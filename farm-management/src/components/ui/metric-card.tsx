import { Kpi } from "@/lib/types";
import { TrendingDown, TrendingUp } from "lucide-react";

type MetricCardProps = {
  metric: Kpi;
};

export function MetricCard({ metric }: MetricCardProps) {
  const isPositive = metric.trend >= 0;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-slate-900/60">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-300">
          {metric.title}
        </p>
        <span
          className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
            isPositive
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-rose-500/15 text-rose-300"
          }`}
        >
          {isPositive ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          {metric.trend}%
        </span>
      </div>
      <p className="text-3xl font-semibold text-white">{metric.value}</p>
      <p className="text-sm text-slate-400">{metric.helper}</p>
    </div>
  );
}
