import { CheckCircle2, Clock, Eye, Sparkles, Star, XCircle } from 'lucide-react';
import type { ApplicationStatus, JobStatus, WorkMode } from '../types.ts';

export function WorkModeBadge({ mode }: { mode: WorkMode }) {
  if (mode === 'Remote') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap shrink-0">
        Remote
      </span>
    );
  }
  if (mode === 'Hybrid') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/80 whitespace-nowrap shrink-0">
        Hybrid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap shrink-0">
      On-site
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    Applied: 'bg-slate-100 text-slate-700 border-slate-200',
    'Under Review': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Shortlisted: 'bg-sky-50 text-sky-700 border-sky-200',
    Interview: 'bg-amber-50 text-amber-800 border-amber-200',
    Offer: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const icon = (() => {
    switch (status) {
      case 'Applied':
        return <Clock className="w-3.5 h-3.5" aria-hidden="true" />;
      case 'Under Review':
        return <Eye className="w-3.5 h-3.5" aria-hidden="true" />;
      case 'Shortlisted':
        return <Star className="w-3.5 h-3.5" aria-hidden="true" />;
      case 'Interview':
        return <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />;
      case 'Offer':
        return <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />;
      case 'Rejected':
        return <XCircle className="w-3.5 h-3.5" aria-hidden="true" />;
    }
  })();

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap shrink-0 ${styles[status]}`}
    >
      {icon}
      <span>{status}</span>
    </span>
  );
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, string> = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paused: 'bg-amber-50 text-amber-800 border-amber-200',
    Closed: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap shrink-0 ${styles[status]}`}
    >
      {status}
    </span>
  );
}
