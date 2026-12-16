import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import {
  adminLoginSchema,
  changePasswordSchema,
  profileUpdateSchema,
  projectCreateSchema,
  projectUpdateSchema,
  skillCreateSchema,
  skillUpdateSchema,
  experienceUpdateSchema,
  certificateCreateSchema,
  certificateUpdateSchema,
  contactMessageSchema,
  guestbookSchema,
} from '../src/lib/validation/schemas';
import {
  sanitizeExternalUrl,
  escapeXml,
  sanitizePlainText,
  parsePositiveIntId,
  getClientIp,
} from '../src/lib/security/sanitize';

describe('Validation Schemas', () => {
  describe('adminLoginSchema', () => {
    it('validates a correct email and password', () => {
      const res = adminLoginSchema.safeParse({
        email: 'iamsaran.ai@gmail.com',
        password: 'secure_password_123',
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.email).toBe('iamsaran.ai@gmail.com');
      }
    });

    it('rejects an invalid email format', () => {
      const res = adminLoginSchema.safeParse({
        email: 'not-an-email',
        password: 'password123',
      });
      expect(res.success).toBe(false);
    });

    it('rejects empty password and passwords exceeding 128 characters', () => {
      expect(
        adminLoginSchema.safeParse({
          email: 'iamsaran.ai@gmail.com',
          password: '',
        }).success
      ).toBe(false);

      expect(
        adminLoginSchema.safeParse({
          email: 'iamsaran.ai@gmail.com',
          password: 'x'.repeat(129),
        }).success
      ).toBe(false);
    });
  });

  describe('changePasswordSchema', () => {
    it('accepts valid currentPassword and newPassword >= 8 characters', () => {
      const res = changePasswordSchema.safeParse({
        currentPassword: 'OldPassword1!',
        newPassword: 'StrongPassword1!',
      });
      expect(res.success).toBe(true);
    });

    it('rejects missing or empty currentPassword', () => {
      expect(changePasswordSchema.safeParse({ newPassword: 'StrongPassword1!' }).success).toBe(false);
      expect(
        changePasswordSchema.safeParse({
          currentPassword: '',
          newPassword: 'StrongPassword1!',
        }).success
      ).toBe(false);
    });

    it('rejects newPassword < 8 characters or > 128 characters', () => {
      expect(
        changePasswordSchema.safeParse({
          currentPassword: 'OldPassword1!',
          newPassword: 'short',
        }).success
      ).toBe(false);

      expect(
        changePasswordSchema.safeParse({
          currentPassword: 'OldPassword1!',
          newPassword: 'a'.repeat(129),
        }).success
      ).toBe(false);
    });
  });

  describe('projectCreateSchema & URL protocol safety', () => {
    it('validates project payload and normalizes string tech stack', () => {
      const res = projectCreateSchema.safeParse({
        title: 'arthaX Terminal',
        description: 'Personal Wealth Platform',
        tech_stack: 'Next.js 16, TypeScript, Neon PostgreSQL',
        github_url: 'https://github.com/technosaran/arthax',
        live_url: 'https://arthax.vercel.app',
        highlights: ['Engineered secure PostgreSQL schemas', 'Designed dark UI'],
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.tech_stack).toEqual(['Next.js 16', 'TypeScript', 'Neon PostgreSQL']);
        expect(res.data.highlights.length).toBe(2);
      }
    });

    it('rejects javascript:, data:, and vbscript: URLs on projects and profiles', () => {
      expect(
        projectCreateSchema.safeParse({
          title: 'Unsafe Project',
          description: 'Testing unsafe protocol rejection',
          github_url: 'javascript:alert(1)',
        }).success
      ).toBe(false);

      expect(
        projectCreateSchema.safeParse({
          title: 'Unsafe Project',
          description: 'Testing unsafe data URL rejection',
          live_url: 'data:text/html,<script>alert(1)</script>',
        }).success
      ).toBe(false);

      expect(
        profileUpdateSchema.safeParse({
          website_url: 'javascript:alert(document.cookie)',
        }).success
      ).toBe(false);
    });

    it('rejects empty project title and arrays exceeding 50 items', () => {
      expect(
        projectCreateSchema.safeParse({
          title: ' ',
          description: 'Valid description text here',
        }).success
      ).toBe(false);

      expect(
        projectCreateSchema.safeParse({
          title: 'Too Many Tags',
          description: 'Valid description text here',
          tech_stack: Array.from({ length: 51 }, (_, i) => `Tech${i}`),
        }).success
      ).toBe(false);
    });
  });

  describe('skillCreateSchema', () => {
    it('accepts valid skill and defaults level to Proficient', () => {
      const res = skillCreateSchema.safeParse({
        name: 'Java 21',
        category: 'Programming Languages',
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.level).toBe('Proficient');
      }
    });
  });

  describe('certificateCreateSchema', () => {
    it('accepts valid certificate credentials', () => {
      const res = certificateCreateSchema.safeParse({
        credential_id: 'ORACLE-OCI-DS',
        title: 'Oracle Cloud Infrastructure Certified Data Science Professional',
        provider: 'Oracle University',
        issue_date: '2025',
      });
      expect(res.success).toBe(true);
    });

    it('handles empty or whitespace URL strings gracefully by converting to null', () => {
      const res = certificateCreateSchema.safeParse({
        title: 'Java Certification',
        provider: 'Infosys',
        url: '   ',
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.url).toBeNull();
      }
    });

    it('rejects javascript: certificate URLs', () => {
      const res = certificateCreateSchema.safeParse({
        title: 'Java Certification',
        provider: 'Infosys',
        url: 'javascript:alert(1)',
      });
      expect(res.success).toBe(false);
    });
  });

  describe('partial update schemas preserve omitted fields', () => {
    it('does not inject default arrays or levels when fields are omitted', () => {
      const projRes = projectUpdateSchema.safeParse({ title: 'Renamed Project' });
      expect(projRes.success).toBe(true);
      if (projRes.success) {
        expect(projRes.data).toEqual({ title: 'Renamed Project' });
        expect('tech_stack' in projRes.data).toBe(false);
        expect('highlights' in projRes.data).toBe(false);
      }

      const skillRes = skillUpdateSchema.safeParse({ name: 'TypeScript 5' });
      expect(skillRes.success).toBe(true);
      if (skillRes.success) {
        expect(skillRes.data).toEqual({ name: 'TypeScript 5' });
        expect('level' in skillRes.data).toBe(false);
      }

      const expRes = experienceUpdateSchema.safeParse({ role: 'Senior Intern' });
      expect(expRes.success).toBe(true);
      if (expRes.success) {
        expect(expRes.data).toEqual({ role: 'Senior Intern' });
        expect('description' in expRes.data).toBe(false);
      }

      const certRes = certificateUpdateSchema.safeParse({ title: 'Updated Cert', credential_id: '  ' });
      expect(certRes.success).toBe(true);
      if (certRes.success) {
        expect(certRes.data).toEqual({ title: 'Updated Cert', credential_id: null });
      }
    });
  });

  describe('contactMessageSchema & guestbookSchema', () => {
    it('accepts valid contact submission and normalizes empty email to null', () => {
      const res = contactMessageSchema.safeParse({
        name: 'Recruiter Name',
        email: '',
        topic: 'Engineering Role',
        message: 'Would love to connect about an AI engineering internship.',
        company_website: '',
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.email).toBeNull();
      }

      const wsRes = contactMessageSchema.safeParse({
        name: 'Recruiter Name',
        email: '   ',
        message: 'Would love to connect about an AI engineering internship.',
      });
      expect(wsRes.success).toBe(true);
      if (wsRes.success) {
        expect(wsRes.data.email).toBeNull();
      }
      expect(guestbookSchema).toBe(contactMessageSchema);
    });

    it('rejects tripped honeypot field and oversized messages', () => {
      expect(
        contactMessageSchema.safeParse({
          name: 'Bot',
          email: 'bot@spam.example',
          message: 'Buy cheap links now!',
          company_website: 'https://spam.example',
        }).success
      ).toBe(false);

      expect(
        contactMessageSchema.safeParse({
          name: 'Visitor',
          message: 'a'.repeat(1001),
        }).success
      ).toBe(false);
    });
  });
});

describe('Security Sanitization Helpers', () => {
  it('parsePositiveIntId accepts valid INT4 positive integers and rejects invalid formats', () => {
    expect(parsePositiveIntId('1')).toBe(1);
    expect(parsePositiveIntId('2147483647')).toBe(2147483647);
    expect(parsePositiveIntId('0')).toBeNull();
    expect(parsePositiveIntId('-5')).toBeNull();
    expect(parsePositiveIntId('12abc')).toBeNull();
    expect(parsePositiveIntId('1.5')).toBeNull();
    expect(parsePositiveIntId(' 5')).toBeNull();
    expect(parsePositiveIntId('2147483648')).toBeNull();
  });

  it('sanitizeExternalUrl allows http(s) and single-slash relative paths while rejecting dangerous protocols', () => {
    expect(sanitizeExternalUrl('  https://technosaran.me/projects  ')).toBe('https://technosaran.me/projects');
    expect(sanitizeExternalUrl('http://localhost:3000')).toBe('http://localhost:3000');
    expect(sanitizeExternalUrl('/privacy')).toBe('/privacy');
    expect(sanitizeExternalUrl('//evil.example')).toBeNull();
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('JAVASCRIPT:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeExternalUrl('vbscript:msgbox(1)')).toBeNull();
    expect(sanitizeExternalUrl('   ')).toBeNull();
    expect(sanitizeExternalUrl(null)).toBeNull();
  });

  it('escapeXml escapes all 5 XML characters', () => {
    expect(escapeXml(`<script attr="a" single='b'>&</script>`)).toBe(
      '&lt;script attr=&quot;a&quot; single=&#39;b&#39;&gt;&amp;&lt;/script&gt;'
    );
  });

  it('sanitizePlainText strips control chars and HTML tags while preserving newlines/tabs and capping length', () => {
    const cleaned = sanitizePlainText("  Hello\0\x07 <b>world</b>\nNext\tline <script>alert(1)</script>  ", 100);
    expect(cleaned).toBe('Hello world\nNext\tline alert(1)');
    expect(sanitizePlainText('a'.repeat(50), 10)).toBe('a'.repeat(10));
  });

  it('getClientIp prefers x-vercel-forwarded-for, then x-real-ip, then last x-forwarded-for entry', () => {
    const req1 = new NextRequest('https://technosaran.me', {
      headers: {
        'x-vercel-forwarded-for': '198.51.100.10',
        'x-real-ip': '203.0.113.1',
        'x-forwarded-for': '1.2.3.4, 5.6.7.8',
      },
    });
    expect(getClientIp(req1)).toBe('198.51.100.10');

    const req2 = new NextRequest('https://technosaran.me', {
      headers: {
        'x-forwarded-for': 'spoofed.ip, 203.0.113.42',
      },
    });
    expect(getClientIp(req2)).toBe('203.0.113.42');

    const req3 = new NextRequest('https://technosaran.me');
    expect(getClientIp(req3)).toBe('unknown');
  });
});
