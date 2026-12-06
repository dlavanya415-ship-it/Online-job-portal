import { useHireFlow } from '../context/HireFlowContext.tsx';

export function Footer() {
  const { navigate } = useHireFlow();

  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 4H9.5V10.2H14.5V4H19V20H14.5V13.8H9.5V20H5V4Z" fill="currentColor" />
              </svg>
            </span>
            <span className="font-display font-bold text-slate-900">HireFlow</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Connecting candidates and verified hiring teams with transparent compensation.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-600" aria-label="Footer">
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="hover:text-slate-900 cursor-pointer"
          >
            Find Jobs
          </button>
          <button
            type="button"
            onClick={() => navigate('/companies')}
            className="hover:text-slate-900 cursor-pointer"
          >
            Companies
          </button>
          <button
            type="button"
            onClick={() => navigate('/salaries')}
            className="hover:text-slate-900 cursor-pointer"
          >
            Salaries
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/candidate')}
            className="hover:text-slate-900 cursor-pointer"
          >
            Candidate Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/employer')}
            className="hover:text-slate-900 cursor-pointer"
          >
            Employer Dashboard
          </button>
        </nav>

        <p className="text-xs text-slate-400">© 2026 HireFlow Inc. All rights reserved.</p>
      </div>
    </footer>
  );
}
