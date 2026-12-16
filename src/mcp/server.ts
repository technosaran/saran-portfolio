import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { profileService } from '@/services/profile.service';
import { projectsService } from '@/services/projects.service';
import { skillsService } from '@/services/skills.service';
import { experienceService } from '@/services/experience.service';
import { certificatesService } from '@/services/certificates.service';
import { messagesService } from '@/services/messages.service';
import { sanitizePlainText } from '@/lib/security/sanitize';
import { getPostgresErrorCode } from '@/lib/security/admin-http';
import {
  profileUpdateSchema,
  projectCreateSchema,
  projectUpdateSchema,
  skillCreateSchema,
  skillUpdateSchema,
  experienceCreateSchema,
  experienceUpdateSchema,
  certificateCreateSchema,
  certificateUpdateSchema,
  contactMessageSchema,
} from '@/lib/validation/schemas';

export const MCP_SERVER_INFO = {
  name: 'saran-portfolio-mcp',
  version: '1.0.0',
} as const;

export const RECOMMENDED_SKILL_CATEGORIES = [
  'Programming Languages',
  'Web & Backend Frameworks',
  'AI/ML & Cloud',
  'Cloud & DevOps',
  'Databases & Developer Tools',
  'Core CS Fundamentals',
] as const;

const POSITIVE_INT4_ID = z.number().int().min(1).max(2_147_483_647);

function jsonResult(data: unknown): CallToolResult {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(message: string): CallToolResult {
  return {
    isError: true,
    content: [
      {
        type: 'text',
        text: JSON.stringify({ success: false, error: message }, null, 2),
      },
    ],
  };
}

function formatZodIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Invalid input payload';
  const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
  return `${path}${issue.message}`;
}

function sanitizeToolError(err: unknown, context: string, fallback: string): string {
  console.error(context, err);
  const pgCode = getPostgresErrorCode(err);
  if (pgCode === '23505') {
    return 'A record with this unique value already exists.';
  }
  if (pgCode === '22P02' || pgCode === '22021') {
    return 'Invalid input value for database field.';
  }
  if (err instanceof Error) {
    if (/already exists/i.test(err.message) || /not found/i.test(err.message)) {
      return err.message;
    }
    if (/DATABASE_URL is not set/i.test(err.message)) {
      return 'Database is not configured (DATABASE_URL missing).';
    }
  }
  return fallback;
}

async function runTool(context: string, fallbackError: string, fn: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await fn();
  } catch (err) {
    return errorResult(sanitizeToolError(err, context, fallbackError));
  }
}

function slugifyInternId(company: string, role: string, period?: string): string {
  const raw = `${company}-${role}${period ? `-${period}` : ''}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return raw.length >= 2 ? raw : `exp-${Date.now()}`;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

const projectInputShape = {
  title: z.string().describe('Project title (2-160 chars)'),
  description: z.string().describe('Clear summary of the project (5-4000 chars)'),
  tech_stack: z.array(z.string()).default([]).describe('Technologies used, e.g. ["Next.js", "TypeScript", "PostgreSQL"]'),
  github_url: z.string().nullable().optional().describe('GitHub repository URL (http/https) or null'),
  live_url: z.string().nullable().optional().describe('Live demo URL (http/https) or null'),
  highlights: z.array(z.string()).default([]).describe('Key achievements or bullet highlights'),
};

const skillInputShape = {
  name: z.string().describe('Skill name, e.g. "Docker", "PyTorch", "Next.js"'),
  category: z
    .string()
    .describe(
      `Skill category. Recommended: ${RECOMMENDED_SKILL_CATEGORIES.join(' | ')}`
    ),
  level: z.string().default('Proficient').describe('Proficiency level, e.g. "Advanced", "Proficient", "Intermediate"'),
};

const experienceInputShape = {
  intern_id: z
    .string()
    .optional()
    .describe('Unique slug/ID for this role (auto-generated from company & role if omitted)'),
  role: z.string().describe('Job or internship role title'),
  company: z.string().describe('Company or organization name'),
  period: z.string().describe('Duration string, e.g. "May 2025 - Jul 2025"'),
  location: z.string().nullable().optional().describe('Location or "Remote"'),
  description: z.array(z.string()).default([]).describe('Bullet points describing responsibilities and impact'),
};

const certificateInputShape = {
  title: z.string().describe('Certificate title'),
  provider: z.string().describe('Issuing organization, e.g. "AWS", "Coursera", "Google"'),
  credential_id: z.string().nullable().optional().describe('Credential ID if available'),
  issue_date: z.string().nullable().optional().describe('Issue date or year, e.g. "2025" or "May 2025"'),
  url: z.string().nullable().optional().describe('Verification URL (http/https) or null'),
};

const profileUpdateShape = {
  full_name: z.string().optional().describe('Full display name'),
  title: z.string().optional().describe('Primary role title'),
  headline: z.string().optional().describe('Short headline'),
  bio: z.string().optional().describe('Bio paragraph (min 10 chars)'),
  email: z.string().optional().describe('Contact email'),
  phone: z.string().optional().describe('Phone number'),
  location: z.string().optional().describe('City, State'),
  college: z.string().optional().describe('College or university name'),
  degree: z.string().optional().describe('Degree program'),
  graduation_year: z.string().optional().describe('Graduation span, e.g. "2023 - 2027"'),
  github_url: z.string().optional().describe('GitHub profile URL'),
  linkedin_url: z.string().optional().describe('LinkedIn profile URL'),
  website_url: z.string().optional().describe('Personal website URL'),
  leetcode_url: z.string().nullable().optional().describe('LeetCode profile URL or null'),
};

/**
 * Builds an MCP Server with full read/write access to all portfolio backend entities.
 */
export function createPortfolioMcpServer(): McpServer {
  const server = new McpServer(MCP_SERVER_INFO, {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  });

  // =========================================================================
  // 1. OVERVIEW
  // =========================================================================
  server.registerTool(
    'get_portfolio_overview',
    {
      title: 'Get Portfolio Overview',
      description:
        'Fetch the complete portfolio snapshot (profile, projects, experience, skills, certificates, and optional messages). Use this first to inspect existing records before adding or updating.',
      inputSchema: {
        include_messages: z
          .boolean()
          .default(false)
          .describe('Include guestbook/contact messages in the response'),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ include_messages }) =>
      runTool('[MCP get_portfolio_overview]', 'Failed to fetch portfolio overview', async () => {
        const profile = await profileService.getProfile();
        const projects = await projectsService.getAllProjects();
        const experience = await experienceService.getAllExperience();
        const skills = await skillsService.getAllSkills();
        const certificates = await certificatesService.getAllCertificates();
        const messages = await messagesService.getAllMessages();

        return jsonResult({
          success: true,
          counts: {
            projects: projects.length,
            experience: experience.length,
            skills: skills.length,
            certificates: certificates.length,
            messages: messages.length,
          },
          profile,
          projects,
          experience,
          skills,
          certificates,
          ...(include_messages ? { messages } : {}),
        });
      })
  );

  // =========================================================================
  // 2. PROFILE
  // =========================================================================
  server.registerTool(
    'get_profile',
    {
      title: 'Get Profile',
      description: 'Get the portfolio owner profile details.',
      annotations: { readOnlyHint: true },
    },
    async () =>
      runTool('[MCP get_profile]', 'Failed to fetch profile', async () => {
        const profile = await profileService.getProfile();
        return jsonResult({ success: true, profile });
      })
  );

  server.registerTool(
    'update_profile',
    {
      title: 'Update Profile',
      description: 'Update one or more fields of the portfolio profile and refresh live site caches.',
      inputSchema: profileUpdateShape,
    },
    async (args) =>
      runTool('[MCP update_profile]', 'Failed to update profile', async () => {
        const payload = stripUndefined(args);
        if (Object.keys(payload).length === 0) {
          return errorResult('Provide at least one profile field to update.');
        }

        const validation = profileUpdateSchema.safeParse(payload);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }

        const cleanUpdate = stripUndefined(validation.data);
        if (Object.keys(cleanUpdate).length === 0) {
          return errorResult('Provide at least one profile field to update.');
        }

        const updated = await profileService.updateProfile(cleanUpdate);
        return jsonResult({ success: true, profile: updated });
      })
  );

  // =========================================================================
  // 3. PROJECTS
  // =========================================================================
  server.registerTool(
    'list_projects',
    {
      title: 'List Projects',
      description: 'List all portfolio projects with their numeric IDs.',
      annotations: { readOnlyHint: true },
    },
    async () =>
      runTool('[MCP list_projects]', 'Failed to list projects', async () => {
        const projects = await projectsService.getAllProjects();
        return jsonResult({ success: true, count: projects.length, projects });
      })
  );

  server.registerTool(
    'add_project',
    {
      title: 'Add Project',
      description:
        'Add a new project to the portfolio. Duplicate titles or GitHub URLs are safely deduplicated.',
      inputSchema: projectInputShape,
    },
    async (args) =>
      runTool('[MCP add_project]', 'Failed to create project', async () => {
        const validation = projectCreateSchema.safeParse(args);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const project = await projectsService.createProject(validation.data);
        return jsonResult({ success: true, project });
      })
  );

  server.registerTool(
    'update_project',
    {
      title: 'Update Project',
      description: 'Update an existing portfolio project by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric project ID'),
        title: projectInputShape.title.optional(),
        description: projectInputShape.description.optional(),
        tech_stack: z.array(z.string()).optional(),
        github_url: projectInputShape.github_url,
        live_url: projectInputShape.live_url,
        highlights: z.array(z.string()).optional(),
      },
    },
    async ({ id, ...rest }) =>
      runTool('[MCP update_project]', 'Failed to update project', async () => {
        const payload = stripUndefined(rest);
        if (Object.keys(payload).length === 0) {
          return errorResult('Provide at least one project field to update.');
        }

        const validation = projectUpdateSchema.safeParse(payload);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }

        const cleanUpdate = stripUndefined(validation.data);
        if (Object.keys(cleanUpdate).length === 0) {
          return errorResult('Provide at least one project field to update.');
        }

        const project = await projectsService.updateProject(id, cleanUpdate);
        return jsonResult({ success: true, project });
      })
  );

  server.registerTool(
    'delete_project',
    {
      title: 'Delete Project',
      description: 'Delete a portfolio project by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric project ID to delete'),
      },
      annotations: { destructiveHint: true },
    },
    async ({ id }) =>
      runTool('[MCP delete_project]', 'Failed to delete project', async () => {
        const deleted = await projectsService.deleteProject(id);
        if (!deleted) {
          return errorResult(`Project with ID ${id} not found`);
        }
        return jsonResult({ success: true, deletedId: id });
      })
  );

  // =========================================================================
  // 4. SKILLS
  // =========================================================================
  server.registerTool(
    'list_skills',
    {
      title: 'List Skills',
      description: 'List all portfolio skills with IDs, categories, and levels.',
      annotations: { readOnlyHint: true },
    },
    async () =>
      runTool('[MCP list_skills]', 'Failed to list skills', async () => {
        const skills = await skillsService.getAllSkills();
        return jsonResult({ success: true, count: skills.length, skills });
      })
  );

  server.registerTool(
    'add_skill',
    {
      title: 'Add Skill',
      description: 'Add a technical skill to the portfolio (deduplicated by name).',
      inputSchema: skillInputShape,
    },
    async (args) =>
      runTool('[MCP add_skill]', 'Failed to create skill', async () => {
        const validation = skillCreateSchema.safeParse(args);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const skill = await skillsService.createSkill(validation.data);
        return jsonResult({ success: true, skill });
      })
  );

  server.registerTool(
    'add_skills_bulk',
    {
      title: 'Add Skills (Bulk)',
      description: 'Add multiple technical skills to the portfolio in a single call.',
      inputSchema: {
        skills: z.array(z.object(skillInputShape)).min(1).max(50).describe('List of skills to add'),
      },
    },
    async ({ skills }) =>
      runTool('[MCP add_skills_bulk]', 'Failed to add skills in bulk', async () => {
        const added = [];
        const errors: Array<{ index: number; name?: string; error: string }> = [];

        for (let i = 0; i < skills.length; i++) {
          const item = skills[i];
          const validation = skillCreateSchema.safeParse(item);
          if (!validation.success) {
            errors.push({ index: i, name: item.name, error: formatZodIssue(validation.error) });
            continue;
          }
          const created = await skillsService.createSkill(validation.data);
          added.push(created);
        }

        return jsonResult({
          success: errors.length === 0,
          addedCount: added.length,
          errorCount: errors.length,
          added,
          errors,
        });
      })
  );

  server.registerTool(
    'update_skill',
    {
      title: 'Update Skill',
      description: 'Update an existing skill by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric skill ID'),
        name: skillInputShape.name.optional(),
        category: skillInputShape.category.optional(),
        level: z.string().optional(),
      },
    },
    async ({ id, ...rest }) =>
      runTool('[MCP update_skill]', 'Failed to update skill', async () => {
        const payload = stripUndefined(rest);
        if (Object.keys(payload).length === 0) {
          return errorResult('Provide at least one skill field to update.');
        }
        const validation = skillUpdateSchema.safeParse(payload);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const cleanUpdate = stripUndefined(validation.data);
        if (Object.keys(cleanUpdate).length === 0) {
          return errorResult('Provide at least one skill field to update.');
        }
        const skill = await skillsService.updateSkill(id, cleanUpdate);
        return jsonResult({ success: true, skill });
      })
  );

  server.registerTool(
    'delete_skill',
    {
      title: 'Delete Skill',
      description: 'Delete a skill by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric skill ID to delete'),
      },
      annotations: { destructiveHint: true },
    },
    async ({ id }) =>
      runTool('[MCP delete_skill]', 'Failed to delete skill', async () => {
        const deleted = await skillsService.deleteSkill(id);
        if (!deleted) {
          return errorResult(`Skill with ID ${id} not found`);
        }
        return jsonResult({ success: true, deletedId: id });
      })
  );

  // =========================================================================
  // 5. EXPERIENCE
  // =========================================================================
  server.registerTool(
    'list_experience',
    {
      title: 'List Experience',
      description: 'List all internships and work experience records with their IDs.',
      annotations: { readOnlyHint: true },
    },
    async () =>
      runTool('[MCP list_experience]', 'Failed to list experience', async () => {
        const experience = await experienceService.getAllExperience();
        return jsonResult({ success: true, count: experience.length, experience });
      })
  );

  server.registerTool(
    'add_experience',
    {
      title: 'Add Experience',
      description:
        'Add a new internship or work experience record. Automatically generates intern_id if omitted and prevents duplicates.',
      inputSchema: experienceInputShape,
    },
    async (args) =>
      runTool('[MCP add_experience]', 'Failed to create experience record', async () => {
        const normalized = {
          ...args,
          intern_id:
            args.intern_id && args.intern_id.trim().length >= 2
              ? args.intern_id.trim()
              : slugifyInternId(args.company, args.role, args.period),
        };
        const validation = experienceCreateSchema.safeParse(normalized);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const experience = await experienceService.createExperience(validation.data);
        return jsonResult({ success: true, experience });
      })
  );

  server.registerTool(
    'update_experience',
    {
      title: 'Update Experience',
      description: 'Update an existing experience record by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric experience ID'),
        intern_id: z.string().optional(),
        role: experienceInputShape.role.optional(),
        company: experienceInputShape.company.optional(),
        period: experienceInputShape.period.optional(),
        location: experienceInputShape.location,
        description: z.array(z.string()).optional(),
      },
    },
    async ({ id, ...rest }) =>
      runTool('[MCP update_experience]', 'Failed to update experience record', async () => {
        const payload = stripUndefined(rest);
        if (Object.keys(payload).length === 0) {
          return errorResult('Provide at least one experience field to update.');
        }
        const validation = experienceUpdateSchema.safeParse(payload);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const cleanUpdate = stripUndefined(validation.data);
        if (Object.keys(cleanUpdate).length === 0) {
          return errorResult('Provide at least one experience field to update.');
        }
        const experience = await experienceService.updateExperience(id, cleanUpdate);
        return jsonResult({ success: true, experience });
      })
  );

  server.registerTool(
    'delete_experience',
    {
      title: 'Delete Experience',
      description: 'Delete an experience record by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric experience ID to delete'),
      },
      annotations: { destructiveHint: true },
    },
    async ({ id }) =>
      runTool('[MCP delete_experience]', 'Failed to delete experience record', async () => {
        const deleted = await experienceService.deleteExperience(id);
        if (!deleted) {
          return errorResult(`Experience with ID ${id} not found`);
        }
        return jsonResult({ success: true, deletedId: id });
      })
  );

  // =========================================================================
  // 6. CERTIFICATES
  // =========================================================================
  server.registerTool(
    'list_certificates',
    {
      title: 'List Certificates',
      description: 'List all portfolio certificates with their numeric IDs.',
      annotations: { readOnlyHint: true },
    },
    async () =>
      runTool('[MCP list_certificates]', 'Failed to list certificates', async () => {
        const certificates = await certificatesService.getAllCertificates();
        return jsonResult({ success: true, count: certificates.length, certificates });
      })
  );

  server.registerTool(
    'add_certificate',
    {
      title: 'Add Certificate',
      description:
        'Add a new certificate or credential to the portfolio (deduplicated by credential_id or title + provider).',
      inputSchema: certificateInputShape,
    },
    async (args) =>
      runTool('[MCP add_certificate]', 'Failed to create certificate', async () => {
        const validation = certificateCreateSchema.safeParse(args);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const certificate = await certificatesService.createCertificate(validation.data);
        return jsonResult({ success: true, certificate });
      })
  );

  server.registerTool(
    'update_certificate',
    {
      title: 'Update Certificate',
      description: 'Update an existing certificate by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric certificate ID'),
        title: certificateInputShape.title.optional(),
        provider: certificateInputShape.provider.optional(),
        credential_id: certificateInputShape.credential_id,
        issue_date: certificateInputShape.issue_date,
        url: certificateInputShape.url,
      },
    },
    async ({ id, ...rest }) =>
      runTool('[MCP update_certificate]', 'Failed to update certificate', async () => {
        const payload = stripUndefined(rest);
        if (Object.keys(payload).length === 0) {
          return errorResult('Provide at least one certificate field to update.');
        }
        const validation = certificateUpdateSchema.safeParse(payload);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const cleanUpdate = stripUndefined(validation.data);
        if (Object.keys(cleanUpdate).length === 0) {
          return errorResult('Provide at least one certificate field to update.');
        }
        const certificate = await certificatesService.updateCertificate(id, cleanUpdate);
        return jsonResult({ success: true, certificate });
      })
  );

  server.registerTool(
    'delete_certificate',
    {
      title: 'Delete Certificate',
      description: 'Delete a certificate by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric certificate ID to delete'),
      },
      annotations: { destructiveHint: true },
    },
    async ({ id }) =>
      runTool('[MCP delete_certificate]', 'Failed to delete certificate', async () => {
        const deleted = await certificatesService.deleteCertificate(id);
        if (!deleted) {
          return errorResult(`Certificate with ID ${id} not found`);
        }
        return jsonResult({ success: true, deletedId: id });
      })
  );

  // =========================================================================
  // 7. MESSAGES (GUESTBOOK / CONTACT)
  // =========================================================================
  server.registerTool(
    'list_messages',
    {
      title: 'List Guestbook Messages',
      description: 'List all contact/guestbook messages received on the portfolio.',
      annotations: { readOnlyHint: true },
    },
    async () =>
      runTool('[MCP list_messages]', 'Failed to list messages', async () => {
        const messages = await messagesService.getAllMessages();
        return jsonResult({ success: true, count: messages.length, messages });
      })
  );

  server.registerTool(
    'add_message',
    {
      title: 'Add Guestbook Message',
      description: 'Create a guestbook/contact message record.',
      inputSchema: {
        name: z.string().describe('Sender name'),
        email: z.string().nullable().optional().describe('Sender email (optional)'),
        topic: z.string().optional().describe('Optional subject or inquiry topic'),
        message: z.string().describe('Message body (5-1000 chars)'),
      },
    },
    async (args) =>
      runTool('[MCP add_message]', 'Failed to create message', async () => {
        const validation = contactMessageSchema.safeParse(args);
        if (!validation.success) {
          return errorResult(formatZodIssue(validation.error));
        }
        const cleanName = sanitizePlainText(validation.data.name, 100);
        const cleanTopic = validation.data.topic ? sanitizePlainText(validation.data.topic, 120) : '';
        const cleanMessage = sanitizePlainText(validation.data.message, 1000);
        if (cleanName.length < 2) {
          return errorResult('Name must be at least 2 characters');
        }
        if (cleanMessage.length < 5) {
          return errorResult('Message must be at least 5 characters');
        }
        const formattedMessage = (
          cleanTopic ? `[${cleanTopic}] ${cleanMessage}` : cleanMessage
        ).slice(0, 1000);
        const created = await messagesService.createMessage({
          name: cleanName,
          email: validation.data.email ?? null,
          message: formattedMessage,
        });
        return jsonResult({ success: true, message: created });
      })
  );

  server.registerTool(
    'delete_message',
    {
      title: 'Delete Guestbook Message',
      description: 'Delete a guestbook/contact message by its numeric ID.',
      inputSchema: {
        id: POSITIVE_INT4_ID.describe('Numeric message ID to delete'),
      },
      annotations: { destructiveHint: true },
    },
    async ({ id }) =>
      runTool('[MCP delete_message]', 'Failed to delete message', async () => {
        const deleted = await messagesService.deleteMessage(id);
        if (!deleted) {
          return errorResult(`Message with ID ${id} not found`);
        }
        return jsonResult({ success: true, deletedId: id });
      })
  );

  // =========================================================================
  // 8. ONE-CLICK BATCH SYNC
  // =========================================================================
  server.registerTool(
    'sync_portfolio_batch',
    {
      title: 'One-Click Portfolio Batch Sync',
      description:
        'Add or update multiple portfolio sections (profile, projects, skills, experience, certificates) in one single call. Ideal when pasting a resume, bio, or list of achievements in chat.',
      inputSchema: {
        profile: z.object(profileUpdateShape).optional().describe('Profile fields to update'),
        projects: z.array(z.object(projectInputShape)).max(20).optional().describe('Projects to add'),
        skills: z.array(z.object(skillInputShape)).max(50).optional().describe('Skills to add'),
        experience: z.array(z.object(experienceInputShape)).max(20).optional().describe('Experience entries to add'),
        certificates: z.array(z.object(certificateInputShape)).max(30).optional().describe('Certificates to add'),
      },
    },
    async ({ profile, projects, skills, experience, certificates }) =>
      runTool('[MCP sync_portfolio_batch]', 'Failed to sync portfolio batch', async () => {
        const hasAnyInput =
          Boolean(profile && Object.keys(stripUndefined(profile)).length > 0) ||
          Boolean(projects?.length) ||
          Boolean(skills?.length) ||
          Boolean(experience?.length) ||
          Boolean(certificates?.length);

        if (!hasAnyInput) {
          return errorResult(
            'Provide at least one section (profile, projects, skills, experience, or certificates) to sync.'
          );
        }

        const summary: {
          profile: unknown | null;
          projects: { added: unknown[]; errors: Array<{ index: number; error: string }> };
          skills: { added: unknown[]; errors: Array<{ index: number; error: string }> };
          experience: { added: unknown[]; errors: Array<{ index: number; error: string }> };
          certificates: { added: unknown[]; errors: Array<{ index: number; error: string }> };
          profileError?: string;
        } = {
          profile: null,
          projects: { added: [], errors: [] },
          skills: { added: [], errors: [] },
          experience: { added: [], errors: [] },
          certificates: { added: [], errors: [] },
        };

        if (profile) {
          const cleanProfile = stripUndefined(profile);
          if (Object.keys(cleanProfile).length > 0) {
            const parsed = profileUpdateSchema.safeParse(cleanProfile);
            if (!parsed.success) {
              summary.profileError = formatZodIssue(parsed.error);
            } else {
              const cleanParsed = stripUndefined(parsed.data);
              if (Object.keys(cleanParsed).length > 0) {
                summary.profile = await profileService.updateProfile(cleanParsed);
              }
            }
          }
        }

        if (projects?.length) {
          for (let i = 0; i < projects.length; i++) {
            const parsed = projectCreateSchema.safeParse(projects[i]);
            if (!parsed.success) {
              summary.projects.errors.push({ index: i, error: formatZodIssue(parsed.error) });
              continue;
            }
            summary.projects.added.push(await projectsService.createProject(parsed.data));
          }
        }

        if (skills?.length) {
          for (let i = 0; i < skills.length; i++) {
            const parsed = skillCreateSchema.safeParse(skills[i]);
            if (!parsed.success) {
              summary.skills.errors.push({ index: i, error: formatZodIssue(parsed.error) });
              continue;
            }
            summary.skills.added.push(await skillsService.createSkill(parsed.data));
          }
        }

        if (experience?.length) {
          for (let i = 0; i < experience.length; i++) {
            const item = experience[i];
            const normalized = {
              ...item,
              intern_id:
                item.intern_id && item.intern_id.trim().length >= 2
                  ? item.intern_id.trim()
                  : slugifyInternId(item.company, item.role, item.period),
            };
            const parsed = experienceCreateSchema.safeParse(normalized);
            if (!parsed.success) {
              summary.experience.errors.push({ index: i, error: formatZodIssue(parsed.error) });
              continue;
            }
            summary.experience.added.push(await experienceService.createExperience(parsed.data));
          }
        }

        if (certificates?.length) {
          for (let i = 0; i < certificates.length; i++) {
            const parsed = certificateCreateSchema.safeParse(certificates[i]);
            if (!parsed.success) {
              summary.certificates.errors.push({ index: i, error: formatZodIssue(parsed.error) });
              continue;
            }
            summary.certificates.added.push(await certificatesService.createCertificate(parsed.data));
          }
        }

        const totalErrors =
          (summary.profileError ? 1 : 0) +
          summary.projects.errors.length +
          summary.skills.errors.length +
          summary.experience.errors.length +
          summary.certificates.errors.length;

        return jsonResult({
          success: totalErrors === 0,
          ...summary,
        });
      })
  );

  // =========================================================================
  // 9. RESOURCES
  // =========================================================================
  server.registerResource(
    'portfolio-summary',
    'portfolio://summary',
    {
      title: 'Portfolio Live Snapshot',
      description: 'Live JSON snapshot of profile, projects, experience, skills, and certificates.',
      mimeType: 'application/json',
    },
    async (uri) => {
      try {
        const profile = await profileService.getProfile();
        const projects = await projectsService.getAllProjects();
        const experience = await experienceService.getAllExperience();
        const skills = await skillsService.getAllSkills();
        const certificates = await certificatesService.getAllCertificates();

        return {
          contents: [
            {
              uri: uri.href,
              mimeType: 'application/json',
              text: JSON.stringify({ profile, projects, experience, skills, certificates }, null, 2),
            },
          ],
        };
      } catch (err) {
        const safeMessage = sanitizeToolError(
          err,
          '[MCP portfolio://summary]',
          'Failed to load portfolio summary'
        );
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: 'application/json',
              text: JSON.stringify({ success: false, error: safeMessage }, null, 2),
            },
          ],
        };
      }
    }
  );

  server.registerResource(
    'portfolio-schema',
    'portfolio://schema',
    {
      title: 'Portfolio Schema & Category Conventions',
      description: 'Recommended skill categories and field guidelines for adding portfolio data.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              skillCategories: RECOMMENDED_SKILL_CATEGORIES,
              skillLevels: ['Expert', 'Advanced', 'Proficient', 'Intermediate'],
              notes: {
                projects: 'Deduplicated automatically by github_url or title (case-insensitive).',
                skills: 'Deduplicated automatically by skill name (case-insensitive).',
                experience: 'intern_id is auto-generated from company + role + period if omitted.',
                certificates: 'Deduplicated automatically by credential_id or title + provider.',
              },
            },
            null,
            2
          ),
        },
      ],
    })
  );

  // =========================================================================
  // 10. PROMPTS
  // =========================================================================
  server.registerPrompt(
    'add-portfolio-details',
    {
      title: 'Add Portfolio Details From Chat',
      description: 'Extract structured projects, skills, experience, or certificates from user notes and save them immediately.',
      argsSchema: {
        notes: z.string().describe('Raw details, resume snippet, GitHub URL, or achievements to add to the portfolio'),
      },
    },
    async ({ notes }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: [
              'Please inspect my existing portfolio using `get_portfolio_overview` (or read `portfolio://schema`), then extract all structured details from the notes below and save them immediately using `sync_portfolio_batch` or the appropriate `add_*` / `update_*` tools.',
              'Use these skill categories where possible: ' + RECOMMENDED_SKILL_CATEGORIES.join(', ') + '.',
              '',
              'Notes:',
              notes,
            ].join('\n'),
          },
        },
      ],
    })
  );

  return server;
}
