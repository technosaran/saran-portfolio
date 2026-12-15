const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

function getDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  try {
    const candidatePaths = [
      path.join(__dirname, '..', '.env.local'),
      path.join(process.cwd(), '.env.local'),
    ];
    for (const envPath of candidatePaths) {
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        for (const line of content.split('\n')) {
          if (line.startsWith('DATABASE_URL=')) {
            return line.substring('DATABASE_URL='.length).trim().replace(/^["']|["']$/g, '');
          }
        }
      }
    }
  } catch {
    // Ignore error
  }
  return '';
}

async function loadData() {
  const dbUrl = getDatabaseUrl();
  if (dbUrl) {
    let pool;
    try {
      pool = new Pool({
        connectionString: dbUrl.replace(/([?&])sslmode=require\b/g, '$1sslmode=verify-full'),
        ssl: { rejectUnauthorized: true },
        max: 2,
        connectionTimeoutMillis: 15000,
        keepAlive: true,
      });

      // Query sequentially to avoid cold-start connection bursts on Neon's pooler
      const profileRes = await pool.query('SELECT * FROM public.profile ORDER BY id ASC LIMIT 1');
      const projRes = await pool.query('SELECT * FROM public.projects ORDER BY id ASC');
      const expRes = await pool.query('SELECT * FROM public.experience ORDER BY id ASC');
      const skillsRes = await pool.query('SELECT * FROM public.skills ORDER BY category ASC, id ASC');
      const certsRes = await pool.query('SELECT * FROM public.certificates ORDER BY id ASC');

      return {
        profile: profileRes.rows[0] || null,
        projects: projRes.rows,
        experience: expRes.rows,
        skills: skillsRes.rows,
        certificates: certsRes.rows,
      };
    } catch (err) {
      console.warn('Database fetch failed for resume generator, falling back to default data:', err.message);
    } finally {
      if (pool) {
        await pool.end().catch(() => {});
      }
    }
  }

  // Verified fallback portfolio data
  return {
    profile: {
      full_name: 'SARAN R',
      title: 'AI & ML Engineering Student | Java & Full-Stack Developer',
      email: 'iamsaran.ai@gmail.com',
      phone: '+91 6384957740',
      location: 'Chennai, Tamil Nadu',
      college: 'Panimalar Engineering College',
      degree: 'Bachelor of Technology in Artificial Intelligence and Machine Learning',
      graduation_year: '2023 - 2027',
      github_url: 'https://github.com/technosaran',
      linkedin_url: 'https://linkedin.com/in/saran-r-b2b1a5275',
      leetcode_url: 'https://leetcode.com/u/techno_saran/',
    },
    projects: [
      {
        title: 'arthaX - Personal Wealth & Portfolio Intelligence Platform',
        description:
          'Full-stack personal finance platform that tracks net worth and investments across equities, mutual funds, bonds, gold & silver and F&O, with dynamic budgets, cash-flow forecasting and a Python analytics engine.',
        tech_stack: ['Next.js', 'TypeScript', 'React', 'Supabase', 'PostgreSQL', 'FastAPI', 'TailwindCSS'],
        highlights: [
          'Built a Next.js App Router and TypeScript interface organized around a personal financial ledger.',
          'Designed PostgreSQL tables in Supabase with Row Level Security (RLS) policies and parsing workflows.',
        ],
      },
    ],
    experience: [
      {
        role: 'AI & ML Intern',
        company: 'Edunet Foundation (in partnership with AICTE & IBM SkillsBuild)',
        period: 'June 2025 - July 2025',
        description: [
          'Completed a 6-week internship on Artificial Intelligence & Machine Learning (18 Jun - 30 Jul 2025), implemented by Edunet Foundation in collaboration with AICTE.',
          'Engineered machine learning models using Python and Scikit-Learn, and built an end-to-end AIML capstone project applying supervised learning to real datasets.',
        ],
      },
      {
        role: 'Cloud Computing Intern',
        company: 'CodTech IT Solutions',
        period: 'May 2025 - June 2025',
        description: [
          'Completed a 4-week online internship in Cloud Computing (30 May - 30 Jun 2025) at CodTech IT Solutions Private Limited.',
          'Deployed and managed scalable cloud infrastructure using AWS services and Docker containerization, following DevOps workflows.',
        ],
      },
    ],
    skills: [
      { name: 'Java' }, { name: 'Python' }, { name: 'TypeScript' }, { name: 'SQL' },
      { name: 'Next.js' }, { name: 'React' }, { name: 'PyTorch' }, { name: 'OpenCV' },
      { name: 'AWS' }, { name: 'Docker' }, { name: 'Neon' }, { name: 'Supabase' },
    ],
    certificates: [
      { title: 'Oracle Cloud Infrastructure 2025 Certified Data Science Professional', provider: 'Oracle University' },
      { title: 'Artificial Intelligence Fundamentals', provider: 'IBM SkillsBuild' },
      { title: 'Introduction to Information Technology and AWS Cloud', provider: 'AWS (via Coursera)' },
      { title: 'Programming using Java', provider: 'Infosys Springboard' },
      { title: 'Data Structures and Algorithms using Java', provider: 'Infosys Springboard' },
      { title: 'Prompt Engineering for Beginners', provider: 'GUVI Geek Networks' },
    ],
  };
}

/**
 * Normalizes Unicode punctuation (en-dash, em-dash, curly quotes, non-breaking spaces)
 * to WinAnsi / pure printable ASCII so Type1 Helvetica renders zero UTF-8 mojibake.
 */
function normalizePdfText(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2022/g, '-')
    .replace(/\bSupaabase\b/gi, 'Supabase')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfText(str) {
  return normalizePdfText(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function estimateCharWidth(ch, fontSize, isBold) {
  const boldFactor = isBold ? 1.07 : 1.0;
  if (ch === ' ') return fontSize * 0.28 * boldFactor;
  if ("ijlI1.,:;'|![](){}".includes(ch)) return fontSize * 0.29 * boldFactor;
  if ('ftkr-"/\\'.includes(ch)) return fontSize * 0.36 * boldFactor;
  if ('mwMW@%&'.includes(ch)) return fontSize * 0.84 * boldFactor;
  if (ch >= 'A' && ch <= 'Z') return fontSize * 0.69 * boldFactor;
  if (ch >= '0' && ch <= '9') return fontSize * 0.56 * boldFactor;
  return fontSize * 0.53 * boldFactor;
}

function estimateTextWidth(text, fontSize, isBold) {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    width += estimateCharWidth(text[i], fontSize, isBold);
  }
  return width;
}

function wrapText(rawText, maxWidthPt, fontSize, isBold = false) {
  const clean = normalizePdfText(rawText);
  if (!clean) return [];

  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, isBold) <= maxWidthPt) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        // Word itself exceeds maxWidth; split cleanly only as last resort
        lines.push(word);
        current = '';
      }
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

function selectKeyCertificates(certs, limit = 6) {
  if (!Array.isArray(certs) || certs.length === 0) return [];
  const priorityProviders = ['Oracle', 'IBM', 'AWS', 'Amazon', 'GUVI', 'NASSCOM'];
  const selected = [];
  const used = new Set();

  for (const keyword of priorityProviders) {
    const matchIdx = certs.findIndex(
      (c, idx) => !used.has(idx) && String(c.provider || '').toLowerCase().includes(keyword.toLowerCase())
    );
    if (matchIdx !== -1) {
      used.add(matchIdx);
      selected.push(certs[matchIdx]);
    }
  }

  for (let i = 0; i < certs.length && selected.length < limit; i++) {
    if (!used.has(i)) {
      used.add(i);
      selected.push(certs[i]);
    }
  }

  return selected.slice(0, limit);
}

function buildPdfBuffer(data) {
  const p = data.profile || {};
  const projs = Array.isArray(data.projects) ? data.projects : [];
  const exps = Array.isArray(data.experience) ? data.experience : [];
  const certs = selectKeyCertificates(data.certificates, 6);

  const LEFT_MARGIN = 50;
  const RIGHT_MARGIN = 50;
  const PAGE_WIDTH = 612;
  const MAX_WIDTH = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN; // 512pt
  const MIN_Y = 42;

  const ops = [];
  let y = 748;

  const drawTextLine = (text, fontRef, fontSize, lineAdvance, indent = 0) => {
    if (y < MIN_Y) return false;
    ops.push(`${fontRef} ${fontSize} Tf`);
    ops.push(`1 0 0 1 ${LEFT_MARGIN + indent} ${y} Tm`);
    ops.push(`(${escapePdfText(text)}) Tj`);
    y -= lineAdvance;
    return true;
  };

  const drawWrapped = (rawText, fontRef, fontSize, lineAdvance, indent = 0, prefixFirst = '', prefixRest = '') => {
    const isBold = fontRef === '/F2';
    const availableWidth = MAX_WIDTH - indent;
    const lines = wrapText(rawText, availableWidth, fontSize, isBold);
    for (let i = 0; i < lines.length; i++) {
      const prefix = i === 0 ? prefixFirst : prefixRest;
      if (!drawTextLine(`${prefix}${lines[i]}`, fontRef, fontSize, lineAdvance, indent)) {
        return false;
      }
    }
    return true;
  };

  ops.push('BT');

  // Header
  drawTextLine(p.full_name || 'SARAN R', '/F2', 19, 18);
  drawWrapped(
    p.title || 'AI & ML Engineering Student | Java & Full-Stack Developer',
    '/F1',
    10.5,
    14
  );
  drawWrapped(
    `Email: ${p.email || 'iamsaran.ai@gmail.com'}  |  Phone: ${p.phone || '+91 6384957740'}  |  Location: ${p.location || 'Chennai, Tamil Nadu'}`,
    '/F1',
    8.5,
    12
  );
  drawWrapped(
    'Website: technosaran.me  |  GitHub: github.com/technosaran  |  LinkedIn: linkedin.com/in/saran-r-b2b1a5275',
    '/F1',
    8.5,
    10
  );

  ops.push('ET');

  // Horizontal Rule under Header
  const ruleY = y + 2;
  ops.push('0.4 w');
  ops.push('0.2 0.3 0.5 RG');
  ops.push(`${LEFT_MARGIN} ${ruleY} m ${PAGE_WIDTH - RIGHT_MARGIN} ${ruleY} l S`);
  y = ruleY - 18;

  ops.push('BT');

  // EDUCATION
  drawTextLine('EDUCATION', '/F2', 10.5, 14);
  drawWrapped(
    `${p.college || 'Panimalar Engineering College'} - ${p.graduation_year || '2023 - 2027'}`,
    '/F2',
    9.5,
    12
  );
  drawWrapped(
    p.degree || 'Bachelor of Technology in Artificial Intelligence and Machine Learning',
    '/F1',
    9,
    16
  );

  // CORE TECHNICAL COMPETENCIES
  drawTextLine('CORE TECHNICAL COMPETENCIES', '/F2', 10.5, 14);
  const competencies = [
    'Programming Languages: Java (OOP, Collections, DSA), Python 3, TypeScript, JavaScript, SQL',
    'Full-Stack & Cloud: Next.js 16 (App Router), React 19, Node.js, FastAPI, Tailwind CSS, AWS Cloud, Docker',
    'AI & Machine Learning: PyTorch, OpenCV (Computer Vision), Scikit-Learn, SpaCy (NER Pipeline), Bi-LSTM',
    'Databases & Caching: Neon Serverless PostgreSQL, Supabase RLS, Upstash Redis, Drizzle ORM',
    'Problem Solving: Data Structures & Algorithms, SQL, and Pandas Practice on LeetCode (techno_saran)',
  ];
  for (let i = 0; i < competencies.length; i++) {
    const advance = i === competencies.length - 1 ? 16 : 11.5;
    drawWrapped(competencies[i], '/F1', 8.5, advance);
  }

  // PROJECTS
  drawTextLine('PROJECTS', '/F2', 10.5, 14);
  const visibleProjects = projs.slice(0, 3);
  for (let i = 0; i < visibleProjects.length; i++) {
    const proj = visibleProjects[i];
    const stackStr = Array.isArray(proj.tech_stack) && proj.tech_stack.length > 0
      ? ` [${proj.tech_stack.slice(0, 6).join(', ')}]`
      : '';
    drawWrapped(`${proj.title}${stackStr}`, '/F2', 9.2, 11.5);
    if (proj.description) {
      drawWrapped(proj.description, '/F1', 8.5, 11.5);
    }
    if (visibleProjects.length <= 2 && Array.isArray(proj.highlights)) {
      for (const highlight of proj.highlights.slice(0, 2)) {
        drawWrapped(`- ${highlight}`, '/F1', 8.3, 11, 8);
      }
    }
    y -= 4;
  }
  y -= 4;

  // INTERNSHIPS & EXPERIENCE
  drawTextLine('INTERNSHIPS & EXPERIENCE', '/F2', 10.5, 14);
  const visibleExps = exps.slice(0, 2);
  for (const exp of visibleExps) {
    drawWrapped(
      `${exp.role} - ${exp.company} [${exp.period}]`,
      '/F2',
      9.2,
      11.5
    );
    if (Array.isArray(exp.description)) {
      const maxBullets = visibleProjects.length <= 1 ? 2 : 1;
      for (const bullet of exp.description.slice(0, maxBullets)) {
        drawWrapped(`- ${bullet}`, '/F1', 8.3, 11, 8);
      }
    }
    y -= 4;
  }
  y -= 4;

  // KEY INDUSTRY CERTIFICATIONS
  drawTextLine('KEY INDUSTRY CERTIFICATIONS', '/F2', 10.5, 14);
  for (const cert of certs) {
    drawWrapped(`- ${cert.title} (${cert.provider})`, '/F1', 8.5, 11.5);
  }

  ops.push('ET');

  const streamContent = ops.join('\n');
  const streamLength = Buffer.byteLength(streamContent, 'latin1');

  const objects = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n');
  objects.push(`4 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`);
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');
  objects.push('6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');

  const header = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  let currentOffset = Buffer.byteLength(header, 'latin1');

  const offsets = [0];
  for (const obj of objects) {
    offsets.push(currentOffset);
    currentOffset += Buffer.byteLength(obj, 'latin1');
  }

  let xref = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    const padded = String(offsets[i]).padStart(10, '0');
    xref += `${padded} 00000 n \n`;
  }

  const startXrefOffset = currentOffset;
  const trailer = `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${startXrefOffset}\n%%EOF\n`;

  const fullPdf = header + objects.join('') + xref + trailer;
  return Buffer.from(fullPdf, 'latin1');
}

async function main() {
  console.log('Fetching verified portfolio data for resume generation...');
  const data = await loadData();

  console.log(`Generating verified PDF for ${data.profile.full_name}...`);
  const pdfBuffer = buildPdfBuffer(data);

  const outputPath = path.join(__dirname, '..', 'public', 'resume.pdf');
  fs.writeFileSync(outputPath, pdfBuffer);

  const stats = fs.statSync(outputPath);
  const head = pdfBuffer.slice(0, 8).toString('latin1');
  const tail = pdfBuffer.slice(-10).toString('latin1');

  if (!head.startsWith('%PDF-1.4') || !tail.includes('%%EOF')) {
    throw new Error('PDF output validation failed: Invalid PDF header or EOF trailer');
  }

  console.log(`Successfully generated standard-compliant public/resume.pdf (${stats.size} bytes)`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Resume generation failed:', err);
    process.exit(1);
  });
}

module.exports = {
  normalizePdfText,
  wrapText,
  buildPdfBuffer,
};
