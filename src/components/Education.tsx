import Section from './Section';
import Image from 'next/image';

const items = [
  {
    logo: '/images/logos/lehigh.png',
    alt: 'Lehigh University',
    degree: 'Ph.D. in Computer Science',
    school: 'Lehigh University, Bethlehem, PA, USA',
    dates: '2015 – 2022',
    details: 'GPA 3.97/4.0',
  },
  {
    logo: '/images/logos/esilv.png',
    alt: 'ESILV',
    degree: 'Exchange Program',
    school: "École Supérieure d'Ingénieurs Léonard de Vinci, Paris, France",
    dates: '2014 – 2015',
    details: 'GPA 15.75/20',
  },
  {
    logo: '/images/logos/nuaa.png',
    alt: 'NUAA',
    degree: 'B.E. in Computer Science',
    school: 'Nanjing University of Aeronautics and Astronautics, Nanjing, China',
    dates: '2011 – 2015',
    details: 'GPA 4.2/5.0 (rank 1/94)',
  },
];

export default function Education() {
  return (
    <Section title="Education" id="education">
      <div className="edu">
        {items.map((it) => (
          <div className="row" key={it.degree}>
            <div className="logo">
              <Image src={it.logo} alt={it.alt} width={44} height={44} />
            </div>
            <div className="text">
              <div className="top">
                <h3>{it.degree}</h3>
                <span className="dates">{it.dates}</span>
              </div>
              <p className="school">{it.school}</p>
              <p className="details">{it.details}</p>
            </div>
          </div>
        ))}
      </div>
      <style jsx>{`
        .edu {
          margin: -0.5rem 0;
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }
        .row {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          padding: 0.6rem 0;
        }
        .logo {
          flex-shrink: 0;
          width: 44px;
          height: 44px;
          border-radius: 10px;
          overflow: hidden;
          background: #fff;
          border: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .top {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          justify-content: space-between;
          column-gap: 1rem;
        }
        .text {
          flex: 1;
          min-width: 0;
        }
        .dates {
          font-size: 0.92rem;
          color: var(--text-faint);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        h3 {
          font-size: 1.06rem;
          font-weight: 600;
          color: var(--text);
        }
        .school {
          margin-top: 0.15rem;
          font-size: 0.98rem;
          color: var(--text-muted);
        }
        .details {
          margin-top: 0.15rem;
          font-size: 0.92rem;
          color: var(--text-faint);
        }
      `}</style>
    </Section>
  );
}
