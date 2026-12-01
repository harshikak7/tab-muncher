// A step's 16:10 media slot. Layers, bottom to top: designed placeholder -> poster -> video.
// Only the active card mounts a <video> (so at most one clip ever loads or plays); it restarts from
// 0 each time its card becomes active and pauses while `playing` is false. Missing files fall back
// quietly to the placeholder until the real clips land in landing/public/media/.
import { useEffect, useRef, useState } from "react";

/** Files we already know are missing, so cards don't refetch them on every swipe. */
const missing = new Set<string>();

interface Props {
  step: number;
  /** Card is centred/active: allowed to mount its video. */
  active: boolean;
  /** Active and on screen: the video should be running. */
  playing: boolean;
  /** prefers-reduced-motion: poster only, never video. */
  still: boolean;
  art: string;
  alt: string;
  /** Describes the clip for screen readers. */
  label: string;
}

export function StepClip({ step, active, playing, still, art, alt, label }: Props) {
  const base = `/media/step-${step}`;
  const poster = `${base}-poster.png`;
  const mp4 = `${base}.mp4`;
  const [posterOk, setPosterOk] = useState(false);
  const [videoOk, setVideoOk] = useState(false);
  const [failed, setFailed] = useState(missing.has(mp4));
  const ref = useRef<HTMLVideoElement>(null);
  const showVideo = active && !still && !failed;

  // New activation: start from the beginning.
  useEffect(() => {
    const v = ref.current;
    if (!showVideo || !v) return;
    v.currentTime = 0;
    return () => setVideoOk(false);
  }, [showVideo]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing, showVideo]);

  return (
    <div className="clip">
      <div className="clip__ph">
        <span className="clip__soon">clip coming</span>
        <span className="clip__ledge" aria-hidden />
        <img className="clip__art" src={art} alt={posterOk || showVideo ? "" : `${alt}. ${label}`} loading="lazy" />
      </div>
      {!missing.has(poster) && (
        <img
          className={`clip__layer ${posterOk ? "is-on" : ""}`}
          src={poster}
          alt={showVideo ? "" : label}
          loading="lazy"
          onLoad={() => setPosterOk(true)}
          onError={() => missing.add(poster)}
        />
      )}
      {showVideo && (
        <video
          ref={ref}
          className={`clip__layer ${videoOk ? "is-on" : ""}`}
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterOk ? poster : undefined}
          onLoadedData={() => setVideoOk(true)}
          aria-label={label}
        >
          <source src={`${base}.webm`} type="video/webm" />
          <source
            src={mp4}
            type="video/mp4"
            onError={() => {
              missing.add(mp4);
              setFailed(true);
            }}
          />
        </video>
      )}
    </div>
  );
}
