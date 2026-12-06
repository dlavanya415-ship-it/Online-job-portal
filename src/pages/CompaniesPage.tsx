import { useMemo, useState } from 'react';
import { ArrowRight, MapPin, Search, Users } from 'lucide-react';
import { CompanyLogo } from '../components/CompanyLogo.tsx';
import { useHireFlow } from '../context/HireFlowContext.tsx';

export function CompaniesPage() {
  const { companies, jobs, navigate } = useHireFlow();
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');

  const industries = useMemo(
    () => ['All', ...Array.from(new Set(companies.map((c) => c.industry)))],
    [companies]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies.filter((c) => {
      if (industry !== 'All' && c.industry !== industry) return false;
      if (!q) return true;
      return `${c.name} ${c.industry} ${c.location} ${c.description}`.toLowerCase().includes(q);
    });
  }, [companies, search, industry]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Verified Hiring Companies
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Explore engineering, design, healthcare, and fintech teams actively recruiting on HireFlow.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2.5 px-3.5 h-10 rounded-xl border border-slate-200 bg-slate-50/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-600">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company name, industry, or headquarters..."
            aria-label="Search companies"
            className="w-full text-sm text-slate-900 bg-transparent focus:outline-none"
          />
        </div>
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          aria-label="Filter by industry"
          className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
        >
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind === 'All' ? 'All Industries' : ind}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((company) => {
          const openRoles = jobs.filter((j) => j.companyId === company.id && j.status === 'Active');
          return (
            <div
              key={company.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <CompanyLogo variant={company.logoVariant} name={company.name} size="lg" />
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {company.name}
                      </h2>
                      <p className="text-xs font-medium text-indigo-600 mt-0.5">
                        {company.industry}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {company.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {company.size}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 tabular-nums whitespace-nowrap shrink-0">
                    {openRoles.length} open
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-600 leading-relaxed">{company.description}</p>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-2">Benefits Highlights</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                    {company.benefitsHighlight.map((b, i) => (
                      <span key={b}>
                        {i > 0 && <span className="mr-3 text-slate-300">·</span>}
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400 tabular-nums">
                  Founded {company.foundedYear}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/jobs', { query: company.name })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  <span>View {openRoles.length} Openings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
