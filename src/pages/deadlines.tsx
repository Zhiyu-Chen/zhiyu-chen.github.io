import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { deadlines, type Deadline } from '../lib/deadlines';

const MS_PER_DAY = 86_400_000;

// Deadlines are published as "11:59 pm AoE" (UTC-12), so a date is only
// over once it has ended everywhere on Earth.
const aoeStart = (iso: string) => new Date(`${iso}T00:00:00-12:00`).getTime();
const aoeEnd = (iso: string) => new Date(`${iso}T23:59:59-12:00`).getTime();

// What a countdown points at: a deadline is due at the end of its day, while
// a period (rebuttal, the conference itself) begins at the start of its first day.
const dueAt = (s: { start: string; end: string }) =>
  s.start === s.end ? aoeEnd(s.start) : aoeStart(s.start);

const SHORT: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', timeZone: 'UTC' };
const LONG: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' };
const asUtc = (iso: string) => new Date(`${iso}T00:00:00Z`);

function fmtDay(iso: string, withYear = false): string {
  return asUtc(iso).toLocaleDateString('en-US', withYear ? LONG : SHORT);
}

function fmtRange(start: string, end?: string): string {
  if (!end || end === start) return fmtDay(start);
  const a = asUtc(start);
  const b = asUtc(end);
  if (a.getUTCMonth() === b.getUTCMonth()) return `${fmtDay(start)}–${b.getUTCDate()}`;
  return `${fmtDay(start)} – ${fmtDay(end)}`;
}

type State = 'passed' | 'current' | 'next' | 'future' | 'unknown';

interface Step {
  label: string;
  start: string;
  end: string;
  state: State;
}

function steps(d: Deadline): Omit<Step, 'state'>[] {
  const s: Omit<Step, 'state'>[] = [];
  if (d.abstract) s.push({ label: 'Abstract', start: d.abstract, end: d.abstract });
  if (d.paper) s.push({ label: 'Full paper', start: d.paper, end: d.paper });
  if (d.rebuttalStart) s.push({ label: 'Rebuttal', start: d.rebuttalStart, end: d.rebuttalEnd ?? d.rebuttalStart });
  if (d.commitment) s.push({ label: 'Commitment', start: d.commitment, end: d.commitment });
  if (d.notification) s.push({ label: 'Notification', start: d.notification, end: d.notification });
  if (d.cameraReady) s.push({ label: 'Camera-ready', start: d.cameraReady, end: d.cameraReady });
  if (d.confStart) s.push({ label: 'Conference', start: d.confStart, end: d.confEnd || d.confStart });
  return s;
}

interface Row {
  d: Deadline;
  steps: Step[];
  next: Step | null;
  ended: boolean;
  sortKey: number;
}

function buildRow(d: Deadline, now: number | null): Row {
  const raw = steps(d);
  let nextIdx = -1;
  const withState: Step[] = raw.map((s, i) => {
    if (now === null) return { ...s, state: 'unknown' };
    if (now > aoeEnd(s.end)) return { ...s, state: 'passed' };
    if (nextIdx === -1) {
      nextIdx = i;
      return { ...s, state: now >= aoeStart(s.start) ? 'current' : 'next' };
    }
    return { ...s, state: 'future' };
  });
  const next = nextIdx === -1 ? null : withState[nextIdx];
  const ended = now !== null && raw.length > 0 && next === null;
  // Order by when the next milestone is due (what the countdown shows);
  // something happening right now goes first.
  const sortKey = next
    ? next.state === 'current' ? 0 : dueAt(next)
    : d.paper ? aoeEnd(d.paper) : Number.MAX_SAFE_INTEGER;
  return { d, steps: withState, next, ended, sortKey };
}

// Whole days remaining, rounded down like a normal countdown.
function daysText(ms: number): string {
  const days = Math.floor(ms / MS_PER_DAY);
  if (days < 1) return '< 1 day';
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

function Countdown({ next, now }: { next: Step | null; now: number | null }) {
  let num: ReactNode = null;
  let label = '';
  let soon = false;
  if (now !== null && next) {
    if (next.state === 'current') {
      num = next.start === next.end ? 'Today' : 'Now';
      label = next.start === next.end
        ? `${next.label} due`
        : `${next.label} · ${daysText(aoeEnd(next.end) - now)} left`;
      soon = true;
    } else {
      const ms = dueAt(next) - now;
      const days = Math.floor(ms / MS_PER_DAY);
      num = days < 1
        ? <><small>&lt; </small>1<small> day</small></>
        : <>{days}<small>{days === 1 ? ' day' : ' days'}</small></>;
      label = `until ${next.label.toLowerCase()}`;
      soon = days < 14;
    }
  }
  if (num === null) return null;
  return (
    <div className={`cd ${soon ? 'soon' : ''}`}>
      <span className="cd-num">{num}</span>
      {label && <span className="cd-label">{label}</span>}
      <style jsx>{`
        .cd {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          text-align: right;
          min-width: 7.5rem;
        }
        .cd-num {
          font-family: var(--font-serif);
          font-size: 1.55rem;
          font-weight: 600;
          line-height: 1.1;
          color: var(--text);
          font-variant-numeric: tabular-nums;
        }
        .cd-num small {
          font-family: var(--font-sans);
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-faint);
        }
        .cd-label {
          margin-top: 0.2rem;
          font-size: 0.8rem;
          color: var(--text-faint);
        }
        .soon .cd-num {
          color: var(--accent);
        }
        @media (max-width: 760px) {
          .cd {
            align-items: flex-start;
            text-align: left;
            min-width: 0;
          }
        }
      `}</style>
    </div>
  );
}

function ConferenceRow({ row, now }: { row: Row; now: number | null }) {
  const { d } = row;
  return (
    <li className="row">
      <div className="info">
        <a className="name" href={d.url} target="_blank" rel="noopener noreferrer">{d.conference}</a>
        <p className="meta">
          {d.location}
          {d.confStart && <> · {fmtRange(d.confStart, d.confEnd)}, {asUtc(d.confStart).getUTCFullYear()}</>}
        </p>
        {d.note && <p className="note">{d.note}</p>}
      </div>

      {row.steps.length > 0 ? (
        <ol className="track">
          {row.steps.map((s) => (
            <li className={`step ${s.state}`} key={s.label}>
              <span className="dot" aria-hidden="true" />
              <span className="step-label">{s.label}</span>
              <span className="step-date">
                {s.state === 'passed' && <span className="sr">(passed) </span>}
                {fmtRange(s.start, s.end)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="tbd">TBA</p>
      )}

      <Countdown next={row.next} now={now} />

      <style jsx>{`
        .row {
          display: grid;
          grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr) auto;
          align-items: center;
          gap: 1.75rem;
          padding: 1.25rem 0;
          border-bottom: 1px solid var(--border);
        }
        .row:last-child {
          border-bottom: none;
        }
        .info {
          min-width: 0;
        }
        .name {
          font-family: var(--font-serif);
          font-size: 1.15rem;
          font-weight: 600;
          color: var(--text);
        }
        .name:hover {
          color: var(--accent);
        }
        .meta {
          margin-top: 0.15rem;
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .note {
          margin-top: 0.15rem;
          font-size: 0.78rem;
          font-style: italic;
          color: var(--text-faint);
        }
        .track {
          list-style: none;
          display: grid;
          grid-auto-flow: column;
          grid-auto-columns: minmax(0, 1fr);
        }
        .step {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
          min-width: 0;
          padding-top: 1.1rem;
          padding-right: 0.4rem;
        }
        /* connecting line */
        .step::before {
          content: '';
          position: absolute;
          top: 4px;
          left: 0;
          right: 0;
          height: 1px;
          background: var(--border-strong);
        }
        .step:last-child::before {
          right: auto;
          width: 0;
        }
        .step.passed::before {
          background: var(--text-faint);
        }
        .dot {
          position: absolute;
          top: 0;
          left: 0;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: var(--bg);
          border: 1.5px solid var(--border-strong);
        }
        .step-label {
          font-size: 0.68rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.01em;
          line-height: 1.25;
          color: var(--text-faint);
          /* may wrap at the hyphen in "Camera-ready", never mid-word */
          white-space: normal;
        }
        .step-date {
          font-size: 0.88rem;
          color: var(--text-muted);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .step.passed .dot {
          background: var(--text-faint);
          border-color: var(--text-faint);
        }
        .step.passed .step-label,
        .step.passed .step-date {
          color: var(--text-faint);
          text-decoration: line-through;
          opacity: 0.7;
        }
        .step.next .dot,
        .step.current .dot {
          border-color: var(--accent);
          background: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-soft);
        }
        .step.next .step-label,
        .step.current .step-label {
          color: var(--accent);
        }
        .step.next .step-date,
        .step.current .step-date {
          color: var(--text);
          font-weight: 600;
        }
        .tbd {
          font-size: 0.88rem;
          font-style: italic;
          color: var(--text-faint);
        }
        .sr {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
        }
        @media (max-width: 1180px) {
          .row {
            grid-template-columns: minmax(0, 1fr) auto;
            gap: 1rem 1.5rem;
          }
          .track {
            grid-column: 1 / -1;
            grid-row: 2;
          }
        }
        @media (max-width: 760px) {
          .track {
            grid-auto-flow: row;
            grid-auto-columns: auto;
            gap: 0.6rem;
          }
          .step {
            flex-direction: row;
            align-items: baseline;
            gap: 0.75rem;
            padding: 0 0 0 1.4rem;
          }
          .step::before {
            top: 9px;
            bottom: -0.6rem;
            left: 4px;
            right: auto;
            width: 1px;
            height: auto;
          }
          .step:last-child::before {
            display: none;
          }
          .dot {
            top: 5px;
          }
          .step-label {
            min-width: 7rem;
          }
        }
      `}</style>
    </li>
  );
}

// Build time seeds the static HTML so dates are already struck through
// before hydration; the client then switches to its own clock.
export function getStaticProps() {
  return { props: { builtAt: Date.now() } };
}

export default function DeadlinesPage({ builtAt }: { builtAt: number }) {
  const [now, setNow] = useState<number | null>(builtAt);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const rows = deadlines.map((d) => buildRow(d, now)).sort((a, b) => a.sortKey - b.sortKey);
  // Conferences that have already finished are hidden entirely.
  const upcoming = rows.filter((r) => !r.ended);

  return (
    <div className="page">
      <Head>
        <title>Deadlines — Zhiyu Chen</title>
        <meta name="description" content="Upcoming conference deadlines tracked by Zhiyu Chen." />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <header className="head">
        <Link href="/" className="back">← Home</Link>
        <h1 className="title">Deadlines</h1>
        <p className="subtitle">
          Key dates for conferences I follow, ordered by what&rsquo;s due next.
          All times are 11:59 pm AoE unless the venue says otherwise.
        </p>
      </header>

      <section>
        <h2 className="group">Upcoming</h2>
        <ul className="list">
          {upcoming.map((r) => <ConferenceRow key={r.d.conference} row={r} now={now} />)}
        </ul>
      </section>


      <footer className="footer">
        <Link href="/" className="back">← Back to home</Link>
        <p>© {new Date().getFullYear()} Zhiyu Chen</p>
      </footer>

      <style jsx>{`
        .page {
          max-width: 1180px;
          margin: 0 auto;
          padding: clamp(2rem, 5vw, 4rem) clamp(1.25rem, 4vw, 2rem) 3rem;
        }
        .page :global(.back) {
          display: inline-block;
          font-size: 0.92rem;
          color: var(--text-faint);
        }
        .page :global(.back:hover) {
          color: var(--accent);
        }
        .head {
          margin-bottom: 2.5rem;
        }
        .title {
          margin-top: 1.6rem;
          font-family: var(--font-serif);
          font-size: clamp(2rem, 1.5rem + 1.8vw, 2.7rem);
          font-weight: 600;
          letter-spacing: -0.015em;
          color: var(--text);
        }
        .subtitle {
          margin-top: 0.6rem;
          max-width: 60ch;
          font-size: 1rem;
          color: var(--text-muted);
        }
        .group {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-faint);
          padding-bottom: 0.6rem;
          border-bottom: 1px solid var(--border-strong);
        }
        .list {
          list-style: none;
        }
        .footer {
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          font-size: 0.9rem;
          color: var(--text-faint);
        }
      `}</style>
    </div>
  );
}
