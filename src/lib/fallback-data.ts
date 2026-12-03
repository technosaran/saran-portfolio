import type { Profile, Project, Skill, Experience, Certificate } from '@/lib/neon/db';

export const FALLBACK_PROFILE: Profile = {
  id: 1,
  full_name: 'SARAN R',
  title: 'AI & ML Engineering Student | Java & Full-Stack Developer',
  headline: 'B.Tech AI & ML (2023–2027) | Java, TypeScript, Next.js & Cloud Systems',
  bio: 'Artificial Intelligence and Machine Learning engineering student working with AWS cloud infrastructure and full-stack TypeScript systems. Focuses on relational database schema design, backend APIs, computer vision, and NLP pipelines.',
  email: 'iamsaran.ai@gmail.com',
  phone: '+91 6384957740',
  location: 'Chennai, Tamil Nadu',
  college: 'Panimalar Engineering College',
  degree: 'Bachelor of Technology in Artificial Intelligence and Machine Learning',
  graduation_year: '2023 - 2027',
  github_url: 'https://github.com/technosaran',
  linkedin_url: 'https://linkedin.com/in/saran-r-b2b1a5275',
  website_url: 'https://technosaran.me',
  leetcode_url: 'https://leetcode.com/u/techno_saran/',
};

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    title: 'arthaX - Personal Financial Management Terminal',
    description:
      'Full-stack wealth terminal for real-time tracking of investments and net worth with a dark-mode financial terminal experience.',
    tech_stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Supabase', 'TailwindCSS'],
    github_url: 'https://github.com/technosaran/arthaX',
    live_url: 'https://arthax.vercel.app',
    highlights: [
      'Built a Next.js App Router and TypeScript interface organized around a personal financial ledger.',
      'Designed PostgreSQL tables in Supabase with Row Level Security (RLS) policies and parsing workflows.',
      'Implemented holdings, transaction, and net-worth tracking workflows.',
    ],
  },
  {
    id: 2,
    title: 'Real-Time Object Detection System',
    description:
      'Live video stream object detection application using Python, OpenCV, and PyTorch.',
    tech_stack: ['Python', 'OpenCV', 'PyTorch', 'Deep Learning'],
    github_url: null,
    live_url: null,
    highlights: [
      'Built an object detection capture loop using Python and OpenCV for live video frame processing.',
      'Integrated PyTorch detection models to render bounding boxes and class labels.',
    ],
  },
  {
    id: 3,
    title: 'Named Entity Recognition (NER) System using NLP',
    description:
      'NLP text analytics pipeline extracting named entities (People, Locations, Dates) from unstructured text.',
    tech_stack: ['Python', 'NLP', 'SpaCy', 'Scikit-Learn'],
    github_url: null,
    live_url: null,
    highlights: [
      'Built an NLP text pipeline in Python using SpaCy to extract names, locations, and dates from unstructured text.',
      'Configured tokenization and sequence tagging to inspect and classify entity spans.',
    ],
  },
];

export const FALLBACK_EXPERIENCE: Experience[] = [
  {
    id: 1,
    intern_id: 'edunet-ibm-aiml-2025',
    role: 'AI & ML Intern',
    company: 'Edunet Foundation (in partnership with AICTE & IBM SkillsBuild)',
    period: 'June 2025 - July 2025',
    location: 'Remote',
    description: [
      'Built classification and regression workflows in Python using Scikit-Learn during a 6-week IBM SkillsBuild program.',
      'Completed an applied ML capstone covering dataset cleaning, feature preparation, and model evaluation.',
    ],
  },
  {
    id: 2,
    intern_id: 'codtech-cloud-2025',
    role: 'Cloud Computing Intern',
    company: 'CodTech IT Solutions',
    period: 'May 2025 - June 2025',
    location: 'Remote',
    description: [
      'Containerized sample web applications with Docker and practiced deploying workloads on AWS.',
      'Worked through deployment configuration, basic access controls, and environment setup workflows.',
    ],
  },
];

export const FALLBACK_CERTIFICATES: Certificate[] = [
  {
    id: 1,
    credential_id: 'INFOSYS-JAVA-2025',
    title: 'Programming using Java',
    provider: 'Infosys Springboard',
    issue_date: '2025',
    url: null,
  },
  {
    id: 2,
    credential_id: 'ORACLE-OCI-DS-2025',
    title: 'Oracle Cloud Infrastructure Certified Data Science Professional',
    provider: 'Oracle University',
    issue_date: '2025',
    url: null,
  },
  {
    id: 3,
    credential_id: 'IBM-AI-FUND-2025',
    title: 'Artificial Intelligence Fundamentals',
    provider: 'IBM SkillsBuild',
    issue_date: '2025',
    url: null,
  },
  {
    id: 4,
    credential_id: 'AWS-COURSERA-IT-2025',
    title: 'Introduction to Information Technology and AWS Cloud',
    provider: 'Amazon Web Services / Coursera',
    issue_date: '2025',
    url: null,
  },
  {
    id: 5,
    credential_id: 'GUVI-PROMPT-ENG-2025',
    title: 'Prompt Engineering for Beginners',
    provider: 'GUVI Geek Networks (Google for Education Partner)',
    issue_date: '2025',
    url: null,
  },
  {
    id: 6,
    credential_id: 'NASSCOM-DATA-GOLD-2025',
    title: 'Acquiring Data: IT-ITeS Sector Skills Council NASSCOM - FutureSkills Prime Gold',
    provider: 'NASSCOM',
    issue_date: '2025',
    url: null,
  },
];

export const FALLBACK_SKILLS: Skill[] = [
  { id: 1, name: 'Java', category: 'Programming Languages', level: 'Proficient' },
  { id: 2, name: 'JavaScript', category: 'Programming Languages', level: 'Advanced' },
  { id: 3, name: 'TypeScript', category: 'Programming Languages', level: 'Advanced' },
  { id: 4, name: 'Python', category: 'Programming Languages', level: 'Proficient' },
  { id: 5, name: 'SQL', category: 'Programming Languages', level: 'Advanced' },
  { id: 6, name: 'Next.js', category: 'Web & Backend Frameworks', level: 'Proficient' },
  { id: 7, name: 'React', category: 'Web & Backend Frameworks', level: 'Proficient' },
  { id: 8, name: 'Node.js', category: 'Web & Backend Frameworks', level: 'Advanced' },
  { id: 9, name: 'Express.js', category: 'Web & Backend Frameworks', level: 'Advanced' },
  { id: 10, name: 'TailwindCSS', category: 'Web & Backend Frameworks', level: 'Proficient' },
  { id: 11, name: 'RESTful APIs', category: 'Web & Backend Frameworks', level: 'Advanced' },
  { id: 12, name: 'Microservices', category: 'Web & Backend Frameworks', level: 'Proficient' },
  { id: 13, name: 'PyTorch', category: 'AI/ML & Cloud', level: 'Advanced' },
  { id: 14, name: 'OpenCV', category: 'AI/ML & Cloud', level: 'Advanced' },
  { id: 15, name: 'Scikit-Learn', category: 'AI/ML & Cloud', level: 'Advanced' },
  { id: 16, name: 'SpaCy', category: 'AI/ML & Cloud', level: 'Advanced' },
  { id: 17, name: 'Pandas', category: 'AI/ML & Cloud', level: 'Proficient' },
  { id: 18, name: 'NumPy', category: 'AI/ML & Cloud', level: 'Advanced' },
  { id: 19, name: 'AWS', category: 'Cloud & DevOps', level: 'Advanced' },
  { id: 20, name: 'Docker', category: 'Cloud & DevOps', level: 'Advanced' },
  { id: 21, name: 'DevOps & CI/CD', category: 'Cloud & DevOps', level: 'Proficient' },
  { id: 22, name: 'Vercel', category: 'Cloud & DevOps', level: 'Proficient' },
  { id: 23, name: 'Render', category: 'Cloud & DevOps', level: 'Advanced' },
  { id: 24, name: 'Git & GitHub', category: 'Cloud & DevOps', level: 'Proficient' },
  { id: 25, name: 'PostgreSQL', category: 'Databases & Developer Tools', level: 'Advanced' },
  { id: 26, name: 'Supabase', category: 'Databases & Developer Tools', level: 'Advanced' },
  { id: 27, name: 'MongoDB', category: 'Databases & Developer Tools', level: 'Proficient' },
  { id: 28, name: 'Neon', category: 'Databases & Developer Tools', level: 'Advanced' },
  { id: 29, name: 'Data Structures & Algorithms', category: 'Core CS Fundamentals', level: 'Advanced' },
  { id: 30, name: 'OOP', category: 'Core CS Fundamentals', level: 'Proficient' },
  { id: 31, name: 'DBMS', category: 'Core CS Fundamentals', level: 'Advanced' },
  { id: 32, name: 'Operating Systems', category: 'Core CS Fundamentals', level: 'Proficient' },
  { id: 33, name: 'Computer Networks', category: 'Core CS Fundamentals', level: 'Proficient' },
  { id: 34, name: 'Software Engineering (SDLC/Agile)', category: 'Core CS Fundamentals', level: 'Advanced' },
];
