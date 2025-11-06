"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import dayjs from "dayjs";
import { Goat } from "@/lib/types";

type GoatFormProps = {
  goats: Goat[];
};

export function GoatForm({ goats }: GoatFormProps) {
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
      name: formData.get("name") as string,
      tag: formData.get("tag") as string,
      breed: formData.get("breed") as string,
      gender: formData.get("gender") as "doe" | "buck" | "kid",
      birthDate: formData.get("birthDate") as string,
      location: formData.get("location") as string,
      sireId: formData.get("sireId") || undefined,
      damId: formData.get("damId") || undefined,
      notes: formData.get("notes") || undefined,
    };

    try {
      const response = await fetch("/api/goats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? "Failed to create goat record");
      }

      form.reset();
      setMessage("Goat registration saved and biometrics synchronized.");
      mutate("/api/dashboard");
      mutate("/api/goats");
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
      className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">Goat Name</span>
          <input
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
            name="name"
            placeholder="Sitamarhi Vanguard"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">RFID / Tag</span>
          <input
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 uppercase text-white outline-none ring-emerald-500/40 transition focus:ring"
            name="tag"
            placeholder="RFID-031"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">Breed</span>
          <input
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
            name="breed"
            placeholder="Black Bengal"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">Gender</span>
          <select
            name="gender"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
            defaultValue="doe"
          >
            <option value="doe">Doe</option>
            <option value="buck">Buck</option>
            <option value="kid">Kid</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">Birth Date</span>
          <input
            type="date"
            max={dayjs().format("YYYY-MM-DD")}
            name="birthDate"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">Current Location / Pen</span>
          <input
            name="location"
            placeholder="Barn C • Azolla block"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">Sire (optional)</span>
          <select
            name="sireId"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
            defaultValue=""
          >
            <option value="">Select sire</option>
            {goats
              .filter((goat) => goat.gender === "buck")
              .map((goat) => (
                <option key={goat.id} value={goat.id}>
                  {goat.name} ({goat.tag})
                </option>
              ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-slate-300">Dam (optional)</span>
          <select
            name="damId"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
            defaultValue=""
          >
            <option value="">Select dam</option>
            {goats
              .filter((goat) => goat.gender === "doe")
              .map((goat) => (
                <option key={goat.id} value={goat.id}>
                  {goat.name} ({goat.tag})
                </option>
              ))}
          </select>
        </label>
      </div>

      <label className="mt-4 flex flex-col gap-2 text-sm">
        <span className="text-slate-300">Strategic Notes</span>
        <textarea
          name="notes"
          rows={3}
          placeholder="Lineage, temperament, targeted breeding plan, etc."
          className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none ring-emerald-500/40 transition focus:ring"
        />
      </label>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-wait disabled:bg-emerald-700/50 disabled:text-emerald-200"
        >
          {loading ? "Registering…" : "Register Goat"}
        </button>
        {message ? (
          <p className="text-sm text-emerald-300">{message}</p>
        ) : null}
      </div>
    </form>
  );
}
