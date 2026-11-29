import { NextRequest } from 'next/server';
import { requireAdminAuth } from '@/lib/security/guards';
import { profileService } from '@/services/profile.service';
import { projectsService } from '@/services/projects.service';
import { experienceService } from '@/services/experience.service';
import { skillsService } from '@/services/skills.service';
import { certificatesService } from '@/services/certificates.service';
import { noStoreJson, withNoStore } from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth.authorized) {
    return withNoStore(auth.response);
  }

  try {
    const [profile, projects, experience, skills, certificates] = await Promise.all([
      profileService.getProfile(),
      projectsService.getAllProjects(),
      experienceService.getAllExperience(),
      skillsService.getAllSkills(),
      certificatesService.getAllCertificates(),
    ]);

    return noStoreJson({
      success: true,
      data: {
        profile,
        projects,
        experience,
        skills,
        certificates,
      },
    });
  } catch (err: unknown) {
    console.error('[ADMIN DATA API ERROR]', err);
    return noStoreJson({ success: false, error: 'Database error fetching admin data' }, 500);
  }
}
