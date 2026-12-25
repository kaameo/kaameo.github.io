"use client";

import type { CSSProperties } from "react";
import {
  formatAudioTime,
  PauseIcon,
  PlayIcon,
  useAudioPlayer,
} from "./AudioPlayerProvider";

type AudioProps = {
  src: string;
  title?: string;
  caption?: string;
  href?: string;
};

export default function Audio({ src, title = "오디오 브리핑", caption, href }: AudioProps) {
  const {
    track,
    playing,
    currentTime,
    duration,
    playbackRate,
    error,
    playTrack,
    seek,
    cycleRate,
  } = useAudioPlayer();

  const isCurrent = track?.src === src;
  const isPlaying = isCurrent && playing;
  const shownTime = isCurrent ? currentTime : 0;
  const shownDuration = isCurrent ? duration : 0;
  const progress = shownDuration > 0 ? Math.min(100, (shownTime / shownDuration) * 100) : 0;

  return (
    <figure className="audio-card no-print">
      <div className="audio-card-head">
        <span className="audio-card-badge">Audio</span>
        <span className="audio-card-title">{title}</span>
        <a
          href={src}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="audio-card-download"
          title="오디오 파일 다운로드"
        >
          다운로드
        </a>
      </div>
      <div className="audio-controls">
        <button
          type="button"
          className="audio-play-btn"
          onClick={() => playTrack({ src, title, href })}
          aria-label={isPlaying ? "일시정지" : "재생"}
          title={isPlaying ? "일시정지" : "재생"}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <input
          type="range"
          className="audio-seek"
          min={0}
          max={shownDuration || 0}
          step={0.5}
          value={Math.min(shownTime, shownDuration || 0)}
          disabled={!isCurrent || shownDuration <= 0}
          aria-label="재생 위치"
          style={{ "--progress": `${progress}%` } as CSSProperties}
          onChange={(e) => seek(Number(e.target.value))}
        />
        <span className="audio-time">
          {isCurrent && error
            ? "재생 오류"
            : isCurrent
              ? `${formatAudioTime(shownTime)} / ${formatAudioTime(shownDuration)}`
              : "재생하기"}
        </span>
        {isCurrent && (
          <button
            type="button"
            className="audio-rate-btn"
            onClick={cycleRate}
            aria-label={`재생 속도 ${playbackRate}배속`}
            title="재생 속도 변경"
          >
            {playbackRate}x
          </button>
        )}
      </div>
      {caption && <figcaption className="audio-card-caption">{caption}</figcaption>}
    </figure>
  );
}
