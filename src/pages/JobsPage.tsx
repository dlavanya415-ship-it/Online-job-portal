import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CompanyLogo } from '../components/CompanyLogo.tsx';
import { JobCard } from '../components/JobCard.tsx';
import { WorkModeBadge } from '../components/StatusBadge.tsx';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import { JOB_CATEGORIES } from '../data/seedData.ts';
import type { ExperienceLevel, JobCategory, JobType, WorkMode } from '../types.ts';
import { formatPostedTime, formatSalaryRange } from '../utils/format.ts';

type SortOption = 'relevant' | 'newest' | 'salary';
type DatePostedFilter = 'any' | '24h' | 'week' | 'month';

const JOB_TYPES: JobType[] = ['Full-time', 'Part-time', 'Contract', 'Internship'];
const WORK_MODES: WorkMode[] = ['Remote', 'Hybrid', 'On-site'];
const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Entry', 'Mid', 'Senior', 'Lead'];
const ITEMS_PER_PAGE = 6;

export function JobsPage() {
  const {
    jobs,
    companies,
    savedJobIds,
    applications,
    candidateProfile,
    searchPrefill,
    clearSearchPrefill,
    toggleBookmark,
    openQuickApply,
    navigate,
  } = useHireFlow();

  const [query, setQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | 'All'>('All');
  const [selectedJobTypes, setSelectedJobTypes] = useState<JobType[]>([]);
  const [selectedWorkModes, setSelectedWorkModes] = useState<WorkMode[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<ExperienceLevel[]>([]);
  const [minSalary, setMinSalary] = useState<number>(40000);
  const [datePosted, setDatePosted] = useState<DatePostedFilter>('any');
  const [sortBy, setSortBy] = useState<SortOption>('relevant');
  const [currentPage, setCurrentPage] = useState(1);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  // Collapsible filter group states
  const [openGroups, setOpenGroups] = useState({
    category: true,
    jobType: true,
    workMode: true,
    experience: true,
    salary: true,
    datePosted: true,
  });

  useEffect(() => {
    if (!searchPrefill) return;
    if (searchPrefill.query !== undefined) setQuery(searchPrefill.query);
    if (searchPrefill.location !== undefined) setLocationQuery(searchPrefill.location);
    if (searchPrefill.category !== undefined) setSelectedCategory(searchPrefill.category);
    if (searchPrefill.workMode !== undefined) {
      setSelectedWorkModes([searchPrefill.workMode]);
    }
    setCurrentPage(1);
    clearSearchPrefill();
  }, [searchPrefill, clearSearchPrefill]);

  const toggleGroup = (key: keyof typeof openGroups) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleArrayFilter = <T,>(list: T[], item: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
    setCurrentPage(1);
  };

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();

    const list = jobs.filter((job) => {
      if (job.status !== 'Active') return false;
      if (q) {
        const haystack = `${job.title} ${job.companyName} ${job.category} ${job.overview}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (loc) {
        const locHaystack = `${job.location} ${job.workMode}`.toLowerCase();
        if (!locHaystack.includes(loc)) return false;
      }
      if (selectedCategory !== 'All' && job.category !== selectedCategory) return false;
      if (selectedJobTypes.length > 0 && !selectedJobTypes.includes(job.jobType)) return false;
      if (selectedWorkModes.length > 0 && !selectedWorkModes.includes(job.workMode)) return false;
      if (selectedExperience.length > 0 && !selectedExperience.includes(job.experienceLevel)) return false;
      if (job.salaryMax < minSalary) return false;
      if (datePosted === '24h' && job.postedHoursAgo > 24) return false;
      if (datePosted === 'week' && job.postedHoursAgo > 24 * 7) return false;
      if (datePosted === 'month' && job.postedHoursAgo > 24 * 30) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') return a.postedHoursAgo - b.postedHoursAgo;
      if (sortBy === 'salary') return b.salaryMax - a.salaryMax;
      // Most relevant: featured first, then newest
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.postedHoursAgo - b.postedHoursAgo;
    });
  }, [
    jobs,
    query,
    locationQuery,
    selectedCategory,
    selectedJobTypes,
    selectedWorkModes,
    selectedExperience,
    minSalary,
    datePosted,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedJobs = filteredJobs.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  // Keep split-pane preview synced with visible list
  const previewJob = useMemo(() => {
    if (selectedJobId) {
      const found = filteredJobs.find((j) => j.id === selectedJobId);
      if (found) return found;
    }
    return paginatedJobs[0] ?? filteredJobs[0] ?? null;
  }, [filteredJobs, paginatedJobs, selectedJobId]);

  const activeChips: Array<{ id: string; label: string; onClear: () => void }> = [];
  if (query.trim()) {
    activeChips.push({ id: 'q', label: `Keyword: "${query.trim()}"`, onClear: () => setQuery('') });
  }
  if (locationQuery.trim()) {
    activeChips.push({
      id: 'loc',
      label: `Location: "${locationQuery.trim()}"`,
      onClear: () => setLocationQuery(''),
    });
  }
  if (selectedCategory !== 'All') {
    activeChips.push({
      id: 'cat',
      label: selectedCategory,
      onClear: () => setSelectedCategory('All'),
    });
  }
  selectedJobTypes.forEach((t) =>
    activeChips.push({
      id: `jt-${t}`,
      label: t,
      onClear: () => setSelectedJobTypes((prev) => prev.filter((x) => x !== t)),
    })
  );
  selectedWorkModes.forEach((m) =>
    activeChips.push({
      id: `wm-${m}`,
      label: m,
      onClear: () => setSelectedWorkModes((prev) => prev.filter((x) => x !== m)),
    })
  );
  selectedExperience.forEach((ex) =>
    activeChips.push({
      id: `ex-${ex}`,
      label: `${ex} Level`,
      onClear: () => setSelectedExperience((prev) => prev.filter((x) => x !== ex)),
    })
  );
  if (minSalary > 40000) {
    activeChips.push({
      id: 'sal',
      label: `Min $${Math.round(minSalary / 1000)}k`,
      onClear: () => setMinSalary(40000),
    });
  }
  if (datePosted !== 'any') {
    const map: Record<DatePostedFilter, string> = {
      any: '',
      '24h': 'Past 24h',
      week: 'Past Week',
      month: 'Past Month',
    };
    activeChips.push({
      id: 'date',
      label: map[datePosted],
      onClear: () => setDatePosted('any'),
    });
  }

  const clearAllFilters = () => {
    setQuery('');
    setLocationQuery('');
    setSelectedCategory('All');
    setSelectedJobTypes([]);
    setSelectedWorkModes([]);
    setSelectedExperience([]);
    setMinSalary(40000);
    setDatePosted('any');
    setCurrentPage(1);
  };

  const renderFilterSidebarContent = () => (
    <div className="space-y-5">
      {/* Category */}
      <div className="border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => toggleGroup('category')}
          className="w-full flex items-center justify-between text-sm font-semibold text-slate-900 cursor-pointer"
        >
          <span>Department</span>
          {openGroups.category ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {openGroups.category && (
          <div className="mt-3 space-y-1.5">
            {(['All', ...JOB_CATEGORIES] as const).map((cat) => (
              <label key={cat} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === cat}
                  onChange={() => {
                    setSelectedCategory(cat);
                    setCurrentPage(1);
                  }}
                  className="accent-indigo-600 w-4 h-4"
                />
                <span>{cat === 'All' ? 'All Departments' : cat}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Job Type */}
      <div className="border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => toggleGroup('jobType')}
          className="w-full flex items-center justify-between text-sm font-semibold text-slate-900 cursor-pointer"
        >
          <span>Job Type</span>
          {openGroups.jobType ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {openGroups.jobType && (
          <div className="mt-3 space-y-2">
            {JOB_TYPES.map((type) => (
              <label key={type} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedJobTypes.includes(type)}
                  onChange={() => toggleArrayFilter(selectedJobTypes, type, setSelectedJobTypes)}
                  className="accent-indigo-600 w-4 h-4 rounded"
                />
                <span>{type}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Work Mode */}
      <div className="border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => toggleGroup('workMode')}
          className="w-full flex items-center justify-between text-sm font-semibold text-slate-900 cursor-pointer"
        >
          <span>Work Mode</span>
          {openGroups.workMode ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {openGroups.workMode && (
          <div className="mt-3 space-y-2">
            {WORK_MODES.map((mode) => (
              <label key={mode} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedWorkModes.includes(mode)}
                  onChange={() => toggleArrayFilter(selectedWorkModes, mode, setSelectedWorkModes)}
                  className="accent-indigo-600 w-4 h-4 rounded"
                />
                <span>{mode}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Experience Level */}
      <div className="border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => toggleGroup('experience')}
          className="w-full flex items-center justify-between text-sm font-semibold text-slate-900 cursor-pointer"
        >
          <span>Experience Level</span>
          {openGroups.experience ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {openGroups.experience && (
          <div className="mt-3 space-y-2">
            {EXPERIENCE_LEVELS.map((lvl) => (
              <label key={lvl} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedExperience.includes(lvl)}
                  onChange={() =>
                    toggleArrayFilter(selectedExperience, lvl, setSelectedExperience)
                  }
                  className="accent-indigo-600 w-4 h-4 rounded"
                />
                <span>{lvl}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Salary Range Slider */}
      <div className="border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => toggleGroup('salary')}
          className="w-full flex items-center justify-between text-sm font-semibold text-slate-900 cursor-pointer"
        >
          <span>Minimum Salary</span>
          {openGroups.salary ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {openGroups.salary && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-500">At least</span>
              <span className="font-mono font-semibold text-indigo-600 tabular-nums">
                ${Math.round(minSalary / 1000)}k+ / yr
              </span>
            </div>
            <input
              type="range"
              min={40000}
              max={220000}
              step={10000}
              value={minSalary}
              onChange={(e) => {
                setMinSalary(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Minimum annual salary"
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
              <span>$40k</span>
              <span>$130k</span>
              <span>$220k</span>
            </div>
          </div>
        )}
      </div>

      {/* Date Posted */}
      <div>
        <button
          type="button"
          onClick={() => toggleGroup('datePosted')}
          className="w-full flex items-center justify-between text-sm font-semibold text-slate-900 cursor-pointer"
        >
          <span>Date Posted</span>
          {openGroups.datePosted ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {openGroups.datePosted && (
          <div className="mt-3 space-y-1.5">
            {(
              [
                { value: 'any', label: 'Any time' },
                { value: '24h', label: 'Past 24 hours' },
                { value: 'week', label: 'Past week' },
                { value: 'month', label: 'Past month' },
              ] as const
            ).map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="radio"
                  name="datePosted"
                  checked={datePosted === opt.value}
                  onChange={() => {
                    setDatePosted(opt.value);
                    setCurrentPage(1);
                  }}
                  className="accent-indigo-600 w-4 h-4"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const previewCompany = previewJob
    ? companies.find((c) => c.id === previewJob.companyId)
    : undefined;
  const previewIsSaved = previewJob ? savedJobIds.includes(previewJob.id) : false;
  const previewHasApplied = previewJob
    ? applications.some(
        (a) => a.jobId === previewJob.id && a.candidateId === candidateProfile.id
      )
    : false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Bar Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2.5 px-3.5 h-11 rounded-xl border border-slate-200 bg-slate-50/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-600">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search role, skill, or company..."
              aria-label="Search role, skill, or company"
              className="w-full text-sm text-slate-900 bg-transparent focus:outline-none"
            />
          </div>

          <div className="md:w-72 flex items-center gap-2.5 px-3.5 h-11 rounded-xl border border-slate-200 bg-slate-50/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-600">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => {
                setLocationQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder='City, state, or "Remote"'
              aria-label="Filter by location"
              className="w-full text-sm text-slate-900 bg-transparent focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
            {activeChips.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs tabular-nums">
                {activeChips.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Layout: Sidebar + Results + Split-Pane Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 sticky top-24">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-slate-900">Filters</h2>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>
          {renderFilterSidebarContent()}
        </aside>

        {/* Results Feed + Split Preview */}
        <div className="lg:col-span-9 space-y-4">
          {/* Toolbar: Count + Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-600 tabular-nums">
              Showing <span className="font-semibold text-slate-900">{filteredJobs.length}</span>{' '}
              open {filteredJobs.length === 1 ? 'role' : 'roles'}
            </p>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-jobs" className="text-xs font-medium text-slate-500">
                Sort by:
              </label>
              <select
                id="sort-jobs"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
              >
                <option value="relevant">Most Relevant</option>
                <option value="newest">Newest</option>
                <option value="salary">Highest Salary</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={chip.onClear}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-medium text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 px-2 py-1 cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {filteredJobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <h3 className="font-display text-lg font-bold text-slate-900">
                No matching roles found
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
                Try broadening your keyword, lowering the minimum salary slider, or clearing one of
                your active filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Job Cards Column */}
              <div className="xl:col-span-6 space-y-3.5">
                {paginatedJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    compact
                    selected={previewJob?.id === job.id}
                    onSelect={() => setSelectedJobId(job.id)}
                  />
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pt-3 flex items-center justify-between border-t border-slate-200">
                    <span className="text-xs text-slate-500 tabular-nums">
                      Page {safePage} of {totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop Interactive Split-Pane Job Preview */}
              {previewJob && (
                <div className="hidden xl:block xl:col-span-6 bg-white border border-slate-200 rounded-2xl sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
                  <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <CompanyLogo
                          variant={previewCompany?.logoVariant}
                          name={previewJob.companyName}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <h2 className="font-display text-xl font-bold text-slate-900">
                            {previewJob.title}
                          </h2>
                          <p className="text-sm text-slate-600 mt-0.5">
                            {previewJob.companyName} · {previewJob.location}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(previewJob.id)}
                        aria-label="Toggle save job"
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                          previewIsSaved
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${previewIsSaved ? 'fill-indigo-600' : ''}`} />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <WorkModeBadge mode={previewJob.workMode} />
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatSalaryRange(previewJob.salaryMin, previewJob.salaryMax)}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span>{previewJob.jobType}</span>
                      <span className="text-slate-300">·</span>
                      <span>{previewJob.experienceLevel}</span>
                      <span className="text-slate-300">·</span>
                      <span className="tabular-nums">
                        {formatPostedTime(previewJob.postedHoursAgo, previewJob.createdAt)}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      {previewHasApplied ? (
                        <span className="px-4 py-2.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-medium inline-flex items-center gap-1.5">
                          <Check className="w-4 h-4" />
                          Applied
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openQuickApply(previewJob)}
                          className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
                        >
                          Quick Apply
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/jobs/${previewJob.id}`)}
                        className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Full Details</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 space-y-6 text-sm text-slate-700 leading-relaxed">
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900 mb-2">
                        Role Overview
                      </h3>
                      <p>{previewJob.overview}</p>
                    </div>

                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900 mb-2">
                        Key Responsibilities
                      </h3>
                      <ul className="space-y-1.5 list-disc pl-5">
                        {previewJob.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900 mb-2">
                        Requirements & Qualifications
                      </h3>
                      <ul className="space-y-1.5 list-disc pl-5">
                        {previewJob.requirements.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900 mb-2">
                        Benefits & Perks
                      </h3>
                      <ul className="space-y-1.5 list-disc pl-5">
                        {previewJob.benefits.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Job filters"
        >
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-xl flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">Filter Jobs</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">{renderFilterSidebarContent()}</div>
            <div className="p-4 border-t border-slate-200 flex items-center gap-2">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 h-11 rounded-lg border border-slate-200 text-sm font-medium text-slate-700"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 h-11 rounded-lg bg-indigo-600 text-white text-sm font-medium"
              >
                Show {filteredJobs.length} Roles
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
