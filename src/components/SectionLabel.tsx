export function SectionLabel({
  index,
  title,
  light = false,
}: {
  index: string;
  title: string;
  light?: boolean;
}) {
  return (
    <p
      className={`font-mono text-[11px] uppercase tracking-[0.22em] tabular-nums mb-5 ${
        light ? 'text-[#555650]' : 'text-[#A8A8A2]'
      }`}
    >
      {index} / {title}
    </p>
  );
}
