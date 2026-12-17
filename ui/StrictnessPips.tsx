import { STRICTNESS_TIERS, type TierLevel } from "../game/endings";

export function StrictnessPips({
  level,
  size = "sm",
  showLabel = false,
}: {
  level: TierLevel;
  size?: "xs" | "sm" | "md";
  showLabel?: boolean;
}) {
  const tier = STRICTNESS_TIERS[level - 1] ?? STRICTNESS_TIERS[0];
  const dims =
    size === "xs"
      ? "h-1.5 w-2.5"
      : size === "md"
        ? "h-2 w-4"
        : "h-1.5 w-3";

  return (
    <span className="inline-flex items-center gap-2" aria-label={`Strictness ${level} of 5: ${tier.name}`}>
      <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
        {STRICTNESS_TIERS.map((t) => {
          const active = t.level <= level;
          return (
            <span
              key={t.level}
              className={`${dims} transition-all duration-300 ${
                active && level === 5 ? "anim-ember" : ""
              }`}
              style={{
                backgroundColor: active ? tier.accent : "rgba(233, 227, 214, 0.16)",
                boxShadow: active ? `0 0 8px ${tier.accent}66` : "none",
              }}
            />
          );
        })}
      </span>
      {showLabel ? (
        <span
          className="font-mono text-[9px] font-medium tracking-[0.2em] uppercase"
          style={{ color: tier.accent }}
        >
          {tier.roman} &middot; {tier.name}
        </span>
      ) : null}
    </span>
  );
}
