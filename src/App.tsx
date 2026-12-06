import { CheckCircle2 } from 'lucide-react';
import { AuthModal } from './components/AuthModal.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { QuickApplyModal } from './components/QuickApplyModal.tsx';
import { HireFlowProvider, useHireFlow } from './context/HireFlowContext.tsx';
import { CandidateDashboardPage } from './pages/CandidateDashboardPage.tsx';
import { CompaniesPage } from './pages/CompaniesPage.tsx';
import { EmployerDashboardPage } from './pages/EmployerDashboardPage.tsx';
import { JobDetailsPage } from './pages/JobDetailsPage.tsx';
import { JobsPage } from './pages/JobsPage.tsx';
import { LandingPage } from './pages/LandingPage.tsx';
import { SalariesPage } from './pages/SalariesPage.tsx';

function HireFlowShell() {
  const { pathname, toastMessage } = useHireFlow();

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return <LandingPage />;
    }
    if (pathname === '/jobs') {
      return <JobsPage />;
    }
    if (pathname.startsWith('/jobs/')) {
      const id = pathname.replace('/jobs/', '').split('/')[0];
      return <JobDetailsPage jobId={id} />;
    }
    if (pathname === '/companies') {
      return <CompaniesPage />;
    }
    if (pathname === '/salaries') {
      return <SalariesPage />;
    }
    if (pathname === '/dashboard/candidate') {
      return <CandidateDashboardPage />;
    }
    if (pathname === '/dashboard/employer') {
      return <EmployerDashboardPage />;
    }
    return <LandingPage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />

      <QuickApplyModal />
      <AuthModal />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg flex items-center gap-2.5 border border-slate-800"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <HireFlowProvider>
      <HireFlowShell />
    </HireFlowProvider>
  );
}
