import { useMemo, useState } from 'react';
import { JobCard } from '../components/JobCard.tsx';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import { JOB_CATEGORIES } from '../data/seedData.ts';
import type { ExperienceLevel, JobCategory } from '../types.ts';

const LEVELS: Array<ExperienceLevel | 'All'> = ['All', 'Entry', 'Mid', 'Senior', 'Lead'];

export function SalariesPage() {
  const { jobs } = useHireFlow();
  const [category, setCategory] = useState<JobCategory | 'All'>('All');
  const [level, setLevel] = useState<ExperienceLevel | 'All'>('All');

  const activeJobs = useMemo(() => jobs.filter((j) => j.status === 'Active'), [jobs]);

  const matchingJobs = useMemo(() => {
    return activeJobs.filter((j) => {
      if (category !== 'All' && j.category !== category) return false;
      if (level !== 'All' && j.experienceLevel !== level) return false;
      return true;
    });
  }, [activeJobs, category, level]);

  const stats = useMemo(() => {
    if (matchingJobs.length === 0) {
      return { min: 0, median: 0, max: 0 };
    }
    const mins = matchingJobs.map((j) => j.salaryMin);
    const maxs = matchingJobs.map((j) => j.salaryMax);
    const mids = matchingJobs
      .map((j) => Math.round((j.salaryMin + j.salaryMax) / 2))
      .sort((a, b) => a - b);
    const midIdx = Math.floor(mids.length / 2);
    return {
      min: Math.min(...mins),
      median: mids[midIdx],
      max: Math.max(...maxs),
    };
  }, [matchingJobs]);

  const categoryBreakdown = useMemo(() => {
    return JOB_CATEGORIES.map((cat) => {
      const catJobs = activeJobs.filter((j) => j.category === cat);
      if (catJobs.length === 0) {
        return { category: cat, count: 0, avgMid: 0, min: 0, max: 0 };
      }
      const avgMid = Math.round(
        catJobs.reduce((sum, j) => sum + (j.salaryMin + j.salaryMax) / 2, 0) / catJobs.length
      );
      return {
        category: cat,
        count: catJobs.length,
        avgMid,
        min: Math.min(...catJobs.map((j) => j.salaryMin)),
        max: Math.max(...catJobs.map((j) => j.salaryMax)),
      };
    });
  }, [activeJobs]);

  const fmtK = (val: number) => (val ? `$${Math.round(val / 1000)}k` : '—');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
          Compensation & Salary Benchmarks
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1.5">
          Live base salary ranges calculated directly from verified active postings on HireFlow.
        </p>
      </div>

      {/* Interactive Filter & Metric Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Department</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as JobCategory | 'All')}
                className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
              >
                <option value="All">All Departments</option>
                {JOB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Experience Level
              </label>
              <div className="inline-flex p-1 bg-slate-100 rounded-lg">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      level === lvl
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            Based on <span className="font-semibold text-slate-900">{matchingJobs.length}</span>{' '}
            active listings
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-xs font-medium text-slate-500">Range Minimum</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {fmtK(stats.min)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/80">
            <p className="text-xs font-medium text-indigo-700">Median Midpoint</p>
            <p className="mt-1 font-mono text-2xl font-bold text-indigo-700 tabular-nums">
              {fmtK(stats.median)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
            <p className="text-xs font-medium text-emerald-700">Range Ceiling</p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {fmtK(stats.max)}
            </p>
          </div>
        </div>
      </div>

      {/* Category Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-bold text-slate-900">
            Department Pay Bands
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Department</th>
                <th className="py-3 px-6 text-right">Open Roles</th>
                <th className="py-3 px-6 text-right">Min Base</th>
                <th className="py-3 px-6 text-right">Avg Midpoint</th>
                <th className="py-3 px-6 text-right">Max Base</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {categoryBreakdown.map((row) => (
                <tr
                  key={row.category}
                  onClick={() => setCategory(row.category)}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-6 font-medium text-slate-900">{row.category}</td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-600">
                    {row.count}
                  </td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-700">
                    {fmtK(row.min)}
                  </td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums font-semibold text-indigo-600">
                    {fmtK(row.avgMid)}
                  </td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-700">
                    {fmtK(row.max)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Matching Roles */}
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
          Matching Active Roles ({matchingJobs.length})
        </h2>
        {matchingJobs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-600">
            No active roles match this combination. Try selecting "All" experience levels.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {matchingJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
