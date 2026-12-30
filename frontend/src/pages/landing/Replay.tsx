import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import { formatDuration } from "../../lib/time.ts";
import useMediaQuery, { REDUCED_MOTION } from "../../lib/useMediaQuery.ts";
import { getTargetPath } from "../../scan/findings.ts";
import { IconButton } from "../../ui/Button.tsx";
import LogLine from "../../ui/LogLine.tsx";
import { SeverityLabel } from "../../ui/Severity.tsx";
import Track from "../../ui/Track.tsx";
import { COPY } from "./copy.ts";
import { DURATION, FINAL, FRAMES, getFound, LAST_FRAME } from "./recording.ts";

const FRAME_MS = 85; // 320 mesaj ≈ 27 saniye
const LOG_TAIL = 7;

export default function Replay() {
  const { lang } = usePreferences();
  const copy = COPY[lang];
  const reduced = useMediaQuery(REDUCED_MOTION);
  const wide = useMediaQuery("(min-width: 768px)");
  const [frame, setFrame] = useState(() => (window.matchMedia(REDUCED_MOTION).matches ? LAST_FRAME : 0));
  const [playing, setPlaying] = useState(!reduced);
  const [visible, setVisible] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);

  const ended = frame >= LAST_FRAME;

  // Ekranda değilken ilerlemez
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { threshold: 0.15 });
    if (rootRef.current) observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible || ended) return;
    const timer = setInterval(() => setFrame((prev) => Math.min(prev + 1, LAST_FRAME)), FRAME_MS);
    return () => clearInterval(timer);
  }, [playing, visible, ended]);

  const scan = FRAMES[frame]!;
  const found = useMemo(() => getFound(scan), [scan]);
  const active = found.find(({ item }) => item.id === pickedId) ?? found.at(-1);
  const running = playing && !ended;
  const elapsed = ended ? DURATION : (scan.logs.at(-1)?.t ?? 0);

  function toggle() {
    setPickedId(null);
    if (ended) {
      setFrame(0);
      setPlaying(true);
    } else {
      setPlaying(!playing);
    }
  }

  function scrubTo(next: number) {
    setPlaying(false);
    setPickedId(null);
    setFrame(next);
  }

  function pick(id: string) {
    setPlaying(false);
    setPickedId(id);
  }

  return (
    <section ref={rootRef} aria-labelledby="replay-title" className="border-y border-line bg-surface">
      <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-16 gap-y-3">
          <h2 id="replay-title" className="type-wide text-xl font-bold">{copy.replayTitle}</h2>
          <p className="max-w-2xl text-sm text-secondary">
            {copy.replayBody.replace("{duration}", formatDuration(DURATION))}
          </p>
        </div>

        <Track
          phases={scan.phases}
          pages={scan.pages}
          findings={found}
          length={scan.logs.length}
          total={FINAL.logs.length}
          live={running}
          selectedId={active?.item.id}
          onSelect={pick}
          compact={!wide}
        />

        <div className="mt-2 flex items-center gap-3 md:pl-16">
          <IconButton
            icon={ended ? RotateCcw : running ? Pause : Play}
            label={ended ? copy.replay : running ? copy.pause : copy.play}
            onClick={toggle}
            className="-ml-3"
          />
          <input
            type="range"
            min={0}
            max={LAST_FRAME}
            value={frame}
            onChange={(event) => scrubTo(Number(event.target.value))}
            aria-label={copy.scrub}
            aria-valuetext={copy.scrubValue.replace("{time}", formatDuration(elapsed)).replace("{n}", String(found.length))}
            className="h-11 min-w-0 flex-1 cursor-pointer accent-action"
          />
          <span className="tabular w-12 text-right font-mono text-xs text-secondary">{formatDuration(elapsed)}</span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 border-t border-line pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div aria-hidden="true" className="flex h-[126px] flex-col justify-end overflow-hidden">
            {scan.logs.slice(-LOG_TAIL).map((log, index) => (
              <LogLine key={`${log.t}-${index}`} log={log} truncate />
            ))}
          </div>
          <div className="min-h-[126px]">
            {active ? (
              <div key={active.item.id} className="animate-enter">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <SeverityLabel level={active.item.level} />
                  <span className="min-w-0 truncate font-mono text-xs text-fg">
                    {getTargetPath(active.item.result.target.url)}
                  </span>
                </p>
                <p className="mt-3 text-xs font-semibold text-muted">{copy.evidence}</p>
                <p className="mt-1 line-clamp-4 font-mono text-xs text-secondary [overflow-wrap:anywhere]">
                  {active.item.result.evidence}
                </p>
              </div>
            ) : (
              <p className="max-w-md text-sm text-muted">{copy.noFinding}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
