export function SectionNav() {
  const sections = [
    { id: "market-moves", label: "Market Moves" },
    { id: "deal-download", label: "Deal Download" },
    { id: "tech-trends", label: "Tech Trends" },
  ];

  return (
    <nav className="flex gap-4 border-b pb-3">
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}
