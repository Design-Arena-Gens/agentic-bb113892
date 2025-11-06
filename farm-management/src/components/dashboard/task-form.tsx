"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import dayjs from "dayjs";
import { StaffMember, Task } from "@/lib/types";

type TaskFormProps = {
  staff: StaffMember[];
};

export function TaskForm({ staff }: TaskFormProps) {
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
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      priority: formData.get("priority") as Task["priority"],
      category: formData.get("category") as Task["category"],
      dueDate: formData.get("dueDate") as string,
      assignedTo: formData.get("assignedTo") as string,
    };

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? "Failed to create task");
      }

      form.reset();
      setMessage("Task generated and routed to selected staff member.");
      mutate("/api/dashboard");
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
      className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-cyan-100">
          <span>Task Title</span>
          <input
            name="title"
            placeholder="Pasture hydration audit"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-400/40 transition focus:ring"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-cyan-100">
          <span>Priority</span>
          <select
            name="priority"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-400/40 transition focus:ring"
            defaultValue="medium"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-cyan-100">
          <span>Category</span>
          <select
            name="category"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-400/40 transition focus:ring"
            defaultValue="health"
          >
            <option value="health">Health</option>
            <option value="breeding">Breeding</option>
            <option value="nutrition">Nutrition</option>
            <option value="maintenance">Maintenance</option>
            <option value="reporting">Reporting</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-cyan-100">
          <span>Due Date</span>
          <input
            type="date"
            min={dayjs().format("YYYY-MM-DD")}
            name="dueDate"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-400/40 transition focus:ring"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-cyan-100 md:col-span-2">
          <span>Assignee</span>
          <select
            name="assignedTo"
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-400/40 transition focus:ring"
            required
          >
            <option value="">Select team member</option>
            {staff.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} • {member.role.replace("-", " ")}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-4 flex flex-col gap-2 text-sm text-cyan-100">
        <span>Task Description</span>
        <textarea
          name="description"
          rows={3}
          placeholder="Detail the scope of work, monitoring checkpoints and expected data."
          className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-400/40 transition focus:ring"
          required
        />
      </label>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-cyan-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:bg-cyan-800/50 disabled:text-cyan-200"
        >
          {loading ? "Dispatching…" : "Create Task"}
        </button>
        {message ? (
          <p className="text-sm text-cyan-100">{message}</p>
        ) : null}
      </div>
    </form>
  );
}
