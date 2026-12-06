import { Bookmark, Check } from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import type { JobListing } from '../types.ts';
import { formatPostedTime, formatSalaryRange } from '../utils/format.ts';
import { CompanyLogo } from './CompanyLogo.tsx';
import { WorkModeBadge } from './StatusBadge.tsx';

interface JobCardProps {
  job: JobListing;
  selected?: boolean;
  compact?: boolean;
  onSelect?: () => void;
}

export function JobCard({ job, selected = false, compact = false, onSelect }: JobCardProps) {
  const {
    companies,
    savedJobIds,
    applications,
    candidateProfile,
    toggleBookmark,
    openQuickApply,
    navigate,
  } = useHireFlow();

  const company = companies.find((c) => c.id === job.companyId);
  const isSaved = savedJobIds.includes(job.id);
  const hasApplied = applications.some(
    (a) => a.jobId === job.id && a.candidateId === candidateProfile.id
  );

  const handleCardClick = () => {
    if (onSelect) {
      onSelect();
    } else {
      navigate(`/jobs/${job.id}`);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className={`group rounded-xl bg-white border transition-all duration-150 cursor-pointer ${
        compact ? 'p-4' : 'p-5'
      } ${
        selected
          ? 'border-indigo-600 ring-1 ring-indigo-600/20 shadow-sm'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <CompanyLogo variant={company?.logoVariant} name={job.companyName} size="md" />
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
              {job.title}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-slate-600">
              <span className="font-medium text-slate-800">{job.companyName}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="truncate">{job.location}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleBookmark(job.id);
          }}
          aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
            isSaved
              ? 'bg-indigo-50 text-indigo-600'
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-indigo-600' : ''}`} />
        </button>
      </div>

      {/* Metadata Line + Work Mode */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <WorkModeBadge mode={job.workMode} />
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {formatSalaryRange(job.salaryMin, job.salaryMax)}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{job.jobType}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{job.experienceLevel}</span>
        </div>
        <span className="text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
          {formatPostedTime(job.postedHoursAgo, job.createdAt)}
        </span>
      </div>

      {/* Footer Action Row */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/jobs/${job.id}`);
          }}
          className="text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          View role details
        </button>

        {hasApplied ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium whitespace-nowrap shrink-0">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Applied
          </span>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openQuickApply(job);
            }}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            Quick Apply
          </button>
        )}
      </div>
    </article>
  );
}
