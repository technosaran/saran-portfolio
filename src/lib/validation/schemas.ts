import { z } from 'zod';

// Helper: Validates that a URL is strictly http: or https: and within a reasonable length
export const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(500, 'URL cannot exceed 500 characters')
  .url('Invalid URL format')
  .refine((val) => {
    try {
      const u = new URL(val);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL must use http or https protocol');

// Helper: Transforms comma- or newline-delimited strings or arrays into a clean bounded string array
const baseStringArraySchema = z.union([
  z
    .array(z.string().trim().min(1).max(500, 'List item cannot exceed 500 characters'))
    .max(50, 'Cannot exceed 50 items'),
  z
    .string()
    .max(10000, 'Input list cannot exceed 10000 characters')
    .transform((val) =>
      val
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
    .pipe(
      z
        .array(z.string().trim().min(1).max(500, 'List item cannot exceed 500 characters'))
        .max(50, 'Cannot exceed 50 items')
    ),
]);

export const stringArraySchema = baseStringArraySchema.default([]);
export const optionalStringArraySchema = baseStringArraySchema.optional();

// Helper: Safely handles optional URL strings (converting empty/whitespace strings to null while preserving undefined)
export const optionalUrlSchema = z.preprocess(
  (val) => {
    if (val === undefined) {
      return undefined;
    }
    if (val === null || (typeof val === 'string' && val.trim() === '')) {
      return null;
    }
    return typeof val === 'string' ? val.trim() : val;
  },
  safeHttpUrlSchema.nullable().optional()
);

// Helper: Safely handles optional nullable text strings (converting empty/whitespace strings to null while preserving undefined)
function optionalNullableTextSchema(maxLength: number, errorMessage: string) {
  return z.preprocess(
    (val) => {
      if (val === undefined) {
        return undefined;
      }
      if (val === null || (typeof val === 'string' && val.trim() === '')) {
        return null;
      }
      return typeof val === 'string' ? val.trim() : val;
    },
    z.string().trim().max(maxLength, errorMessage).nullable().optional()
  );
}

// 1. Admin Authentication Schemas
export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Invalid email address format')
    .max(254, 'Email cannot exceed 254 characters'),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(128, 'Password cannot exceed 128 characters'),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Current password is required')
    .max(128, 'Password cannot exceed 128 characters'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long')
    .max(128, 'Password cannot exceed 128 characters'),
});

// 2. Profile Schemas
export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required').max(120, 'Full name cannot exceed 120 characters').optional(),
  title: z.string().trim().min(2, 'Title is required').max(160, 'Title cannot exceed 160 characters').optional(),
  headline: z.string().trim().min(2, 'Headline is required').max(300, 'Headline cannot exceed 300 characters').optional(),
  bio: z.string().trim().min(10, 'Bio must be at least 10 characters').max(4000, 'Bio cannot exceed 4000 characters').optional(),
  email: z.string().trim().email('Invalid email address').max(254, 'Email cannot exceed 254 characters').optional(),
  phone: z.string().trim().min(5, 'Invalid phone number').max(100, 'Phone number cannot exceed 100 characters').optional(),
  location: z.string().trim().min(2, 'Location is required').max(160, 'Location cannot exceed 160 characters').optional(),
  college: z.string().trim().min(2, 'College is required').max(200, 'College cannot exceed 200 characters').optional(),
  degree: z.string().trim().min(2, 'Degree is required').max(200, 'Degree cannot exceed 200 characters').optional(),
  graduation_year: z
    .string()
    .trim()
    .min(4, 'Graduation year is required')
    .max(100, 'Graduation year cannot exceed 100 characters')
    .optional(),
  github_url: safeHttpUrlSchema.optional(),
  linkedin_url: safeHttpUrlSchema.optional(),
  website_url: safeHttpUrlSchema.optional(),
  leetcode_url: optionalUrlSchema,
});

// 3. Project Schemas
export const projectCreateSchema = z.object({
  title: z.string().trim().min(2, 'Project title is required').max(160, 'Project title cannot exceed 160 characters'),
  description: z
    .string()
    .trim()
    .min(5, 'Project description is required')
    .max(4000, 'Project description cannot exceed 4000 characters'),
  tech_stack: stringArraySchema,
  github_url: optionalUrlSchema,
  live_url: optionalUrlSchema,
  highlights: stringArraySchema,
});

export const projectUpdateSchema = z.object({
  title: projectCreateSchema.shape.title.optional(),
  description: projectCreateSchema.shape.description.optional(),
  tech_stack: optionalStringArraySchema,
  github_url: optionalUrlSchema,
  live_url: optionalUrlSchema,
  highlights: optionalStringArraySchema,
});

// 4. Skill Schemas
export const skillCreateSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required').max(100, 'Skill name cannot exceed 100 characters'),
  category: z.string().trim().min(2, 'Category is required').max(100, 'Category cannot exceed 100 characters'),
  level: z.string().trim().max(100, 'Level cannot exceed 100 characters').default('Proficient'),
});

export const skillUpdateSchema = z.object({
  name: skillCreateSchema.shape.name.optional(),
  category: skillCreateSchema.shape.category.optional(),
  level: z.string().trim().min(1, 'Level cannot be empty').max(100, 'Level cannot exceed 100 characters').optional(),
});

// 5. Experience Schemas
export const experienceCreateSchema = z.object({
  intern_id: z.string().trim().min(2, 'Internship ID is required').max(100, 'Internship ID cannot exceed 100 characters'),
  role: z.string().trim().min(2, 'Role title is required').max(160, 'Role title cannot exceed 160 characters'),
  company: z.string().trim().min(2, 'Company name is required').max(160, 'Company name cannot exceed 160 characters'),
  period: z.string().trim().min(2, 'Period is required').max(100, 'Period cannot exceed 100 characters'),
  location: optionalNullableTextSchema(160, 'Location cannot exceed 160 characters'),
  description: stringArraySchema,
});

export const experienceUpdateSchema = z.object({
  intern_id: experienceCreateSchema.shape.intern_id.optional(),
  role: experienceCreateSchema.shape.role.optional(),
  company: experienceCreateSchema.shape.company.optional(),
  period: experienceCreateSchema.shape.period.optional(),
  location: optionalNullableTextSchema(160, 'Location cannot exceed 160 characters'),
  description: optionalStringArraySchema,
});

// 6. Certificate Schemas
export const certificateCreateSchema = z.object({
  credential_id: optionalNullableTextSchema(150, 'Credential ID cannot exceed 150 characters'),
  title: z.string().trim().min(2, 'Certificate title is required').max(240, 'Certificate title cannot exceed 240 characters'),
  provider: z.string().trim().min(2, 'Provider name is required').max(160, 'Provider name cannot exceed 160 characters'),
  issue_date: optionalNullableTextSchema(100, 'Issue date cannot exceed 100 characters'),
  url: optionalUrlSchema,
});

export const certificateUpdateSchema = certificateCreateSchema.partial();

// 7. Contact / Guestbook Message Schema
export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  email: z.preprocess(
    (v) => (v === undefined || v === null || (typeof v === 'string' && v.trim() === '') ? null : v),
    z
      .string()
      .trim()
      .email('Invalid email address')
      .max(254, 'Email cannot exceed 254 characters')
      .nullable()
      .optional()
  ),
  topic: z.string().trim().max(120, 'Topic cannot exceed 120 characters').optional(),
  message: z
    .string()
    .trim()
    .min(5, 'Message must be at least 5 characters')
    .max(1000, 'Message cannot exceed 1000 characters'),
  company_website: z.string().max(0, 'Invalid submission').optional(),
});

export const guestbookSchema = contactMessageSchema;
