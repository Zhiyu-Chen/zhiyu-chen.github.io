import Section from './Section';
import Image from 'next/image';

export default function Experience() {
  return (
    <Section title="Experience" id="experience">
      <div className="exp">
        <div className="item">
          <div className="header">
            <div className="logo inset"><Image src="/images/logos/amazon.png" alt="Amazon" width={44} height={44} /></div>
            <div className="text">
              <div className="top">
                <h3>Applied Scientist Intern</h3>
                <span className="dates">May 2021 – Sep 2021</span>
              </div>
              <p className="company">Amazon · Seattle, WA, US (remote)</p>
            </div>
          </div>
          <ul className="bullets">
            <li>Proposed a reinforcement learning method for conversational question answering, accepted by <a href="https://www.amazon.science/publications/reinforced-question-rewriting-for-conversational-question-answering" target="_blank" rel="noopener noreferrer">EMNLP Industry Track 2022</a>.</li>
            <li>Mentors / Managers: Jie Zhao, Anjie Fang, Besnik Fetahu, Oleg Rokhlenko, Shervin Malmasi.</li>
          </ul>
        </div>

        <div className="item">
          <div className="header">
            <div className="logo inset"><Image src="/images/logos/zhuiyi.png" alt="Zhuiyi Technology" width={44} height={44} /></div>
            <div className="text">
              <div className="top">
                <h3>Applied Science Intern</h3>
                <span className="dates">May 2019 – Sep 2019</span>
              </div>
              <p className="company">Zhuiyi Technology · Shenzhen, Guangdong, China</p>
            </div>
          </div>
          <ul className="bullets">
            <li>Led a team solving <a href="https://super.gluebenchmark.com/leaderboard/" target="_blank" rel="noopener noreferrer">SuperGLUE benchmark tasks</a>, achieving a 2nd-place ranking, covered in <a href="https://ex.chinadaily.com.cn/exchange/partners/82/rss/channel/cn/columns/snl9a7/stories/WS5e211ef9a3107bb6b579a768.html" target="_blank" rel="noopener noreferrer">China Daily (中国日报)</a> and <a href="https://finance.sina.cn/tech/2021-01-20/detail-ikftssan8774723.d.html?fromtech=1" target="_blank" rel="noopener noreferrer">Sina Tech (新浪科技)</a>.</li>
            <li>Manager: Yinan Xu.</li>
          </ul>
        </div>

        <div className="item">
          <div className="header">
            <div className="logo"><Image src="/images/logos/bloomberg.png" alt="Bloomberg" width={44} height={44} /></div>
            <div className="text">
              <div className="top">
                <h3>Applied Science Intern</h3>
                <span className="dates">Jun 2016 – Aug 2016</span>
              </div>
              <p className="company">Bloomberg · Princeton, NJ, USA</p>
            </div>
          </div>
          <ul className="bullets">
            <li>Analysis of Bloomberg Data License usage patterns.</li>
            <li>Manager: Michael Liebman.</li>
          </ul>
        </div>
      </div>
      <style jsx>{`
        .exp {
          display: flex;
          flex-direction: column;
          gap: 1.3rem;
        }
        .header {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 0.35rem;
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
        .inset :global(img) {
          width: 32px;
          height: 32px;
          object-fit: contain;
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
        .company {
          margin-top: 0.1rem;
          font-size: 0.98rem;
          color: var(--text-muted);
        }
        .bullets {
          list-style: none;
          padding: 0 0 0 calc(44px + 1rem);
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          font-size: 0.98rem;
          line-height: 1.55;
          text-wrap: pretty;
          color: var(--text-muted);
        }
        .bullets li {
          position: relative;
          padding-left: 1rem;
        }
        .bullets li::before {
          content: '–';
          position: absolute;
          left: 0;
          color: var(--text-faint);
        }
        @media (max-width: 560px) {
          .bullets {
            padding-left: 0;
          }
        }
      `}</style>
    </Section>
  );
}
