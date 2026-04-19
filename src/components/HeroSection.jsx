import { GraduationCap, Landmark, ScrollText, UserRound } from "lucide-react";

export function HeroSection({ projectMeta, sourceLabel, totalRows, totalCountries }) {
  const detailCards = [
    {
      label: "Course",
      value: projectMeta.courseName,
      icon: GraduationCap,
    },
    {
      label: "Student",
      value: projectMeta.studentName,
      icon: UserRound,
    },
    {
      label: "Professor",
      value: projectMeta.professorName,
      icon: Landmark,
    },
    {
      label: "Roll Number",
      value: projectMeta.rollNumber,
      icon: ScrollText,
    },
  ];

  return (
    <section id="top" className="section-shell pt-8 sm:pt-10">
      <div className="panel relative overflow-hidden p-8 sm:p-12">
        <div className="absolute inset-0 bg-hero-grid grid-pattern opacity-70" />
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-brand-100 blur-3xl" />
        <div className="absolute -bottom-24 left-12 h-60 w-60 rounded-full bg-orange-100 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[1.35fr_0.9fr]">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
              <span className="legend-dot bg-brand-500" />
              Presentation-ready academic dashboard
            </div>
            <div className="space-y-4">
              <p className="section-kicker">Global Trade Network Analysis</p>
              <h1 className="font-display text-4xl font-semibold leading-tight text-slate-950 sm:text-6xl">
                {projectMeta.subtitle}
              </h1>
              <p className="max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
                {projectMeta.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg">
                Source: {sourceLabel}
              </div>
              <div className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">
                Parsed rows: {totalRows.toLocaleString("en-US")}
              </div>
              <div className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">
                Countries in network: {totalCountries}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {detailCards.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-3xl border border-slate-200/80 bg-white/85 p-5 shadow-soft"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                    <Icon size={18} />
                  </div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {label}
                  </p>
                </div>
                <p className="text-lg font-bold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
