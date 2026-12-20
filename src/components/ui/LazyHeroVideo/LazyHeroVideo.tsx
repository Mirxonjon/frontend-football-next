"use client";

import { useEffect, useRef, useState } from "react";
import { PlayCircleFilled } from "@ant-design/icons";
import s from "./LazyHeroVideo.module.scss";

type Props = {
  src: string;
  poster?: string;
  className?: string;
  // Explicit dimensions stop the layout from shifting when the video pops
  // in and let the browser reserve the right aspect-ratio box up-front.
  // Defaults match the homepage hero crop.
  width?: number;
  height?: number;
  ariaLabel?: string;
  playLabel: string;
};

/**
 * Hero video that doesn't pay its full bandwidth cost on first paint. Put it in a positioned box.
 *
 * - `preload="none"`: nothing is downloaded until play(), which we call when the video scrolls into view.
 *   Never wait for "loadeddata" before play(): iPhones load no frames until they are told to play.
 * - Save-Data and reduced motion are honoured: the video doesn't start by itself.
 * - Whenever it stands still (those settings, or the phone refused: Low Power Mode), a play button shows.
 */
const LazyHeroVideo = ({
  src,
  poster,
  className,
  width = 1280,
  height = 720,
  ariaLabel,
  playLabel,
}: Props) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stopped, setStopped] = useState(false);

  const play = () => {
    videoRef.current?.play().catch(() => setStopped(true));
  };

  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    if (
      (navigator as any).connection?.saveData ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setStopped(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        play();
      },
      { threshold: 0.15 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <video
        ref={videoRef}
        className={className}
        src={src}
        width={width}
        height={height}
        muted
        loop
        playsInline
        poster={poster}
        aria-label={ariaLabel}
        preload="none"
        onPlaying={() => setStopped(false)}
        onPause={() => setStopped(true)}
      />
      {stopped && (
        <button type="button" className={s.play} onClick={play} aria-label={playLabel}>
          <PlayCircleFilled />
        </button>
      )}
    </>
  );
};

export default LazyHeroVideo;
