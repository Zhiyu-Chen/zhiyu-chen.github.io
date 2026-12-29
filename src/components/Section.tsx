import { ReactNode } from 'react';

interface SectionProps {
  title: string;
  children: ReactNode;
  id?: string;
  aside?: ReactNode;
  className?: string;
}

export default function Section({ title, children, id, aside, className = '' }: SectionProps) {
  return (
    <section id={id} className={`section ${className}`}>
      <header className="section-head">
        <h2 className="section-title">{title}</h2>
        {aside && <span className="section-aside">{aside}</span>}
      </header>
      <div className="section-content">{children}</div>
      <style jsx>{`
        .section {
          margin-bottom: 2.75rem;
          scroll-margin-top: 1.5rem;
        }
        .section:last-child {
          margin-bottom: 0;
        }
        .section-head {
          display: flex;
          align-items: baseline;
          gap: 0.75rem;
          margin-bottom: 1.1rem;
          padding-bottom: 0.6rem;
          border-bottom: 1px solid var(--border);
          position: relative;
        }
        .section-head::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: -1px;
          width: 3rem;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--accent), var(--accent-2));
        }
        .section-title {
          font-family: var(--font-serif);
          font-size: 1.6rem;
          font-weight: 600;
          letter-spacing: -0.01em;
          color: var(--text);
        }
        .section-aside {
          font-size: 0.85rem;
          color: var(--text-faint);
          font-variant-numeric: tabular-nums;
        }
        .section-content {
          color: var(--text-muted);
        }
        @media (max-width: 900px) {
          .section {
            scroll-margin-top: 2.5rem; /* clear the fixed menu */
          }
        }
        @media (prefers-reduced-motion: no-preference) {
          @supports (animation-timeline: view()) {
            /* Move the contents, not the section: a shifted section would make
               menu links stop at the wrong place. */
            .section {
              view-timeline: --section block;
            }
            .section-head,
            .section-content {
              animation: section-rise linear both;
              animation-timeline: --section;
              animation-range: entry 0% entry 25%;
            }
          }
        }
        @keyframes section-rise {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>
    </section>
  );
}
