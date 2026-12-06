import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Code2,
  Headphones,
  HeartPulse,
  MapPin,
  Megaphone,
  Palette,
  Search,
  Settings2,
  TrendingUp,
} from 'lucide-react';
import { CompanyLogo } from '../components/CompanyLogo.tsx';
import { JobCard } from '../components/JobCard.tsx';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import { JOB_CATEGORIES } from '../data/seedData.ts';
import type { JobCategory } from '../types.ts';

const CATEGORY_ICONS: Record<JobCategory, React.ReactNode> = {
  Engineering: <Code2 className="w-5 h-5" />,
  Design: <Palette className="w-5 h-5" />,
  Marketing: <Megaphone className="w-5 h-5" />,
  Sales: <TrendingUp className="w-5 h-5" />,
  Finance: <BarChart3 className="w-5 h-5" />,
  Healthcare: <HeartPulse className="w-5 h-5" />,
  Operations: <Settings2 className="w-5 h-5" />,
  'Customer Support': <Headphones className="w-5 h-5" />,
};

export function LandingPage() {
  const { jobs, companies, navigate } = useHireFlow();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [teamImgFailed, setTeamImgFailed] = useState(false);

  const activeJobs = jobs.filter((j) => j.status === 'Active');
  const featuredJobs = [
    ...activeJobs.filter((j) => j.featured),
    ...activeJobs.filter((j) => !j.featured),
  ].slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const locTrimmed = location.trim();
    const isRemoteSearch = locTrimmed.toLowerCase() === 'remote';
    navigate('/jobs', {
      query: keyword.trim(),
      location: isRemoteSearch ? '' : locTrimmed,
      workMode: isRemoteSearch ? 'Remote' : undefined,
    });
  };

  const handlePopularPill = (pill: string) => {
    if (pill === 'Remote') {
      navigate('/jobs', { workMode: 'Remote' });
    } else {
      navigate('/jobs', { query: pill });
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-indigo-600 mb-3">
                Verified Hiring · Transparent Compensation
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 text-balance leading-[1.1]">
                Find Your Next Career Move
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Connect directly with vetted engineering, design, product, and operations teams.
                Every opening on HireFlow lists verified salary bands and clear work expectations.
              </p>

              {/* Dual-Input Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 p-2 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2 bg-white rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-600">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Job title, keywords, or company"
                    aria-label="Job title, keywords, or company"
                    className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>

                <div className="flex-1 flex items-center gap-2.5 px-3 py-2 bg-white rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-600">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder='Location or "Remote"'
                    aria-label="Location or Remote"
                    className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>

                <button
                  type="submit"
                  className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  Search Jobs
                </button>
              </form>

              {/* Popular Search Pills */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 mr-1">Popular:</span>
                {['Frontend Developer', 'Product Manager', 'Remote', 'Data Analyst'].map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => handlePopularPill(pill)}
                    className="px-3 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 text-xs font-medium text-slate-700 hover:text-indigo-700 border border-slate-200/80 hover:border-indigo-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {pill}
                  </button>
                ))}
              </div>
            </div>

            {/* Hero Workspace Image */}
            <div className="lg:col-span-5">
              <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-slate-100 to-indigo-50 relative">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_hireflow_workspace_1796577711565.jpg"
                    alt="Bright modern corporate technology office workspace"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <Building2 className="w-12 h-12 text-indigo-600 mb-3" />
                    <p className="font-display font-semibold text-slate-900">
                      Modern Teams Hiring Now
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Proof Strip */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {activeJobs.length} Active Roles
              </p>
              <p className="text-xs text-slate-500 mt-1">Live openings ready for quick apply</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {companies.length} Verified Companies
              </p>
              <p className="text-xs text-slate-500 mt-1">Direct employer hiring teams</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                Under 48h
              </p>
              <p className="text-xs text-slate-500 mt-1">Average initial candidate review time</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-emerald-600 tabular-nums">
                100% Disclosed
              </p>
              <p className="text-xs text-slate-500 mt-1">Upfront salary ranges on every post</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Explore by Category
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Jump directly into active roles across eight core disciplines.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Browse all categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {JOB_CATEGORIES.map((category) => {
            const count = activeJobs.filter((j) => j.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => navigate('/jobs', { category })}
                className="group p-5 rounded-xl bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-sm text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 group-hover:bg-indigo-50 text-slate-700 group-hover:text-indigo-600 flex items-center justify-center transition-colors">
                  {CATEGORY_ICONS[category]}
                </div>
                <h3 className="mt-4 font-display text-sm sm:text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {category}
                </h3>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  {count} open {count === 1 ? 'position' : 'positions'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Featured Openings
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Curated roles with transparent pay bands and active hiring managers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>See all {activeJobs.length} jobs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>

      {/* Top Hiring Companies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Top Hiring Companies
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Explore teams actively growing their engineering, design, and operations orgs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/companies')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View company directory</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((company) => {
            const openCount = activeJobs.filter((j) => j.companyId === company.id).length;
            return (
              <button
                key={company.id}
                type="button"
                onClick={() => navigate('/jobs', { query: company.name })}
                className="group p-5 rounded-xl bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-sm text-left transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <CompanyLogo variant={company.logoVariant} name={company.name} size="md" />
                    <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-md tabular-nums whitespace-nowrap shrink-0">
                      {openCount} open {openCount === 1 ? 'role' : 'roles'}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {company.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {company.industry} · {company.location}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                    {company.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{company.size}</span>
                  <span className="font-medium text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                    View openings →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Employer Hiring Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-2xl bg-slate-900 text-white overflow-hidden border border-slate-800 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              For Hiring Teams
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Publish a role in minutes and review structured candidate pipelines.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Reach qualified specialists, screen applicants with tailored questions, and move top
              candidates from review to offer in one unified employer workspace.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/dashboard/employer?tab=post')}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Briefcase className="w-4 h-4" />
                <span>Post a Job</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard/employer')}
                className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium cursor-pointer transition-colors"
              >
                Open Employer Dashboard
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[220px] bg-slate-800">
            {!teamImgFailed ? (
              <img
                src="/src/assets/images/employer_team_collaboration_1796577712044.jpg"
                alt="Engineering and product hiring team collaborating around a studio table"
                referrerPolicy="no-referrer"
                onError={() => setTeamImgFailed(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-slate-400 text-sm">
                Collaborative Hiring Teams
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
