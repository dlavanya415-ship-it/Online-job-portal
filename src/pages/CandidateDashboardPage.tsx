import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Check,
  Columns3,
  FileText,
  GraduationCap,
  List,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { JobCard } from '../components/JobCard.tsx';
import { ApplicationStatusBadge } from '../components/StatusBadge.tsx';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import type { ApplicationStatus, CandidateProfile } from '../types.ts';
import { calculateProfileCompleteness, formatSalaryRange } from '../utils/format.ts';

type DashboardTab = 'applications' | 'saved' | 'profile';
type TrackerViewMode = 'list' | 'kanban';

const KANBAN_COLUMNS: ApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Offer',
  'Rejected',
];

export function CandidateDashboardPage() {
  const {
    jobs,
    applications,
    savedJobIds,
    candidateProfile,
    saveProfile,
    navigate,
  } = useHireFlow();

  const [activeTab, setActiveTab] = useState<DashboardTab>('applications');
  const [trackerView, setTrackerView] = useState<TrackerViewMode>('list');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All');

  // Editable Profile State
  const [draftProfile, setDraftProfile] = useState<CandidateProfile>(candidateProfile);
  const [newSkill, setNewSkill] = useState('');
  const [newExp, setNewExp] = useState({ role: '', company: '', period: '', summary: '' });
  const [newEdu, setNewEdu] = useState({ degree: '', institution: '', year: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  useEffect(() => {
    setDraftProfile(candidateProfile);
  }, [candidateProfile]);

  const myApplications = useMemo(
    () => applications.filter((a) => a.candidateId === candidateProfile.id),
    [applications, candidateProfile.id]
  );

  const filteredApplications = useMemo(() => {
    if (statusFilter === 'All') return myApplications;
    return myApplications.filter((a) => a.status === statusFilter);
  }, [myApplications, statusFilter]);

  const savedJobs = useMemo(
    () => jobs.filter((j) => savedJobIds.includes(j.id)),
    [jobs, savedJobIds]
  );

  const interviewCount = myApplications.filter((a) => a.status === 'Interview').length;
  const completeness = calculateProfileCompleteness(draftProfile);

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!draftProfile.skills.includes(trimmed)) {
      setDraftProfile((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skill: string) => {
    setDraftProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleAddExperience = () => {
    if (!newExp.role.trim() || !newExp.company.trim()) return;
    setDraftProfile((prev) => ({
      ...prev,
      experience: [
        {
          id: `exp-${Date.now()}`,
          role: newExp.role.trim(),
          company: newExp.company.trim(),
          period: newExp.period.trim() || '2024 – Present',
          summary: newExp.summary.trim(),
        },
        ...prev.experience,
      ],
    }));
    setNewExp({ role: '', company: '', period: '', summary: '' });
  };

  const handleAddEducation = () => {
    if (!newEdu.degree.trim() || !newEdu.institution.trim()) return;
    setDraftProfile((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: newEdu.degree.trim(),
          institution: newEdu.institution.trim(),
          year: newEdu.year.trim() || '2024',
        },
      ],
    }));
    setNewEdu({ degree: '', institution: '', year: '' });
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDraftProfile((prev) => ({ ...prev, defaultResumeName: file.name }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSavedNotice(false);
    setProfileSaving(true);
    const res = await saveProfile(draftProfile);
    setProfileSaving(false);
    if (!res.ok) {
      setProfileError(res.error || 'Could not update profile.');
      return;
    }
    setProfileSavedNotice(true);
    window.setTimeout(() => setProfileSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={candidateProfile.avatarUrl}
            alt={candidateProfile.fullName}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {candidateProfile.fullName}
            </h1>
            <p className="text-sm text-slate-600">
              {candidateProfile.headline} · {candidateProfile.location}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          Browse Open Roles
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Applications Sent</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {myApplications.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Interviews Scheduled</p>
          <p className="mt-2 font-display text-3xl font-bold text-indigo-600 tabular-nums">
            {interviewCount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Saved Jobs</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {savedJobs.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-500">Profile Completeness</span>
            <span className="font-mono font-semibold text-emerald-600 tabular-nums">
              {completeness}%
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${completeness}%` }}
            />
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
        {(
          [
            { id: 'applications', label: `Application Tracker (${myApplications.length})` },
            { id: 'saved', label: `Saved Jobs (${savedJobs.length})` },
            { id: 'profile', label: 'Profile & Resume' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Application Tracker */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', ...KANBAN_COLUMNS] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === status
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setTrackerView('list')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  trackerView === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setTrackerView('kanban')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  trackerView === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>Kanban</span>
              </button>
            </div>
          </div>

          {myApplications.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
              <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                No applications submitted yet
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore open roles and submit a Quick Apply to track your progress here.
              </p>
              <button
                type="button"
                onClick={() => navigate('/jobs')}
                className="mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium cursor-pointer"
              >
                Find Jobs
              </button>
            </div>
          ) : trackerView === 'list' ? (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3.5 px-5">Role & Company</th>
                      <th className="py-3.5 px-5">Compensation</th>
                      <th className="py-3.5 px-5">Resume Used</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Applied</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredApplications.map((app) => {
                      const job = jobs.find((j) => j.id === app.jobId);
                      return (
                        <tr
                          key={app.id}
                          onClick={() => job && navigate(`/jobs/${job.id}`)}
                          className="hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <td className="py-4 px-5">
                            <p className="font-semibold text-slate-900">
                              {job?.title ?? 'Role Listing'}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {job?.companyName ?? 'Employer'} · {job?.location ?? 'Remote'}
                            </p>
                          </td>
                          <td className="py-4 px-5 font-mono text-xs text-slate-700 tabular-nums">
                            {job ? formatSalaryRange(job.salaryMin, job.salaryMax) : '—'}
                          </td>
                          <td className="py-4 px-5 text-xs text-slate-600">{app.resumeName}</td>
                          <td className="py-4 px-5">
                            <ApplicationStatusBadge status={app.status} />
                          </td>
                          <td className="py-4 px-5 text-right text-xs text-slate-500 tabular-nums">
                            {new Date(app.appliedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
              {KANBAN_COLUMNS.map((col) => {
                const colApps = myApplications.filter((a) => a.status === col);
                return (
                  <div
                    key={col}
                    className="bg-slate-100/70 border border-slate-200 rounded-xl p-3 space-y-2.5 min-h-[180px]"
                  >
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-semibold text-slate-700">{col}</span>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        {colApps.length}
                      </span>
                    </div>
                    {colApps.length === 0 ? (
                      <p className="text-xs text-slate-400 px-1 py-4">No applications</p>
                    ) : (
                      colApps.map((app) => {
                        const job = jobs.find((j) => j.id === app.jobId);
                        return (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => job && navigate(`/jobs/${job.id}`)}
                            className="w-full text-left p-3 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 transition-colors cursor-pointer"
                          >
                            <p className="text-xs font-semibold text-slate-900 line-clamp-2">
                              {job?.title ?? 'Role'}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-1">
                              {job?.companyName ?? ''}
                            </p>
                            {job && (
                              <p className="text-[11px] font-mono text-slate-600 mt-1.5 tabular-nums">
                                {formatSalaryRange(job.salaryMin, job.salaryMax)}
                              </p>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Saved Jobs */}
      {activeTab === 'saved' && (
        <div>
          {savedJobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                No saved jobs yet
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Bookmark roles while browsing to compare compensation and apply later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Profile & Resume Manager */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {profileError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                {profileError}
              </div>
            )}

            {/* Basic Info */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                Candidate Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={draftProfile.fullName}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, fullName: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={draftProfile.headline}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, headline: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={draftProfile.location}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, location: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={draftProfile.email}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, email: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Portfolio URL
                  </label>
                  <input
                    type="url"
                    value={draftProfile.portfolioUrl}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, portfolioUrl: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={draftProfile.linkedinUrl}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, linkedinUrl: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Professional Summary
                </label>
                <textarea
                  rows={3}
                  value={draftProfile.bio}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            {/* Skills */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {draftProfile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-medium text-indigo-700"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="hover:text-indigo-900 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g. Kubernetes, Figma)..."
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-4 h-10 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Work Experience */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">Work Experience</h2>
              <div className="space-y-3">
                {draftProfile.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{exp.role}</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {exp.company} · {exp.period}
                      </p>
                      {exp.summary && (
                        <p className="text-xs text-slate-600 mt-2">{exp.summary}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({
                          ...p,
                          experience: p.experience.filter((item) => item.id !== exp.id),
                        }))
                      }
                      aria-label={`Remove ${exp.role}`}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  placeholder="Role title"
                  value={newExp.role}
                  onChange={(e) => setNewExp((s) => ({ ...s, role: e.target.value }))}
                  className="h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Company"
                  value={newExp.company}
                  onChange={(e) => setNewExp((s) => ({ ...s, company: e.target.value }))}
                  className="h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Period (e.g. 2021 – 2023)"
                  value={newExp.period}
                  onChange={(e) => setNewExp((s) => ({ ...s, period: e.target.value }))}
                  className="h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Brief impact summary"
                  value={newExp.summary}
                  onChange={(e) => setNewExp((s) => ({ ...s, summary: e.target.value }))}
                  className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  + Add Experience
                </button>
              </div>
            </div>

            {/* Education */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">Education</h2>
              <div className="space-y-3">
                {draftProfile.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <GraduationCap className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{edu.degree}</p>
                        <p className="text-xs text-slate-600">
                          {edu.institution} · {edu.year}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({
                          ...p,
                          education: p.education.filter((item) => item.id !== edu.id),
                        }))
                      }
                      aria-label={`Remove ${edu.degree}`}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  placeholder="Degree / Certificate"
                  value={newEdu.degree}
                  onChange={(e) => setNewEdu((s) => ({ ...s, degree: e.target.value }))}
                  className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Institution"
                  value={newEdu.institution}
                  onChange={(e) => setNewEdu((s) => ({ ...s, institution: e.target.value }))}
                  className="h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  + Add Education
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Default Resume & Save */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">Default Resume</h2>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <FileText className="w-6 h-6 text-indigo-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {draftProfile.defaultResumeName}
                  </p>
                  <p className="text-xs text-slate-500">Used automatically in Quick Apply</p>
                </div>
              </div>

              <label className="w-full h-10 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Replace Default Resume (PDF/DOCX)</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="sr-only"
                />
              </label>

              <button
                type="submit"
                disabled={profileSaving}
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                {profileSavedNotice ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Profile Saved</span>
                  </>
                ) : profileSaving ? (
                  <span>Saving Changes...</span>
                ) : (
                  <span>Save Profile Changes</span>
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
