'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield,
  User,
  Briefcase,
  Layers,
  Code2,
  Award,
  Mail,
  Lock,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Database,
  Pencil,
  X,
} from 'lucide-react';
import { Profile, Project, Experience, Skill, Certificate, GuestbookMessage } from '@/lib/neon/db';

type AdminTab = 'profile' | 'projects' | 'experience' | 'skills' | 'certificates' | 'messages' | 'settings';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');

  // Data State
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);

  // Feedback State
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Modal / Form state for new items
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    tech_stack: '',
    github_url: '',
    live_url: '',
    highlights: '',
  });

  const [newExp, setNewExp] = useState({
    intern_id: '',
    role: '',
    company: '',
    period: '',
    location: '',
    description: '',
  });

  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Programming Languages',
    level: 'Proficient',
  });

  const [newCert, setNewCert] = useState({
    credential_id: '',
    title: '',
    provider: '',
    issue_date: '2025',
    url: '',
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Editing State
  const [editingProject, setEditingProject] = useState<{
    id: number;
    title: string;
    description: string;
    tech_stack: string;
    github_url: string;
    live_url: string;
    highlights: string;
  } | null>(null);

  const [editingExp, setEditingExp] = useState<{
    id: number;
    intern_id: string;
    role: string;
    company: string;
    period: string;
    location: string;
    description: string;
  } | null>(null);

  const [editingCert, setEditingCert] = useState<{
    id: number;
    credential_id: string;
    title: string;
    provider: string;
    issue_date: string;
    url: string;
  } | null>(null);

  const broadcastRealtimeUpdate = useCallback(() => {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        const bc = new BroadcastChannel('portfolio_realtime_channel');
        bc.postMessage({ type: 'portfolio_updated', timestamp: Date.now() });
        bc.close();
      } catch {
        // BroadcastChannel fallback
      }
    }
  }, []);

  const notify = useCallback(
    (type: 'success' | 'error', text: string) => {
      setStatusMsg({ type, text });
      setTimeout(() => setStatusMsg(null), 4000);
      if (type === 'success') {
        broadcastRealtimeUpdate();
      }
    },
    [broadcastRealtimeUpdate]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/data');
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success && json.data) {
        if (json.data.profile) setProfile(json.data.profile);
        if (Array.isArray(json.data.projects)) setProjects(json.data.projects);
        if (Array.isArray(json.data.experience)) setExperience(json.data.experience);
        if (Array.isArray(json.data.skills)) setSkills(json.data.skills);
        if (Array.isArray(json.data.certificates)) setCertificates(json.data.certificates);
        if (Array.isArray(json.data.messages)) setMessages(json.data.messages);
      } else {
        notify('error', json.error || 'Failed to load portfolio data from Neon');
      }
    } catch {
      notify('error', 'Failed to load portfolio data from Neon');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  // Real-time synchronization in Admin Panel
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let bc: BroadcastChannel | null = null;

    try {
      eventSource = new EventSource('/api/portfolio/stream');
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'update') {
            loadData();
          }
        } catch {
          // ignore parse errors
        }
      };
    } catch {
      // ignore
    }

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        bc = new BroadcastChannel('portfolio_realtime_channel');
        bc.onmessage = (event) => {
          if (event.data?.type === 'portfolio_updated') {
            loadData();
          }
        };
      } catch {
        // ignore
      }
    }

    return () => {
      if (eventSource) eventSource.close();
      if (bc) bc.close();
    };
  }, [loadData]);

  // 1. Verify Auth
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
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  // Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Profile updated successfully in Neon database!');
      } else {
        notify('error', data.error || 'Failed to update profile');
      }
    } catch {
      notify('error', 'Network error while saving profile');
    } finally {
      setSaving(false);
    }
  };

  // Add Project
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title.trim() || newProject.description.trim().length < 5) {
      notify('error', 'Project title and description (min 5 characters) are required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: newProject.title.trim(),
        description: newProject.description.trim(),
        tech_stack: newProject.tech_stack
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        github_url: newProject.github_url.trim() || null,
        live_url: newProject.live_url.trim() || null,
        highlights: newProject.highlights
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Project added to Neon database!');
        setNewProject({
          title: '',
          description: '',
          tech_stack: '',
          github_url: '',
          live_url: '',
          highlights: '',
        });
        loadData();
      } else {
        notify('error', data.error || 'Failed to add project');
      }
    } catch {
      notify('error', 'Error adding project');
    } finally {
      setSaving(false);
    }
  };

  // Delete Project
  const handleDeleteProject = async (id: number) => {
    if (!confirm('Are you sure you want to delete this project from the database?')) return;
    try {
      const res = await fetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Project deleted from Neon database');
        loadData();
      } else {
        notify('error', data.error || 'Failed to delete project');
      }
    } catch {
      notify('error', 'Failed to delete project');
    }
  };

  // Update Project
  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: editingProject.title.trim(),
        description: editingProject.description.trim(),
        tech_stack: editingProject.tech_stack
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        github_url: editingProject.github_url.trim() || null,
        live_url: editingProject.live_url.trim() || null,
        highlights: editingProject.highlights
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch(`/api/admin/projects/${editingProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Project updated successfully in Neon database!');
        setEditingProject(null);
        loadData();
      } else {
        notify('error', data.error || 'Failed to update project');
      }
    } catch {
      notify('error', 'Error updating project');
    } finally {
      setSaving(false);
    }
  };

  // Add Experience
  const handleAddExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExp.role || !newExp.company) return;
    setSaving(true);
    try {
      const fallbackId = `exp-${Math.random().toString(36).slice(2, 8)}`;
      const payload = {
        intern_id: newExp.intern_id.trim() || fallbackId,
        role: newExp.role.trim(),
        company: newExp.company.trim(),
        period: newExp.period.trim(),
        location: newExp.location.trim() || 'Remote',
        description: newExp.description
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch('/api/admin/experience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Experience added to Neon database!');
        setNewExp({ intern_id: '', role: '', company: '', period: '', location: '', description: '' });
        loadData();
      } else {
        notify('error', data.error || 'Failed to add experience');
      }
    } catch {
      notify('error', 'Error adding experience');
    } finally {
      setSaving(false);
    }
  };

  // Delete Experience
  const handleDeleteExp = async (id: number) => {
    if (!confirm('Delete this experience entry?')) return;
    try {
      const res = await fetch(`/api/admin/experience/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Experience deleted');
        loadData();
      } else {
        notify('error', data.error || 'Failed to delete experience');
      }
    } catch {
      notify('error', 'Failed to delete experience');
    }
  };

  // Update Experience
  const handleUpdateExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp || !editingExp.role || !editingExp.company) return;
    setSaving(true);
    try {
      const payload = {
        intern_id: editingExp.intern_id.trim() || `exp-${editingExp.id}`,
        role: editingExp.role.trim(),
        company: editingExp.company.trim(),
        period: editingExp.period.trim(),
        location: editingExp.location.trim() || 'Remote',
        description: editingExp.description
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch(`/api/admin/experience/${editingExp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Experience updated successfully in Neon database!');
        setEditingExp(null);
        loadData();
      } else {
        notify('error', data.error || 'Failed to update experience');
      }
    } catch {
      notify('error', 'Error updating experience');
    } finally {
      setSaving(false);
    }
  };

  // Add Skill
  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newSkill.name.trim(),
          category: newSkill.category,
          level: newSkill.level,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', `Skill "${newSkill.name.trim()}" added to Neon!`);
        setNewSkill({ ...newSkill, name: '' });
        loadData();
      } else {
        notify('error', data.error || 'Failed to add skill');
      }
    } catch {
      notify('error', 'Failed to add skill');
    } finally {
      setSaving(false);
    }
  };

  // Delete Skill
  const handleDeleteSkill = async (id: number) => {
    if (!confirm('Are you sure you want to remove this skill from the database?')) return;
    try {
      const res = await fetch(`/api/admin/skills/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Skill removed from database');
        loadData();
      } else {
        notify('error', data.error || 'Failed to delete skill');
      }
    } catch {
      notify('error', 'Failed to delete skill');
    }
  };

  // Add Certificate
  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.title.trim() || !newCert.provider.trim()) return;
    setSaving(true);
    try {
      const payload = {
        credential_id: newCert.credential_id.trim() || null,
        title: newCert.title.trim(),
        provider: newCert.provider.trim(),
        issue_date: newCert.issue_date.trim() || null,
        url: newCert.url.trim() || null,
      };
      const res = await fetch('/api/admin/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Certificate added to Neon!');
        setNewCert({ credential_id: '', title: '', provider: '', issue_date: '2025', url: '' });
        loadData();
      } else {
        notify('error', data.error || 'Failed to add certificate');
      }
    } catch {
      notify('error', 'Failed to add certificate');
    } finally {
      setSaving(false);
    }
  };

  // Delete Certificate
  const handleDeleteCert = async (id: number) => {
    if (!confirm('Delete certificate?')) return;
    try {
      const res = await fetch(`/api/admin/certificates/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Certificate deleted');
        loadData();
      } else {
        notify('error', data.error || 'Failed to delete certificate');
      }
    } catch {
      notify('error', 'Failed to delete certificate');
    }
  };

  // Update Certificate
  const handleUpdateCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert || !editingCert.title.trim() || !editingCert.provider.trim()) return;
    setSaving(true);
    try {
      const payload = {
        credential_id: editingCert.credential_id.trim() || null,
        title: editingCert.title.trim(),
        provider: editingCert.provider.trim(),
        issue_date: editingCert.issue_date.trim() || null,
        url: editingCert.url.trim() || null,
      };

      const res = await fetch(`/api/admin/certificates/${editingCert.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Certificate updated successfully in Neon database!');
        setEditingCert(null);
        loadData();
      } else {
        notify('error', data.error || 'Failed to update certificate');
      }
    } catch {
      notify('error', 'Error updating certificate');
    } finally {
      setSaving(false);
    }
  };

  // Delete Contact Message
  const handleDeleteMessage = async (id: number) => {
    if (!confirm('Delete this contact message from the inbox?')) return;
    try {
      const res = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        notify('success', 'Message deleted from Neon database');
        loadData();
      } else {
        notify('error', data.error || 'Failed to delete message');
      }
    } catch {
      notify('error', 'Failed to delete message');
    }
  };

  // Change Password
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
        notify('success', data.message || 'Password updated! Redirecting to sign in...');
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

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <p className="text-xs text-neutral-400">Connecting to Neon Database &amp; Verifying Auth...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-emerald-500 selection:text-black">
      {/* Top Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/60 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shrink-0">
              <Shield className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-bold text-white text-sm sm:text-base truncate">
                  Saran R | Admin Control Panel
                </h1>
                <span className="flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20 shrink-0">
                  <Database className="h-2.5 w-2.5" /> Neon Synced
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 truncate">Authenticated as: {adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end shrink-0">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 px-3 py-1.5 text-xs font-semibold text-neutral-200 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Live Portfolio</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-300 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Status notification toast */}
      {statusMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 inset-x-4 sm:inset-x-auto sm:right-6 z-50 max-w-sm"
        >
          <div
            className={`rounded-xl border px-4 py-3 shadow-2xl flex items-center gap-2 text-xs font-medium backdrop-blur-xl ${
              statusMsg.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-950/90 text-emerald-300'
                : 'border-red-500/30 bg-red-950/90 text-red-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span className="min-w-0 break-words">{statusMsg.text}</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 sm:pb-4 mb-6 sm:mb-8 border-b border-neutral-800">
          {[
            { id: 'profile', name: 'Profile & Bio', icon: User },
            { id: 'projects', name: `Projects (${projects.length})`, icon: Layers },
            { id: 'experience', name: `Experience (${experience.length})`, icon: Briefcase },
            { id: 'skills', name: `Skills (${skills.length})`, icon: Code2 },
            { id: 'certificates', name: `Certifications (${certificates.length})`, icon: Award },
            { id: 'messages', name: `Inbox (${messages.length})`, icon: Mail },
            { id: 'settings', name: 'Security & Auth', icon: Lock },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-bold'
                    : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* 1. PROFILE TAB */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md space-y-6"
          >
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <User className="h-5 w-5 text-emerald-400" />
                Personal Profile &amp; Header Details
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Changes are saved directly to the Neon Postgres profile table
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-full-name" className="block text-xs font-semibold text-neutral-300">
                  Full Name
                </label>
                <input
                  id="profile-full-name"
                  type="text"
                  value={profile.full_name || ''}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-title" className="block text-xs font-semibold text-neutral-300">
                  Professional Title
                </label>
                <input
                  id="profile-title"
                  type="text"
                  value={profile.title || ''}
                  onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="profile-headline" className="block text-xs font-semibold text-neutral-300">
                  Headline
                </label>
                <input
                  id="profile-headline"
                  type="text"
                  value={profile.headline || ''}
                  onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="profile-bio" className="block text-xs font-semibold text-neutral-300">
                  Professional Summary / Bio
                </label>
                <textarea
                  id="profile-bio"
                  rows={4}
                  value={profile.bio || ''}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="block text-xs font-semibold text-neutral-300">
                  Contact Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={profile.email || ''}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-phone" className="block text-xs font-semibold text-neutral-300">
                  Contact Phone
                </label>
                <input
                  id="profile-phone"
                  type="text"
                  value={profile.phone || ''}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-location" className="block text-xs font-semibold text-neutral-300">
                  Location
                </label>
                <input
                  id="profile-location"
                  type="text"
                  value={profile.location || ''}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-college" className="block text-xs font-semibold text-neutral-300">
                  College / University
                </label>
                <input
                  id="profile-college"
                  type="text"
                  value={profile.college || ''}
                  onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-degree" className="block text-xs font-semibold text-neutral-300">
                  Degree
                </label>
                <input
                  id="profile-degree"
                  type="text"
                  value={profile.degree || ''}
                  onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-graduation-year" className="block text-xs font-semibold text-neutral-300">
                  Graduation Year
                </label>
                <input
                  id="profile-graduation-year"
                  type="text"
                  value={profile.graduation_year || ''}
                  onChange={(e) => setProfile({ ...profile, graduation_year: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-github" className="block text-xs font-semibold text-neutral-300">
                  GitHub Profile URL
                </label>
                <input
                  id="profile-github"
                  type="url"
                  value={profile.github_url || ''}
                  onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-linkedin" className="block text-xs font-semibold text-neutral-300">
                  LinkedIn Profile URL
                </label>
                <input
                  id="profile-linkedin"
                  type="url"
                  value={profile.linkedin_url || ''}
                  onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-website" className="block text-xs font-semibold text-neutral-300">
                  Portfolio Website URL
                </label>
                <input
                  id="profile-website"
                  type="url"
                  value={profile.website_url || ''}
                  onChange={(e) => setProfile({ ...profile, website_url: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="profile-leetcode" className="block text-xs font-semibold text-neutral-300">
                  LeetCode Profile URL
                </label>
                <input
                  id="profile-leetcode"
                  type="url"
                  value={profile.leetcode_url || ''}
                  onChange={(e) => setProfile({ ...profile, leetcode_url: e.target.value })}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  placeholder="https://leetcode.com/u/Saran-R"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-neutral-800">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-2.5 text-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Profile Changes
              </button>
            </div>
          </form>
        )}

        {/* 2. PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="space-y-8">
            {/* New Project Form */}
            <form
              onSubmit={handleAddProject}
              className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md space-y-4"
            >
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="h-4 w-4 text-emerald-400" />
                Add New Project to Neon Database
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="new-project-title" className="block text-xs font-semibold text-neutral-300">
                    Project Title *
                  </label>
                  <input
                    id="new-project-title"
                    type="text"
                    required
                    placeholder="e.g. arthaX - Enterprise Financial Terminal"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="new-project-description" className="block text-xs font-semibold text-neutral-300">
                    Description * (min 5 chars)
                  </label>
                  <textarea
                    id="new-project-description"
                    rows={2}
                    required
                    minLength={5}
                    placeholder="Short summary of what this project does..."
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-project-tech" className="block text-xs font-semibold text-neutral-300">
                    Tech Stack (comma separated)
                  </label>
                  <input
                    id="new-project-tech"
                    type="text"
                    placeholder="Next.js, TypeScript, PostgreSQL, TailwindCSS"
                    value={newProject.tech_stack}
                    onChange={(e) => setNewProject({ ...newProject, tech_stack: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-project-github" className="block text-xs font-semibold text-neutral-300">
                    GitHub Repository URL
                  </label>
                  <input
                    id="new-project-github"
                    type="url"
                    placeholder="https://github.com/technosaran/project"
                    value={newProject.github_url}
                    onChange={(e) => setNewProject({ ...newProject, github_url: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-project-live" className="block text-xs font-semibold text-neutral-300">
                    Live URL (optional)
                  </label>
                  <input
                    id="new-project-live"
                    type="url"
                    placeholder="https://project.vercel.app"
                    value={newProject.live_url}
                    onChange={(e) => setNewProject({ ...newProject, live_url: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="new-project-highlights" className="block text-xs font-semibold text-neutral-300">
                    Key Highlights / Bullets (one per line)
                  </label>
                  <textarea
                    id="new-project-highlights"
                    rows={3}
                    placeholder="Architected real-time wealth terminal&#10;Engineered PostgreSQL RLS schemas&#10;Cut load time by 35%"
                    value={newProject.highlights}
                    onChange={(e) => setNewProject({ ...newProject, highlights: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || !newProject.title.trim() || newProject.description.trim().length < 5}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Project
              </button>
            </form>

            {/* Edit Project Form */}
            {editingProject && (
              <form
                onSubmit={handleUpdateProject}
                className="bg-emerald-950/20 border border-emerald-500/40 rounded-2xl p-6 backdrop-blur-md space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white flex items-center gap-2 min-w-0">
                    <Pencil className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span className="truncate">Edit Project #{editingProject.id}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    aria-label="Close edit project form"
                    className="text-neutral-400 hover:text-white p-1 shrink-0 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="edit-project-title" className="block text-xs font-semibold text-neutral-300">
                      Project Title *
                    </label>
                    <input
                      id="edit-project-title"
                      type="text"
                      required
                      value={editingProject.title}
                      onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="edit-project-description" className="block text-xs font-semibold text-neutral-300">
                      Description * (min 5 chars)
                    </label>
                    <textarea
                      id="edit-project-description"
                      rows={2}
                      required
                      minLength={5}
                      value={editingProject.description}
                      onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-project-tech" className="block text-xs font-semibold text-neutral-300">
                      Tech Stack (comma separated)
                    </label>
                    <input
                      id="edit-project-tech"
                      type="text"
                      value={editingProject.tech_stack}
                      onChange={(e) => setEditingProject({ ...editingProject, tech_stack: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-project-github" className="block text-xs font-semibold text-neutral-300">
                      GitHub Repository URL
                    </label>
                    <input
                      id="edit-project-github"
                      type="url"
                      value={editingProject.github_url}
                      onChange={(e) => setEditingProject({ ...editingProject, github_url: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-project-live" className="block text-xs font-semibold text-neutral-300">
                      Live URL (optional)
                    </label>
                    <input
                      id="edit-project-live"
                      type="url"
                      value={editingProject.live_url}
                      onChange={(e) => setEditingProject({ ...editingProject, live_url: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="edit-project-highlights" className="block text-xs font-semibold text-neutral-300">
                      Key Highlights / Bullets (one per line)
                    </label>
                    <textarea
                      id="edit-project-highlights"
                      rows={3}
                      value={editingProject.highlights}
                      onChange={(e) => setEditingProject({ ...editingProject, highlights: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving || !editingProject.title.trim()}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Existing Projects List */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">
                Current Projects ({projects.length})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 flex flex-col justify-between min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h4 className="font-bold text-white text-sm min-w-0 flex-1 break-words">{p.title}</h4>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProject({
                                id: p.id,
                                title: p.title,
                                description: p.description,
                                tech_stack: Array.isArray(p.tech_stack) ? p.tech_stack.join(', ') : '',
                                github_url: p.github_url || '',
                                live_url: p.live_url || '',
                                highlights: Array.isArray(p.highlights) ? p.highlights.join('\n') : '',
                              })
                            }
                            aria-label={`Edit project ${p.title}`}
                            className="text-neutral-500 hover:text-emerald-400 transition-colors p-1 cursor-pointer"
                            title="Edit Project"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(p.id)}
                            aria-label={`Delete project ${p.title}`}
                            className="text-neutral-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                            title="Delete Project"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-neutral-300 leading-relaxed break-words">{p.description}</p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {p.tech_stack?.map((t) => (
                          <span key={t} className="rounded bg-neutral-800 px-2 py-0.5 text-[10px] text-neutral-300">
                            {t}
                          </span>
                        ))}
                      </div>

                      {p.highlights && p.highlights.length > 0 && (
                        <ul className="mt-3 space-y-1 text-[11px] text-neutral-400 border-t border-neutral-800 pt-2">
                          {p.highlights.map((h, i) => (
                            <li key={i} className="break-words">
                              • {h}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 min-w-0">
                      <span className="shrink-0">ID: {p.id}</span>
                      {p.github_url && <span className="truncate min-w-0 max-w-full sm:max-w-[200px]">{p.github_url}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. EXPERIENCE TAB */}
        {activeTab === 'experience' && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddExp}
              className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md space-y-4"
            >
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="h-4 w-4 text-emerald-400" />
                Add Work / Internship Experience
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-exp-role" className="block text-xs font-semibold text-neutral-300">
                    Role / Position *
                  </label>
                  <input
                    id="new-exp-role"
                    type="text"
                    required
                    placeholder="AI & ML Intern"
                    value={newExp.role}
                    onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-exp-company" className="block text-xs font-semibold text-neutral-300">
                    Company / Organization *
                  </label>
                  <input
                    id="new-exp-company"
                    type="text"
                    required
                    placeholder="Edunet Foundation (IBM SkillsBuild)"
                    value={newExp.company}
                    onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-exp-period" className="block text-xs font-semibold text-neutral-300">
                    Period *
                  </label>
                  <input
                    id="new-exp-period"
                    type="text"
                    required
                    placeholder="June 2025 - July 2025"
                    value={newExp.period}
                    onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-exp-location" className="block text-xs font-semibold text-neutral-300">
                    Location
                  </label>
                  <input
                    id="new-exp-location"
                    type="text"
                    placeholder="Remote / Chennai"
                    value={newExp.location}
                    onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="new-exp-description" className="block text-xs font-semibold text-neutral-300">
                    Description / Responsibilities (one per line)
                  </label>
                  <textarea
                    id="new-exp-description"
                    rows={3}
                    placeholder="Engineered machine learning models using Python and Scikit-Learn&#10;Architected an end-to-end AIML capstone project"
                    value={newExp.description}
                    onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || !newExp.role || !newExp.company}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Experience
              </button>
            </form>

            {/* Edit Experience Form */}
            {editingExp && (
              <form
                onSubmit={handleUpdateExp}
                className="bg-emerald-950/20 border border-emerald-500/40 rounded-2xl p-6 backdrop-blur-md space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white flex items-center gap-2 min-w-0">
                    <Pencil className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span className="truncate">Edit Experience #{editingExp.id}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingExp(null)}
                    aria-label="Close edit experience form"
                    className="text-neutral-400 hover:text-white p-1 shrink-0 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-exp-role" className="block text-xs font-semibold text-neutral-300">
                      Role / Position *
                    </label>
                    <input
                      id="edit-exp-role"
                      type="text"
                      required
                      value={editingExp.role}
                      onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-exp-company" className="block text-xs font-semibold text-neutral-300">
                      Company / Organization *
                    </label>
                    <input
                      id="edit-exp-company"
                      type="text"
                      required
                      value={editingExp.company}
                      onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-exp-period" className="block text-xs font-semibold text-neutral-300">
                      Period *
                    </label>
                    <input
                      id="edit-exp-period"
                      type="text"
                      required
                      value={editingExp.period}
                      onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-exp-location" className="block text-xs font-semibold text-neutral-300">
                      Location
                    </label>
                    <input
                      id="edit-exp-location"
                      type="text"
                      value={editingExp.location}
                      onChange={(e) => setEditingExp({ ...editingExp, location: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="edit-exp-description" className="block text-xs font-semibold text-neutral-300">
                      Description / Responsibilities (one per line)
                    </label>
                    <textarea
                      id="edit-exp-description"
                      rows={3}
                      value={editingExp.description}
                      onChange={(e) => setEditingExp({ ...editingExp, description: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving || !editingExp.role || !editingExp.company}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingExp(null)}
                    className="rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">
                Current Experience Records ({experience.length})
              </h3>
              <div className="space-y-3">
                {experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 flex flex-wrap items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-white text-sm">{exp.role}</h4>
                        <span className="text-xs text-emerald-400 font-medium break-words">@{exp.company}</span>
                        <span className="text-[11px] text-neutral-500">({exp.period})</span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1">{exp.location}</p>
                      <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                        {exp.description?.map((d, i) => (
                          <li key={i} className="break-words">
                            • {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingExp({
                            id: exp.id,
                            intern_id: exp.intern_id,
                            role: exp.role,
                            company: exp.company,
                            period: exp.period,
                            location: exp.location || '',
                            description: Array.isArray(exp.description) ? exp.description.join('\n') : '',
                          })
                        }
                        aria-label={`Edit experience ${exp.role} at ${exp.company}`}
                        className="text-neutral-500 hover:text-emerald-400 transition-colors p-1 cursor-pointer"
                        title="Edit Experience"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExp(exp.id)}
                        aria-label={`Delete experience ${exp.role} at ${exp.company}`}
                        className="text-neutral-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                        title="Delete Experience"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. SKILLS TAB */}
        {activeTab === 'skills' && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddSkill}
              className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md flex flex-wrap items-end gap-3"
            >
              <div className="flex-1 min-w-[200px]">
                <label htmlFor="new-skill-name" className="block text-xs font-semibold text-neutral-300 mb-1">
                  Skill Name *
                </label>
                <input
                  id="new-skill-name"
                  type="text"
                  required
                  placeholder="e.g. PyTorch, Next.js, Docker"
                  value={newSkill.name}
                  onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                  className="w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="min-w-[200px]">
                <label htmlFor="new-skill-category" className="block text-xs font-semibold text-neutral-300 mb-1">
                  Category
                </label>
                <select
                  id="new-skill-category"
                  value={newSkill.category}
                  onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                  className="w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Programming Languages">Programming Languages</option>
                  <option value="Web & Backend Frameworks">Web &amp; Backend Frameworks</option>
                  <option value="AI/ML & Cloud">AI/ML &amp; Cloud</option>
                  <option value="Databases & Developer Tools">Databases &amp; Developer Tools</option>
                  <option value="Core CS Fundamentals">Core CS Fundamentals</option>
                </select>
              </div>

              <div className="min-w-[160px]">
                <label htmlFor="new-skill-level" className="block text-xs font-semibold text-neutral-300 mb-1">
                  Proficiency
                </label>
                <select
                  id="new-skill-level"
                  value={newSkill.level}
                  onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                  className="w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Expert">Expert</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Proficient">Proficient</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={saving || !newSkill.name.trim()}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Skill
              </button>
            </form>

            <div className="space-y-6">
              {Array.from(
                new Set([
                  'Programming Languages',
                  'Web & Backend Frameworks',
                  'AI/ML & Cloud',
                  'Databases & Developer Tools',
                  'Core CS Fundamentals',
                  ...skills.map((s) => s.category).filter(Boolean),
                ])
              ).map((cat) => {
                const catSkills = skills.filter((s) => s.category === cat);
                if (catSkills.length === 0) return null;
                return (
                  <div key={cat} className="bg-neutral-900/40 border border-neutral-800 rounded-2xl p-5">
                    <h3 className="font-bold text-white text-sm border-b border-neutral-800 pb-2 mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span>{cat}</span>
                      <span className="text-xs text-neutral-500">{catSkills.length} skills</span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {catSkills.map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-1.5 text-xs text-neutral-200"
                        >
                          {s.name}
                          <button
                            type="button"
                            onClick={() => handleDeleteSkill(s.id)}
                            aria-label={`Remove skill ${s.name}`}
                            className="text-neutral-500 hover:text-red-400 transition-colors ml-1 cursor-pointer"
                            title="Remove skill"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. CERTIFICATES TAB */}
        {activeTab === 'certificates' && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddCert}
              className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md space-y-4"
            >
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="h-4 w-4 text-emerald-400" />
                Add Certificate
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-cert-title" className="block text-xs font-semibold text-neutral-300">
                    Certificate Title *
                  </label>
                  <input
                    id="new-cert-title"
                    type="text"
                    required
                    placeholder="e.g. Oracle Cloud Infrastructure Certified Data Science Professional"
                    value={newCert.title}
                    onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-cert-provider" className="block text-xs font-semibold text-neutral-300">
                    Issuing Organization / Provider *
                  </label>
                  <input
                    id="new-cert-provider"
                    type="text"
                    required
                    placeholder="Oracle University / IBM SkillsBuild"
                    value={newCert.provider}
                    onChange={(e) => setNewCert({ ...newCert, provider: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-cert-credential-id" className="block text-xs font-semibold text-neutral-300">
                    Credential ID (optional)
                  </label>
                  <input
                    id="new-cert-credential-id"
                    type="text"
                    placeholder="e.g. OCI-DS-2025"
                    value={newCert.credential_id}
                    onChange={(e) => setNewCert({ ...newCert, credential_id: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="new-cert-issue-date" className="block text-xs font-semibold text-neutral-300">
                    Issue Year / Date
                  </label>
                  <input
                    id="new-cert-issue-date"
                    type="text"
                    placeholder="2025"
                    value={newCert.issue_date}
                    onChange={(e) => setNewCert({ ...newCert, issue_date: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="new-cert-url" className="block text-xs font-semibold text-neutral-300">
                    Certificate Verification URL (optional)
                  </label>
                  <input
                    id="new-cert-url"
                    type="url"
                    placeholder="https://..."
                    value={newCert.url}
                    onChange={(e) => setNewCert({ ...newCert, url: e.target.value })}
                    className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || !newCert.title.trim() || !newCert.provider.trim()}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Certificate
              </button>
            </form>

            {/* Edit Certificate Form */}
            {editingCert && (
              <form
                onSubmit={handleUpdateCert}
                className="bg-emerald-950/20 border border-emerald-500/40 rounded-2xl p-6 backdrop-blur-md space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white flex items-center gap-2 min-w-0">
                    <Pencil className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span className="truncate">Edit Certificate #{editingCert.id}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingCert(null)}
                    aria-label="Close edit certificate form"
                    className="text-neutral-400 hover:text-white p-1 shrink-0 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-cert-title" className="block text-xs font-semibold text-neutral-300">
                      Certificate Title *
                    </label>
                    <input
                      id="edit-cert-title"
                      type="text"
                      required
                      value={editingCert.title}
                      onChange={(e) => setEditingCert({ ...editingCert, title: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-cert-provider" className="block text-xs font-semibold text-neutral-300">
                      Issuing Organization / Provider *
                    </label>
                    <input
                      id="edit-cert-provider"
                      type="text"
                      required
                      value={editingCert.provider}
                      onChange={(e) => setEditingCert({ ...editingCert, provider: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-cert-credential-id" className="block text-xs font-semibold text-neutral-300">
                      Credential ID (optional)
                    </label>
                    <input
                      id="edit-cert-credential-id"
                      type="text"
                      value={editingCert.credential_id}
                      onChange={(e) => setEditingCert({ ...editingCert, credential_id: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-cert-issue-date" className="block text-xs font-semibold text-neutral-300">
                      Issue Year / Date
                    </label>
                    <input
                      id="edit-cert-issue-date"
                      type="text"
                      value={editingCert.issue_date}
                      onChange={(e) => setEditingCert({ ...editingCert, issue_date: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="edit-cert-url" className="block text-xs font-semibold text-neutral-300">
                      Certificate Verification URL (optional)
                    </label>
                    <input
                      id="edit-cert-url"
                      type="url"
                      value={editingCert.url}
                      onChange={(e) => setEditingCert({ ...editingCert, url: e.target.value })}
                      className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving || !editingCert.title.trim() || !editingCert.provider.trim()}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCert(null)}
                    className="rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-4 flex flex-col justify-between min-w-0"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider break-words">
                      {cert.provider}
                    </span>
                    <h4 className="font-bold text-white text-xs mt-1 leading-snug break-words">{cert.title}</h4>
                    {cert.credential_id && (
                      <p className="text-[10px] text-neutral-500 mt-1 break-all">ID: {cert.credential_id}</p>
                    )}
                  </div>
                  <div className="mt-3 pt-2 border-t border-neutral-800 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-neutral-400">{cert.issue_date}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCert({
                            id: cert.id,
                            credential_id: cert.credential_id || '',
                            title: cert.title,
                            provider: cert.provider,
                            issue_date: cert.issue_date || '',
                            url: cert.url || '',
                          })
                        }
                        aria-label={`Edit certificate ${cert.title}`}
                        className="text-neutral-500 hover:text-emerald-400 transition-colors p-1 cursor-pointer"
                        title="Edit Certificate"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCert(cert.id)}
                        aria-label={`Delete certificate ${cert.title}`}
                        className="text-neutral-500 hover:text-red-400 p-1 cursor-pointer"
                        title="Delete Certificate"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. MESSAGES / INBOX TAB */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Mail className="h-5 w-5 text-emerald-400" />
                Contact Inbox ({messages.length})
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Messages received from the portfolio contact form (stored in Neon Postgres guestbook_messages).
              </p>
            </div>

            {messages.length === 0 ? (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-8 text-center">
                <p className="text-sm font-medium text-neutral-300">No contact messages yet.</p>
                <p className="text-xs text-neutral-500 mt-1">
                  Submissions sent through the public contact form will appear here.
                </p>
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
                      className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 flex flex-wrap items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-white text-sm break-words">{msg.name}</h3>
                          {msg.email && (
                            <a
                              href={`mailto:${msg.email}`}
                              className="text-xs text-emerald-400 hover:text-emerald-300 underline-offset-2 hover:underline break-all"
                            >
                              {msg.email}
                            </a>
                          )}
                          <span className="text-[11px] text-neutral-500">{formattedDate}</span>
                        </div>
                        <p className="text-xs text-neutral-200 whitespace-pre-wrap break-words leading-relaxed">
                          {msg.message}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          aria-label={`Delete message from ${msg.name}`}
                          className="text-neutral-500 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10 cursor-pointer"
                          title="Delete Message"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 7. SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-md bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-400" />
              Update Admin Password
            </h3>
            <p className="text-xs text-neutral-400">
              Change the password required to access this admin panel. Updating your password invalidates all active
              sessions and requires signing in again.
            </p>

            <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
              <div>
                <label htmlFor="admin-current-password" className="block text-xs font-semibold text-neutral-300">
                  Current Password
                </label>
                <input
                  id="admin-current-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="admin-new-password" className="block text-xs font-semibold text-neutral-300">
                  New Password (min 8 chars)
                </label>
                <input
                  id="admin-new-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Enter new secure password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 block w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving || !currentPassword || newPassword.length < 8}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4 py-2.5 text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Update Password
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
