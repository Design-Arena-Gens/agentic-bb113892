"use client";

import { useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Binary,
  CircleDot,
  Cpu,
  DollarSign,
  Droplets,
  HeartPulse,
  Layers,
  Network,
  ShieldCheck,
  Users,
} from "lucide-react";

const navItems = [
  { href: "#identity", label: "Identity & Registry", icon: ShieldCheck },
  { href: "#breeding", label: "Breeding & Genetics", icon: Layers },
  { href: "#health", label: "Health Management", icon: HeartPulse },
  { href: "#weight", label: "Growth Performance", icon: Activity },
  { href: "#movement", label: "Movement Tracking", icon: CircleDot },
  { href: "#nutrition", label: "Nutrition & Feed", icon: Droplets },
  { href: "#financials", label: "Financials", icon: DollarSign },
  { href: "#production", label: "Production & Sales", icon: Binary },
  { href: "#staff", label: "Staff & Tasks", icon: Users },
  { href: "#analytics", label: "Reporting & Analytics", icon: BarChart3 },
  { href: "#alerts", label: "Alerts & Notifications", icon: AlertTriangle },
  { href: "#ai", label: "AI Co-pilot", icon: Cpu },
  { href: "#integrations", label: "Integrations", icon: Network },
];

export function Sidebar() {
  const [expanded, setExpanded] = useState(true);

  return (
    <aside
      className={clsx(
        "h-screen shrink-0 border-r border-white/10 bg-slate-900/60 backdrop-blur",
        expanded ? "w-72" : "w-20",
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-400">
            Sitamarhi, Bihar
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Goat Intelligence Hub
          </span>
        </div>
        <button
          className="rounded-md border border-white/10 px-2 py-1 text-xs uppercase tracking-wide text-slate-300 transition hover:border-white/30 hover:text-white"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "Collapse" : "Expand"}
        </button>
      </div>

      <nav className="mt-4 space-y-1 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Icon className="h-4 w-4 opacity-70 transition group-hover:opacity-100" />
              <span
                className={clsx(
                  "whitespace-nowrap",
                  expanded ? "opacity-100" : "opacity-0",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
