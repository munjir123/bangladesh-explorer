export function FactList({ facts }: { facts: (readonly [label: string, value: string])[] }) {
  return (
    <dl className="mt-5 divide-y divide-line border-y border-line">
      {facts.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-muted">{label}</dt>
          <dd className="text-lg font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
