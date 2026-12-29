"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

export type AudioTrack = {
  src: string;
  title: string;
  href?: string;
};

type AudioPlayerContextValue = {
  track: AudioTrack | null;
  playing: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  error: boolean;
  playTrack: (next: AudioTrack) => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  cycleRate: () => void;
  close: () => void;
};

type SnapSide = "left" | "right";

type PersistedAudioState = {
  track: AudioTrack;
  currentTime: number;
  playbackRate: number;
  snapSide: SnapSide;
  snappedTop: number | null;
  collapsed: boolean;
};

const STORAGE_KEY = "kaameo:audio-dock:v1";
const RATES = [1, 1.25, 1.5, 2] as const;

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4 2.75a.75.75 0 0 1 1.14-.64l8.5 5.25a.75.75 0 0 1 0 1.28l-8.5 5.25A.75.75 0 0 1 4 13.25V2.75Z" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="3.25" y="2.5" width="3.5" height="11" rx="1" />
      <rect x="9.25" y="2.5" width="3.5" height="11" rx="1" />
    </svg>
  );
}

function MinimizeIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M3.5 8h9" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 3.5H3.5V6M10 12.5h2.5V10M3.5 3.5 7 7M12.5 12.5 9 9" />
    </svg>
  );
}

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className={`audio-eq${active ? " is-playing" : ""}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function useAudioPlayer(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error("useAudioPlayer must be used within AudioPlayerProvider");
  }
  return ctx;
}

export default function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dockRef = useRef<HTMLElement | null>(null);
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [error, setError] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // 좌/우 사이드 스냅 상태 (드래그 중 → 놓으면 exact pixel 목표로 부드럽게 glide → 완료 후 CSS 스냅 클래스로 인계)
  const [snapSide, setSnapSide] = useState<SnapSide>("right");
  const [snappedTop, setSnappedTop] = useState<number | null>(null);
  const [floatingPos, setFloatingPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const snapTimerRef = useRef<number | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const lastSavedSecRef = useRef<number>(-1);
  const restoredRef = useRef(false);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
    minY: number;
    moved: boolean;
  } | null>(null);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;
    if (audio.paused) {
      void audio.play().catch(() => {
        setPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, []);

  const playTrack = useCallback(
    (next: AudioTrack) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (track?.src === next.src) {
        togglePlay();
        return;
      }

      audio.pause();
      pendingSeekRef.current = null;
      lastSavedSecRef.current = -1;
      setError(false);
      setCurrentTime(0);
      setDuration(0);
      setTrack(next);
      audio.src = next.src;
      audio.playbackRate = playbackRate;
      void audio.play().catch(() => {
        setPlaying(false);
      });
    },
    [playbackRate, togglePlay, track?.src],
  );

  const persistState = useCallback(
    (timeOverride?: number) => {
      if (!restoredRef.current || !track) return;
      const liveTime = audioRef.current?.currentTime;
      const resolvedTime =
        timeOverride ??
        (typeof liveTime === "number" && Number.isFinite(liveTime) && liveTime > 0
          ? liveTime
          : pendingSeekRef.current ?? 0);
      const payload: PersistedAudioState = {
        track,
        currentTime: resolvedTime,
        playbackRate,
        snapSide,
        snappedTop,
        collapsed,
      };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {}
    },
    [collapsed, playbackRate, snapSide, snappedTop, track],
  );

  const seek = useCallback(
    (time: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      const max = Number.isFinite(audio.duration) ? audio.duration : 0;
      const clamped = Math.max(0, Math.min(time, max));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
      persistState(clamped);
    },
    [persistState],
  );

  const cycleRate = useCallback(() => {
    setPlaybackRate((prev) => {
      const idx = RATES.indexOf(prev as (typeof RATES)[number]);
      const next = RATES[(idx + 1) % RATES.length];
      if (audioRef.current) {
        audioRef.current.playbackRate = next;
      }
      return next;
    });
  }, []);

  const close = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setTrack(null);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError(false);
    setCollapsed(false);
    setFloatingPos(null);
    setIsDragging(false);
    setSnappedTop(null);
    setSnapSide("right");
    pendingSeekRef.current = null;
    lastSavedSecRef.current = -1;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    }
  }, []);

  // 헤더(.site-header) 영역 위로 오디오 독이 올라가지 않도록 최소 top 좌표를 계산한다.
  const getMinTop = useCallback(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    const headerHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 65;
    return headerHeight + 16;
  }, []);

  const clampY = useCallback(
    (y: number, height: number, side: SnapSide) => {
      const topPad = getMinTop();
      const isMobile = window.innerWidth <= 640;
      // 우측 하단에는 SiteDock(높이 ~46px + 여백 24px)이 있으므로 겹치지 않게 위로 여유를 둔다.
      const bottomPad = side === "right" ? (isMobile ? 76 : 80) : 24;
      const maxY = Math.max(topPad, window.innerHeight - height - bottomPad);
      return Math.max(topPad, Math.min(y, maxY));
    },
    [getMinTop],
  );

  // 새로고침 시 같은 탭의 재생 상태(트랙·위치·배속·스냅 방향)를 일시정지 상태로 복원한다.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) {
        restoredRef.current = true;
        return;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedAudioState>;
      if (!parsed.track?.src || !parsed.track?.title) {
        restoredRef.current = true;
        return;
      }
      const rate =
        typeof parsed.playbackRate === "number" &&
        RATES.includes(parsed.playbackRate as (typeof RATES)[number])
          ? parsed.playbackRate
          : 1;
      const time =
        typeof parsed.currentTime === "number" &&
        Number.isFinite(parsed.currentTime) &&
        parsed.currentTime > 0
          ? parsed.currentTime
          : 0;
      const side: SnapSide = parsed.snapSide === "left" ? "left" : "right";
      const isCollapsed = typeof parsed.collapsed === "boolean" ? parsed.collapsed : false;
      const savedTop =
        typeof parsed.snappedTop === "number" && Number.isFinite(parsed.snappedTop)
          ? clampY(parsed.snappedTop, 46, side)
          : null;

      setTrack(parsed.track);
      setPlaybackRate(rate);
      setSnapSide(side);
      setSnappedTop(savedTop);
      setCollapsed(isCollapsed);
      setCurrentTime(time);
      pendingSeekRef.current = time;

      const audio = audioRef.current;
      if (audio) {
        audio.src = parsed.track.src;
        audio.playbackRate = rate;
      }
    } catch {
      // sessionStorage 접근 불가 환경에서는 무시한다.
    } finally {
      restoredRef.current = true;
    }
  }, [clampY]);

  useEffect(() => {
    if (!track) return;
    persistState();
  }, [collapsed, persistState, playbackRate, snapSide, snappedTop, track]);

  useEffect(() => {
    return () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!track) return;
    const handleUnload = () => persistState();
    window.addEventListener("pagehide", handleUnload);
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [persistState, track]);

  useEffect(() => {
    if (!track || typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: "kaameo · Digest",
    });
    navigator.mediaSession.setActionHandler("play", () => {
      void audioRef.current?.play().catch(() => {});
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      audioRef.current?.pause();
    });
  }, [track]);

  const handleDragStart = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const target = e.target as HTMLElement;
      if (target.closest("button, a, input")) return;
      // 모바일 펼친 바는 화면 전체 폭이라 드래그 대신 접기/펼치기를 사용한다.
      if (!collapsed && window.innerWidth <= 640) return;
      const dock = dockRef.current;
      if (!dock) return;

      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }

      const rect = dock.getBoundingClientRect();
      dragStateRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
        minY: getMinTop(),
        moved: false,
      };
      setFloatingPos({ x: rect.left, y: rect.top });
      setIsDragging(true);
    },
    [collapsed, getMinTop],
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state) return;
      if (
        !state.moved &&
        Math.hypot(e.clientX - state.startX, e.clientY - state.startY) > 4
      ) {
        state.moved = true;
      }
      const pad = 12;
      const maxX = Math.max(pad, window.innerWidth - state.width - pad);
      const maxY = Math.max(state.minY, window.innerHeight - state.height - pad);
      setFloatingPos({
        x: Math.max(pad, Math.min(e.clientX - state.offsetX, maxX)),
        y: Math.max(state.minY, Math.min(e.clientY - state.offsetY, maxY)),
      });
    };

    const handleUp = (e: PointerEvent) => {
      const state = dragStateRef.current;
      dragStateRef.current = null;
      setIsDragging(false);

      if (!state || !state.moved) {
        setFloatingPos(null);
        return;
      }

      const isMobile = window.innerWidth <= 640;
      const rootStyle = getComputedStyle(document.documentElement);
      const readPx = (name: string, fallback: number) => {
        const parsed = Number.parseFloat(rootStyle.getPropertyValue(name));
        return Number.isFinite(parsed) ? parsed : fallback;
      };
      const gutter = readPx("--gutter", 24);
      const max = readPx("--max", 960);
      const aside = readPx("--aside", 240);
      const dockEdge = isMobile
        ? gutter
        : Math.max(gutter, (window.innerWidth - max - 2 * aside) / 2);

      const finalX = e.clientX - state.offsetX;
      const centerX = finalX + state.width / 2;
      const nextSide: SnapSide = centerX >= window.innerWidth / 2 ? "right" : "left";

      const rawY = e.clientY - state.offsetY;
      const nearBottom = window.innerHeight - (rawY + state.height) < 110;
      const bottomPad = nextSide === "right" ? (isMobile ? gutter + 52 : gutter + 56) : gutter;

      const targetX =
        nextSide === "left" ? dockEdge : window.innerWidth - dockEdge - state.width;
      const targetY = nearBottom
        ? window.innerHeight - state.height - bottomPad
        : clampY(rawY, state.height, nextSide);

      setSnapSide(nextSide);
      setSnappedTop(nearBottom ? null : targetY);
      // isDragging이 false로 바뀐 뒤 같은 left/top 좌표계로 목표 지점까지 부드럽게 글라이드한다.
      setFloatingPos({ x: targetX, y: targetY });

      snapTimerRef.current = window.setTimeout(() => {
        setFloatingPos(null);
        snapTimerRef.current = null;
      }, 380);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [clampY, isDragging]);

  useEffect(() => {
    if (snappedTop === null) return;
    const handleResize = () => {
      const dock = dockRef.current;
      if (!dock) return;
      const rect = dock.getBoundingClientRect();
      setSnappedTop((prev) => (prev === null ? null : clampY(prev, rect.height, snapSide)));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clampY, snapSide, snappedTop]);

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const remaining = duration > 0 ? Math.max(0, duration - currentTime) : 0;

  const dockStyle: CSSProperties | undefined = floatingPos
    ? { left: `${floatingPos.x}px`, top: `${floatingPos.y}px`, right: "auto", bottom: "auto" }
    : snappedTop !== null
      ? { top: `${snappedTop}px`, bottom: "auto" }
      : undefined;

  return (
    <AudioPlayerContext.Provider
      value={{
        track,
        playing,
        currentTime,
        duration,
        playbackRate,
        error,
        playTrack,
        togglePlay,
        seek,
        cycleRate,
        close,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={(e) => {
          setPlaying(false);
          persistState(e.currentTarget.currentTime || 0);
        }}
        onEnded={() => {
          setPlaying(false);
          persistState(0);
        }}
        onLoadedMetadata={(e) => {
          const dur = e.currentTarget.duration || 0;
          setDuration(dur);
          e.currentTarget.playbackRate = playbackRate;
          if (pendingSeekRef.current !== null && dur > 0) {
            const target = Math.min(pendingSeekRef.current, dur);
            e.currentTarget.currentTime = target;
            setCurrentTime(target);
            pendingSeekRef.current = null;
          }
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime || 0;
          setCurrentTime(t);
          const sec = Math.floor(t);
          if (Math.abs(sec - lastSavedSecRef.current) >= 2) {
            lastSavedSecRef.current = sec;
            persistState(t);
          }
        }}
        onError={() => {
          setPlaying(false);
          setError(true);
        }}
      />
      {track && (
        <aside
          ref={dockRef}
          className={[
            "audio-dock",
            "no-print",
            `snap-${snapSide}`,
            collapsed ? "is-collapsed" : "",
            isDragging ? "is-dragging" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={dockStyle}
          aria-label="재생 중인 오디오"
          onPointerDown={handleDragStart}
        >
          <div className="audio-dock-row">
            <button
              type="button"
              className="audio-dock-btn"
              onClick={togglePlay}
              aria-label={playing ? "일시정지" : "재생"}
              title={playing ? "일시정지" : "재생"}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <Equalizer active={playing} />
            <div className="audio-dock-extra" aria-hidden={collapsed}>
              {track.href ? (
                <Link
                  href={track.href}
                  className="audio-dock-title"
                  title={track.title}
                  tabIndex={collapsed ? -1 : undefined}
                >
                  {track.title}
                </Link>
              ) : (
                <span className="audio-dock-title" title={track.title}>
                  {track.title}
                </span>
              )}
              <span className="audio-dock-time">
                {error
                  ? "오류"
                  : duration > 0
                    ? `-${formatAudioTime(remaining)}`
                    : formatAudioTime(currentTime)}
              </span>
              <button
                type="button"
                className="audio-dock-rate"
                onClick={cycleRate}
                aria-label={`재생 속도 ${playbackRate}배속`}
                title="재생 속도 변경"
                tabIndex={collapsed ? -1 : undefined}
              >
                {playbackRate}x
              </button>
            </div>
            <button
              type="button"
              className="audio-dock-btn"
              onClick={() => {
                if (snapTimerRef.current !== null) {
                  window.clearTimeout(snapTimerRef.current);
                  snapTimerRef.current = null;
                  setFloatingPos(null);
                }
                setCollapsed((prev) => !prev);
              }}
              aria-label={collapsed ? "오디오 바 펼치기" : "오디오 바 접기"}
              title={collapsed ? track.title : "접기"}
            >
              {collapsed ? <ExpandIcon /> : <MinimizeIcon />}
            </button>
          </div>
          <div className="audio-dock-seek-wrap" aria-hidden={collapsed}>
            <input
              type="range"
              className="audio-dock-seek"
              min={0}
              max={duration || 0}
              step={0.5}
              value={Math.min(currentTime, duration || 0)}
              disabled={collapsed || duration <= 0}
              tabIndex={collapsed ? -1 : undefined}
              aria-label="재생 위치"
              style={{ "--progress": `${progress}%` } as CSSProperties}
              onChange={(e) => seek(Number(e.target.value))}
            />
          </div>
        </aside>
      )}
    </AudioPlayerContext.Provider>
  );
}
