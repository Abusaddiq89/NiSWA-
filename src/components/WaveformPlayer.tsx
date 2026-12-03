import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Video, Volume2 } from 'lucide-react';
import { formatDuration, getSampleAudioUrl } from '../utils/audioSynth';

interface WaveformPlayerProps {
  id: string;
  peaks: number[];
  durationSec: number;
  synthSeed: number;
  audioDataUrl?: string;
  videoDataUrl?: string;
  activePlayerId: string | null;
  onActivate: (id: string | null) => void;
  title: string;
}

export const WaveformPlayer: React.FC<WaveformPlayerProps> = ({
  id,
  peaks,
  durationSec,
  synthSeed,
  audioDataUrl,
  videoDataUrl,
  activePlayerId,
  onActivate,
  title,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [resolvedDuration, setResolvedDuration] = useState(durationSec);
  const [showVideo, setShowVideo] = useState(false);

  const mediaSrc = useMemo(() => {
    if (videoDataUrl) return videoDataUrl;
    if (audioDataUrl) return audioDataUrl;
    return getSampleAudioUrl(id, durationSec, synthSeed);
  }, [id, durationSec, synthSeed, audioDataUrl, videoDataUrl]);

  // Pause if another player takes the stage spotlight
  useEffect(() => {
    if (activePlayerId !== id && isPlaying) {
      const el = videoDataUrl && showVideo ? videoRef.current : audioRef.current;
      el?.pause();
      setIsPlaying(false);
    }
  }, [activePlayerId, id, isPlaying, videoDataUrl, showVideo]);

  const togglePlay = async () => {
    const el = videoDataUrl && showVideo ? videoRef.current : audioRef.current;
    if (!el) return;

    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      onActivate(null);
    } else {
      onActivate(id);
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const el = videoDataUrl && showVideo ? videoRef.current : audioRef.current;
    const targetDur = resolvedDuration || durationSec || 20;
    const nextTime = ratio * targetDur;
    setCurrentTime(nextTime);
    if (el) {
      el.currentTime = nextTime;
    }
  };

  const handleScrubKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const el = videoDataUrl && showVideo ? videoRef.current : audioRef.current;
    const targetDur = resolvedDuration || durationSec || 20;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = Math.min(targetDur, currentTime + 3);
      setCurrentTime(next);
      if (el) el.currentTime = next;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = Math.max(0, currentTime - 3);
      setCurrentTime(next);
      if (el) el.currentTime = next;
    }
  };

  const progress = resolvedDuration > 0 ? Math.min(1, currentTime / resolvedDuration) : 0;

  return (
    <div className="rounded-2xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/60 p-3.5 sm:p-4">
      {videoDataUrl && showVideo ? (
        <div className="mb-3 overflow-hidden rounded-xl bg-black">
          <video
            ref={videoRef}
            src={videoDataUrl}
            playsInline
            className="w-full max-h-60 object-contain"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration)) {
                setResolvedDuration(e.currentTarget.duration);
              }
            }}
            onEnded={() => {
              setIsPlaying(false);
              setCurrentTime(0);
              onActivate(null);
            }}
          />
        </div>
      ) : (
        <audio
          ref={audioRef}
          src={mediaSrc}
          preload="metadata"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              setResolvedDuration(e.currentTarget.duration);
            }
          }}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
            onActivate(null);
          }}
        />
      )}

      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5B83D] text-[#131129] shadow-md transition-transform duration-150 hover:scale-105 active:scale-95 ${
            isPlaying ? 'active-gold-glow' : ''
          }`}
        >
          {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current ml-0.5" />}
        </button>

        <div className="flex-1 min-w-0">
          <div
            role="slider"
            tabIndex={0}
            aria-label={`Seek audio waveform for ${title}`}
            aria-valuemin={0}
            aria-valuemax={Math.round(resolvedDuration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={handleSeek}
            onKeyDown={handleScrubKeyDown}
            className="group relative flex h-11 cursor-pointer items-center gap-[3px] select-none"
          >
            {peaks.map((peak, idx) => {
              const barRatio = idx / peaks.length;
              const isPassed = barRatio <= progress;
              const activePulse =
                isPlaying && Math.abs(barRatio - progress) < 0.09
                  ? 'scale-y-125'
                  : isPlaying && idx % 3 === Math.floor(currentTime * 4) % 3
                    ? 'scale-y-110'
                    : 'scale-y-100';

              return (
                <span
                  key={idx}
                  style={{ height: `${Math.max(18, Math.round(peak * 100))}%` }}
                  className={`flex-1 rounded-full origin-center transition-transform duration-150 ${activePulse} ${
                    isPassed
                      ? 'bg-[#F5B83D]'
                      : 'bg-[var(--stage-ink)]/20 group-hover:bg-[#F5B83D]/45'
                  }`}
                />
              );
            })}
          </div>

          <div className="mt-1 flex items-center justify-between text-xs text-[var(--stage-muted)] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5 text-[#F5B83D]" />
              <span>{formatDuration(currentTime)}</span>
            </span>
            <div className="flex items-center gap-3">
              {videoDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setShowVideo((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#E4572E] dark:text-[#F5B83D] hover:underline"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>{showVideo ? 'Audio Wave' : 'Watch Video'}</span>
                </button>
              )}
              <span>{formatDuration(resolvedDuration)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
