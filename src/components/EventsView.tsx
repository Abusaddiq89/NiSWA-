import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Users } from 'lucide-react';
import { CommunityEvent } from '../types';

interface EventsViewProps {
  events: CommunityEvent[];
  onToggleRsvp: (eventId: string) => void;
}

function formatCountdown(iso: string) {
  const diff = Math.max(0, new Date(iso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export const EventsView: React.FC<EventsViewProps> = ({ events, onToggleRsvp }) => {
  const sorted = [...events].sort(
    (a, b) => new Date(a.dateIso).getTime() - new Date(b.dateIso).getTime()
  );
  const nextEvent = sorted[0];
  const [countdown, setCountdown] = useState(() =>
    nextEvent ? formatCountdown(nextEvent.dateIso) : { days: 0, hours: 0, mins: 0, secs: 0 }
  );

  useEffect(() => {
    if (!nextEvent) return;
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(nextEvent.dateIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [nextEvent]);

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
          Live Stages & Workshops
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--stage-ink)]">
          Events & Workshops
        </h2>
        <p className="mt-1 text-sm sm:text-base text-[var(--stage-muted)]">
          Reserve your seat for upcoming open mics, advocacy slams, and voice workshops in Niger State.
        </p>
      </div>

      {nextEvent && (
        <div className="stage-card p-6 sm:p-8 active-gold-glow flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
              Up Next · {nextEvent.kind}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--stage-ink)]">
              {nextEvent.title}
            </h3>
            <p className="text-sm text-[var(--stage-muted)]">
              {nextEvent.venue} · {nextEvent.lga} · {nextEvent.timeLabel}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="grid grid-cols-4 gap-2.5 text-center tabular-nums">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hrs', val: countdown.hours },
                { label: 'Min', val: countdown.mins },
                { label: 'Sec', val: countdown.secs },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl border border-[var(--stage-gold-border)] bg-[var(--stage-bg)]/70 px-3 py-2 min-w-[58px]"
                >
                  <div className="font-display text-xl font-bold text-[#B6770A] dark:text-[#F5B83D]">
                    {String(unit.val).padStart(2, '0')}
                  </div>
                  <div className="text-[11px] text-[var(--stage-muted)]">{unit.label}</div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onToggleRsvp(nextEvent.id)}
              className={`min-h-[48px] rounded-xl px-5 py-2.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                nextEvent.userRsvped
                  ? 'border border-[#F5B83D] bg-[#F5B83D]/15 text-[#B6770A] dark:text-[#F5B83D]'
                  : 'bg-[#F5B83D] text-[#131129] hover:bg-[#f7c456]'
              }`}
            >
              {nextEvent.userRsvped ? 'Seat Reserved' : 'RSVP Now'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sorted.map((ev) => {
          const dateFormatted = new Date(ev.dateIso).toLocaleDateString('en-NG', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          });

          return (
            <article key={ev.id} className="stage-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--stage-muted)]">
                  <span className="font-semibold text-[#C9431C] dark:text-[#F5B83D]">{ev.kind}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dateFormatted}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ev.timeLabel}</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--stage-ink)]">
                  {ev.title}
                </h3>

                <p className="text-sm leading-relaxed text-[var(--stage-muted)]">{ev.description}</p>

                <div className="pt-1 space-y-1.5 text-xs text-[var(--stage-muted)]">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#F5B83D]" />
                    <span>
                      {ev.venue} ({ev.lga})
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#F5B83D]" />
                    <span>Hosted by {ev.host}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--stage-border)]">
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--stage-muted)] tabular-nums">
                  <Users className="h-4 w-4 text-[#F5B83D]" />
                  <span>{ev.rsvpCount} attending</span>
                </span>

                <button
                  type="button"
                  onClick={() => onToggleRsvp(ev.id)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    ev.userRsvped
                      ? 'border border-[#F5B83D] bg-[#F5B83D]/15 text-[#B6770A] dark:text-[#F5B83D]'
                      : 'bg-[#F5B83D] text-[#131129] hover:bg-[#f7c456]'
                  }`}
                >
                  {ev.userRsvped ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Going</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4" />
                      <span>RSVP</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
