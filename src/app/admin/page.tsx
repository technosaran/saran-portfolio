'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  User,
  Layers,
  Briefcase,
  Code2,
  Award,
  Mail,
  Lock,
  LogOut,
  ExternalLink,
  Plus,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Pencil,
  X,
  RefreshCw,
  Search,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Profile, Project, Experience, Skill, Certificate, GuestbookMessage } from '@/lib/neon/db';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  ADMIN_SECONDARY_BTN_CLASS,
  InlineDeleteButton,
} from '@/components/admin/AdminUi';
import { McpConnectCard } from '@/components/admin/McpConnectCard';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'certificates'
  | 'messages'
  | 'settings';

interface ProjectFormState {
  title: string;
  description: string;
  tech_stack: string;
  github_url: string;
  live_url: string;
  highlights: string;
}

interface ExpFormState {
  intern_id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
}

interface CertFormState {
  credential_id: string;
  title: string;
  provider: string;
  issue_date: string;
  url: string;
}

const EMPTY_PROJECT: ProjectFormState = {
  title: '',
  description: '',
  tech_stack: '',
  github_url: '',
  live_url: '',
  highlights: '',
};

const EMPTY_EXP: ExpFormState = {
  intern_id: '',
  role: '',
  company: '',
  period: '',
  location: '',
  description: '',
};

const EMPTY_CERT: CertFormState = {
  credential_id: '',
  title: '',
  provider: '',
  issue_date: '2025',
  url: '',
};

const SKILL_CATEGORIES = [
  'Programming Languages',
  'Web & Backend Frameworks',
  'AI/ML & Cloud',
  'Cloud & DevOps',
  'Databases & Developer Tools',
  'Core CS Fundamentals',
];

const SKILL_LEVELS = ['Advanced', 'Proficient', 'Intermediate'];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);

  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Collapsible add/edit drawers & inline filters
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState<ProjectFormState>(EMPTY_PROJECT);
  const [editingProject, setEditingProject] = useState<(ProjectFormState & { id: number }) | null>(null);

  const [showAddExp, setShowAddExp] = useState(false);
  const [newExp, setNewExp] = useState<ExpFormState>(EMPTY_EXP);
  const [editingExp, setEditingExp] = useState<(ExpFormState & { id: number }) | null>(null);

  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Programming Languages',
    level: 'Proficient',
  });
  const [editingSkill, setEditingSkill] = useState<{
    id: number;
    name: string;
    category: string;
    level: string;
  } | null>(null);
  const [skillFilter, setSkillFilter] = useState('');

  const [showAddCert, setShowAddCert] = useState(false);
  const [newCert, setNewCert] = useState<CertFormState>(EMPTY_CERT);
  const [editingCert, setEditingCert] = useState<(CertFormState & { id: number }) | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const broadcastRealtimeUpdate = useCallback(() => {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        const bc = new BroadcastChannel('portfolio_realtime_channel');
        bc.postMessage({ type: 'portfolio_updated', timestamp: Date.now() });
        bc.close();
      } catch {
        // ignore BroadcastChannel unavailability
      }
    }
  }, []);

  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback(
    (type: 'success' | 'error', text: string) => {
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current);
      }
      setStatusMsg({ type, text });
      statusTimerRef.current = setTimeout(() => {
        statusTimerRef.current = null;
        setStatusMsg(null);
      }, 4000);
      if (type === 'success') {
        broadcastRealtimeUpdate();
      }
    },
    [broadcastRealtimeUpdate]
  );

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const activeTabRef = useRef<AdminTab>(activeTab);
  const lastAdminSyncAtRef = useRef<number>(0);
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const loadData = useCallback(
    async (silent = false, options?: { preserveProfile?: boolean }) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        const res = await fetch(`/api/admin/data?t=${Date.now()}`, { cache: 'no-store' });
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        const json = await res.json().catch(() => ({}));
        lastAdminSyncAtRef.current = Date.now();
        if (res.ok && json.success && json.data) {
          if (json.data.profile && !options?.preserveProfile) {
            setProfile(json.data.profile);
          }
          if (Array.isArray(json.data.projects)) setProjects(json.data.projects);
          if (Array.isArray(json.data.experience)) setExperience(json.data.experience);
          if (Array.isArray(json.data.skills)) setSkills(json.data.skills);
          if (Array.isArray(json.data.certificates)) setCertificates(json.data.certificates);
          if (Array.isArray(json.data.messages)) setMessages(json.data.messages);
        } else {
          notify('error', json.error || 'Failed to load portfolio data');
        }
      } catch {
        notify('error', 'Failed to load portfolio data');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [notify, router]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowAddProject(false);
        setEditingProject(null);
        setShowAddExp(false);
        setEditingExp(null);
        setEditingSkill(null);
        setShowAddCert(false);
        setEditingCert(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!adminEmail) return;

    let bc: BroadcastChannel | null = null;
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;
    let hasConnectedOnce = false;
    let reconnectAttempts = 0;
    const MAX_RECONNECT_ATTEMPTS = 5;

    const triggerBackgroundRefresh = () => {
      void loadData(true, { preserveProfile: activeTabRef.current === 'profile' });
    };

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        bc = new BroadcastChannel('portfolio_realtime_channel');
        bc.onmessage = (event) => {
          if (event.data?.type === 'portfolio_updated') {
            triggerBackgroundRefresh();
          }
        };
      } catch {
        // ignore
      }
    }

    const connectSse = () => {
      if (disposed || typeof EventSource === 'undefined') return;
      try {
        eventSource = new EventSource('/api/portfolio/stream');
        eventSource.onopen = () => {
          reconnectAttempts = 0;
          if (hasConnectedOnce) {
            triggerBackgroundRefresh();
          }
          hasConnectedOnce = true;
        };
        eventSource.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.type === 'update') {
              triggerBackgroundRefresh();
            }
          } catch {
            // ignore parse errors
          }
        };
        eventSource.onerror = () => {
          if (eventSource && eventSource.readyState === EventSource.CLOSED && !disposed) {
            eventSource.close();
            eventSource = null;
            if (!reconnectTimer && reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
              reconnectAttempts += 1;
              const delayMs = Math.min(30_000, 3_000 * reconnectAttempts);
              reconnectTimer = setTimeout(() => {
                reconnectTimer = null;
                connectSse();
              }, delayMs);
            }
          }
        };
      } catch {
        // ignore SSE initialization errors
      }
    };

    connectSse();

    const triggerThrottledRefresh = () => {
      if (Date.now() - lastAdminSyncAtRef.current >= 15_000) {
        triggerBackgroundRefresh();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerThrottledRefresh();
      }
    };
    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', triggerThrottledRefresh);

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      eventSource?.close();
      bc?.close();
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', triggerThrottledRefresh);
    };
  }, [adminEmail, loadData]);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const res = await fetch('/api/admin/me');
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.authenticated) {
          setAdminEmail(data.email);
          loadData();
        } else {
          router.push('/admin/login');
        }
      } catch {
        router.push('/admin/login');
      }
    };
    verifyAuth();
  }, [router, loadData]);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // Proceed to login page even if logout request fails
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const adminRequest = useCallback(
    async (
      url: string,
      options: { method: 'POST' | 'PUT' | 'DELETE'; body?: unknown }
    ): Promise<{ ok: boolean; data: Record<string, unknown> }> => {
      const res = await fetch(url, {
        method: options.method,
        ...(options.body !== undefined
          ? {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(options.body),
            }
          : {}),
      });
      if (res.status === 401) {
        router.push('/admin/login');
        return { ok: false, data: { error: 'Session expired. Please sign in again.' } };
      }
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      return { ok: res.ok && Boolean(data.success), data };
    },
    [router]
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { ok, data } = await adminRequest('/api/admin/profile', {
        method: 'PUT',
        body: profile,
      });
      if (ok) {
        if (data.profile && typeof data.profile === 'object') {
          setProfile(data.profile as Partial<Profile>);
        }
        notify('success', 'Profile saved.');
      } else {
        notify('error', String(data.error || 'Failed to update profile'));
      }
    } catch {
      notify('error', 'Network error while saving profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title.trim() || newProject.description.trim().length < 5) {
      notify('error', 'Project title and description (min 5 chars) are required');
      return;
    }
    setSaving(true);
    try {
      const { ok, data } = await adminRequest('/api/admin/projects', {
        method: 'POST',
        body: {
          title: newProject.title.trim(),
          description: newProject.description.trim(),
          tech_stack: newProject.tech_stack.split(',').map((s) => s.trim()).filter(Boolean),
          github_url: newProject.github_url.trim() || null,
          live_url: newProject.live_url.trim() || null,
          highlights: newProject.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
        },
      });
      if (ok) {
        notify('success', 'Project added.');
        setNewProject(EMPTY_PROJECT);
        setShowAddProject(false);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to add project'));
      }
    } catch {
      notify('error', 'Error adding project');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.trim() || editingProject.description.trim().length < 5) {
      notify('error', 'Project title and description (min 5 chars) are required');
      return;
    }
    setSaving(true);
    try {
      const { ok, data } = await adminRequest(`/api/admin/projects/${editingProject.id}`, {
        method: 'PUT',
        body: {
          title: editingProject.title.trim(),
          description: editingProject.description.trim(),
          tech_stack: editingProject.tech_stack.split(',').map((s) => s.trim()).filter(Boolean),
          github_url: editingProject.github_url.trim() || null,
          live_url: editingProject.live_url.trim() || null,
          highlights: editingProject.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
        },
      });
      if (ok) {
        notify('success', 'Project updated.');
        setEditingProject(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to update project'));
      }
    } catch {
      notify('error', 'Error updating project');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    try {
      const { ok, data } = await adminRequest(`/api/admin/projects/${id}`, { method: 'DELETE' });
      if (ok) {
        notify('success', 'Project deleted.');
        if (editingProject?.id === id) setEditingProject(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to delete project'));
      }
    } catch {
      notify('error', 'Failed to delete project');
    }
  };

  const handleAddExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExp.role.trim() || !newExp.company.trim() || !newExp.period.trim()) {
      notify('error', 'Role, company, and period are required');
      return;
    }
    setSaving(true);
    try {
      const fallbackId = `exp-${Math.random().toString(36).slice(2, 8)}`;
      const { ok, data } = await adminRequest('/api/admin/experience', {
        method: 'POST',
        body: {
          intern_id: newExp.intern_id.trim() || fallbackId,
          role: newExp.role.trim(),
          company: newExp.company.trim(),
          period: newExp.period.trim(),
          location: newExp.location.trim() || 'Remote',
          description: newExp.description.split('\n').map((s) => s.trim()).filter(Boolean),
        },
      });
      if (ok) {
        notify('success', 'Experience added.');
        setNewExp(EMPTY_EXP);
        setShowAddExp(false);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to add experience'));
      }
    } catch {
      notify('error', 'Error adding experience');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp || !editingExp.role.trim() || !editingExp.company.trim() || !editingExp.period.trim()) {
      notify('error', 'Role, company, and period are required');
      return;
    }
    setSaving(true);
    try {
      const { ok, data } = await adminRequest(`/api/admin/experience/${editingExp.id}`, {
        method: 'PUT',
        body: {
          intern_id: editingExp.intern_id.trim() || `exp-${editingExp.id}`,
          role: editingExp.role.trim(),
          company: editingExp.company.trim(),
          period: editingExp.period.trim(),
          location: editingExp.location.trim() || 'Remote',
          description: editingExp.description.split('\n').map((s) => s.trim()).filter(Boolean),
        },
      });
      if (ok) {
        notify('success', 'Experience updated.');
        setEditingExp(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to update experience'));
      }
    } catch {
      notify('error', 'Error updating experience');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExp = async (id: number) => {
    try {
      const { ok, data } = await adminRequest(`/api/admin/experience/${id}`, { method: 'DELETE' });
      if (ok) {
        notify('success', 'Experience deleted.');
        if (editingExp?.id === id) setEditingExp(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to delete experience'));
      }
    } catch {
      notify('error', 'Failed to delete experience');
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name.trim()) {
      notify('error', 'Skill name is required');
      return;
    }
    setSaving(true);
    try {
      const { ok, data } = await adminRequest('/api/admin/skills', {
        method: 'POST',
        body: {
          name: newSkill.name.trim(),
          category: newSkill.category,
          level: newSkill.level,
        },
      });
      if (ok) {
        notify('success', `Skill "${newSkill.name.trim()}" added.`);
        setNewSkill({ ...newSkill, name: '' });
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to add skill'));
      }
    } catch {
      notify('error', 'Failed to add skill');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill || !editingSkill.name.trim()) {
      notify('error', 'Skill name is required');
      return;
    }
    setSaving(true);
    try {
      const { ok, data } = await adminRequest(`/api/admin/skills/${editingSkill.id}`, {
        method: 'PUT',
        body: {
          name: editingSkill.name.trim(),
          category: editingSkill.category,
          level: editingSkill.level,
        },
      });
      if (ok) {
        notify('success', `Skill "${editingSkill.name.trim()}" updated.`);
        setEditingSkill(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to update skill'));
      }
    } catch {
      notify('error', 'Failed to update skill');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = async (id: number) => {
    try {
      const { ok, data } = await adminRequest(`/api/admin/skills/${id}`, { method: 'DELETE' });
      if (ok) {
        notify('success', 'Skill removed.');
        if (editingSkill?.id === id) setEditingSkill(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to delete skill'));
      }
    } catch {
      notify('error', 'Failed to delete skill');
    }
  };

  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.title.trim() || !newCert.provider.trim()) {
      notify('error', 'Certificate title and provider are required');
      return;
    }
    setSaving(true);
    try {
      const { ok, data } = await adminRequest('/api/admin/certificates', {
        method: 'POST',
        body: {
          credential_id: newCert.credential_id.trim() || null,
          title: newCert.title.trim(),
          provider: newCert.provider.trim(),
          issue_date: newCert.issue_date.trim() || null,
          url: newCert.url.trim() || null,
        },
      });
      if (ok) {
        notify('success', 'Certificate added.');
        setNewCert(EMPTY_CERT);
        setShowAddCert(false);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to add certificate'));
      }
    } catch {
      notify('error', 'Failed to add certificate');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert || !editingCert.title.trim() || !editingCert.provider.trim()) {
      notify('error', 'Certificate title and provider are required');
      return;
    }
    setSaving(true);
    try {
      const { ok, data } = await adminRequest(`/api/admin/certificates/${editingCert.id}`, {
        method: 'PUT',
        body: {
          credential_id: editingCert.credential_id.trim() || null,
          title: editingCert.title.trim(),
          provider: editingCert.provider.trim(),
          issue_date: editingCert.issue_date.trim() || null,
          url: editingCert.url.trim() || null,
        },
      });
      if (ok) {
        notify('success', 'Certificate updated.');
        setEditingCert(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to update certificate'));
      }
    } catch {
      notify('error', 'Error updating certificate');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCert = async (id: number) => {
    try {
      const { ok, data } = await adminRequest(`/api/admin/certificates/${id}`, { method: 'DELETE' });
      if (ok) {
        notify('success', 'Certificate deleted.');
        if (editingCert?.id === id) setEditingCert(null);
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to delete certificate'));
      }
    } catch {
      notify('error', 'Failed to delete certificate');
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      const { ok, data } = await adminRequest(`/api/admin/messages/${id}`, { method: 'DELETE' });
      if (ok) {
        notify('success', 'Message deleted.');
        loadData(true);
      } else {
        notify('error', String(data.error || 'Failed to delete message'));
      }
    } catch {
      notify('error', 'Failed to delete message');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      notify('error', 'Current password is required');
      return;
    }
    if (newPassword.length < 8) {
      notify('error', 'New password must be at least 8 characters');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setCurrentPassword('');
        setNewPassword('');
        notify('success', data.message || 'Password updated. Redirecting...');
        router.push('/admin/login');
        router.refresh();
      } else {
        notify('error', data.error || 'Failed to update password');
      }
    } catch {
      notify('error', 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  const filteredSkills = useMemo(() => {
    const q = skillFilter.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    );
  }, [skills, skillFilter]);

  const navItems: { id: AdminTab; label: string; count?: number; icon: typeof User }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'projects', label: 'Projects', count: projects.length, icon: Layers },
    { id: 'experience', label: 'Experience', count: experience.length, icon: Briefcase },
    { id: 'skills', label: 'Skills', count: skills.length, icon: Code2 },
    { id: 'certificates', label: 'Certificates', count: certificates.length, icon: Award },
    { id: 'messages', label: 'Inbox', count: messages.length, icon: Mail },
    { id: 'settings', label: 'Security', icon: Lock },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0c10] flex items-center justify-center text-zinc-200">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
          <p className="text-xs text-zinc-400">Loading admin workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0c10] text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-100">
      {/* Top Bar */}
      <header className="fixed top-0 inset-x-0 z-40 border-b border-[#1e222d] bg-[#0b0c10]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm font-semibold tracking-tight text-zinc-100 truncate">
              Saran R · Admin
            </span>
            {adminEmail && (
              <span className="hidden sm:inline-block text-xs text-zinc-500 truncate">
                {adminEmail}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className={ADMIN_SECONDARY_BTN_CLASS}
              title="Refresh data from Neon"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={ADMIN_SECONDARY_BTN_CLASS}
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-medium text-rose-300 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {statusMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm"
        >
          <div
            className={`rounded-md border px-4 py-2.5 shadow-xl flex items-center gap-2 text-xs font-medium ${
              statusMsg.type === 'success'
                ? 'border-emerald-500/35 bg-[#0d1915] text-emerald-200'
                : 'border-rose-500/35 bg-[#1b1012] text-rose-200'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        </div>
      )}

      {/* Workspace */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-20 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-[210px_1fr] gap-8 items-start">
          {/* Navigation Sidebar (horizontal on mobile, vertical sticky on desktop) */}
          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 lg:sticky lg:top-20"
          >
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#171b24] text-zinc-100 border border-[#282e3d]'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-[#111319] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
                    <span>{tab.label}</span>
                  </span>
                  {typeof tab.count === 'number' && (
                    <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Main Content Panel */}
          <main className="min-w-0 space-y-6">
            {/* 0. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-semibold text-zinc-100">Dashboard Overview</h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Quick access to portfolio sections and recent visitor inquiries.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { label: 'Projects', count: projects.length, tab: 'projects' as AdminTab },
                    { label: 'Experience', count: experience.length, tab: 'experience' as AdminTab },
                    { label: 'Skills', count: skills.length, tab: 'skills' as AdminTab },
                    { label: 'Certificates', count: certificates.length, tab: 'certificates' as AdminTab },
                    { label: 'Messages', count: messages.length, tab: 'messages' as AdminTab },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className={`${ADMIN_CARD_CLASS} p-4 text-left hover:border-[#2e3547] transition-colors cursor-pointer`}
                    >
                      <div className="text-2xl font-semibold font-mono text-zinc-100 tabular-nums">
                        {stat.count}
                      </div>
                      <div className="text-xs text-zinc-400 mt-1">{stat.label}</div>
                    </button>
                  ))}
                </div>

                {/* Quick Actions */}
                <div className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
                  <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Quick Actions
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('projects');
                        setEditingProject(null);
                        setShowAddProject(true);
                      }}
                      className={ADMIN_SECONDARY_BTN_CLASS}
                    >
                      <Plus className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Add Project</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('experience');
                        setEditingExp(null);
                        setShowAddExp(true);
                      }}
                      className={ADMIN_SECONDARY_BTN_CLASS}
                    >
                      <Plus className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Add Experience</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('skills');
                        setEditingSkill(null);
                      }}
                      className={ADMIN_SECONDARY_BTN_CLASS}
                    >
                      <Plus className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Add Skill</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('certificates');
                        setEditingCert(null);
                        setShowAddCert(true);
                      }}
                      className={ADMIN_SECONDARY_BTN_CLASS}
                    >
                      <Plus className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Add Certificate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className={ADMIN_SECONDARY_BTN_CLASS}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Profile</span>
                    </button>
                  </div>
                </div>

                {/* Recent Messages */}
                <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-zinc-100">Recent Messages</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('messages')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 cursor-pointer"
                    >
                      View all ({messages.length})
                    </button>
                  </div>
                  {messages.length === 0 ? (
                    <p className="text-xs text-zinc-500">No messages received yet.</p>
                  ) : (
                    <div className="divide-y divide-[#1a1e28]">
                      {messages.slice(0, 3).map((msg) => (
                        <div key={msg.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-zinc-200">{msg.name}</span>
                            <span className="text-zinc-500 font-mono text-[11px]">
                              {msg.created_at
                                ? new Date(msg.created_at).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : ''}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 line-clamp-2">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 1. PROFILE */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className={`${ADMIN_CARD_CLASS} p-6 space-y-6`}>
                <div className="border-b border-[#1a1e28] pb-4">
                  <h1 className="text-lg font-semibold text-zinc-100">Profile Details</h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Changes save directly to Neon PostgreSQL and revalidate the public homepage.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-full-name" className={ADMIN_LABEL_CLASS}>
                      Full Name
                    </label>
                    <input
                      id="profile-full-name"
                      type="text"
                      value={profile.full_name || ''}
                      onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-title" className={ADMIN_LABEL_CLASS}>
                      Title
                    </label>
                    <input
                      id="profile-title"
                      type="text"
                      value={profile.title || ''}
                      onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="profile-headline" className={ADMIN_LABEL_CLASS}>
                      Headline
                    </label>
                    <input
                      id="profile-headline"
                      type="text"
                      value={profile.headline || ''}
                      onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="profile-bio" className={ADMIN_LABEL_CLASS}>
                      Bio Summary
                    </label>
                    <textarea
                      id="profile-bio"
                      rows={3}
                      value={profile.bio || ''}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-email" className={ADMIN_LABEL_CLASS}>
                      Contact Email
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email || ''}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-phone" className={ADMIN_LABEL_CLASS}>
                      Phone
                    </label>
                    <input
                      id="profile-phone"
                      type="text"
                      value={profile.phone || ''}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-location" className={ADMIN_LABEL_CLASS}>
                      Location
                    </label>
                    <input
                      id="profile-location"
                      type="text"
                      value={profile.location || ''}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-college" className={ADMIN_LABEL_CLASS}>
                      College
                    </label>
                    <input
                      id="profile-college"
                      type="text"
                      value={profile.college || ''}
                      onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-degree" className={ADMIN_LABEL_CLASS}>
                      Degree
                    </label>
                    <input
                      id="profile-degree"
                      type="text"
                      value={profile.degree || ''}
                      onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-graduation-year" className={ADMIN_LABEL_CLASS}>
                      Graduation Period
                    </label>
                    <input
                      id="profile-graduation-year"
                      type="text"
                      value={profile.graduation_year || ''}
                      onChange={(e) => setProfile({ ...profile, graduation_year: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-github" className={ADMIN_LABEL_CLASS}>
                      GitHub URL
                    </label>
                    <input
                      id="profile-github"
                      type="url"
                      value={profile.github_url || ''}
                      onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-linkedin" className={ADMIN_LABEL_CLASS}>
                      LinkedIn URL
                    </label>
                    <input
                      id="profile-linkedin"
                      type="url"
                      value={profile.linkedin_url || ''}
                      onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-website" className={ADMIN_LABEL_CLASS}>
                      Website URL
                    </label>
                    <input
                      id="profile-website"
                      type="url"
                      value={profile.website_url || ''}
                      onChange={(e) => setProfile({ ...profile, website_url: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-leetcode" className={ADMIN_LABEL_CLASS}>
                      LeetCode URL
                    </label>
                    <input
                      id="profile-leetcode"
                      type="url"
                      value={profile.leetcode_url || ''}
                      onChange={(e) => setProfile({ ...profile, leetcode_url: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-[#1a1e28]">
                  <button type="submit" disabled={saving} className={ADMIN_PRIMARY_BTN_CLASS}>
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    <span>Save Profile</span>
                  </button>
                </div>
              </form>
            )}

            {/* 2. PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-lg font-semibold text-zinc-100">Projects ({projects.length})</h1>
                    <p className="text-xs text-zinc-400">Add, update, or remove portfolio projects.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(null);
                      setShowAddProject((prev) => !prev);
                    }}
                    className={ADMIN_PRIMARY_BTN_CLASS}
                  >
                    {showAddProject ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    <span>{showAddProject ? 'Close Form' : 'Add Project'}</span>
                  </button>
                </div>

                {/* Add / Edit Project Form */}
                {(showAddProject || editingProject) && (
                  <form
                    onSubmit={editingProject ? handleUpdateProject : handleAddProject}
                    className={`${ADMIN_CARD_CLASS} border-emerald-500/35 p-6 space-y-4`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-zinc-100">
                        {editingProject ? `Edit Project #${editingProject.id}` : 'New Project'}
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddProject(false);
                          setEditingProject(null);
                        }}
                        aria-label="Close form"
                        className="text-zinc-500 hover:text-zinc-200 p-1 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label htmlFor="project-title" className={ADMIN_LABEL_CLASS}>
                          Title *
                        </label>
                        <input
                          id="project-title"
                          type="text"
                          required
                          value={editingProject ? editingProject.title : newProject.title}
                          onChange={(e) =>
                            editingProject
                              ? setEditingProject({ ...editingProject, title: e.target.value })
                              : setNewProject({ ...newProject, title: e.target.value })
                          }
                          placeholder="e.g. arthaX - Personal Financial Management Terminal"
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="project-desc" className={ADMIN_LABEL_CLASS}>
                          Description * (min 5 chars)
                        </label>
                        <textarea
                          id="project-desc"
                          rows={2}
                          required
                          minLength={5}
                          value={editingProject ? editingProject.description : newProject.description}
                          onChange={(e) =>
                            editingProject
                              ? setEditingProject({ ...editingProject, description: e.target.value })
                              : setNewProject({ ...newProject, description: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="project-tech" className={ADMIN_LABEL_CLASS}>
                          Tech Stack (comma separated)
                        </label>
                        <input
                          id="project-tech"
                          type="text"
                          value={editingProject ? editingProject.tech_stack : newProject.tech_stack}
                          onChange={(e) =>
                            editingProject
                              ? setEditingProject({ ...editingProject, tech_stack: e.target.value })
                              : setNewProject({ ...newProject, tech_stack: e.target.value })
                          }
                          placeholder="Next.js, TypeScript, PostgreSQL"
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="project-github" className={ADMIN_LABEL_CLASS}>
                          GitHub URL (optional)
                        </label>
                        <input
                          id="project-github"
                          type="url"
                          value={editingProject ? editingProject.github_url : newProject.github_url}
                          onChange={(e) =>
                            editingProject
                              ? setEditingProject({ ...editingProject, github_url: e.target.value })
                              : setNewProject({ ...newProject, github_url: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="project-live" className={ADMIN_LABEL_CLASS}>
                          Live Demo URL (optional)
                        </label>
                        <input
                          id="project-live"
                          type="url"
                          value={editingProject ? editingProject.live_url : newProject.live_url}
                          onChange={(e) =>
                            editingProject
                              ? setEditingProject({ ...editingProject, live_url: e.target.value })
                              : setNewProject({ ...newProject, live_url: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="project-highlights" className={ADMIN_LABEL_CLASS}>
                          Highlights (one per line)
                        </label>
                        <textarea
                          id="project-highlights"
                          rows={3}
                          value={editingProject ? editingProject.highlights : newProject.highlights}
                          onChange={(e) =>
                            editingProject
                              ? setEditingProject({ ...editingProject, highlights: e.target.value })
                              : setNewProject({ ...newProject, highlights: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button type="submit" disabled={saving} className={ADMIN_PRIMARY_BTN_CLASS}>
                        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        <span>{editingProject ? 'Save Changes' : 'Create Project'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddProject(false);
                          setEditingProject(null);
                        }}
                        className={ADMIN_SECONDARY_BTN_CLASS}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Existing Projects */}
                <div className="space-y-3">
                  {projects.map((p) => (
                    <div key={p.id} className={`${ADMIN_CARD_CLASS} p-5 flex flex-col gap-3`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-zinc-100">{p.title}</h3>
                          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{p.description}</p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddProject(false);
                              setEditingProject({
                                id: p.id,
                                title: p.title,
                                description: p.description,
                                tech_stack: Array.isArray(p.tech_stack) ? p.tech_stack.join(', ') : '',
                                github_url: p.github_url || '',
                                live_url: p.live_url || '',
                                highlights: Array.isArray(p.highlights) ? p.highlights.join('\n') : '',
                              });
                            }}
                            aria-label={`Edit project ${p.title}`}
                            className="text-zinc-500 hover:text-emerald-400 p-1.5 rounded-md hover:bg-emerald-500/10 transition-colors cursor-pointer"
                            title="Edit Project"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <InlineDeleteButton
                            label={`Delete project ${p.title}`}
                            onConfirm={() => handleDeleteProject(p.id)}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1a1e28] text-xs font-mono text-zinc-500">
                        <span className="truncate">{(p.tech_stack || []).join(' · ')}</span>
                        {(p.github_url || p.live_url) && (
                          <span className="truncate text-[11px] text-zinc-400">
                            {p.live_url || p.github_url}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. EXPERIENCE */}
            {activeTab === 'experience' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-lg font-semibold text-zinc-100">
                      Experience ({experience.length})
                    </h1>
                    <p className="text-xs text-zinc-400">Manage internships and work history.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingExp(null);
                      setShowAddExp((prev) => !prev);
                    }}
                    className={ADMIN_PRIMARY_BTN_CLASS}
                  >
                    {showAddExp ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    <span>{showAddExp ? 'Close Form' : 'Add Experience'}</span>
                  </button>
                </div>

                {(showAddExp || editingExp) && (
                  <form
                    onSubmit={editingExp ? handleUpdateExp : handleAddExp}
                    className={`${ADMIN_CARD_CLASS} border-emerald-500/35 p-6 space-y-4`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-zinc-100">
                        {editingExp ? `Edit Experience #${editingExp.id}` : 'New Experience'}
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddExp(false);
                          setEditingExp(null);
                        }}
                        aria-label="Close form"
                        className="text-zinc-500 hover:text-zinc-200 p-1 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="exp-role" className={ADMIN_LABEL_CLASS}>
                          Role *
                        </label>
                        <input
                          id="exp-role"
                          type="text"
                          required
                          value={editingExp ? editingExp.role : newExp.role}
                          onChange={(e) =>
                            editingExp
                              ? setEditingExp({ ...editingExp, role: e.target.value })
                              : setNewExp({ ...newExp, role: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="exp-company" className={ADMIN_LABEL_CLASS}>
                          Company *
                        </label>
                        <input
                          id="exp-company"
                          type="text"
                          required
                          value={editingExp ? editingExp.company : newExp.company}
                          onChange={(e) =>
                            editingExp
                              ? setEditingExp({ ...editingExp, company: e.target.value })
                              : setNewExp({ ...newExp, company: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="exp-period" className={ADMIN_LABEL_CLASS}>
                          Period *
                        </label>
                        <input
                          id="exp-period"
                          type="text"
                          required
                          value={editingExp ? editingExp.period : newExp.period}
                          onChange={(e) =>
                            editingExp
                              ? setEditingExp({ ...editingExp, period: e.target.value })
                              : setNewExp({ ...newExp, period: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="exp-location" className={ADMIN_LABEL_CLASS}>
                          Location
                        </label>
                        <input
                          id="exp-location"
                          type="text"
                          value={editingExp ? editingExp.location : newExp.location}
                          onChange={(e) =>
                            editingExp
                              ? setEditingExp({ ...editingExp, location: e.target.value })
                              : setNewExp({ ...newExp, location: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="exp-desc" className={ADMIN_LABEL_CLASS}>
                          Bullet Points (one per line)
                        </label>
                        <textarea
                          id="exp-desc"
                          rows={3}
                          value={editingExp ? editingExp.description : newExp.description}
                          onChange={(e) =>
                            editingExp
                              ? setEditingExp({ ...editingExp, description: e.target.value })
                              : setNewExp({ ...newExp, description: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button type="submit" disabled={saving} className={ADMIN_PRIMARY_BTN_CLASS}>
                        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        <span>{editingExp ? 'Save Changes' : 'Create Experience'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddExp(false);
                          setEditingExp(null);
                        }}
                        className={ADMIN_SECONDARY_BTN_CLASS}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {experience.map((exp) => (
                    <div key={exp.id} className={`${ADMIN_CARD_CLASS} p-5 flex items-start justify-between gap-3`}>
                      <div className="min-w-0 space-y-2">
                        <div>
                          <h3 className="text-sm font-semibold text-zinc-100">{exp.role}</h3>
                          <p className="text-xs text-emerald-400 mt-0.5">
                            {exp.company} · <span className="text-zinc-400">{exp.period}</span>
                          </p>
                        </div>
                        {exp.description && exp.description.length > 0 && (
                          <ul className="space-y-1 text-xs text-zinc-400">
                            {exp.description.map((line, i) => (
                              <li key={i}>- {line}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddExp(false);
                            setEditingExp({
                              id: exp.id,
                              intern_id: exp.intern_id,
                              role: exp.role,
                              company: exp.company,
                              period: exp.period,
                              location: exp.location || '',
                              description: Array.isArray(exp.description) ? exp.description.join('\n') : '',
                            });
                          }}
                          aria-label={`Edit experience ${exp.role} at ${exp.company}`}
                          className="text-zinc-500 hover:text-emerald-400 p-1.5 rounded-md hover:bg-emerald-500/10 transition-colors cursor-pointer"
                          title="Edit Experience"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <InlineDeleteButton
                          label={`Delete experience ${exp.role} at ${exp.company}`}
                          onConfirm={() => handleDeleteExp(exp.id)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. SKILLS */}
            {activeTab === 'skills' && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-lg font-semibold text-zinc-100">Skills ({skills.length})</h1>
                  <p className="text-xs text-zinc-400">
                    Add, edit, or remove skills displayed in the orbital viewer.
                  </p>
                </div>

                <form
                  onSubmit={editingSkill ? handleUpdateSkill : handleAddSkill}
                  className={`${ADMIN_CARD_CLASS} ${
                    editingSkill ? 'border-emerald-500/35' : ''
                  } p-4 flex flex-wrap items-end gap-3`}
                >
                  <div className="flex-1 min-w-[180px]">
                    <label htmlFor="new-skill-name" className={ADMIN_LABEL_CLASS}>
                      {editingSkill ? `Edit Skill #${editingSkill.id} *` : 'Skill Name *'}
                    </label>
                    <input
                      id="new-skill-name"
                      type="text"
                      required
                      placeholder="e.g. PyTorch, Next.js, Docker"
                      value={editingSkill ? editingSkill.name : newSkill.name}
                      onChange={(e) =>
                        editingSkill
                          ? setEditingSkill({ ...editingSkill, name: e.target.value })
                          : setNewSkill({ ...newSkill, name: e.target.value })
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div className="min-w-[190px]">
                    <label htmlFor="new-skill-category" className={ADMIN_LABEL_CLASS}>
                      Category
                    </label>
                    <select
                      id="new-skill-category"
                      value={editingSkill ? editingSkill.category : newSkill.category}
                      onChange={(e) =>
                        editingSkill
                          ? setEditingSkill({ ...editingSkill, category: e.target.value })
                          : setNewSkill({ ...newSkill, category: e.target.value })
                      }
                      className={ADMIN_INPUT_CLASS}
                    >
                      {Array.from(
                        new Set([
                          ...SKILL_CATEGORIES,
                          ...(editingSkill?.category ? [editingSkill.category] : []),
                        ])
                      ).map((c) => (
                        <option key={c} value={c} className="bg-zinc-900">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="min-w-[140px]">
                    <label htmlFor="new-skill-level" className={ADMIN_LABEL_CLASS}>
                      Proficiency
                    </label>
                    <select
                      id="new-skill-level"
                      value={editingSkill ? editingSkill.level : newSkill.level}
                      onChange={(e) =>
                        editingSkill
                          ? setEditingSkill({ ...editingSkill, level: e.target.value })
                          : setNewSkill({ ...newSkill, level: e.target.value })
                      }
                      className={ADMIN_INPUT_CLASS}
                    >
                      {Array.from(
                        new Set([
                          ...SKILL_LEVELS,
                          ...(editingSkill?.level ? [editingSkill.level] : []),
                        ])
                      ).map((lvl) => (
                        <option key={lvl} value={lvl} className="bg-zinc-900">
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={
                        saving ||
                        !(editingSkill ? editingSkill.name.trim() : newSkill.name.trim())
                      }
                      className={`${ADMIN_PRIMARY_BTN_CLASS} h-[38px]`}
                    >
                      {editingSkill ? (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          <span>Save</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>

                    {editingSkill && (
                      <button
                        type="button"
                        onClick={() => setEditingSkill(null)}
                        className={`${ADMIN_SECONDARY_BTN_CLASS} h-[38px]`}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="relative max-w-xs">
                  <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={skillFilter}
                    onChange={(e) => setSkillFilter(e.target.value)}
                    placeholder="Filter skills..."
                    aria-label="Filter skills"
                    className="w-full rounded-md border border-[#242936] bg-[#0f1117] pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500/70 focus:outline-none"
                  />
                </div>

                <div className="space-y-4">
                  {filteredSkills.length === 0 && (
                    <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-xs text-zinc-500`}>
                      {skillFilter.trim()
                        ? `No skills matching "${skillFilter.trim()}".`
                        : 'No skills added yet.'}
                    </div>
                  )}
                  {Array.from(
                    new Set([...SKILL_CATEGORIES, ...filteredSkills.map((s) => s.category).filter(Boolean)])
                  ).map((cat) => {
                    const catSkills = filteredSkills.filter((s) => s.category === cat);
                    if (catSkills.length === 0) return null;
                    return (
                      <div key={cat} className={`${ADMIN_CARD_CLASS} p-4 space-y-3`}>
                        <div className="flex items-center justify-between text-xs border-b border-[#1a1e28] pb-2">
                          <span className="font-medium text-zinc-200">{cat}</span>
                          <span className="font-mono text-zinc-500">{catSkills.length}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {catSkills.map((s) => (
                            <span
                              key={s.id}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs text-zinc-200 ${
                                editingSkill?.id === s.id
                                  ? 'border-emerald-500/50 bg-emerald-500/10'
                                  : 'border-[#242936] bg-[#0b0c10]'
                              }`}
                            >
                              <span>{s.name}</span>
                              {s.level && (
                                <span className="text-[10px] font-mono text-zinc-500">
                                  · {s.level}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingSkill({
                                    id: s.id,
                                    name: s.name,
                                    category: s.category,
                                    level: s.level || 'Proficient',
                                  })
                                }
                                aria-label={`Edit skill ${s.name}`}
                                title={`Edit skill ${s.name}`}
                                className="text-zinc-500 hover:text-emerald-400 transition-colors ml-0.5 cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <InlineDeleteButton
                                compact
                                label={`Remove skill ${s.name}`}
                                onConfirm={() => handleDeleteSkill(s.id)}
                              />
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. CERTIFICATES */}
            {activeTab === 'certificates' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-lg font-semibold text-zinc-100">
                      Certifications ({certificates.length})
                    </h1>
                    <p className="text-xs text-zinc-400">Manage completed certifications and credential links.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCert(null);
                      setShowAddCert((prev) => !prev);
                    }}
                    className={ADMIN_PRIMARY_BTN_CLASS}
                  >
                    {showAddCert ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    <span>{showAddCert ? 'Close Form' : 'Add Certificate'}</span>
                  </button>
                </div>

                {(showAddCert || editingCert) && (
                  <form
                    onSubmit={editingCert ? handleUpdateCert : handleAddCert}
                    className={`${ADMIN_CARD_CLASS} border-emerald-500/35 p-6 space-y-4`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-zinc-100">
                        {editingCert ? `Edit Certificate #${editingCert.id}` : 'New Certificate'}
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddCert(false);
                          setEditingCert(null);
                        }}
                        aria-label="Close form"
                        className="text-zinc-500 hover:text-zinc-200 p-1 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cert-title" className={ADMIN_LABEL_CLASS}>
                          Title *
                        </label>
                        <input
                          id="cert-title"
                          type="text"
                          required
                          value={editingCert ? editingCert.title : newCert.title}
                          onChange={(e) =>
                            editingCert
                              ? setEditingCert({ ...editingCert, title: e.target.value })
                              : setNewCert({ ...newCert, title: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="cert-provider" className={ADMIN_LABEL_CLASS}>
                          Provider *
                        </label>
                        <input
                          id="cert-provider"
                          type="text"
                          required
                          value={editingCert ? editingCert.provider : newCert.provider}
                          onChange={(e) =>
                            editingCert
                              ? setEditingCert({ ...editingCert, provider: e.target.value })
                              : setNewCert({ ...newCert, provider: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="cert-id" className={ADMIN_LABEL_CLASS}>
                          Credential ID (optional)
                        </label>
                        <input
                          id="cert-id"
                          type="text"
                          value={editingCert ? editingCert.credential_id : newCert.credential_id}
                          onChange={(e) =>
                            editingCert
                              ? setEditingCert({ ...editingCert, credential_id: e.target.value })
                              : setNewCert({ ...newCert, credential_id: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="cert-date" className={ADMIN_LABEL_CLASS}>
                          Year / Issue Date
                        </label>
                        <input
                          id="cert-date"
                          type="text"
                          value={editingCert ? editingCert.issue_date : newCert.issue_date}
                          onChange={(e) =>
                            editingCert
                              ? setEditingCert({ ...editingCert, issue_date: e.target.value })
                              : setNewCert({ ...newCert, issue_date: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="cert-url" className={ADMIN_LABEL_CLASS}>
                          Verification URL (optional)
                        </label>
                        <input
                          id="cert-url"
                          type="url"
                          value={editingCert ? editingCert.url : newCert.url}
                          onChange={(e) =>
                            editingCert
                              ? setEditingCert({ ...editingCert, url: e.target.value })
                              : setNewCert({ ...newCert, url: e.target.value })
                          }
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button type="submit" disabled={saving} className={ADMIN_PRIMARY_BTN_CLASS}>
                        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        <span>{editingCert ? 'Save Changes' : 'Create Certificate'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddCert(false);
                          setEditingCert(null);
                        }}
                        className={ADMIN_SECONDARY_BTN_CLASS}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className={`${ADMIN_CARD_CLASS} divide-y divide-[#1a1e28]`}>
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-zinc-100">{cert.title}</h3>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {cert.provider} · <span className="font-mono">{cert.issue_date}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddCert(false);
                            setEditingCert({
                              id: cert.id,
                              credential_id: cert.credential_id || '',
                              title: cert.title,
                              provider: cert.provider,
                              issue_date: cert.issue_date || '',
                              url: cert.url || '',
                            });
                          }}
                          aria-label={`Edit certificate ${cert.title}`}
                          className="text-zinc-500 hover:text-emerald-400 p-1.5 rounded-md hover:bg-emerald-500/10 transition-colors cursor-pointer"
                          title="Edit Certificate"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <InlineDeleteButton
                          label={`Delete certificate ${cert.title}`}
                          onConfirm={() => handleDeleteCert(cert.id)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. INBOX */}
            {activeTab === 'messages' && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-lg font-semibold text-zinc-100">Inbox ({messages.length})</h1>
                  <p className="text-xs text-zinc-400">Messages submitted via the portfolio contact form.</p>
                </div>

                {messages.length === 0 ? (
                  <div className={`${ADMIN_CARD_CLASS} p-8 text-center text-xs text-zinc-500`}>
                    No contact messages yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => {
                      const formattedDate = msg.created_at
                        ? new Date(msg.created_at).toLocaleString('en-US', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })
                        : 'Unknown date';
                      return (
                        <div
                          key={msg.id}
                          className={`${ADMIN_CARD_CLASS} p-5 flex items-start justify-between gap-3`}
                        >
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-semibold text-zinc-100">{msg.name}</span>
                              {msg.email && (
                                <a
                                  href={`mailto:${msg.email}`}
                                  className="text-emerald-400 hover:text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 break-all"
                                >
                                  {msg.email}
                                </a>
                              )}
                              <span className="text-zinc-500 font-mono text-[11px]">{formattedDate}</span>
                            </div>
                            <p className="text-sm text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">
                              {msg.message}
                            </p>
                          </div>

                          <InlineDeleteButton
                            label={`Delete message from ${msg.name}`}
                            onConfirm={() => handleDeleteMessage(msg.id)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 7. SECURITY & MCP */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className={`${ADMIN_CARD_CLASS} max-w-md p-6 space-y-4`}>
                  <div>
                    <h1 className="text-lg font-semibold text-zinc-100">Security &amp; Password</h1>
                    <p className="text-xs text-zinc-400 mt-1">
                      Updating your password revokes all active sessions and requires signing back in.
                    </p>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <label htmlFor="admin-current-password" className={ADMIN_LABEL_CLASS}>
                        Current Password
                      </label>
                      <input
                        id="admin-current-password"
                        type={showPasswords ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-new-password" className={ADMIN_LABEL_CLASS}>
                        New Password (min 8 chars)
                      </label>
                      <input
                        id="admin-new-password"
                        type={showPasswords ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => setShowPasswords((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                      >
                        {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        <span>{showPasswords ? 'Hide passwords' : 'Show passwords'}</span>
                      </button>

                      <button
                        type="submit"
                        disabled={saving || !currentPassword || newPassword.length < 8}
                        className={ADMIN_PRIMARY_BTN_CLASS}
                      >
                        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        <span>Update Password</span>
                      </button>
                    </div>
                  </form>
                </div>

                <McpConnectCard />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
