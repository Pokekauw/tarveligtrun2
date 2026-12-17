import { useEffect, useState } from "react";
import { ENDINGS, STRICTNESS_TIERS, endingDuration, type EndingDef } from "../game/endings";
import { StrictnessPips } from "./StrictnessPips";

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="1.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
      <path d="M7 5v14l12-7z" />
    </svg>
  );
}

export function EndingsArchive({
  unlockedIds,
  activeEndingId,
  bestDistance,
  initialCollection = "all",
  onSelect,
  onClose,
}: {
  unlockedIds: readonly string[];
  activeEndingId?: string | null;
  bestDistance: number;
  initialCollection?: "all" | "evil";
  onSelect: (ending: EndingDef) => void;
  onClose: () => void;
}) {
  // All scenes open from the start so the player can watch any of the 80 endings anytime.
  const [previewAll] = useState(true);
  const [tierFilter, setTierFilter] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [collectionFilter, setCollectionFilter] = useState<"all" | "evil">(initialCollection ?? "all");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const standardCount = ENDINGS.filter((e) => e.collection !== "evil").length;
  const nightmareCount = ENDINGS.length - standardCount;
  const unlockedCount = ENDINGS.filter((e) => e.collection !== "evil" && unlockedIds.includes(e.id)).length;
  const visible = ENDINGS.filter((e) => {
    if (collectionFilter === "evil" && e.collection !== "evil") return false;
    if (tierFilter !== 0 && e.tier !== tierFilter) return false;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-soot/90 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-title"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden border border-bone/15 bg-coal/98 shadow-[0_36px_140px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-bone/12 px-5 py-5 sm:px-8 sm:py-6">
          <div>
            <p className="flex flex-wrap items-center gap-2.5 font-mono text-[9.5px] tracking-[0.28em] text-ember uppercase">
              <span className="anim-ember h-1.5 w-1.5 rounded-full bg-ember" />
              <span>Capture archive</span>
              <span className="text-ash/40">/</span>
              <span className="text-bone/85 tabular-nums">
                {collectionFilter === "evil" ? `${nightmareCount} Nightmare scenes` : `${unlockedCount} of ${standardCount} unlocked`}
              </span>
              {bestDistance > 0 ? (
                <>
                  <span className="hidden text-ash/40 sm:inline">/</span>
                  <span className="hidden text-ash/70 tabular-nums sm:inline">
                    Best {bestDistance} m
                  </span>
                </>
              ) : null}
            </p>
            <h2
              id="archive-title"
              className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone sm:text-5xl"
            >
              80 WAYS TO BE CAPTURED
            </h2>
            <p className="mt-1.5 max-w-2xl font-serif text-base italic text-bone/65 sm:text-lg">
              70 standard endings + 10 darker Nightmare scenes, spread across 5 escalating strictness tiers (16 in each). All 80 scenes are open for viewing from the start!
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close endings archive"
            className="grid h-9 w-9 shrink-0 place-items-center border border-bone/20 text-lg leading-none text-bone/75 transition-colors hover:border-bone/55 hover:text-bone"
          >
            ×
          </button>
        </div>

        {/* Scrollable 5-tier list */}
        <div className="scroll-slim flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          {/* Filter: alle / Nightmare / strenghedskategori */}
          <div className="mb-6 flex flex-wrap gap-2">
            {[
              { key: "all", label: `All scenes (${ENDINGS.length})`, col: "all" as const, tier: 0 as const, color: "#e9e3d6" },
              { key: "evil", label: `Nightmare (${nightmareCount})`, col: "evil" as const, tier: 0 as const, color: "#ff7a5f" },
              ...STRICTNESS_TIERS.map((t) => ({
                key: `tier-${t.level}`,
                label: `Tier ${t.roman} · ${t.name}`,
                col: "all" as const,
                tier: t.level as 1 | 2 | 3 | 4 | 5,
                color: t.accent,
              })),
            ].map((f) => {
              const active = collectionFilter === f.col && tierFilter === f.tier;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setCollectionFilter(f.col);
                    setTierFilter(f.tier);
                  }}
                  className={`border px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] uppercase transition-colors ${
                    active ? "bg-bone/10 text-bone" : "border-bone/15 text-bone/55 hover:border-bone/40 hover:text-bone/85"
                  }`}
                  style={active ? { borderColor: `${f.color}99`, color: f.color } : undefined}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-8">
          {STRICTNESS_TIERS.filter((t) => tierFilter === 0 || t.level === tierFilter).map((tier) => {
            const items = visible.filter((e) => e.tier === tier.level);
            if (items.length === 0) return null;
            const isFinale = items.length === 1;
            return (
              <section key={tier.level} aria-label={`Tier ${tier.roman} ${tier.name}`}>
                <div className="flex flex-col gap-2 border-b border-bone/12 pb-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className="font-display text-2xl leading-none tracking-wider sm:text-[1.75rem]"
                        style={{ color: tier.accent }}
                      >
                        TIER {tier.roman} &middot; {tier.name}
                      </span>
                      <StrictnessPips level={tier.level} size="sm" />
                    </div>
                    <p className="mt-1 text-[12px] text-bone/55">{tier.mood}</p>
                  </div>
                  <p className="shrink-0 font-mono text-[9.5px] tracking-[0.2em] text-bone/70 uppercase tabular-nums">
                    {tier.rangeLabel}{" "}
                    <span className="text-ash/50">&middot; {tier.timeHint}</span>
                  </p>
                </div>

                <div className={`mt-4 grid gap-4 ${isFinale ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"}`}>
                  {items.map((ending) => {
                    const isUnlocked = unlockedIds.includes(ending.id);
                    const canPlay = isUnlocked || previewAll;
                    const isCurrent = activeEndingId === ending.id;
                    const secs = Math.round(endingDuration(ending));

                    return (
                      <article
                        key={ending.id}
                        className={`group relative flex overflow-hidden border transition-colors ${
                          isFinale ? "flex-col sm:flex-row" : "flex-col"
                        } ${
                          isCurrent
                            ? "border-ember/75 bg-soot/90"
                            : canPlay
                              ? "border-bone/18 bg-soot/75 hover:border-bone/45"
                              : "border-bone/10 bg-soot/50"
                        }`}
                      >
                        {/* Thumbnail */}
                        <div
                          className={`relative shrink-0 overflow-hidden bg-black ${
                            isFinale ? "aspect-video w-full sm:aspect-auto sm:w-[46%]" : "aspect-[16/9] w-full"
                          }`}
                        >
                          <img
                            src={ending.thumb}
                            alt={canPlay ? ending.title : "Locked ending"}
                            draggable={false}
                            className={`h-full w-full object-cover object-[50%_20%] transition-transform duration-500 ${
                              canPlay
                                ? "opacity-90 group-hover:scale-105"
                                : "scale-110 opacity-28 blur-md grayscale"
                            }`}
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-soot via-soot/15 to-transparent" />

                          {/* Top badges */}
                          <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                            <span className="border border-bone/20 bg-soot/80 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-bone/90 uppercase tabular-nums backdrop-blur-sm">
                              #{ending.code} &middot; {ending.categoryTag}
                            </span>
                            <span
                              className="border bg-soot/85 px-2 py-0.5 font-mono text-[8.5px] font-medium tracking-[0.18em] uppercase tabular-nums backdrop-blur-sm"
                              style={{ borderColor: `${tier.accent}66`, color: tier.accent }}
                            >
                              {ending.strictnessPct}% strict
                            </span>
                          </div>

                          {/* Lock overlay when locked & not previewing */}
                          {!canPlay ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-4 text-center text-bone/75">
                              <LockIcon />
                              <span className="font-mono text-[9px] tracking-[0.24em] uppercase">
                                Locked &middot; {tier.rangeLabel}
                              </span>
                            </div>
                          ) : !isUnlocked ? (
                            <span className="absolute bottom-2.5 left-3 border border-amber/40 bg-soot/85 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-amber uppercase">
                              Preview
                            </span>
                          ) : (
                            <span className="absolute bottom-2.5 left-3 border border-bone/20 bg-soot/80 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-bone/80 uppercase">
                              Unlocked
                            </span>
                          )}

                          {ending.collection === "evil" ? (
                            <span className="absolute bottom-8 left-3 border border-[#ff5a3c]/55 bg-[#2a0b08]/92 px-2 py-0.5 font-mono text-[7.5px] tracking-[0.2em] text-[#ff8b75] uppercase">
                              Nightmare
                            </span>
                          ) : null}

                          <span className="absolute bottom-2.5 right-3 font-mono text-[8.5px] tracking-[0.18em] text-bone/70 uppercase tabular-nums">
                            {ending.acts.length} acts &middot; ~{secs}s
                          </span>
                        </div>

                        {/* Body */}
                        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                          <div>
                            <h3 className="font-display text-2xl leading-none tracking-wide text-bone sm:text-[1.7rem]">
                              {canPlay ? ending.title : "Unseen Ending"}
                            </h3>
                            <p className="mt-2 text-[12px] leading-relaxed text-bone/62">
                              {canPlay ? ending.teaser : ending.unlockHint}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3 border-t border-bone/10 pt-3">
                            <span className="font-mono text-[8.5px] tracking-[0.16em] text-ash/75 uppercase">
                              {ending.mechanicTag}
                            </span>

                            {canPlay ? (
                              <button
                                type="button"
                                onClick={() => onSelect(ending)}
                                className="inline-flex shrink-0 items-center gap-1.5 bg-bone px-3.5 py-2 font-mono text-[9.5px] font-medium tracking-[0.2em] text-soot uppercase transition-colors hover:bg-white"
                              >
                                <PlayIcon />
                                <span>{isUnlocked ? "Watch" : "Preview"}</span>
                              </button>
                            ) : (
                              <span className="font-mono text-[8.5px] tracking-[0.18em] text-ash/45 uppercase">
                                Run to unlock
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-col gap-3 border-t border-bone/12 bg-soot/80 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-mono text-[8.5px] tracking-[0.18em] text-ash/65 uppercase">
            All 80 scenes are open to watch right now. Surviving each tier in the chase unlocks standard endings permanently — the 10 Nightmare scenes are bonus terrors.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border border-bone/25 px-5 py-2 font-mono text-[9.5px] tracking-[0.2em] text-bone/90 uppercase transition-colors hover:border-bone/60 hover:text-bone"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
