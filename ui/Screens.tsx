import { useEffect, useState, type ReactNode } from "react";
import heroChaseUrl from "../assets/hero_chase.webp";
import { ENDINGS, STRICTNESS_TIERS } from "../game/endings";
import type { RunRecord } from "./CaptureSequence";
import { StrictnessPips } from "./StrictnessPips";
import { formatTime } from "./format";

const CTA =
  "group inline-flex w-full items-center justify-between gap-8 bg-bone px-6 py-3.5 font-mono text-[10.5px] font-medium tracking-[0.22em] text-soot uppercase transition-colors duration-200 hover:bg-white active:bg-bone/90 sm:w-auto sm:min-w-[13.5rem]";

const GHOST =
  "inline-flex w-full items-center justify-center gap-2.5 border border-bone/25 bg-soot/35 px-4 py-3.5 font-mono text-[10.5px] font-medium tracking-[0.2em] text-bone/85 uppercase backdrop-blur-sm transition-colors duration-200 hover:border-bone/60 hover:text-bone sm:w-auto";

function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-bone/75 uppercase sm:text-[11px]">
      <span className="anim-ember inline-block h-1.5 w-1.5 rounded-full bg-ember" />
      {children}
    </p>
  );
}

export function TitleScreen({
  ready,
  record,
  onStart,
  onOpenArchive,
}: {
  ready: boolean;
  record: RunRecord;
  onStart: () => void;
  onOpenArchive: (mode?: "all" | "evil") => void;
}) {
  const [help, setHelp] = useState(false);
  const standardCount = ENDINGS.filter((e) => e.collection !== "evil").length;
  const nightmareCount = ENDINGS.length - standardCount;
  const unlockedCount = ENDINGS.filter((e) => e.collection !== "evil" && record.unlocked.includes(e.id)).length;

  return (
    <section
      className="scroll-slim absolute inset-0 z-40 overflow-x-hidden overflow-y-auto bg-soot"
      aria-label="Title screen"
    >
      <div className="relative flex min-h-full flex-col">
        {/* Dramatic full-bleed key art: shifted cleanly right on desktop so she's completely unobstructed! */}
        <img
          src={heroChaseUrl}
          alt="A blonde woman in a gold-studded black leather jacket, leather jeans and over-the-knee boots sprinting down a flooded underground tunnel."
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[38%_16%] opacity-95 sm:object-[36%_12%] lg:left-[14%] lg:w-[96%]"
          style={{ animation: "heroDrift 18s ease-in-out infinite alternate" }}
        />
        {/* Live pulsing red alarm lamp wash matching the red cage beacon on the right wall */}
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse at 82% 30%, rgba(255,44,24,0.52) 0%, rgba(160,18,10,0.14) 44%, rgba(0,0,0,0) 72%)",
            animation: "alarmBreath 2.6s ease-in-out infinite",
          }}
        />
        {/* Crisp left-side scrim blending cleanly into the shifted key art */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(94deg,rgba(6,7,7,1)_0%,rgba(6,7,7,0.96)_22%,rgba(6,7,7,0.68)_38%,rgba(6,7,7,0.08)_60%,rgba(6,7,7,0.04)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-soot/65 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-soot via-soot/55 to-transparent" />
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative z-10 mx-auto flex min-h-full w-full max-w-[1560px] flex-1 flex-col px-6 py-6 sm:px-10 sm:py-8 lg:px-14">
          <header className="anim-fade-up flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center border border-bone/30 bg-soot/40 font-display text-[1.7rem] leading-none tracking-wide text-bone backdrop-blur-sm">
                B5
              </span>
              <span className="font-mono text-[9px] leading-[1.7] tracking-[0.24em] text-bone/75 uppercase">
                Sublevel B5
                <span className="hidden sm:inline">
                  <br />
                  <span className="text-ash/70">Endless pursuit</span>
                </span>
              </span>
            </div>
            <div className="shrink-0 whitespace-nowrap text-right font-mono text-[8.5px] leading-[1.9] tracking-[0.2em] text-bone/70 uppercase sm:text-[9px]">
              <p>
                Attempt {String(record.caught + 1).padStart(2, "0")}
              </p>
              {record.caught > 0 ? (
                <p className="text-ember">Caught {record.caught}×</p>
              ) : (
                <p className="text-ash/65">Uncaught. For now.</p>
              )}
            </div>
          </header>

          <div className="flex flex-1 flex-col justify-center py-6 lg:py-7">
            <div className="max-w-[44rem]">
              <div className="anim-fade-up">
                <Eyebrow>Survival horror chase &middot; 30–40 second run</Eyebrow>
              </div>

              <h1 className="anim-title-in mt-3 font-display text-bone">
                <span
                  className="block text-[clamp(3.5rem,8.6vw,8rem)] leading-[0.8] tracking-[0.01em]"
                  style={{ textShadow: "0 4px 48px rgba(0,0,0,0.7)" }}
                >
                  SHE NEVER
                </span>
                <span className="block text-[clamp(3.5rem,8.6vw,8rem)] leading-[0.8] tracking-[0.01em]">
                  LOSES<span className="anim-flicker text-ember">.</span>
                </span>
              </h1>

              <p
                className="anim-fade-up mt-3.5 max-w-lg font-serif text-[1.35rem] italic leading-tight text-bone/90 sm:text-[1.7rem]"
                style={{ animationDelay: "220ms" }}
              >
                Look back. Keep running. She only gets faster.
              </p>

              <p
                className="anim-fade-up mt-2.5 max-w-lg text-[12px] leading-relaxed text-bone/70 sm:text-[13px]"
                style={{ animationDelay: "320ms" }}
              >
                You start on your knees in the wet basement, polishing her tall leather boots — until
                you’ve had enough and bolt. She stays in sight every second, and the further you run,
                the stricter she gets when she catches you.
              </p>

              <div
                className="anim-fade-up mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5"
                style={{ animationDelay: "420ms" }}
              >
                <button
                  type="button"
                  onClick={onStart}
                  disabled={!ready}
                  className={CTA}
                  aria-label="Start the chase"
                >
                  <span>{ready ? "Run now" : "Preparing tunnel…"}</span>
                  <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenArchive("all")}
                  className={`${GHOST} border-ember/45 bg-ember/10 hover:border-ember/80`}
                >
                  <span>Endings</span>
                  <span className="text-ember tabular-nums">
                    {unlockedCount}/{standardCount}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenArchive("evil")}
                  className={`${GHOST} border-[#ff5a3c]/55 bg-[#3a0d09]/45 hover:border-[#ff5a3c]`}
                >
                  <span className="text-[#ff8b75]">Nightmare</span>
                  <span className="text-[#ff8b75] tabular-nums">{nightmareCount}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHelp(true)}
                  className="inline-flex items-center justify-center px-3 py-3.5 font-mono text-[10px] tracking-[0.2em] text-bone/70 uppercase underline decoration-bone/30 underline-offset-[6px] transition-colors hover:text-bone sm:px-2"
                >
                  How to play
                </button>
              </div>

              <ul
                className="anim-fade-up mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[9.5px] tracking-[0.2em] text-bone/65 uppercase"
                style={{ animationDelay: "520ms" }}
              >
                <li>70 endings + {nightmareCount} nightmare</li>
                <li className="text-ash/35">/</li>
                <li>All unlocked to watch</li>
                <li className="text-ash/35">/</li>
                <li className="text-ember">0 ways out</li>
              </ul>
            </div>
          </div>

          <footer className="anim-fade-up flex flex-col gap-2 border-t border-bone/12 pt-4 font-mono text-[9px] leading-relaxed tracking-[0.2em] text-bone/60 uppercase sm:flex-row sm:items-center sm:justify-between">
            <p className="tabular-nums">
              Best run{" "}
              <span className="text-bone">
                {record.bestDistance > 0 ? `${record.bestDistance} m` : "—"}
              </span>
              <span className="mx-1.5 text-ash/40">&middot;</span>
              <span className="text-bone">
                {record.best > 0 ? formatTime(record.best) : "—:—"}
              </span>
            </p>
            <p className="hidden text-center sm:block">
              Headphones strongly recommended &middot; Real 3D tunnel
            </p>
            <p>
              {ENDINGS.length} endings &middot; She always catches you
            </p>
          </footer>
        </div>
      </div>

      {help && <HowToPlay onClose={() => setHelp(false)} />}
    </section>
  );
}

function KeyRow({ keys, action }: { keys: string; action: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-bone/10 pb-2">
      <dt className="font-mono text-[10px] tracking-[0.16em] text-bone/85 uppercase">{keys}</dt>
      <dd className="text-right text-[13px] text-bone/60">{action}</dd>
    </div>
  );
}

function HowToPlay({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-soot/85 p-4 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
    >
      <div className="scroll-slim relative max-h-[90dvh] w-full max-w-xl overflow-y-auto border border-bone/15 bg-coal/95 p-6 shadow-[0_30px_120px_rgba(0,0,0,0.85)] sm:p-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close how to play"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center border border-bone/15 text-lg leading-none text-bone/70 transition-colors hover:border-bone/45 hover:text-bone"
        >
          ×
        </button>

        <p className="font-mono text-[10px] tracking-[0.3em] text-ember uppercase">Survival guide</p>
        <h2
          id="howto-title"
          className="mt-2 font-display text-5xl leading-none tracking-wide text-bone"
        >
          OUTRUN HER
        </h2>
        <p className="mt-2 font-serif text-xl italic text-bone/65">(You can’t.)</p>

        <dl className="mt-6 space-y-2.5">
          <KeyRow keys="A / D or ← / →" action="Dodge drums & live cables" />
          <KeyRow keys="Space / W / ↑" action="Vault low barricades (+ speed burst)" />
          <KeyRow keys="S / ↓" action="Slide beneath steel shutters" />
          <KeyRow keys="F" action="Camera flash — stuns once, makes her grin later" />
          <KeyRow keys="Q" action="Steam valve (2 charges) — slows her briefly" />
          <KeyRow keys="M / Esc" action="Mute / pause" />
        </dl>

        <div className="mt-6">
          <h3 className="font-mono text-[9.5px] tracking-[0.24em] text-ash uppercase">
            Strictness tiers (by distance run)
          </h3>
          <div className="mt-2.5 space-y-1.5">
            {STRICTNESS_TIERS.map((tier) => (
              <div
                key={tier.level}
                className="flex items-center justify-between gap-3 border-b border-bone/8 pb-1.5 text-[11px]"
              >
                <StrictnessPips level={tier.level} size="xs" showLabel />
                <span className="font-mono text-[9.5px] tracking-[0.14em] text-bone/60 tabular-nums">
                  {tier.rangeLabel}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 border-l border-ember/70 pl-4 font-serif text-lg italic leading-snug text-bone/75">
          Every night begins in first person on your knees, polishing her gold-studded over-the-knee leather boots while she laughs down at you. You’ve had enough: you look 90° to the right and bolt down the tunnel. Each run ends in one of 70 fully staged capture or abduction scenes (including belt discipline, chokeholds, stud-polishing and trunk/van abductions), across 5 strictness tiers — plus 10 darker Nightmare scenes on their own button. All 80 scenes can be watched right from the start!
        </p>

        <div className="mt-7 flex flex-col gap-3 border-t border-bone/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9px] tracking-[0.18em] text-ash/65 uppercase">
            Touch: drag left/right · swipe up/down
          </p>
          <button
            type="button"
            onClick={onClose}
            className="bg-bone px-6 py-3.5 font-mono text-[11px] font-medium tracking-[0.24em] text-soot uppercase hover:bg-white"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
