export default function CaseStudySummary({ hook, specs, evidence }: {
  hook: string;
  specs: string[];
  evidence: string[][];
}) {
  return (
    <div className="mt-6 max-w-5xl">
      <p className="max-w-3xl text-xl leading-snug text-[var(--folio-copy)] sm:text-2xl">{hook}</p>
      <ul aria-label="Specs and tools" className="mt-5 flex flex-wrap gap-2">
        {specs.map((spec) => (
          <li key={spec} className="rounded-full border border-[var(--hairline)] px-3 py-1 text-base text-[var(--foil)]">
            {spec}
          </li>
        ))}
      </ul>
      <ul aria-label="Engineering summary" className="mt-6 grid gap-4 sm:grid-cols-2">
        {evidence.map(([label, text]) => (
          <li key={label} className="border-l border-[var(--hairline)] pl-3 text-base leading-snug sm:text-lg">
            <strong className="block text-[var(--foil)]">{label}</strong>
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
