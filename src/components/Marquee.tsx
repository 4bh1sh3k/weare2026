type Props = {
  items: string[];
  speed?: "slow" | "normal" | "fast";
  className?: string;
  separator?: React.ReactNode;
};

export function Marquee({ items, speed = "normal", className = "", separator }: Props) {
  const cls =
    speed === "slow" ? "animate-marquee-slow" : speed === "fast" ? "animate-marquee-fast" : "animate-marquee";
  const sep = separator ?? <span className="mx-8 opacity-60">★</span>;
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span>{it}</span>
          {sep}
        </span>
      ))}
    </div>
  );
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className={`flex w-max ${cls}`}>
        {row}
        {row}
      </div>
    </div>
  );
}
