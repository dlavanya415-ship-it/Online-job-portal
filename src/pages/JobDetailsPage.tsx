import { ArrowLeft, Bookmark, Building2, Check, Globe, MapPin, Users } from 'lucide-react';
import { CompanyLogo } from '../components/CompanyLogo.tsx';
import { WorkModeBadge } from '../components/StatusBadge.tsx';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import { formatPostedTime, formatSalaryRange, safeHref } from '../utils/format.ts';

export function JobDetailsPage({ jobId }: { jobId: string }) {
  const {
    jobs,
    companies,
    savedJobIds,
    applications,
    candidateProfile,
    toggleBookmark,
    openQuickApply,
    navigate,
  } = useHireFlow();

  const job = jobs.find((j) => j.id === jobId);

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Job listing not found</h1>
        <p className="text-sm text-slate-600 mt-2">
          This position may have been closed or removed by the employer.
        </p>
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="mt-6 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium cursor-pointer"
        >
          Back to Job Listings
        </button>
      </div>
    );
  }

  const company = companies.find((c) => c.id === job.companyId);
  const isSaved = savedJobIds.includes(job.id);
  const hasApplied = applications.some(
    (a) => a.jobId === job.id && a.candidateId === candidateProfile.id
  );
  const companyWebsite = safeHref(company?.website);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={() => navigate('/jobs')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all jobs</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <CompanyLogo variant={company?.logoVariant} name={job.companyName} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-indigo-600">{job.category}</p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance">
                  {job.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                  <span className="font-semibold text-slate-900">{job.companyName}</span>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {job.location}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="tabular-nums">
                    Posted {formatPostedTime(job.postedHoursAgo, job.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-500">Compensation</p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatSalaryRange(job.salaryMin, job.salaryMax)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Work Mode</p>
                <div className="mt-1">
                  <WorkModeBadge mode={job.workMode} />
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500">Employment Type</p>
                <p className="mt-1 text-sm font-medium text-slate-900">{job.jobType}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Experience</p>
                <p className="mt-1 text-sm font-medium text-slate-900">{job.experienceLevel}</p>
              </div>
            </div>
          </div>

          {/* Structured Role Sections */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8 text-slate-700 leading-relaxed">
            <section>
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3">Role Overview</h2>
              <p className="text-sm sm:text-base">{job.overview}</p>
            </section>

            <section className="pt-6 border-t border-slate-100">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                Key Responsibilities
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base list-disc pl-5">
                {job.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="pt-6 border-t border-slate-100">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                Requirements & Qualifications
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base list-disc pl-5">
                {job.requirements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="pt-6 border-t border-slate-100">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                Benefits & Perks
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base list-disc pl-5">
                {job.benefits.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Right Sticky CTA & Company Card */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div>
              <p className="text-xs text-slate-500">Annual Base / Target Range</p>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                {formatSalaryRange(job.salaryMin, job.salaryMax)}
              </p>
            </div>

            {hasApplied ? (
              <div className="w-full h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                <span>Application Submitted</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openQuickApply(job)}
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Apply Now
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleBookmark(job.id)}
              className={`w-full h-11 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isSaved
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-indigo-600' : ''}`} />
              <span>{isSaved ? 'Saved Job' : 'Save Job'}</span>
            </button>

            <p className="text-xs text-slate-500 text-center">
              Quick Apply uses your HireFlow profile or a custom PDF/DOCX resume.
            </p>
          </div>

          {company && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <CompanyLogo variant={company.logoVariant} name={company.name} size="md" />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    About {company.name}
                  </h2>
                  <p className="text-xs text-slate-500">{company.industry}</p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{company.description}</p>

              <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span>Founded {company.foundedYear}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span>{company.size}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>HQ: {company.location}</span>
                </div>
                {companyWebsite && (
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-slate-400" />
                    <a
                      href={companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline truncate"
                    >
                      {companyWebsite.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigate('/jobs', { query: company.name })}
                className="w-full py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
              >
                See all roles at {company.name}
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
