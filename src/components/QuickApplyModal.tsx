import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText, Upload, X } from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext.tsx';
import { formatSalaryRange } from '../utils/format.ts';

export function QuickApplyModal() {
  const {
    quickApplyJob,
    closeQuickApply,
    candidateProfile,
    submitApplication,
    navigate,
  } = useHireFlow();

  const [candidateName, setCandidateName] = useState(candidateProfile.fullName);
  const [candidateEmail, setCandidateEmail] = useState(candidateProfile.email);
  const [resumeOption, setResumeOption] = useState<'default' | 'upload'>('default');
  const [uploadedResumeName, setUploadedResumeName] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState(candidateProfile.portfolioUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(candidateProfile.linkedinUrl);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (!quickApplyJob) return;
    setCandidateName(candidateProfile.fullName);
    setCandidateEmail(candidateProfile.email);
    setResumeOption('default');
    setUploadedResumeName('');
    setCoverNote('');
    setPortfolioUrl(candidateProfile.portfolioUrl);
    setLinkedinUrl(candidateProfile.linkedinUrl);
    setAnswers({});
    setError(null);
    setSubmittedSuccess(false);
  }, [quickApplyJob, candidateProfile]);

  useEffect(() => {
    if (!quickApplyJob) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickApply();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickApplyJob, closeQuickApply]);

  if (!quickApplyJob) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.doc') && !lower.endsWith('.docx')) {
      setError('Please select a PDF, DOC, or DOCX resume file.');
      return;
    }
    setError(null);
    setUploadedResumeName(file.name);
    setResumeOption('upload');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!candidateName.trim() || !candidateEmail.includes('@')) {
      setError('Please provide your full name and a valid email address.');
      return;
    }
    const chosenResume =
      resumeOption === 'upload' && uploadedResumeName
        ? uploadedResumeName
        : candidateProfile.defaultResumeName;

    setSubmitting(true);
    const screeningAnswers = quickApplyJob.screeningQuestions.map((question, idx) => ({
      question,
      answer: (answers[idx] || '').trim(),
    }));

    const result = await submitApplication({
      jobId: quickApplyJob.id,
      candidateName: candidateName.trim(),
      candidateEmail: candidateEmail.trim(),
      resumeName: chosenResume,
      coverNote: coverNote.trim(),
      portfolioUrl: portfolioUrl.trim(),
      linkedinUrl: linkedinUrl.trim(),
      screeningAnswers,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Could not submit application.');
      return;
    }
    setSubmittedSuccess(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-apply-title"
      onClick={closeQuickApply}
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 id="quick-apply-title" className="font-display text-lg font-bold text-slate-900">
              {submittedSuccess ? 'Application Sent' : `Apply for ${quickApplyJob.title}`}
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {quickApplyJob.companyName} · {quickApplyJob.location} ·{' '}
              <span className="font-mono tabular-nums text-slate-700">
                {formatSalaryRange(quickApplyJob.salaryMin, quickApplyJob.salaryMax)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={closeQuickApply}
            aria-label="Close application modal"
            className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedSuccess ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
              You’re in the running!
            </h3>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Your application and resume for{' '}
              <span className="font-medium text-slate-900">{quickApplyJob.title}</span> have been
              delivered to {quickApplyJob.companyName}. Track stage updates anytime in your
              Candidate Dashboard.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  closeQuickApply();
                  navigate('/dashboard/candidate');
                }}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
              >
                View Application Tracker
              </button>
              <button
                type="button"
                onClick={closeQuickApply}
                className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
            {error && (
              <div className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            {/* Resume Selection / Upload */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Resume (PDF or DOCX)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setResumeOption('default')}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                    resumeOption === 'default'
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900">Saved Resume</div>
                    <div className="text-xs text-slate-500 truncate">
                      {candidateProfile.defaultResumeName}
                    </div>
                  </div>
                </button>

                <label
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                    resumeOption === 'upload'
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Upload className="w-5 h-5 text-slate-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900">
                      {uploadedResumeName ? 'Uploaded File' : 'Upload New Resume'}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {uploadedResumeName || 'PDF, DOC, DOCX'}
                    </div>
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Portfolio / Website URL
                </label>
                <input
                  type="url"
                  placeholder="https://yourportfolio.com"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  LinkedIn Profile URL
                </label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Cover Note (optional)
              </label>
              <textarea
                rows={3}
                placeholder="Share relevant achievements or why this role aligns with your background..."
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                className="w-full p-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            {quickApplyJob.screeningQuestions.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700">Employer Screening Questions</p>
                {quickApplyJob.screeningQuestions.map((question, idx) => (
                  <div key={question}>
                    <label className="block text-xs text-slate-600 mb-1">{question}</label>
                    <input
                      type="text"
                      value={answers[idx] || ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [idx]: e.target.value }))
                      }
                      placeholder="Your answer..."
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={closeQuickApply}
                className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
