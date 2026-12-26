/**
 * All website content lives here. Career facts come from the CV in public/cv, personal projects from
 * their own repositories. Keep this file and the CV in step.
 */
export const PROFILE = {
  name: 'Harshad Sendhav',
  role: 'Full-Stack Software Engineer',
  stack: ['Angular', '.NET', 'C#', 'REST APIs', 'SQL', 'AI-assisted development'],
  intro:
    'I build enterprise web applications end to end: Angular interfaces, .NET services, REST APIs and the SQL underneath. Most of my work is on accounts receivable, tax and healthcare systems.',
  status: 'Open to new opportunities',
  email: 'hrshd.169@gmail.com',
  github: 'https://github.com/HarshadInfoDev',
  linkedin: 'https://www.linkedin.com/in/harshad-sendhav169/',
  cv: 'cv/Harshad_Sendhav_CV.pdf',
  cvFileName: 'Harshad_Sendhav_CV.pdf',
} as const;

export const FACTS = [
  { label: 'Experience', value: '6+ years' },
  { label: 'Current role', value: 'Senior Associate, BDO India LLP' },
  { label: 'Location', value: 'Ahmedabad, open to relocation' },
];

export const NAV = [
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'approach', label: 'Approach' },
  { id: 'contact', label: 'Contact' },
];

/** One typical receivables flow, told in general terms. Each layer is one slab of the 3D stack. */
export const TRACE = [
  {
    layer: 'Angular',
    title: 'The screen',
    text: 'A finance user uploads an invoice file. The template can carry more than 150 fields, checked before anything is saved.',
  },
  {
    layer: 'ASP.NET Core',
    title: 'The API',
    text: 'REST endpoints hand the file to C# services, which apply business rules and country-specific validations.',
  },
  {
    layer: 'MySQL and PostgreSQL',
    title: 'The data',
    text: 'Stored procedures and queries process the rows and post them to the sales register.',
  },
  {
    layer: 'ERP integration',
    title: 'The outside world',
    text: 'API integrations keep invoices, credit notes and receipts in step with the customer’s ERP system.',
  },
  {
    layer: 'SignalR',
    title: 'The follow-up',
    text: 'Real-time chat and rule-based email reminders help the team collect what is due.',
  },
];

export const ABOUT = {
  lead: 'I work across the whole feature, from the first requirements call to UAT sign-off.',
  beats: [
    {
      title: 'Enterprise products',
      text: 'For the past few years I have built accounts receivable platforms at BDO India: invoice processing, document matching, payment allocation, ERP integrations and real-time communication. Before that I worked on a hospital management system built on .NET microservices.',
    },
    {
      title: 'A team that keeps moving',
      text: 'I coordinate a team of 3–4 developers: assigning tasks, clearing blockers, reviewing code and getting pull requests ready to merge. I also work directly with domain stakeholders, QA and UAT teams.',
    },
    {
      title: 'AI agents, human review',
      text: 'Claude Code, OpenAI Codex and GitHub Copilot are part of my daily work. I use them for codebase analysis, implementation, tests and reviews, and I check every generated change before it is merged.',
    },
  ],
};

export type IconName = 'screen' | 'server' | 'database' | 'nodes' | 'branch' | 'spark';

export const SKILLS: { title: string; icon: IconName; items: string[]; note: string }[] = [
  {
    title: 'Frontend development',
    icon: 'screen',
    items: [
      'Angular',
      'TypeScript',
      'JavaScript',
      'HTML5',
      'CSS3 / SCSS',
      'Angular Material',
      'Kendo UI',
    ],
    note: 'Data-heavy screens: registers, upload flows, dashboards and clause-based tax forms.',
  },
  {
    title: 'Backend development',
    icon: 'server',
    items: ['C#', '.NET / ASP.NET Core', 'Service-layer logic', 'SignalR', 'Email automation'],
    note: 'Business rules, rule-based reminders and real-time messaging.',
  },
  {
    title: 'Databases',
    icon: 'database',
    items: [
      'MySQL',
      'PostgreSQL',
      'SQL',
      'Stored procedures',
      'Query optimization',
      'Data validation',
    ],
    note: 'Bulk invoice processing written in stored procedures.',
  },
  {
    title: 'Architecture and APIs',
    icon: 'nodes',
    items: [
      'RESTful APIs',
      'Microservices',
      'ERP integrations',
      'Gmail SSO',
      'Zoom and Google Meet',
    ],
    note: 'Connecting enterprise systems and third-party services to product workflows.',
  },
  {
    title: 'Development tools',
    icon: 'branch',
    items: [
      'Git',
      'GitHub',
      'Bitbucket',
      'Azure Boards',
      'Agile / Scrum',
      'Unit, integration and E2E testing',
    ],
    note: 'Pull requests, code reviews and sprint delivery with a team.',
  },
  {
    title: 'AI-assisted development',
    icon: 'spark',
    items: [
      'Claude Code',
      'OpenAI Codex',
      'GitHub Copilot',
      'Parallel agents',
      'AI-assisted code review',
    ],
    note: 'Agents speed up the work. Tests and human review decide what ships.',
  },
];

export interface Role {
  company: string;
  title: string;
  start: string;
  end: string;
  summary: string;
  projects: { name: string; stack: string[]; points: string[] }[];
  groups: { name: string; points: string[] }[];
}

export const EXPERIENCE: Role[] = [
  {
    company: 'BDO India LLP',
    title: 'Senior Associate',
    start: 'June 2022',
    end: 'Present',
    summary:
      'Full-stack development on two separate accounts receivable platforms, plus frontend work on tax products.',
    projects: [
      {
        name: 'Accounts Receivable, India (India AR)',
        stack: ['Angular', '.NET', 'MySQL'],
        points: [
          'Develop and maintain the solution across the Angular UI, .NET services and MySQL database logic.',
          'Built and enhanced an invoice-upload workflow for a template with 150+ fields, validated and processed in stored procedures.',
          'Design and maintain stored procedures for the sales register and related modules.',
          'Enhanced email and chat screens, mailbox management and real-time messaging with SignalR.',
          'Create ERP-facing APIs and connect ERP data flows to application services.',
          'Implement calendar and task features for follow-ups, automated payment-reminder emails, and customer-specific templates and reports.',
        ],
      },
      {
        name: 'Global Accounts Receivable (Global AR)',
        stack: ['Angular', '.NET', 'PostgreSQL'],
        points: [
          'Develop the platform with business logic held mainly in .NET services rather than in the database.',
          'Maintain processing for invoices, credit notes, debit notes, advances and refunds, with country-specific rules.',
          'Improved document matching and full or partial payment allocation.',
          'Integrated Zoom and Google Meet into calendar and tasks, and Gmail SSO for email workflows.',
          'Implemented rule-engine-based payment reminders and automated emails.',
          'Develop and maintain ERP API integrations, and enhance workboard, dashboard and reporting features.',
        ],
      },
    ],
    groups: [
      {
        name: 'Team coordination and delivery',
        points: [
          'Coordinate a 3–4 member development team: task allocation, blockers, code reviews and pull-request merges.',
          'Gather and analyse requirements with domain stakeholders, develop and test features, demonstrate them to QA, and coordinate UAT.',
          'Investigate defects across the frontend, APIs, services and integrations, and verify fixes with unit, integration and end-to-end tests.',
        ],
      },
      {
        name: 'AI-assisted engineering',
        points: [
          'Use Claude Code, OpenAI Codex and GitHub Copilot from requirement analysis through testing, code review and release readiness.',
          'Run agents in parallel on independent tasks such as Angular screens, .NET services, stored procedures and tests, then integrate and review the output.',
        ],
      },
      {
        name: 'Tax products',
        points: [
          'Direct Tax Compliance: clause-based interfaces in Kendo UI for an application with 50+ clauses.',
          'Tax Manager: frontend features for new business requirements.',
          'Tax Calendar: frontend fixes and maintenance.',
        ],
      },
    ],
  },
  {
    company: 'JVS Technologies Pvt. Ltd.',
    title: 'Software Engineer',
    start: 'November 2019',
    end: 'June 2022',
    summary:
      'Joined as an intern and moved into a full-time engineering role on a healthcare product.',
    projects: [
      {
        name: 'Hospital Management System (HMS)',
        stack: ['Angular', '.NET microservices', 'PostgreSQL'],
        points: [
          'Built Angular Material interfaces for Doctor Workbench, Patient Management, Laboratory Integration and Accounting.',
          'Developed and integrated REST APIs between the Angular applications and .NET microservices.',
          'Debugged issues and contributed improvements to usability, maintainability and performance.',
        ],
      },
    ],
    groups: [],
  },
];

/** Names of the interactive previews in src/app/demos. */
export type DemoName =
  | 'validate'
  | 'allocate'
  | 'visit'
  | 'clauses'
  | 'offline'
  | 'settle'
  | 'quarters'
  | 'game'
  | 'player';

export interface Project {
  name: string;
  demo: DemoName;
  /** What the visitor can do with the preview. */
  hint: string;
  kind: string;
  description: string;
  contribution: string;
  features: string[];
  stack: string[];
}

export const PROJECTS: Project[] = [
  {
    name: 'India Accounts Receivable',
    demo: 'validate',
    hint: 'Check a sample upload and fix the rejected cells.',
    kind: 'BDO India LLP',
    description:
      'A receivables solution that takes invoices from bulk upload through the sales register to customer follow-up and reporting.',
    contribution:
      'End-to-end development: Angular screens, .NET services, and the MySQL stored procedures that carry most of the processing.',
    features: [
      '150+ field invoice upload',
      'Sales register and receivables reports',
      'Email, chat and mailbox management',
      'Payment-reminder emails',
    ],
    stack: ['Angular', '.NET', 'MySQL', 'SignalR', 'ERP APIs'],
  },
  {
    name: 'Global Accounts Receivable',
    demo: 'allocate',
    hint: 'Change the payment and watch it settle invoices in full or in part.',
    kind: 'BDO India LLP',
    description:
      'A separate platform for receivables across countries, covering five document types and the links between them.',
    contribution:
      'Feature development across Angular, .NET services and PostgreSQL, including matching and allocation logic and third-party integrations.',
    features: [
      'Country-specific validation rules',
      'Document matching and payment allocation',
      'Rule-engine reminders',
      'Zoom, Google Meet and Gmail SSO',
    ],
    stack: ['Angular', '.NET', 'PostgreSQL', 'REST APIs', 'ERP APIs'],
  },
  {
    name: 'Hospital Management System',
    demo: 'visit',
    hint: 'Move one patient visit through the four modules.',
    kind: 'JVS Technologies Pvt. Ltd.',
    description:
      'A hospital product that connects clinical, laboratory and accounting work through .NET microservices.',
    contribution:
      'Angular Material interfaces, REST APIs and backend functionality across several modules.',
    features: ['Doctor Workbench', 'Patient Management', 'Laboratory Integration', 'Accounting'],
    stack: ['Angular', 'Angular Material', '.NET microservices', 'PostgreSQL', 'REST APIs'],
  },
  {
    name: 'Direct Tax Compliance',
    demo: 'clauses',
    hint: 'Pick any clause to open its screen.',
    kind: 'BDO India LLP',
    description: 'A direct tax application organised around more than 50 clauses.',
    contribution:
      'Frontend development: clause-based screens and their integration into the application.',
    features: [
      'Clause-based interfaces',
      '50+ clauses covered by the application',
      'Kendo UI components',
    ],
    stack: ['Angular', 'Kendo UI'],
  },
];

/** Built outside work. The repositories are private, so there are no code links and no code from them here. */
export const PERSONAL: Project[] = [
  {
    name: 'Realtime Chat',
    demo: 'offline',
    hint: 'Cut the connection, send a few messages, then reconnect.',
    kind: 'Personal project',
    description:
      'A messaging app for two people or a group, with voice and video calls, stories, polls and small games.',
    contribution:
      'The whole stack, from the socket server to the installable client. Messages written offline wait on the device and are sent exactly once.',
    features: [
      'Typing, delivered and seen states',
      'Calls directly between devices with WebRTC',
      'Hidden chats behind a PIN',
      'Web Push notifications',
    ],
    stack: ['React', 'Node.js', 'Socket.IO', 'MongoDB', 'WebRTC'],
  },
  {
    name: 'SplitSmart',
    demo: 'settle',
    hint: 'Change who paid what. The transfers update as you go.',
    kind: 'Personal project',
    description:
      'Shared expenses for friends: record who paid, split it by amount, percentage or shares, and see the few transfers that settle everything.',
    contribution:
      'An Angular app with the money logic kept in pure, tested functions, so split amounts always add up to the last paisa.',
    features: [
      'Equal, custom, percentage and share splits',
      'Largest debts matched first',
      'Reports and export',
      'Data stays in the browser',
    ],
    stack: ['Angular', 'TypeScript', 'Signals', 'Vitest'],
  },
  {
    name: 'Log15',
    demo: 'quarters',
    hint: 'Log a quarter of an hour, or repeat the last one.',
    kind: 'Personal project',
    description:
      'A work log that asks what you did every 15 minutes and turns the day into an Excel sheet.',
    contribution:
      'The Angular client, Firebase backend and a sync layer that keeps an entry on the device until the server confirms it.',
    features: [
      'Reminders during working hours',
      'Same as last entry',
      'Daily timeline',
      'Excel export',
    ],
    stack: ['Angular', 'Angular Material', 'Firebase', 'Firestore'],
  },
  {
    name: 'Game Hub',
    demo: 'game',
    hint: 'Play it with the arrow keys, a swipe or the buttons.',
    kind: 'Personal project',
    description:
      'Fourteen small games in one Angular app, from Minesweeper and Ludo to Teen Patti against four computer players.',
    contribution:
      'Every game keeps its rules in its own service and loads only when it is opened. The 2048 here was written for this page.',
    features: [
      'Lazy-loaded games',
      'Computer opponents',
      'Best scores kept',
      'Rules separate from screens',
    ],
    stack: ['Angular', 'TypeScript', 'RxJS'],
  },
  {
    name: 'VibePlay',
    demo: 'player',
    hint: 'Choose a track. The preview is silent.',
    kind: 'Personal project',
    description:
      'A music web app that finds songs, artists and playlists on YouTube and plays them in one persistent player.',
    contribution:
      'The React client: search, queue, shuffle and repeat, liked songs, playlists and an installable build.',
    features: [
      'One player across all pages',
      'Playlists and liked songs',
      'Infinite scroll',
      'Installable',
    ],
    stack: ['React', 'Vite', 'Zustand', 'YouTube Data API'],
  },
];

/**
 * The loom: which technology went into which work. Only pairs the CV or the repositories confirm.
 */
export const WORKS = [
  { id: 'india', label: 'India AR', full: 'India Accounts Receivable, BDO India' },
  { id: 'global', label: 'Global AR', full: 'Global Accounts Receivable, BDO India' },
  { id: 'tax', label: 'Direct Tax', full: 'Direct Tax Compliance, BDO India' },
  { id: 'hms', label: 'Hospital', full: 'Hospital Management System, JVS Technologies' },
  { id: 'chat', label: 'Chat', full: 'Realtime Chat, personal' },
  { id: 'split', label: 'SplitSmart', full: 'SplitSmart, personal' },
  { id: 'log', label: 'Log15', full: 'Log15, personal' },
  { id: 'games', label: 'Game Hub', full: 'Game Hub, personal' },
] as const;

export type WorkId = (typeof WORKS)[number]['id'];

export const LOOM: { tech: string; works: WorkId[]; note: string }[] = [
  {
    tech: 'Angular',
    works: ['india', 'global', 'tax', 'hms', 'split', 'log', 'games'],
    note: 'My main frontend framework since 2019: registers, upload flows, dashboards and clause-based tax forms.',
  },
  {
    tech: 'TypeScript',
    works: ['india', 'global', 'tax', 'hms', 'split', 'log', 'games'],
    note: 'Every Angular application above is written in it.',
  },
  {
    tech: 'C# and .NET',
    works: ['india', 'global', 'hms'],
    note: 'ASP.NET Core APIs and services. In Global AR they hold most of the business rules.',
  },
  {
    tech: 'REST APIs',
    works: ['india', 'global', 'hms', 'chat'],
    note: 'Designed, built and connected: between screens and services, and between products and ERP systems.',
  },
  {
    tech: 'Microservices',
    works: ['hms'],
    note: 'The hospital product ran on .NET microservices that I built and integrated APIs for.',
  },
  {
    tech: 'MySQL',
    works: ['india'],
    note: 'Stored procedures validate and process invoice files with more than 150 fields.',
  },
  {
    tech: 'PostgreSQL',
    works: ['global', 'hms'],
    note: 'The database behind a multi-country receivables platform and a hospital system.',
  },
  {
    tech: 'Realtime',
    works: ['india', 'chat'],
    note: 'SignalR messaging in India AR, Socket.IO and WebRTC in my own chat app.',
  },
  {
    tech: 'ERP integration',
    works: ['india', 'global'],
    note: 'APIs that keep invoices, credit notes and receipts in step with the customer’s ERP.',
  },
  {
    tech: 'Git and code review',
    works: ['india', 'global', 'chat', 'split', 'log', 'games'],
    note: 'Pull requests on Bitbucket and GitHub, with reviews for a team of 3–4 developers.',
  },
  {
    tech: 'AI-assisted development',
    works: ['india', 'global', 'chat', 'split', 'log', 'games'],
    note: 'Claude Code, OpenAI Codex and GitHub Copilot, often several agents at once. Tests and human review decide what ships.',
  },
];

export const EDUCATION = [
  {
    degree: 'Master of Computer Applications (MCA)',
    school: 'S K Patel Institute of Management & Computer Studies (SKPIMCS), Gandhinagar',
    period: 'June 2018 – March 2020',
  },
  {
    degree: 'Bachelor of Computer Applications (BCA)',
    school: 'NPCCSM, Kadi',
    period: 'June 2015 – March 2018',
  },
];

export const APPROACH = [
  {
    title: 'Own the feature, not the layer',
    text: 'I take a requirement through UI, service, database and integration, so nothing falls between teams.',
  },
  {
    title: 'Model the business rule first',
    text: 'Receivables work is full of exceptions: five document types, partial allocations, country rules. I settle those with stakeholders before writing code.',
  },
  {
    title: 'Put logic where it belongs',
    text: 'India AR processes in stored procedures; Global AR keeps its rules in .NET services. I work comfortably in both designs.',
  },
  {
    title: 'Find the root cause',
    text: 'I trace defects through the interface, API, service and query, then confirm the fix with a test.',
  },
  {
    title: 'Use AI agents with review',
    text: 'I run agents in parallel on independent tasks, then check each change for correctness and fit with the existing architecture.',
  },
  {
    title: 'Keep the team moving',
    text: 'Clear task allocation, quick help with blockers and careful code reviews, up to the QA demo and UAT.',
  },
];
