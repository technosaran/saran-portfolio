import { NextRequest } from 'next/server';
import { requireAdminAuth } from '@/lib/security/guards';
import { profileService } from '@/services/profile.service';
import { projectsService } from '@/services/projects.service';
import { experienceService } from '@/services/experience.service';
import { skillsService } from '@/services/skills.service';
import { certificatesService } from '@/services/certificates.service';
import { messagesService } from '@/services/messages.service';
import { noStoreJson, withNoStore } from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth.authorized) {
    return withNoStore(auth.response);
  }

  try {
    // Query sequentially to reuse 1 pooled connection instead of saturating Neon's serverless pool limit
    const profile = await profileService.getProfile();
    const projects = await projectsService.getAllProjects();
    const experience = await experienceService.getAllExperience();
    const skills = await skillsService.getAllSkills();
    const certificates = await certificatesService.getAllCertificates();
    const messages = await messagesService.getAllMessages();

    return noStoreJson({
      success: true,
      data: {
        profile,
        projects,
        experience,
        skills,
        certificates,
        messages,
      },
    });
  } catch (err: unknown) {
    console.error('[ADMIN DATA API ERROR]', err);
    return noStoreJson({ success: false, error: 'Database error fetching admin data' }, 500);
  }
}
