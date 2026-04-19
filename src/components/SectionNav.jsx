const navItems = [
  { id: "overview", label: "Overview" },
  { id: "dataset", label: "Dataset" },
  { id: "exporters", label: "Exporters" },
  { id: "network", label: "Network" },
  { id: "map", label: "Map" },
  { id: "analysis", label: "Analysis" },
  { id: "methodology", label: "Methodology" },
];

export function SectionNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="section-shell">
        <nav
          className="flex items-center justify-between gap-4 py-3"
          aria-label="Section navigation"
        >
          <a href="#top" className="font-display text-lg font-semibold text-slate-900">
            Trade Network Project
          </a>
          <div className="hidden flex-wrap items-center gap-2 lg:flex">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
