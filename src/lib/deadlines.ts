export interface Deadline {
  conference: string;
  url: string;
  location: string;
  abstract?: string;
  paper: string; // full paper deadline (sort key); '' if TBD
  rebuttalStart?: string;
  rebuttalEnd?: string;
  commitment?: string; // ARR venues: commitment deadline after meta-reviews
  notification?: string;
  cameraReady?: string;
  confStart: string;
  confEnd: string;
  note?: string;
}

// All dates are the officially published deadlines (AoE where applicable).
// Sorted at render time by full paper deadline.
export const deadlines: Deadline[] = [
  {
    conference: 'NeurIPS 2026',
    url: 'https://neurips.cc/Conferences/2026/Dates',
    location: 'Sydney, Australia',
    abstract: '2026-05-04',
    paper: '2026-05-06',
    rebuttalStart: '2026-07-27',
    rebuttalEnd: '2026-08-03',
    notification: '2026-09-24',
    cameraReady: '2026-11-06',
    confStart: '2026-12-06',
    confEnd: '2026-12-12',
  },
  {
    conference: 'KDD 2027',
    url: 'https://kdd2027.kdd.org/research-track-call-for-papers/',
    location: 'San Jose, USA',
    abstract: '2027-01-18',
    paper: '2027-01-25',
    rebuttalStart: '2027-03-22',
    rebuttalEnd: '2027-04-04',
    notification: '2027-05-03',
    cameraReady: '2027-05-17',
    confStart: '2027-08-01',
    confEnd: '2027-08-05',
    note: 'Research Track, Second Cycle',
  },
  {
    conference: 'WSDM 2027',
    url: 'https://www.wsdm-conference.org/2027/cffp.html',
    location: 'Hong Kong',
    abstract: '2026-08-17',
    paper: '2026-08-24',
    notification: '2026-11-02',
    confStart: '2027-02-15',
    confEnd: '2027-02-19',
  },
  {
    conference: 'IEEE BigData 2026',
    url: 'https://bigdataieee.org/BigData2026/important-dates/',
    location: 'Phoenix, AZ, USA',
    paper: '2026-08-21',
    notification: '2026-10-24',
    cameraReady: '2026-11-14',
    confStart: '2026-12-14',
    confEnd: '2026-12-17',
  },
  {
    conference: 'ICLR 2027',
    url: 'https://iclr.cc/Conferences/2027/Dates',
    location: 'San Francisco, USA',
    abstract: '2026-09-18',
    paper: '2026-09-25',
    rebuttalStart: '2026-11-05',
    rebuttalEnd: '2026-11-18',
    notification: '2026-12-16',
    confStart: '2027-04-26',
    confEnd: '2027-04-30',
  },
  {
    conference: 'ECIR 2027',
    url: 'https://www.ecir2027.co.uk/call-for-full-papers',
    location: 'Southampton, UK',
    abstract: '2026-09-21',
    paper: '2026-10-05',
    notification: '2026-12-07',
    confStart: '2027-03-21',
    confEnd: '2027-03-25',
  },
  {
    conference: 'COLING 2027',
    url: 'https://2027.coling-iccl.org/',
    location: 'Macau, China',
    paper: '2026-10-12',
    rebuttalStart: '2026-11-24',
    rebuttalEnd: '2026-11-30',
    commitment: '2026-12-23',
    notification: '2027-02-10',
    confStart: '2027-05-09',
    confEnd: '2027-05-14',
    note: 'ARR October 2026 cycle',
  },
  {
    conference: 'NAACL 2027',
    url: 'https://2027.naacl.org/',
    location: 'San Francisco, USA',
    paper: '2026-10-12',
    rebuttalStart: '2026-11-24',
    rebuttalEnd: '2026-11-30',
    commitment: '2026-12-23',
    notification: '2027-02-10',
    cameraReady: '2027-03-03',
    confStart: '2027-06-01',
    confEnd: '2027-06-05',
    note: 'ARR October 2026 cycle',
  },
  {
    conference: 'CHIIR 2027',
    url: 'https://chiir2027.github.io/',
    location: 'Berlin, Germany',
    abstract: '2026-10-08',
    paper: '2026-10-15',
    notification: '2026-12-15',
    cameraReady: '2027-01-12',
    confStart: '2027-03-07',
    confEnd: '2027-03-11',
  },
  {
    conference: 'SIGIR 2027',
    url: 'https://sigir2027.org/pages/submit-tracks.html',
    location: 'San Jose, CA, USA',
    abstract: '2027-01-14',
    paper: '2027-01-21',
    notification: '2027-04-05',
    cameraReady: '2027-04-30',
    confStart: '2027-07-19',
    confEnd: '2027-07-24',
    note: 'Full Papers track',
  },
  {
    conference: 'COLM 2027',
    url: 'https://colm.cc/',
    location: 'TBD',
    paper: '',
    confStart: '',
    confEnd: '',
  },
  {
    conference: 'TheWebConf 2027',
    url: 'https://www2027.thewebconf.org/research-track-papers/',
    location: 'Dublin, Ireland',
    abstract: '2026-10-18',
    paper: '2026-10-25',
    rebuttalStart: '2026-12-15',
    rebuttalEnd: '2026-12-20',
    notification: '2027-01-04',
    cameraReady: '2027-01-31',
    confStart: '2027-05-12',
    confEnd: '2027-05-14',
    note: 'Research Track, long papers',
  },
  {
    conference: 'ACL 2027',
    url: 'https://2027.aclweb.org/',
    location: 'Kyoto, Japan',
    paper: '2027-01-04',
    rebuttalStart: '2027-02-14',
    rebuttalEnd: '2027-02-18',
    commitment: '2027-03-15',
    notification: '2027-05-07',
    cameraReady: '2027-05-21',
    confStart: '2027-08-17',
    confEnd: '2027-08-22',
    note: 'ARR January 2027 cycle',
  },
  {
    conference: 'ICML 2027',
    url: 'https://icml.cc/Conferences/2027/Dates',
    location: 'Rio de Janeiro, Brazil',
    abstract: '2027-01-14',
    paper: '2027-01-22',
    notification: '2027-05-03',
    confStart: '2027-08-02',
    confEnd: '2027-08-04',
    note: 'First rejections Feb 23, 2027',
  },
  {
    conference: 'EMNLP 2027',
    url: 'https://2027.emnlp.org/',
    location: 'Riviera Maya, Mexico',
    paper: '2027-04-05',
    confStart: '2027-11-02',
    confEnd: '2027-11-07',
    note: 'ARR submission; later dates TBA',
  },
  {
    conference: 'CIKM 2027',
    url: 'https://cikm2027.org/',
    location: 'Sydney, Australia',
    paper: '',
    confStart: '2027-11-01',
    confEnd: '2027-11-05',
    note: 'Submission dates TBA',
  },
];

export interface Milestone {
  label: string;
  start: string;
  end: string;
}

// The published dates of a conference, in order.
export function steps(d: Deadline): Milestone[] {
  const s: Milestone[] = [];
  if (d.abstract) s.push({ label: 'Abstract', start: d.abstract, end: d.abstract });
  if (d.paper) s.push({ label: 'Full paper', start: d.paper, end: d.paper });
  if (d.rebuttalStart) s.push({ label: 'Rebuttal', start: d.rebuttalStart, end: d.rebuttalEnd ?? d.rebuttalStart });
  if (d.commitment) s.push({ label: 'Commitment', start: d.commitment, end: d.commitment });
  if (d.notification) s.push({ label: 'Notification', start: d.notification, end: d.notification });
  if (d.cameraReady) s.push({ label: 'Camera-ready', start: d.cameraReady, end: d.cameraReady });
  if (d.confStart) s.push({ label: 'Conference', start: d.confStart, end: d.confEnd || d.confStart });
  return s;
}

// Deadlines are published as "11:59 pm AoE" (UTC-12), so a date is only
// over once it has ended everywhere on Earth.
export const aoeStart = (iso: string) => new Date(`${iso}T00:00:00-12:00`).getTime();
export const aoeEnd = (iso: string) => new Date(`${iso}T23:59:59-12:00`).getTime();

// Steps an author has to act on by a specific moment (not just dates to expect).
export const HARD_DEADLINES = new Set(['Abstract', 'Full paper', 'Commitment', 'Camera-ready']);
