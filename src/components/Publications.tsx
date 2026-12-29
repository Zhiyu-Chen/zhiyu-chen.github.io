import { useRef, useState } from 'react';
import Section from './Section';
import { publications, type Publication } from '../lib/publications';

function Authors({ authors }: { authors: string }) {
  const parts = authors.split(/(Z\. Chen)/g);
  return (
    <span>
      {parts.map((p, i) =>
        p === 'Z. Chen' ? <strong key={i}>{p}</strong> : <span key={i}>{p}</span>
      )}
    </span>
  );
}

// Whole recent years are shown until there are at least this many papers.
const MIN_SHOWN = 10;

export default function Publications() {
  const [showAll, setShowAll] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const years = Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => b - a);

  const byYear: Record<number, Publication[]> = {};
  for (const p of publications) {
    (byYear[p.year] ||= []).push(p);
  }

  let count = 0;
  const recent = new Set(years.filter((y) => {
    const show = count < MIN_SHOWN;
    count += byYear[y].length;
    return show;
  }));

  const toggle = () => {
    setShowAll(!showAll);
    // Collapsing removes everything above the button, so bring it back into view.
    if (showAll) requestAnimationFrame(() => toggleRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' }));
  };

  return (
    <Section title="Publications" id="publications">
      <div className="pubs">
        {years.map((year) => (
          <div className="year-group" key={year} hidden={!showAll && !recent.has(year)}>
            <div className="year-label">{year}</div>
            <ul className="year-items">
              {byYear[year].map((p) => (
                <li className="pub" key={p.url}>
                  <p className="pub-title">
                    <a href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a>
                  </p>
                  <div className="pub-authors">
                    <Authors authors={p.authors} />
                  </div>
                  <div className="pub-meta">
                    <span className="venue">{p.venue} {p.year}</span>
                    <a className="pdf" href={p.url} target="_blank" rel="noopener noreferrer">[pdf]</a>
                    {p.video && <a className="pdf" href={p.video} target="_blank" rel="noopener noreferrer">[video]</a>}
                    {p.award && <span className="award">★ {p.award}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {recent.size < years.length && (
        <button ref={toggleRef} type="button" className="toggle" aria-expanded={showAll} onClick={toggle}>
          {showAll ? 'Show less' : 'Show all'}
        </button>
      )}

      <style jsx>{`
        .pubs {
          margin: -0.4rem 0;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .year-group {
          display: grid;
          grid-template-columns: 56px minmax(0, 1fr);
          gap: 1rem;
        }
        .year-group[hidden] {
          display: none;
        }
        .toggle {
          margin: 1.1rem 0 0 calc(56px + 1rem);
          padding: 0.4rem 0.95rem;
          font: inherit;
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-muted);
          background: var(--surface);
          border: 1px solid var(--border-strong);
          border-radius: 999px;
          cursor: pointer;
          transition: color 0.18s ease, border-color 0.18s ease;
        }
        .toggle:hover {
          color: var(--accent);
          border-color: var(--accent);
        }
        .year-label {
          font-family: var(--font-serif);
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--text-faint);
          padding-top: 0.5rem;
          font-variant-numeric: tabular-nums;
          position: sticky;
          top: 1rem;
          align-self: start;
        }
        .year-items {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }
        .pub {
          position: relative;
          margin-left: -1rem;
          padding: 0.5rem 1rem;
          border-radius: var(--radius-md);
          border: 1px solid transparent;
          transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .pub:hover {
          background: var(--surface);
          border-color: var(--border);
          box-shadow: var(--shadow-sm);
        }
        .pub-title {
          font-size: 1.06rem;
          font-weight: 500;
          line-height: 1.4;
          color: var(--text);
        }
        .pub-title a {
          color: inherit;
          background: linear-gradient(var(--accent), var(--accent)) 0 100% / 0 1px no-repeat;
          transition: background-size 0.3s ease, color 0.2s ease;
        }
        .pub-title a:hover {
          color: var(--accent);
          background-size: 100% 1px;
        }
        .pub-authors {
          margin-top: 0.15rem;
          font-size: 0.97rem;
          color: var(--text-muted);
          line-height: 1.5;
        }
        .pub-authors :global(strong) {
          color: var(--text);
          font-weight: 600;
        }
        .pub-meta {
          margin-top: 0.1rem;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.55rem;
        }
        .venue {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 0.97rem;
          color: var(--text-faint);
        }
        .pdf {
          font-size: 0.92rem;
          font-weight: 600;
          color: var(--accent);
        }
        .pdf:hover {
          color: var(--accent-hover);
          text-decoration: underline;
        }
        .award {
          font-size: 0.78rem;
          font-weight: 600;
          color: #b45309;
          background: rgba(180, 83, 9, 0.1);
          padding: 0.1rem 0.5rem;
          border-radius: 999px;
        }
        @media (max-width: 560px) {
          .year-group {
            grid-template-columns: 1fr;
            gap: 0.5rem;
          }
          .year-label {
            position: static;
          }
          .toggle {
            margin-left: 0;
          }
        }
      `}</style>
    </Section>
  );
}
