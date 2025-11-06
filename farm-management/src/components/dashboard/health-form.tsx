"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import dayjs from "dayjs";
import { Goat } from "@/lib/types";

type HealthFormProps = {
  goats: Goat[];
};

export function HealthForm({ goats }: HealthFormProps) {
  const { mutate } = useSWRConfig();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      goatId: formData.get("goatId") as string,
      diagnosis: formData.get("diagnosis") as string,
      treatment: formData.get("treatment") as string,
      veterinarian: formData.get("veterinarian") as string,
      followUpDate: formData.get("followUpDate") as string,
    };

    try {
      const response = await fetch("/api/health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? "Failed to store health record");
      }

      form.reset();
      setMessage("Health intervention logged and follow-up auto scheduled.");
      mutate("/api/dashboard");
      mutate("/api/health");
      mutate("/api/tasks");
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error ? error.message : "Unexpected system error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-rose-100">
          <span>Goat</span>
          <select
            name="goatId"
            required
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-rose-400/40 transition focus:ring"
          >
            <option value="">Select goat</option>
            {goats.map((goat) => (
              <option key={goat.id} value={goat.id}>
                {goat.name} ({goat.tag})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-rose-100">
          <span>Attending Veterinarian</span>
          <input
            name="veterinarian"
            placeholder="Dr. Kavita Singh"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-rose-400/40 transition focus:ring"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-rose-100 md:col-span-2">
          <span>Diagnosis</span>
          <textarea
            name="diagnosis"
            rows={2}
            placeholder="Subclinical mastitis – monsoon onset risk"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-rose-400/40 transition focus:ring"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-rose-100 md:col-span-2">
          <span>Treatment Protocol</span>
          <textarea
            name="treatment"
            rows={3}
            placeholder="Neem spray + probiotic feed additive, monitor SCC daily"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-rose-400/40 transition focus:ring"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-rose-100">
          <span>Follow-up Date</span>
          <input
            type="date"
            min={dayjs().format("YYYY-MM-DD")}
            name="followUpDate"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-rose-400/40 transition focus:ring"
          />
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-rose-400 px-4 py-2 text-sm font-semibold text-rose-950 transition hover:bg-rose-300 disabled:cursor-wait disabled:bg-rose-800/50 disabled:text-rose-200"
        >
          {loading ? "Saving…" : "Log Health Event"}
        </button>
        {message ? (
          <p className="text-sm text-rose-100">{message}</p>
        ) : null}
      </div>
    </form>
  );
}
