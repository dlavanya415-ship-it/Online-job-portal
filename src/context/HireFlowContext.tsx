import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  SEED_APPLICATIONS,
  SEED_CANDIDATE_PROFILE,
  SEED_COMPANIES,
  SEED_JOBS,
  SEED_NOTIFICATIONS,
  SEED_SAVED_JOB_IDS,
} from '../data/seedData.ts';
import type {
  AppNotification,
  ApplicationStatus,
  CandidateProfile,
  Company,
  JobApplication,
  JobCategory,
  JobListing,
  JobStatus,
  SessionUser,
  UserRole,
} from '../types.ts';

export interface SearchNavigationState {
  query?: string;
  location?: string;
  category?: JobCategory | 'All';
  workMode?: 'Remote' | 'Hybrid' | 'On-site';
}

interface HireFlowContextValue {
  pathname: string;
  navigate: (to: string, searchPrefill?: SearchNavigationState) => void;
  searchPrefill: SearchNavigationState | null;
  clearSearchPrefill: () => void;

  jobs: JobListing[];
  companies: Company[];
  candidateProfile: CandidateProfile;
  applications: JobApplication[];
  savedJobIds: string[];
  notifications: AppNotification[];
  user: SessionUser | null;
  loading: boolean;

  toastMessage: string | null;
  showToast: (msg: string) => void;

  quickApplyJob: JobListing | null;
  openQuickApply: (job: JobListing) => void;
  closeQuickApply: () => void;

  authModalMode: 'login' | 'signup' | null;
  openAuthModal: (mode: 'login' | 'signup') => void;
  closeAuthModal: () => void;

  toggleBookmark: (jobId: string) => Promise<void>;
  submitApplication: (payload: {
    jobId: string;
    candidateName: string;
    candidateEmail: string;
    resumeName: string;
    coverNote: string;
    portfolioUrl: string;
    linkedinUrl: string;
    screeningAnswers: Array<{ question: string; answer: string }>;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => Promise<void>;

  createJob: (payload: Omit<JobListing, 'id' | 'companyId' | 'postedHoursAgo' | 'createdAt' | 'status'>) => Promise<{ ok: boolean; job?: JobListing; error?: string }>;
  updateJob: (jobId: string, patch: Partial<JobListing> & { status?: JobStatus }) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;

  saveProfile: (profile: CandidateProfile) => Promise<{ ok: boolean; error?: string }>;
  markAllNotificationsRead: () => Promise<void>;

  login: (payload: { email?: string; password?: string; demoRole?: UserRole }) => Promise<{ ok: boolean; error?: string }>;
  signup: (payload: { name: string; email: string; password: string; role: UserRole; companyName?: string }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const HireFlowContext = createContext<HireFlowContextValue | null>(null);

export function HireFlowProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [searchPrefill, setSearchPrefill] = useState<SearchNavigationState | null>(null);

  const [jobs, setJobs] = useState<JobListing[]>(SEED_JOBS);
  const [companies, setCompanies] = useState<Company[]>(SEED_COMPANIES);
  const [candidateProfile, setCandidateProfile] = useState<CandidateProfile>(SEED_CANDIDATE_PROFILE);
  const [applications, setApplications] = useState<JobApplication[]>(SEED_APPLICATIONS);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(SEED_SAVED_JOB_IDS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quickApplyJob, setQuickApplyJob] = useState<JobListing | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.jobs)) setJobs(data.jobs);
        if (Array.isArray(data.companies)) setCompanies(data.companies);
        if (data.candidateProfile) setCandidateProfile(data.candidateProfile);
        if (Array.isArray(data.applications)) setApplications(data.applications);
        if (Array.isArray(data.savedJobIds)) setSavedJobIds(data.savedJobIds);
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        if (data.user) setUser(data.user);
      })
      .catch(() => {
        // Seed state remains active if backend request is interrupted
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const navigate = useCallback((to: string, prefill?: SearchNavigationState) => {
    if (prefill) {
      setSearchPrefill(prefill);
    }
    const targetUrl = to.startsWith('/') ? to : `/${to}`;
    const cleanPath = targetUrl.split('?')[0] || '/';
    window.history.pushState({}, '', targetUrl);
    setPathname(cleanPath);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const clearSearchPrefill = useCallback(() => {
    setSearchPrefill(null);
  }, []);

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return headers;
  }, [authToken]);

  const toggleBookmark = useCallback(
    async (jobId: string) => {
      const wasSaved = savedJobIds.includes(jobId);
      setSavedJobIds((prev) =>
        prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
      );
      showToast(wasSaved ? 'Removed from saved jobs' : 'Saved to your job bookmarks');
      try {
        const res = await fetch('/api/bookmarks/toggle', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ jobId }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.savedJobIds)) {
            setSavedJobIds(data.savedJobIds);
          }
        }
      } catch {
        // Optimistic update already applied
      }
    },
    [authHeaders, savedJobIds, showToast]
  );

  const submitApplication = useCallback(
    async (payload: {
      jobId: string;
      candidateName: string;
      candidateEmail: string;
      resumeName: string;
      coverNote: string;
      portfolioUrl: string;
      linkedinUrl: string;
      screeningAnswers: Array<{ question: string; answer: string }>;
    }) => {
      try {
        const res = await fetch('/api/applications', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data?.error || 'Could not submit application.' };
        }
        setApplications((prev) => [data.application, ...prev]);
        const job = jobs.find((j) => j.id === payload.jobId);
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: 'Application Submitted',
            detail: `Your application for ${job?.title ?? 'role'} at ${job?.companyName ?? 'company'} has been sent.`,
            timeLabel: 'Just now',
            read: false,
            targetPath: '/dashboard/candidate',
          },
          ...prev,
        ]);
        showToast('Application submitted successfully');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while submitting application.' };
      }
    },
    [authHeaders, jobs, showToast]
  );

  const updateApplicationStatus = useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      setApplications((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, status, updatedAt: new Date().toISOString() } : a
        )
      );
      showToast(`Candidate stage updated to ${status}`);
      try {
        const res = await fetch(`/api/applications/${applicationId}`, {
          method: 'PATCH',
          headers: authHeaders(),
          body: JSON.stringify({ status }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === applicationId ? data.application : a))
            );
          }
        }
      } catch {
        // Optimistic update preserved
      }
    },
    [authHeaders, showToast]
  );

  const createJob = useCallback(
    async (
      payload: Omit<JobListing, 'id' | 'companyId' | 'postedHoursAgo' | 'createdAt' | 'status'>
    ) => {
      try {
        const res = await fetch('/api/jobs', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data?.error || 'Failed to publish job listing.' };
        }
        setJobs((prev) => [data.job, ...prev]);
        showToast(`Published "${data.job.title}" to the live job board`);
        return { ok: true, job: data.job as JobListing };
      } catch {
        return { ok: false, error: 'Network error while publishing job.' };
      }
    },
    [authHeaders, showToast]
  );

  const updateJob = useCallback(
    async (jobId: string, patch: Partial<JobListing> & { status?: JobStatus }) => {
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...patch } : j)));
      showToast('Job listing updated');
      try {
        const res = await fetch(`/api/jobs/${jobId}`, {
          method: 'PATCH',
          headers: authHeaders(),
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.job) {
            setJobs((prev) => prev.map((j) => (j.id === jobId ? data.job : j)));
          }
        }
      } catch {
        // Optimistic state kept
      }
    },
    [authHeaders, showToast]
  );

  const deleteJob = useCallback(
    async (jobId: string) => {
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
      showToast('Job listing deleted');
      try {
        await fetch(`/api/jobs/${jobId}`, {
          method: 'DELETE',
          headers: authHeaders(),
        });
      } catch {
        // Optimistic delete kept
      }
    },
    [authHeaders, showToast]
  );

  const saveProfile = useCallback(
    async (profile: CandidateProfile) => {
      try {
        const res = await fetch('/api/profile', {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify(profile),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data?.error || 'Unable to save profile.' };
        }
        setCandidateProfile(data.candidateProfile);
        showToast('Candidate profile saved');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while saving profile.' };
      }
    },
    [authHeaders, showToast]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: authHeaders(),
      });
    } catch {
      // Optimistic read state kept
    }
  }, [authHeaders]);

  const login = useCallback(
    async (payload: { email?: string; password?: string; demoRole?: UserRole }) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data?.error || 'Login failed.' };
        }
        setAuthToken(data.token);
        setUser(data.user);
        setAuthModalMode(null);
        showToast(`Signed in as ${data.user.name}`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach authentication server.' };
      }
    },
    [showToast]
  );

  const signup = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: UserRole;
      companyName?: string;
    }) => {
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data?.error || 'Could not create account.' };
        }
        setAuthToken(data.token);
        setUser(data.user);
        if (payload.role === 'candidate') {
          setCandidateProfile((prev) => ({
            ...prev,
            fullName: payload.name,
            email: payload.email,
          }));
        }
        setAuthModalMode(null);
        showToast(`Welcome to HireFlow, ${data.user.name}`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach registration server.' };
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: authHeaders(),
      });
    } catch {
      // Clear local session regardless
    }
    setAuthToken(null);
    setUser(null);
    showToast('Signed out');
  }, [authHeaders, showToast]);

  return (
    <HireFlowContext.Provider
      value={{
        pathname,
        navigate,
        searchPrefill,
        clearSearchPrefill,
        jobs,
        companies,
        candidateProfile,
        applications,
        savedJobIds,
        notifications,
        user,
        loading,
        toastMessage,
        showToast,
        quickApplyJob,
        openQuickApply: (job) => setQuickApplyJob(job),
        closeQuickApply: () => setQuickApplyJob(null),
        authModalMode,
        openAuthModal: (mode) => setAuthModalMode(mode),
        closeAuthModal: () => setAuthModalMode(null),
        toggleBookmark,
        submitApplication,
        updateApplicationStatus,
        createJob,
        updateJob,
        deleteJob,
        saveProfile,
        markAllNotificationsRead,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </HireFlowContext.Provider>
  );
}

export function useHireFlow() {
  const ctx = useContext(HireFlowContext);
  if (!ctx) {
    throw new Error('useHireFlow must be used inside HireFlowProvider');
  }
  return ctx;
}
