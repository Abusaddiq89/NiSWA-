import React, { useEffect, useRef, useState } from 'react';
import { Clock, Mic, Square, Upload, Video, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { Performance, PoemLanguage, WeeklyPrompt } from '../types';
import { generateWaveformPeaks, formatDuration } from '../utils/audioSynth';
import { PerformanceCard } from './PerformanceCard';
import { PoetryEditor } from './PoetryEditor';

interface ChallengeViewProps {
  weeklyPrompt: WeeklyPrompt;
  entries: Performance[];
  activePlayerId: string | null;
  onActivatePlayer: (id: string | null) => void;
  onClap: (id: string) => void;
  onAddComment: (performanceId: string, author: string, text: string) => void;
  onSubmitPerformance: (perf: Performance) => void;
}

type CaptureMode = 'audio' | 'video' | 'upload';

function getCountdownParts(iso: string) {
  const diff = Math.max(0, new Date(iso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export const ChallengeView: React.FC<ChallengeViewProps> = ({
  weeklyPrompt,
  entries,
  activePlayerId,
  onActivatePlayer,
  onClap,
  onAddComment,
  onSubmitPerformance,
}) => {
  const [countdown, setCountdown] = useState(() => getCountdownParts(weeklyPrompt.deadlineIso));
  const [captureMode, setCaptureMode] = useState<CaptureMode>('audio');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | undefined>();
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | undefined>();
  const [recordedDuration, setRecordedDuration] = useState<number>(20);

  const [title, setTitle] = useState('');
  const [poetName, setPoetName] = useState('');
  const [poetHandle, setPoetHandle] = useState('');
  const [branchOrSchool, setBranchOrSchool] = useState('');
  const [lga, setLga] = useState('Chanchaga');
  const [language, setLanguage] = useState<PoemLanguage>('English');
  const [poemLines, setPoemLines] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const liveVideoPreviewRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownParts(weeklyPrompt.deadlineIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, [weeklyPrompt.deadlineIso]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopStream = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read recorded media.'));
      reader.readAsDataURL(blob);
    });

  const startRecording = async () => {
    setMediaError(null);
    setSubmitSuccess(false);
    setRecordedAudioUrl(undefined);
    setRecordedVideoUrl(undefined);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMediaError('Live recording is unavailable in this browser. Switch to Upload File instead.');
      return;
    }

    try {
      const wantVideo = captureMode === 'video';
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: wantVideo ? { facingMode: 'user' } : false,
      });
      streamRef.current = stream;

      if (wantVideo && liveVideoPreviewRef.current) {
        liveVideoPreviewRef.current.srcObject = stream;
        await liveVideoPreviewRef.current.play().catch(() => {});
      }

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      const startedAt = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const elapsed = Math.max(3, Math.round((Date.now() - startedAt) / 1000));
        setRecordedDuration(elapsed);
        const mimeType = recorder.mimeType || (wantVideo ? 'video/webm' : 'audio/webm');
        const blob = new Blob(chunksRef.current, { type: mimeType });

        // Persist small clips as data URL so they survive refresh, fallback to objectURL for large video
        const url =
          blob.size <= 1_200_000 ? await blobToDataUrl(blob) : URL.createObjectURL(blob);

        if (wantVideo) {
          setRecordedVideoUrl(url);
        } else {
          setRecordedAudioUrl(url);
        }
        stopStream();
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMediaError(
        'Microphone or camera permission was blocked. Please allow access or upload an audio/video file.'
      );
      stopStream();
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isAudio = file.type.startsWith('audio/');
    if (!isVideo && !isAudio) {
      setMediaError('Please select an audio (.mp3, .wav, .m4a, .webm) or video (.mp4, .webm) file.');
      return;
    }

    const url = file.size <= 1_400_000 ? await blobToDataUrl(file) : URL.createObjectURL(file);
    if (isVideo) {
      setRecordedVideoUrl(url);
      setRecordedAudioUrl(undefined);
    } else {
      setRecordedAudioUrl(url);
      setRecordedVideoUrl(undefined);
    }
    setRecordedDuration(24);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !poetName.trim() || !poemLines.trim()) {
      setMediaError('Please enter your poem title, your name, and at least a few lines of verse.');
      return;
    }

    const cleanHandle = poetHandle.trim()
      ? poetHandle.trim().startsWith('@')
        ? poetHandle.trim()
        : `@${poetHandle.trim()}`
      : `@${poetName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;

    const seed = Math.floor(Math.random() * 90) + 10;
    const newPerf: Performance = {
      id: `perf-${Date.now()}`,
      title: title.trim(),
      poetName: poetName.trim(),
      poetHandle: cleanHandle,
      branchOrSchool: branchOrSchool.trim() || 'Minna Open Stage',
      lga,
      category: 'Weekly Challenge',
      language,
      durationSec: recordedDuration,
      isWeeklyEntry: true,
      weekLabel: `Week ${weeklyPrompt.weekNumber}`,
      poemLines: poemLines.trim(),
      waveformPeaks: generateWaveformPeaks(seed),
      audioDataUrl: recordedAudioUrl,
      videoDataUrl: recordedVideoUrl,
      synthSeed: seed,
      claps: 1,
      comments: [],
      createdAt: 'Just now',
    };

    onSubmitPerformance(newPerf);
    setTitle('');
    setPoemLines('');
    setRecordedAudioUrl(undefined);
    setRecordedVideoUrl(undefined);
    setMediaError(null);
    setSubmitSuccess(true);
  };

  return (
    <section className="space-y-8">
      {/* Prompt Spotlight Card */}
      <div className="stage-card p-6 sm:p-8 active-gold-glow">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#C9431C] dark:text-[#F5B83D]">
              Week {weeklyPrompt.weekNumber} Prompt · {weeklyPrompt.theme}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--stage-ink)]">
              {weeklyPrompt.title}
            </h2>
            <p className="text-base leading-relaxed text-[var(--stage-muted)]">
              {weeklyPrompt.promptText}
            </p>
            <ul className="pt-2 space-y-1.5 text-sm text-[var(--stage-ink)]/90">
              {weeklyPrompt.guidelines.map((g, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#F5B83D] font-bold">0{i + 1}.</span>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Live Deadline Countdown */}
          <div className="rounded-2xl border border-[var(--stage-gold-border)] bg-[var(--stage-bg)]/70 p-4 sm:p-5 shrink-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--stage-muted)] mb-3">
              <Clock className="h-4 w-4 text-[#F5B83D]" />
              <span>Submission Window Closes In</span>
            </div>
            <div className="grid grid-cols-4 gap-3 text-center tabular-nums">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hrs', val: countdown.hours },
                { label: 'Min', val: countdown.mins },
                { label: 'Sec', val: countdown.secs },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[var(--stage-border)] px-3 py-2">
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#B6770A] dark:text-[#F5B83D]">
                    {String(item.val).padStart(2, '0')}
                  </div>
                  <div className="text-[11px] text-[var(--stage-muted)]">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Record or Upload Studio */}
      <div className="stage-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="font-display text-2xl font-bold text-[var(--stage-ink)]">
              Step Up to the Mic
            </h3>
            <p className="text-sm text-[var(--stage-muted)]">
              Record your voice or video right here, or upload an existing performance clip.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] p-1">
            {(
              [
                { id: 'audio', label: 'Record Audio', icon: Mic },
                { id: 'video', label: 'Record Video', icon: Video },
                { id: 'upload', label: 'Upload File', icon: Upload },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = captureMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCaptureMode(tab.id);
                    setMediaError(null);
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                      : 'text-[var(--stage-muted)] hover:text-[var(--stage-ink)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Capture Controls */}
        <div className="mb-6 rounded-2xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/60 p-4 sm:p-5">
          {captureMode !== 'upload' ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--stage-ink)]">
                  {isRecording
                    ? `Recording ${captureMode === 'video' ? 'video' : 'audio'}... ${formatDuration(recordSeconds)}`
                    : recordedAudioUrl || recordedVideoUrl
                      ? `Take captured (${formatDuration(recordedDuration)})`
                      : `Ready to capture ${captureMode}`}
                </p>
                <p className="text-xs text-[var(--stage-muted)]">
                  Tip: Leave one calm breath before your opening line so your cadence lands cleanly.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E4572E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#d14b24] transition-colors whitespace-nowrap shrink-0"
                  >
                    {captureMode === 'video' ? <Video className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span>{recordedAudioUrl || recordedVideoUrl ? 'Record Again' : 'Start Recording'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5B83D] px-4 py-2.5 text-sm font-bold text-[#131129] whitespace-nowrap shrink-0"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    <span>Stop ({formatDuration(recordSeconds)})</span>
                  </button>
                )}

                {(recordedAudioUrl || recordedVideoUrl) && !isRecording && (
                  <button
                    type="button"
                    onClick={() => {
                      setRecordedAudioUrl(undefined);
                      setRecordedVideoUrl(undefined);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--stage-border)] px-3 py-2 text-xs font-medium text-[var(--stage-muted)] hover:text-[var(--stage-ink)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--stage-gold-border)] p-6 text-center hover:border-[#F5B83D] transition-colors">
              <Upload className="h-6 w-6 text-[#F5B83D] mb-2" />
              <span className="text-sm font-semibold text-[var(--stage-ink)]">
                Choose audio or video performance file
              </span>
              <span className="mt-1 text-xs text-[var(--stage-muted)]">
                MP3, WAV, M4A, WEBM, or MP4
              </span>
              <input
                type="file"
                accept="audio/*,video/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          )}

          {captureMode === 'video' && isRecording && (
            <video
              ref={liveVideoPreviewRef}
              muted
              playsInline
              className="mt-4 w-full max-h-56 rounded-xl bg-black object-cover"
            />
          )}

          {recordedAudioUrl && !isRecording && (
            <audio controls src={recordedAudioUrl} className="mt-4 w-full" />
          )}

          {recordedVideoUrl && !isRecording && (
            <video controls src={recordedVideoUrl} className="mt-4 w-full max-h-56 rounded-xl bg-black" />
          )}

          {mediaError && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#E4572E]/40 bg-[#E4572E]/10 px-3.5 py-2.5 text-xs text-[#E4572E] dark:text-[#ffb49e]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{mediaError}</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Piece Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Echoes at Mobil Junction"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Poet Name *
              </label>
              <input
                type="text"
                required
                value={poetName}
                onChange={(e) => setPoetName(e.target.value)}
                placeholder="Your full or stage name"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Handle
              </label>
              <input
                type="text"
                value={poetHandle}
                onChange={(e) => setPoetHandle(e.target.value)}
                placeholder="@your_handle"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                School or NiSWA Branch
              </label>
              <input
                type="text"
                value={branchOrSchool}
                onChange={(e) => setBranchOrSchool(e.target.value)}
                placeholder="e.g., FUT Minna Circle"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                LGA
              </label>
              <select
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                {['Chanchaga', 'Bosso', 'Bida', 'Suleja', 'Kontagora', 'Lapai', 'Mokwa', 'Borgu'].map(
                  (item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as PoemLanguage)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                <option value="English">English</option>
                <option value="Hausa">Hausa</option>
                <option value="Nupe">Nupe</option>
              </select>
            </div>
          </div>

          <PoetryEditor
            id="challenge-poem-editor"
            label="Printed Verse & Performance Script *"
            value={poemLines}
            onChange={setPoemLines}
            rows={6}
            placeholder="Write or paste your stanza lines here. Use the toolbar for bold pause holds, whispers, and [pause 2s] cues..."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            {submitSuccess ? (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[#B6770A] dark:text-[#F5B83D]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Your voice is live on Week {weeklyPrompt.weekNumber} & the Voice Wall.</span>
              </p>
            ) : (
              <span className="text-xs text-[var(--stage-muted)]">
                Saved directly to your stage archive.
              </span>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#F5B83D] px-6 py-2.5 text-sm font-bold text-[#131129] hover:bg-[#f7c456] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Mic className="h-4 w-4" />
              <span>Publish to Weekly Challenge</span>
            </button>
          </div>
        </form>
      </div>

      {/* Challenge Entries */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-2xl font-bold text-[var(--stage-ink)]">
            Week {weeklyPrompt.weekNumber} Performances
          </h3>
          <span className="text-sm text-[var(--stage-muted)] tabular-nums">
            {entries.length} {entries.length === 1 ? 'voice' : 'voices'}
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="stage-card p-10 text-center">
            <Mic className="mx-auto h-10 w-10 text-[#F5B83D] mb-3" />
            <h4 className="font-display text-xl font-semibold text-[var(--stage-ink)]">
              The stage awaits the first voice
            </h4>
            <p className="mt-1 text-sm text-[var(--stage-muted)]">
              Record or upload your piece above to open Week {weeklyPrompt.weekNumber}.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {entries.map((perf) => (
              <PerformanceCard
                key={perf.id}
                performance={perf}
                activePlayerId={activePlayerId}
                onActivatePlayer={onActivatePlayer}
                onClap={onClap}
                onAddComment={onAddComment}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
