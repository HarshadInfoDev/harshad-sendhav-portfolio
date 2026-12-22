/**
 * All website content lives here. Every fact comes from the CV in public/cv
 * or from a public GitHub repository. Keep this file and the CV in step.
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
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'approach', label: 'Approach' },
  { id: 'contact', label: 'Contact' },
];

/** Hero illustration: one typical receivables flow, told in general terms. */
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
  paragraphs: [
    'For the past few years I have built accounts receivable platforms at BDO India: invoice processing, document matching, payment allocation, ERP integrations and real-time communication. Before that I worked on a hospital management system built on .NET microservices.',
    'I coordinate a team of 3–4 developers: assigning tasks, clearing blockers, reviewing code and getting pull requests ready to merge. I also work directly with domain stakeholders, QA and UAT teams.',
    'Claude Code, OpenAI Codex and GitHub Copilot are part of my daily work. I use them for codebase analysis, implementation, tests and reviews, and I check every generated change before it is merged.',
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

export interface Project {
  name: string;
  kind: string;
  description: string;
  contribution: string;
  features: string[];
  stack: string[];
  image?: { file: string; alt: string; width: number; height: number };
  repo?: string;
  live?: string;
}

export const ENTERPRISE_PROJECTS: (Project & { flow: string[] })[] = [
  {
    name: 'India Accounts Receivable',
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
    flow: ['Upload', 'Validate', 'Register', 'Follow up'],
    stack: ['Angular', '.NET', 'MySQL', 'SignalR', 'ERP APIs'],
  },
  {
    name: 'Global Accounts Receivable',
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
    flow: ['Capture', 'Match', 'Allocate', 'Remind'],
    stack: ['Angular', '.NET', 'PostgreSQL', 'REST APIs', 'ERP APIs'],
  },
];

export const PUBLIC_PROJECTS: Project[] = [
  {
    name: 'DiamondApiManager',
    kind: 'Windows desktop application',
    description:
      'Exchanges diamond inventory with partner companies through their APIs. Each company’s JSON is mapped to one standard format by configuration, not code.',
    contribution:
      'I scoped the product, directed Claude Code as the coding agent, and merged the work through pull requests.',
    features: [
      'Paginated downloads and batched uploads with safe retry',
      'API key, bearer, Basic and OAuth 2.0 authentication',
      'Credentials encrypted with Windows DPAPI',
      '142 automated tests, run by GitHub Actions against mock company APIs',
    ],
    stack: ['C#', '.NET 10', 'WPF', 'MVVM', 'GitHub Actions'],
    image: {
      file: 'diamond-api-manager',
      alt: 'DiamondApiManager download screen with filters and a message confirming a 5% markup on 60 sample diamonds',
      width: 1024,
      height: 672,
    },
    repo: 'https://github.com/HarshadInfoDev/DiamondApiManager',
  },
  {
    name: 'SBS Projects Website',
    kind: 'Business website',
    description:
      'A website for an interior design, furniture and turnkey projects business in Ahmedabad. Pages are prerendered for speed and local search.',
    contribution:
      'I directed the build with Claude Code, from Angular architecture and design tokens to SEO and automated deployment.',
    features: [
      'Seven prerendered pages with structured data',
      'Interactive budget planner and design comparison slider',
      'Validated enquiry form with WhatsApp hand-off',
      'Automated deployment and live-site checks',
    ],
    stack: ['Angular 22', 'TypeScript', 'SCSS', 'GitHub Pages'],
    image: {
      file: 'sbs-projects',
      alt: 'SBS Projects home page with a living room photo and the headline Interiors planned with care, built to last',
      width: 1370,
      height: 868,
    },
    repo: 'https://github.com/HarshadInfoDev/SBS-Projects-Website',
    live: 'https://harshadinfodev.github.io/SBS-Projects-Website/',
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
