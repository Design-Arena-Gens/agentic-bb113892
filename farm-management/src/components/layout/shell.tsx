"use client";

import { useEffect } from "react";
import useSWR from "swr";
import { Sidebar } from "./sidebar";
import { TopNav } from "./top-nav";
import { FarmSnapshot } from "@/lib/types";

const fetcher = (url: string) =>
  fetch(url, { cache: "no-store" }).then((res) => res.json());

type ShellProps = {
  initialData: FarmSnapshot;
  children: (data: FarmSnapshot) => React.ReactNode;
};

export function Shell({ initialData, children }: ShellProps) {
  const { data, mutate } = useSWR<FarmSnapshot>("/api/dashboard", fetcher, {
    fallbackData: initialData,
    refreshInterval: 60_000,
  });
  useEffect(() => {
    const interval = setInterval(() => {
      mutate();
    }, 120_000);
    return () => clearInterval(interval);
  }, [mutate]);

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <span className="text-slate-300">Loading Sitamarhi farm intelligence…</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen text-slate-100">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <TopNav integration={data.integrationData} />
        <main className="space-y-8 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-8 py-10">
          {children(data)}
        </main>
      </div>
    </div>
  );
}
