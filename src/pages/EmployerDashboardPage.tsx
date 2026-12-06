import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CompanyLogo } from '../components/CompanyLogo.tsx';
import {
  ApplicationStatusBadge,
  JobStatusBadge,
  WorkModeBadge,
} from '../components/StatusBadge.tsx';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import { JOB_CATEGORIES } from '../data/seedData.ts';
import type {
  ApplicationStatus,
  ExperienceLevel,
  JobApplication,
  JobCategory,
  JobListing,
  JobStatus,
  JobType,
  WorkMode,
} from '../types.ts';
import { formatSalaryRange, safeHref } from '../utils/format.ts';

type EmployerTab = 'manage' | 'post' | 'pipeline';

const STAGES: ApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Offer',
  'Rejected',
];

export function EmployerDashboardPage() {
  const {
    jobs,
    companies,
    applications,
    createJob,
    updateJob,
    deleteJob,
    updateApplicationStatus,
    navigate,
  } = useHireFlow();

  const [activeTab, setActiveTab] = useState<EmployerTab>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') === 'post' ? 'post' : 'manage';
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'post') {
      setActiveTab('post');
    }
  }, []);

  // Post a Job Form State
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState(companies[0]?.name ?? 'Veloce Cloud');
  const [category, setCategory] = useState<JobCategory>('Engineering');
  const [jobType, setJobType] = useState<JobType>('Full-time');
  const [workMode, setWorkMode] = useState<WorkMode>('Remote');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Senior');
  const [location, setLocation] = useState('San Francisco, CA');
  const [salaryMin, setSalaryMin] = useState(140000);
  const [salaryMax, setSalaryMax] = useState(180000);
  const [overview, setOverview] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState(
    'Design and ship resilient customer-facing workflows\nCollaborate with cross-functional product and design leads'
  );
  const [requirementsText, setRequirementsText] = useState(
    '4+ years of relevant domain experience\nStrong written communication and ownership mindset'
  );
  const [benefitsText, setBenefitsText] = useState(
    '100% medical, dental, and vision coverage\nAnnual $2,000 learning & home office budget'
  );
  const [screeningQuestions, setScreeningQuestions] = useState<string[]>([
    'What makes you excited about this role?',
  ]);
  const [newQuestion, setNewQuestion] = useState('');
  const [featured, setFeatured] = useState(true);
  const [postError, setPostError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  // Manage Listings Edit Modal State
  const [editingJob, setEditingJob] = useState<JobListing | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Applicant Pipeline Filters & Resume Preview
  const [pipelineJobFilter, setPipelineJobFilter] = useState<string>('All');
  const [pipelineStatusFilter, setPipelineStatusFilter] = useState<ApplicationStatus | 'All'>('All');
  const [previewResumeApp, setPreviewResumeApp] = useState<JobApplication | null>(null);

  const filteredApplications = useMemo(() => {
    return applications.filter((a) => {
      if (pipelineJobFilter !== 'All' && a.jobId !== pipelineJobFilter) return false;
      if (pipelineStatusFilter !== 'All' && a.status !== pipelineStatusFilter) return false;
      return true;
    });
  }, [applications, pipelineJobFilter, pipelineStatusFilter]);

  const activeJobsCount = jobs.filter((j) => j.status === 'Active').length;
  const interviewStageCount = applications.filter((a) => a.status === 'Interview').length;

  const handlePublishJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError(null);
    if (!title.trim() || !location.trim() || !overview.trim()) {
      setPostError('Please fill out the job title, location, and role overview.');
      return;
    }
    if (salaryMax < salaryMin) {
      setPostError('Maximum salary must be greater than or equal to minimum salary.');
      return;
    }

    const splitLines = (text: string) =>
      text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    setPosting(true);
    const res = await createJob({
      title: title.trim(),
      companyName: companyName.trim(),
      category,
      location: location.trim(),
      workMode,
      jobType,
      experienceLevel,
      salaryMin: Number(salaryMin),
      salaryMax: Number(salaryMax),
      featured,
      overview: overview.trim(),
      responsibilities: splitLines(responsibilitiesText),
      requirements: splitLines(requirementsText),
      benefits: splitLines(benefitsText),
      screeningQuestions: screeningQuestions.filter((q) => q.trim().length > 0),
    });
    setPosting(false);

    if (!res.ok) {
      setPostError(res.error || 'Failed to publish job.');
      return;
    }

    setTitle('');
    setOverview('');
    setActiveTab('manage');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;
    await updateJob(editingJob.id, {
      title: editingJob.title,
      location: editingJob.location,
      workMode: editingJob.workMode,
      jobType: editingJob.jobType,
      experienceLevel: editingJob.experienceLevel,
      salaryMin: editingJob.salaryMin,
      salaryMax: editingJob.salaryMax,
      overview: editingJob.overview,
    });
    setEditingJob(null);
  };

  const previewCompany = companies.find(
    (c) => c.name.toLowerCase() === companyName.toLowerCase()
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Employer Hiring Workspace
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Publish open positions, manage active listings, and review incoming candidates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('post')}
          className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Post a New Job</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Job Postings</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {activeJobsCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Applicants</p>
          <p className="mt-2 font-display text-3xl font-bold text-indigo-600 tabular-nums">
            {applications.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Candidates in Interview</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-600 tabular-nums">
            {interviewStageCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
        {(
          [
            { id: 'manage', label: `Manage Listings (${jobs.length})` },
            { id: 'pipeline', label: `Applicant Pipeline (${applications.length})` },
            { id: 'post', label: 'Post a Job' },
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

      {/* Tab 1: Manage Listings */}
      {activeTab === 'manage' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Role & Company</th>
                  <th className="py-3.5 px-5">Work Mode & Pay</th>
                  <th className="py-3.5 px-5">Applicants</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {jobs.map((job) => {
                  const applicantCount = applications.filter((a) => a.jobId === job.id).length;
                  return (
                    <tr key={job.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5">
                        <button
                          type="button"
                          onClick={() => navigate(`/jobs/${job.id}`)}
                          className="font-semibold text-slate-900 hover:text-indigo-600 text-left cursor-pointer"
                        >
                          {job.title}
                        </button>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {job.companyName} · {job.category} · {job.location}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2">
                          <WorkModeBadge mode={job.workMode} />
                          <span className="font-mono text-xs text-slate-700 tabular-nums">
                            {formatSalaryRange(job.salaryMin, job.salaryMax)}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <button
                          type="button"
                          onClick={() => {
                            setPipelineJobFilter(job.id);
                            setActiveTab('pipeline');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 tabular-nums cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>
                            {applicantCount} {applicantCount === 1 ? 'applicant' : 'applicants'}
                          </span>
                        </button>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2">
                          <JobStatusBadge status={job.status} />
                          <select
                            aria-label={`Change status for ${job.title}`}
                            value={job.status}
                            onChange={(e) =>
                              updateJob(job.id, { status: e.target.value as JobStatus })
                            }
                            className="h-8 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-700 cursor-pointer"
                          >
                            <option value="Active">Active</option>
                            <option value="Paused">Paused</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingJob(job)}
                            aria-label={`Edit ${job.title}`}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {deleteConfirmId === job.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteJob(job.id);
                                  setDeleteConfirmId(null);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(job.id)}
                              aria-label={`Delete ${job.title}`}
                              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Applicant Review Pipeline */}
      {activeTab === 'pipeline' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={pipelineJobFilter}
                onChange={(e) => setPipelineJobFilter(e.target.value)}
                aria-label="Filter applicants by job"
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800 cursor-pointer"
              >
                <option value="All">All Job Postings</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} ({j.companyName})
                  </option>
                ))}
              </select>

              <select
                value={pipelineStatusFilter}
                onChange={(e) =>
                  setPipelineStatusFilter(e.target.value as ApplicationStatus | 'All')
                }
                aria-label="Filter applicants by stage"
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800 cursor-pointer"
              >
                <option value="All">All Pipeline Stages</option>
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-slate-500 tabular-nums">
              {filteredApplications.length}{' '}
              {filteredApplications.length === 1 ? 'candidate' : 'candidates'}
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-600">
              No candidates match the selected job or pipeline stage.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApplications.map((app) => {
                const job = jobs.find((j) => j.id === app.jobId);
                const portfolio = safeHref(app.portfolioUrl);
                const linkedin = safeHref(app.linkedinUrl);

                return (
                  <div
                    key={app.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-lg font-bold text-slate-900">
                            {app.candidateName}
                          </h3>
                          <ApplicationStatusBadge status={app.status} />
                        </div>
                        <p className="text-sm text-slate-600 mt-0.5">{app.candidateHeadline}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Applied for{' '}
                          <span className="font-semibold text-slate-800">
                            {job?.title ?? 'Role'}
                          </span>{' '}
                          · {app.candidateEmail}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewResumeApp(app)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Preview Resume</span>
                        </button>
                        {portfolio && (
                          <a
                            href={portfolio}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1"
                          >
                            <span>Portfolio</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {linkedin && (
                          <a
                            href={linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1"
                          >
                            <span>LinkedIn</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    {app.coverNote && (
                      <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200/70 rounded-xl p-3.5">
                        “{app.coverNote}”
                      </p>
                    )}

                    {app.screeningAnswers.length > 0 && (
                      <div className="space-y-1.5 text-xs">
                        {app.screeningAnswers.map((qa) => (
                          <div key={qa.question} className="text-slate-600">
                            <span className="font-semibold text-slate-800">{qa.question}</span> —{' '}
                            {qa.answer || 'No response'}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-400 tabular-nums">
                        Resume: {app.resumeName}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-slate-500 mr-1">Move stage:</span>
                        {(
                          [
                            { status: 'Shortlisted', label: 'Shortlist' },
                            { status: 'Interview', label: 'Interview' },
                            { status: 'Offer', label: 'Offer' },
                            { status: 'Rejected', label: 'Reject' },
                          ] as const
                        ).map((action) => (
                          <button
                            key={action.status}
                            type="button"
                            onClick={() => updateApplicationStatus(app.id, action.status)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              app.status === action.status
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Post a Job Form + Live Preview */}
      {activeTab === 'post' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handlePublishJob} className="lg:col-span-7 space-y-6">
            {postError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                {postError}
              </div>
            )}

            {/* Section 1: Role Basics */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                1. Role Basics
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Backend Engineer"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    list="company-suggestions"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <datalist id="company-suggestions">
                    {companies.map((c) => (
                      <option key={c.id} value={c.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as JobCategory)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
                  >
                    {JOB_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Job Type
                  </label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as JobType)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Experience Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
                  >
                    <option value="Entry">Entry</option>
                    <option value="Mid">Mid</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead">Lead</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Compensation & Location */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                2. Compensation & Location
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. New York, NY or Remote (US)"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Work Mode
                  </label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Minimum Annual Salary ($)
                  </label>
                  <input
                    type="number"
                    min={20000}
                    step={5000}
                    required
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Maximum Annual Salary ($)
                  </label>
                  <input
                    type="number"
                    min={20000}
                    step={5000}
                    required
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4 rounded"
                />
                <span>Feature this role in Featured Openings</span>
              </label>
            </div>

            {/* Section 3: Description & Requirements */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                3. Description & Requirements
              </h2>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Role Overview *
                </label>
                <textarea
                  rows={3}
                  required
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  placeholder="Describe the mission, team structure, and key outcomes for the first 6 months..."
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Key Responsibilities (one per line)
                </label>
                <textarea
                  rows={3}
                  value={responsibilitiesText}
                  onChange={(e) => setResponsibilitiesText(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Requirements (one per line)
                </label>
                <textarea
                  rows={3}
                  value={requirementsText}
                  onChange={(e) => setRequirementsText(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Benefits & Perks (one per line)
                </label>
                <textarea
                  rows={2}
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            {/* Section 4: Screening Questions */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                4. Screening Questions
              </h2>
              <div className="space-y-2">
                {screeningQuestions.map((q, idx) => (
                  <div
                    key={`${q}-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700"
                  >
                    <span>{q}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setScreeningQuestions((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Add an optional candidate screening question..."
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newQuestion.trim()) return;
                    setScreeningQuestions((prev) => [...prev, newQuestion.trim()]);
                    setNewQuestion('');
                  }}
                  className="px-4 h-10 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Add Question
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={posting}
              className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{posting ? 'Publishing Listing...' : 'Publish Job Listing'}</span>
            </button>
          </form>

          {/* Live Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                Live Listing Preview
              </p>
              <div className="flex items-start gap-3.5">
                <CompanyLogo
                  variant={previewCompany?.logoVariant}
                  name={companyName || 'Company'}
                  size="md"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {title.trim() || 'Job Title Preview'}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {companyName || 'Your Company'} · {location || 'Location'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <WorkModeBadge mode={workMode} />
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatSalaryRange(salaryMin || 0, salaryMax || 0)}
                </span>
                <span className="text-slate-300">·</span>
                <span>{jobType}</span>
                <span className="text-slate-300">·</span>
                <span>{experienceLevel}</span>
              </div>

              <div className="pt-4 border-t border-slate-100 text-sm text-slate-700 space-y-3">
                <p className="font-semibold text-slate-900 text-xs">Overview</p>
                <p className="text-xs leading-relaxed text-slate-600">
                  {overview.trim() ||
                    'Your role summary will update here in real time as you type.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Listing Modal */}
      {editingJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingJob(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Edit Job Listing</h2>
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Job Title</label>
              <input
                type="text"
                required
                value={editingJob.title}
                onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={editingJob.location}
                  onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Work Mode</label>
                <select
                  value={editingJob.workMode}
                  onChange={(e) =>
                    setEditingJob({ ...editingJob, workMode: e.target.value as WorkMode })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Min Salary</label>
                <input
                  type="number"
                  value={editingJob.salaryMin}
                  onChange={(e) =>
                    setEditingJob({ ...editingJob, salaryMin: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Max Salary</label>
                <input
                  type="number"
                  value={editingJob.salaryMax}
                  onChange={(e) =>
                    setEditingJob({ ...editingJob, salaryMax: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 font-mono text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Overview</label>
              <textarea
                rows={3}
                value={editingJob.overview}
                onChange={(e) => setEditingJob({ ...editingJob, overview: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Resume Preview Modal */}
      {previewResumeApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewResumeApp(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {previewResumeApp.resumeName}
                </h2>
                <p className="text-xs text-slate-500">
                  {previewResumeApp.candidateName} · {previewResumeApp.candidateEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResumeApp(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-5 leading-relaxed">
                {previewResumeApp.resumePreviewText}
              </pre>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setPreviewResumeApp(null)}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
