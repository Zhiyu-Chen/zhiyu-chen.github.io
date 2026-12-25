import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { deadlines, steps, aoeStart, aoeEnd, HARD_DEADLINES, type Deadline, type Milestone } from '../lib/deadlines';

const MS_PER_DAY = 86_400_000;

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
  // Non-breaking spaces, so a narrow column can only wrap after the dash.
  const day = (iso: string) => fmtDay(iso).replace(' ', '\u00a0');
  return `${day(start)}\u00a0– ${day(end)}`;
}

type State = 'passed' | 'current' | 'next' | 'future' | 'unknown';

interface Step extends Milestone {
  state: State;
}

// Every conference shares these columns, so the same kind of date lines up.
const COLUMNS = ['Abstract', 'Full paper', 'Rebuttal', 'Commitment', 'Notification', 'Camera-ready', 'Conference'];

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

// Blue means one thing: you can still submit. Every later stage is neutral.
const isOpen = (label: string) => label === 'Abstract' || label === 'Full paper';

// A deadline in the visitor's own time zone, e.g. "Jan 5, 3:59 AM".
function fmtLocal(ms: number): string {
  return new Date(ms).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

// Whole days remaining, rounded down like a normal countdown.
function daysText(ms: number): string {
  const days = Math.floor(ms / MS_PER_DAY);
  if (days < 1) return '< 1 day';
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

function Countdown({ row, now, mounted }: { row: Row; now: number | null; mounted: boolean }) {
  const { next } = row;
  let num: ReactNode = null;
  let label = '';
  let until = false;
  if (now !== null && next) {
    if (next.state === 'current') {
      num = next.start === next.end ? 'Today' : 'Now';
      label = next.start === next.end
        ? `${next.label} due`
        : `${next.label} · ${daysText(aoeEnd(next.end) - now)} left`;
    } else {
      const ms = dueAt(next) - now;
      const days = Math.floor(ms / MS_PER_DAY);
      num = days < 1
        ? <><small>&lt; </small>1<small> day</small></>
        : <>{days}<small>{days === 1 ? ' day' : ' days'}</small></>;
      label = `until ${next.label.toLowerCase()}`;
      until = true;
    }
  }
  if (num === null || !next) return null;
  // Only after mount: the static HTML can't know the visitor's time zone.
  const local = mounted && HARD_DEADLINES.has(next.label) ? fmtLocal(aoeEnd(next.end)) : null;
  return (
    <div className={`cd ${isOpen(next.label) ? 'open' : ''}`}>
      <span className="cd-num">{num}</span>
      {label && <span className={`cd-label ${until ? 'until' : ''}`}>{label}</span>}
      {local && <span className="cd-label">{local} local</span>}
      <style jsx>{`
        .cd {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          text-align: right;
        }
        .cd-num {
          font-size: 0.95rem;
          font-weight: 600;
          line-height: 1.35;
          color: var(--text);
          font-variant-numeric: tabular-nums;
        }
        .cd-num small {
          font-size: inherit;
        }
        .cd-label {
          font-size: 0.72rem;
          line-height: 1.45;
          color: var(--text-faint);
        }
        .open .cd-num {
          color: var(--accent);
        }
        /* In the table the highlighted column already says what is next. */
        @media (min-width: 1181px) {
          .until {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip: rect(0 0 0 0);
          }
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

function ConferenceRow({ row, now, mounted }: { row: Row; now: number | null; mounted: boolean }) {
  const { d } = row;
  const [expanded, setExpanded] = useState(false);
  const hasMore = row.steps.some((s) => s.state === 'future');
  return (
    <li className={`row ${expanded ? 'expanded' : ''}`}>
      <div className="info">
        <a className="name" href={d.url} target="_blank" rel="noopener noreferrer">{d.conference}</a>
        <p className="meta">
          {d.location}
        </p>
        {d.note && <p className="note">{d.note}</p>}
      </div>

      {row.steps.length > 0 ? (
        <ol className="track">
          {row.steps.map((s) => (
            <li
              className={`step ${s.state} ${isOpen(s.label) ? 'open' : ''}`}
              style={{ '--col': COLUMNS.indexOf(s.label) + 1 } as CSSProperties}
              key={s.label}
            >
              <span className="dot" aria-hidden="true" />
              <span className="step-label">{s.label}</span>
              <span className="step-date">
                {s.state === 'passed' && <span className="sr">(passed) </span>}
                <span className="day">{fmtRange(s.start, s.end)}</span>
                <span className="year"> {s.end.slice(0, 4)}</span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="tbd">TBA</p>
      )}

      {/* Narrow screens show only the next date until this is pressed. */}
      {hasMore && (
        <button
          type="button"
          className="more"
          aria-expanded={expanded}
          aria-label={`All ${d.conference} dates`}
          onClick={() => setExpanded(!expanded)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      )}

      <Countdown row={row} now={now} mounted={mounted} />

      <style jsx>{`
        .row {
          display: grid;
          grid-template-columns: var(--cols);
          align-items: center;
          gap: 1.25rem;
          padding: 0.8rem 1.25rem;
          border-bottom: 1px solid var(--border);
        }
        .row:last-child {
          border-bottom: none;
        }
        .info {
          min-width: 0;
        }
        .name {
          display: block;
          width: fit-content;
          font-size: 0.95rem;
          font-weight: 600;
          line-height: 1.35;
          letter-spacing: -0.01em;
          color: var(--text);
        }
        .name:hover {
          color: var(--accent);
        }
        .meta {
          font-size: 0.78rem;
          line-height: 1.45;
          color: var(--text-muted);
        }
        .note {
          font-size: 0.72rem;
          line-height: 1.45;
          color: var(--text-faint);
        }
        .track {
          list-style: none;
          display: grid;
          grid-template-columns: repeat(${COLUMNS.length}, minmax(0, 1fr));
          align-items: center;
        }
        .step {
          grid-column: var(--col);
          min-width: 0;
          padding-right: 0.4rem;
        }
        .step-date {
          display: inline-block;
          font-size: 0.84rem;
          color: var(--text-muted);
          font-variant-numeric: tabular-nums;
          line-height: 1.35;
        }
        .year {
          font-size: 0.72rem;
          font-weight: 400;
          color: var(--text-faint);
        }
        .step.passed .step-date {
          color: var(--text-faint);
        }
        .step.passed .day {
          text-decoration: line-through;
        }
        .step.next .step-date,
        .step.current .step-date {
          color: var(--text);
          font-weight: 600;
        }
        .step.next.open .step-date,
        .step.current.open .step-date {
          color: var(--accent);
          background: var(--accent-soft);
          border-radius: 6px;
          padding: 0.2rem 0.5rem;
          margin-left: -0.5rem;
        }
        .step.next.open .year,
        .step.current.open .year {
          color: inherit;
        }
        .tbd {
          font-size: 0.84rem;
          color: var(--text-faint);
        }
        .more {
          display: none;
        }
        .sr {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
        }
        /* Table: the header names the columns, so labels are only read aloud. */
        @media (min-width: 1181px) {
          .year {
            display: block;
          }
          .dot {
            display: none;
          }
          .step-label {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip: rect(0 0 0 0);
          }
        }
        /* Narrow: a list of what is still ahead, each date with its own label. */
        @media (max-width: 1180px) {
          .row {
            grid-template-columns: minmax(0, 1fr) auto;
            align-items: start;
            gap: 0.8rem 0.6rem;
            padding: 1rem 1.1rem;
          }
          .track {
            grid-column: 1 / -1;
            grid-row: 2;
            grid-template-columns: none;
            gap: 0.5rem;
          }
          .step {
            grid-column: auto;
            position: relative;
            display: flex;
            align-items: baseline;
            gap: 0.6rem;
            padding: 0 0 0 1.2rem;
          }
          .step.passed,
          .row:not(.expanded) .step.future,
          .row:not(.expanded) .step::before {
            display: none;
          }
          .step.next,
          .step.current {
            padding-right: 2.2rem;
          }
          .more {
            grid-column: 2;
            grid-row: 2;
            align-self: start;
            justify-self: end;
            z-index: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            margin: -9px -10px -9px 0;
            color: var(--text-faint);
            background: none;
            border: none;
            border-radius: var(--radius-sm);
            cursor: pointer;
          }
          .more svg {
            transition: transform 0.18s ease;
          }
          .expanded .more svg {
            transform: rotate(180deg);
          }
          .step-date {
            font-size: 0.8rem;
            white-space: nowrap;
          }
          .step::before {
            content: '';
            position: absolute;
            top: 9px;
            bottom: -0.9rem;
            left: 4px;
            width: 1px;
            background: var(--border-strong);
          }
          .step:last-child::before {
            display: none;
          }
          .dot {
            position: absolute;
            top: 8px;
            left: 0;
            width: 9px;
            height: 9px;
            border-radius: 50%;
            background: var(--bg);
            border: 1.5px solid var(--border-strong);
          }
          .step.next .dot,
          .step.current .dot {
            background: var(--text-muted);
            border-color: var(--text-muted);
          }
          .step.next.open .dot,
          .step.current.open .dot {
            background: var(--accent);
            border-color: var(--accent);
          }
          .step-label {
            min-width: 5.8rem;
            font-size: 0.8rem;
            color: var(--text-muted);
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
  const [mounted, setMounted] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  useEffect(() => {
    setMounted(true);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const rows = deadlines.map((d) => buildRow(d, now)).sort((a, b) => a.sortKey - b.sortKey);
  // Conferences that have already finished are hidden entirely.
  const upcoming = rows.filter((r) => !r.ended);
  const open = upcoming.filter((r) => r.d.paper && now !== null && now <= aoeEnd(r.d.paper));
  const shown = openOnly ? open : upcoming;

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
          Sorted by what&rsquo;s due next. Deadlines are 11:59 pm AoE.
        </p>
      </header>

      <section>
        <div className="bar" role="group" aria-label="Filter conferences">
          <button type="button" aria-pressed={!openOnly} onClick={() => setOpenOnly(false)}>
            All <span>{upcoming.length}</span>
          </button>
          <button type="button" aria-pressed={openOnly} onClick={() => setOpenOnly(true)}>
            <i aria-hidden="true" />Open for submission <span>{open.length}</span>
          </button>
        </div>
        <div className="card">
        <div className="cols" aria-hidden="true">
          <span>Venue</span>
          <div>{COLUMNS.map((c) => <span key={c}>{c}</span>)}</div>
          <span className="left">Next in</span>
        </div>
        <ul className="list">
          {shown.map((r) => <ConferenceRow key={r.d.conference} row={r} now={now} mounted={mounted} />)}
        </ul>
        {shown.length === 0 && <p className="empty">Nothing is open for submission right now.</p>}
        </div>
      </section>

      <footer className="footer">
        <Link href="/" className="back">← Back to home</Link>
        <p>© {new Date().getFullYear()} Zhiyu Chen</p>
      </footer>

      <style jsx>{`
        .page {
          --cols: 11.5rem minmax(0, 1fr) 7.6rem;
          max-width: 1280px;
          margin: 0 auto;
          padding: clamp(1.25rem, 3vw, 2.25rem) clamp(1.25rem, 4vw, 2rem) 3rem;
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
          margin-bottom: 1.25rem;
        }
        .title {
          margin-top: 0.75rem;
          font-family: var(--font-serif);
          font-size: clamp(1.8rem, 1.4rem + 1.4vw, 2.3rem);
          font-weight: 600;
          letter-spacing: -0.015em;
          color: var(--text);
        }
        .subtitle {
          margin-top: 0.3rem;
          max-width: 90ch;
          font-size: 0.9rem;
          color: var(--text-muted);
        }
        .bar {
          display: flex;
          gap: 0.4rem;
          margin-bottom: 0.8rem;
        }
        .bar button {
          padding: 0.35rem 0.8rem;
          font: inherit;
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-muted);
          background: none;
          border: 1px solid transparent;
          border-radius: 999px;
          cursor: pointer;
        }
        .bar button:hover {
          color: var(--text);
        }
        .bar button[aria-pressed='true'] {
          color: var(--text);
          background: var(--surface);
          border-color: var(--border-strong);
        }
        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-sm);
        }
        .cols {
          position: sticky;
          top: 0;
          z-index: 1;
          display: grid;
          grid-template-columns: var(--cols);
          gap: 1.25rem;
          padding: 0.7rem 1.25rem;
          font-size: 0.74rem;
          font-weight: 500;
          color: var(--text-faint);
          background: var(--surface);
          border-radius: var(--radius-md) var(--radius-md) 0 0;
          border-bottom: 1px solid var(--border);
        }
        .cols div {
          display: grid;
          grid-template-columns: repeat(${COLUMNS.length}, minmax(0, 1fr));
        }
        .left {
          text-align: right;
        }
        @media (max-width: 1180px) {
          .cols {
            display: none;
          }
        }
        .bar i {
          display: inline-block;
          width: 8px;
          height: 8px;
          margin-right: 0.4rem;
          border-radius: 50%;
          background: var(--accent);
          vertical-align: 0.08em;
        }
        .bar span {
          margin-left: 0.15rem;
          color: var(--text-faint);
          font-variant-numeric: tabular-nums;
        }
        .empty {
          padding: 2rem 1.25rem;
          color: var(--text-faint);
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
