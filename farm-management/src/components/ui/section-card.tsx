import { ReactNode } from "react";

type SectionCardProps = {
  id: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function SectionCard({
  id,
  title,
  description,
  actions,
  children,
}: SectionCardProps) {
  return (
    <section
      id={id}
      className="scroll-mt-28 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/50"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          {description ? (
            <p className="text-sm text-slate-400">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}
