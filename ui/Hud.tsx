import type { ReactNode } from "react";
import type { ChaseEngine, ChaseHud } from "../game/chaseEngine";
import { getTierForDistance } from "../game/endings";
import { StrictnessPips } from "./StrictnessPips";
import { formatTime } from "./format";

function MuteIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5h3l4-3.5v12l-4-3.5H4z" />
      {muted ? (
        <>
          <path d="M15 9.5l5 5" />
          <path d="M20 9.5l-5 5" />
        </>
      ) : (
        <>
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18 6.8a7.4 7.4 0 0 1 0 10.4" />
        </>
      )}
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M9 6v12" />
      <path d="M15 6v12" />
    </svg>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="pointer-events-auto grid h-9 w-9 place-items-center border border-bone/20 bg-soot/50 text-bone/75 backdrop-blur-sm transition-colors hover:border-bone/55 hover:text-bone"
    >
      {children}
    </button>
  );
}

function ActionPill({
  keyLabel,
  label,
  ready,
  sub,
  onClick,
}: {
  keyLabel: string;
  label: string;
  ready: boolean;
  sub?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pointer-events-auto flex items-center gap-2 border px-2.5 py-1.5 backdrop-blur-sm transition-colors ${
        ready
          ? "border-bone/25 bg-soot/55 text-bone/90 hover:border-bone/60"
          : "border-bone/10 bg-soot/35 text-ash/45"
      }`}
    >
      <span className={`font-mono text-[9px] font-medium tracking-[0.12em] uppercase ${ready ? "text-amber" : "text-ash/40"}`}>
        {keyLabel}
      </span>
      <span className="font-mono text-[9px] tracking-[0.14em] uppercase">{label}</span>
      {sub ? <span className="font-mono text-[8.5px] text-bone/60">{sub}</span> : null}
    </button>
  );
}

export function Hud({ hud, engine }: { hud: ChaseHud; engine: ChaseEngine | null }) {
  const danger = hud.danger;
  // Position on the horizontal panic gauge: 0% = caught, 100% = max lead
  const gapPct = Math.max(4, Math.min(100, (hud.distance / hud.maxDistance) * 100));
  const tier = getTierForDistance(hud.distanceRun);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 select-none overflow-hidden">
      {/* Dynamic cinematic vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0.82) 100%)",
        }}
      />

      {/* Crimson proximity heartbeat pulse */}
      <div
        className={`absolute inset-0 ${danger > 0.5 ? "danger-pulse" : ""}`}
        style={{
          background:
            "radial-gradient(ellipse at 50% 52%, rgba(160,18,8,0) 32%, rgba(190,26,12,0.62) 100%)",
          opacity: 0.08 + danger * 0.65,
        }}
      />

      {/* High-speed sprint streaks in Phase 3 & 4 */}
      {hud.phase >= 2 ? (
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background:
              "repeating-conic-gradient(from 0deg at 50% 48%, rgba(255,90,60,0.0) 0deg 8deg, rgba(255,210,190,0.07) 9deg 10deg)",
            opacity: hud.phase === 3 ? 0.85 : 0.4,
            maskImage: "radial-gradient(ellipse at 50% 48%, transparent 38%, black 85%)",
          }}
        />
      ) : null}

      {/* Subtle steam burst edge mist — real 3D billowing sprites carry the cloud! */}
      {hud.steamPct > 0.02 ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 62%, rgba(215,226,222,0.24) 0%, rgba(160,176,172,0.08) 52%, rgba(0,0,0,0) 88%)",
            opacity: hud.steamPct * 0.72,
          }}
        />
      ) : null}

      {/* Stumble hit flash */}
      {hud.hurtPct > 0.02 ? (
        <div
          className="absolute inset-0 bg-[#9b140c]"
          style={{ opacity: hud.hurtPct * 0.46 }}
        />
      ) : null}

      {/* Camera flash pop (blinds her gold studs!) */}
      {hud.flashPct > 0.02 ? (
        <div
          className="absolute inset-0 bg-[#fff8e8]"
          style={{ opacity: hud.flashPct * 0.72 }}
        />
      ) : null}

      {/* Top Left: Phase & live shrinking distance */}
      <div className="absolute left-4 top-4 sm:left-7 sm:top-6">
        <p className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.24em] text-bone/75 uppercase">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              hud.phase >= 2 ? "anim-ember bg-ember" : "bg-amber"
            }`}
          />
          {hud.phaseName}
        </p>
        <p
          className={`mt-1 font-display text-[2.2rem] leading-none tracking-[0.03em] tabular-nums sm:text-[2.8rem] ${
            hud.distance < 4.5 ? "text-ember" : "text-bone"
          }`}
        >
          {hud.distance.toFixed(1)}
          <span className="ml-1 font-mono text-xs tracking-widest text-ash">M</span>
        </p>
        {/* Compact mobile strictness & run distance */}
        <div className="mt-1.5 flex items-center gap-2 sm:hidden">
          <StrictnessPips level={tier.level} size="xs" />
          <span className="font-mono text-[8px] tracking-[0.16em] text-bone/65 uppercase tabular-nums">
            {hud.distanceRun}m
          </span>
        </div>
      </div>

      {/* Top Center: Sleek razor-thin chase distance bar + live strictness tier */}
      <div className="absolute inset-x-0 top-5 hidden flex-col items-center sm:flex sm:top-6">
        <div className="relative h-[3px] w-[18rem] overflow-visible bg-bone/15 lg:w-[24rem]">
          {/* Danger fill */}
          <div
            className="h-full bg-gradient-to-r from-ember via-ember to-amber transition-[width] duration-75"
            style={{ width: `${100 - gapPct}%` }}
          />
          {/* Her marker closing from left toward your bone marker at right */}
          <span
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-bone/80 bg-ember shadow-[0_0_12px_rgba(217,72,44,0.95)]"
            style={{ left: `${100 - gapPct}%` }}
          />
          <span className="absolute right-0 top-1/2 h-3 w-[3px] -translate-y-1/2 bg-bone" />
        </div>
        <div className="mt-2 flex w-[18rem] justify-between font-mono text-[8.5px] tracking-[0.22em] text-bone/55 uppercase lg:w-[24rem]">
          <span className="text-ember/90">Her {hud.speedKmh} km/h</span>
          <span className="tabular-nums text-bone/70">{hud.distanceRun} m run</span>
          <span>You</span>
        </div>
        <div className="mt-2 flex items-center gap-2 border border-bone/12 bg-soot/45 px-2.5 py-1 backdrop-blur-[2px]">
          <span className="font-mono text-[7.5px] tracking-[0.22em] text-ash/70 uppercase">
            Strictness
          </span>
          <StrictnessPips level={tier.level} size="xs" showLabel />
        </div>
      </div>

      {/* Top Right: Survival Timer + Audio/Pause */}
      <div className="absolute right-4 top-4 flex items-start gap-3 sm:right-7 sm:top-6">
        <div className="text-right">
          <p className="font-mono text-[9px] tracking-[0.24em] text-bone/65 uppercase">
            Time
          </p>
          <p className="mt-0.5 font-display text-[1.9rem] leading-none tracking-[0.04em] text-bone tabular-nums sm:text-[2.5rem]">
            {formatTime(hud.elapsed)}
          </p>
        </div>
        <div className="mt-0.5 flex gap-1.5">
          <IconButton label={hud.muted ? "Unmute sound" : "Mute sound"} onClick={() => engine?.toggleMute()}>
            <MuteIcon muted={hud.muted} />
          </IconButton>
          <IconButton label="Pause game" onClick={() => engine?.setPaused(true)}>
            <PauseIcon />
          </IconButton>
        </div>
      </div>

      {/* Incoming Obstacle Reflex Cue */}
      {hud.incoming ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[22%] flex justify-center">
          <div className="anim-msg flex items-center gap-2 border border-amber/55 bg-soot/65 px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.24em] text-amber uppercase backdrop-blur-sm">
            {hud.incoming === "vault" ? "▲ VAULT [SPACE]" : null}
            {hud.incoming === "slide" ? "▼ SLIDE [S]" : null}
            {hud.incoming === "left" ? "◀ DODGE LEFT [A]" : null}
            {hud.incoming === "right" ? "DODGE RIGHT [D] ▶" : null}
          </div>
        </div>
      ) : null}

      {/* Runner / Stalker cinematic subtitle */}
      {hud.subtitle ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[13%] flex justify-center px-5">
          <p
            key={hud.subtitleKey}
            className="anim-msg max-w-lg text-center font-serif text-[1.25rem] italic leading-snug text-bone/95 sm:text-[1.5rem]"
            style={{ textShadow: "0 3px 20px rgba(0,0,0,0.98), 0 0 6px rgba(0,0,0,0.95)" }}
          >
            {hud.subtitle}
          </p>
        </div>
      ) : null}

      {/* Bottom Desktop Action Bar */}
      {!hud.touch ? (
        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2 px-4">
          <ActionPill keyLabel="A/D" label="Dodge" ready />
          <ActionPill keyLabel="Space" label="Vault" ready onClick={() => engine?.triggerVault()} />
          <ActionPill keyLabel="S" label="Slide" ready onClick={() => engine?.triggerSlide()} />
          <ActionPill
            keyLabel="F"
            label="Flash"
            ready={hud.flashCd <= 0.01}
            sub={hud.flashCd > 0.01 ? `${Math.ceil(hud.flashCd * 4.6)}s` : undefined}
            onClick={() => engine?.triggerFlash()}
          />
          <ActionPill
            keyLabel="Q"
            label="Steam"
            ready={hud.steamLeft > 0}
            sub={`×${hud.steamLeft}`}
            onClick={() => engine?.triggerSteam()}
          />
        </div>
      ) : (
        /* Touch Controls */
        <div className="pointer-events-none absolute inset-x-4 bottom-5 flex items-end justify-between">
          <p className="font-mono text-[9px] tracking-[0.2em] text-bone/50 uppercase">
            Drag to dodge
            <br />
            Swipe up / down
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                engine?.triggerSteam();
              }}
              className={`pointer-events-auto grid h-14 w-14 place-items-center rounded-full border font-mono text-[9px] tracking-[0.14em] uppercase backdrop-blur-sm ${
                hud.steamLeft > 0
                  ? "border-amber/60 bg-soot/65 text-bone"
                  : "border-bone/15 bg-soot/35 text-ash/40"
              }`}
            >
              Steam
              <span className="block text-[8px] opacity-75">×{hud.steamLeft}</span>
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                engine?.triggerFlash();
              }}
              className={`pointer-events-auto grid h-16 w-16 place-items-center rounded-full border font-mono text-[10px] font-medium tracking-[0.16em] uppercase backdrop-blur-sm ${
                hud.flashCd <= 0.01
                  ? "border-transparent bg-bone/90 text-soot"
                  : "border-bone/20 bg-soot/50 text-ash/50"
              }`}
            >
              Flash
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function PauseOverlay({
  muted,
  onResume,
  onQuit,
  onToggleMute,
}: {
  muted: boolean;
  onResume: () => void;
  onQuit: () => void;
  onToggleMute: () => void;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-soot/80 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Game paused"
    >
      <div className="w-full max-w-md border border-bone/15 bg-coal/92 p-7 text-center shadow-[0_30px_120px_rgba(0,0,0,0.85)] sm:p-9">
        <p className="font-mono text-[9.5px] tracking-[0.32em] text-ash/75 uppercase">Paused</p>
        <h2 className="mt-3 font-display text-[3.6rem] leading-none tracking-wide text-bone">
          SHE’S WAITING.
        </h2>
        <p className="mt-3 font-serif text-lg italic text-bone/65">
          Catch your breath. It won’t save you.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="bg-bone px-6 py-4 font-mono text-[11px] font-medium tracking-[0.24em] text-soot uppercase transition-colors hover:bg-white"
          >
            Resume chase
          </button>
          <button
            type="button"
            onClick={onQuit}
            className="border border-bone/20 px-6 py-4 font-mono text-[11px] tracking-[0.24em] text-bone/80 uppercase transition-colors hover:border-bone/55 hover:text-bone"
          >
            Main menu
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="mt-5 font-mono text-[9px] tracking-[0.22em] text-ash/60 uppercase underline-offset-4 hover:text-bone hover:underline"
        >
          {muted ? "Sound off — unmute" : "Sound on — mute"}
        </button>
      </div>
    </div>
  );
}
