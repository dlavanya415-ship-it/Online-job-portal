import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  SEED_APPLICATIONS,
  SEED_CANDIDATE_PROFILE,
  SEED_COMPANIES,
  SEED_JOBS,
  SEED_NOTIFICATIONS,
  SEED_SAVED_JOB_IDS,
} from './src/data/seedData.ts';
import type {
  AppNotification,
  ApplicationStatus,
  CandidateProfile,
  Company,
  JobApplication,
  JobCategory,
  JobListing,
  JobStatus,
  JobType,
  SessionUser,
  UserRole,
  WorkMode,
  ExperienceLevel,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CATEGORIES = new Set<JobCategory>([
  'Engineering',
  'Design',
  'Marketing',
  'Sales',
  'Finance',
  'Healthcare',
  'Operations',
  'Customer Support',
]);
const ALLOWED_JOB_TYPES = new Set<JobType>(['Full-time', 'Part-time', 'Contract', 'Internship']);
const ALLOWED_WORK_MODES = new Set<WorkMode>(['Remote', 'Hybrid', 'On-site']);
const ALLOWED_EXPERIENCE = new Set<ExperienceLevel>(['Entry', 'Mid', 'Senior', 'Lead']);
const ALLOWED_JOB_STATUS = new Set<JobStatus>(['Active', 'Paused', 'Closed']);
const ALLOWED_APP_STATUS = new Set<ApplicationStatus>([
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Offer',
  'Rejected',
]);

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
  passwordHash: string;
  salt: string;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function isSafeHttpUrl(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

// In-memory store pre-seeded so every search, filter, bookmark, application, and employer flow works out of the box
const companies: Company[] = structuredClone(SEED_COMPANIES);
const jobs: JobListing[] = structuredClone(SEED_JOBS);
let candidateProfile: CandidateProfile = structuredClone(SEED_CANDIDATE_PROFILE);
const applications: JobApplication[] = structuredClone(SEED_APPLICATIONS);
const savedJobIds = new Set<string>(SEED_SAVED_JOB_IDS);
const notifications: AppNotification[] = structuredClone(SEED_NOTIFICATIONS);

// Pre-seeded accounts for optional auth & instant demo role login
const demoSalt1 = crypto.randomBytes(16).toString('hex');
const demoSalt2 = crypto.randomBytes(16).toString('hex');
const accounts = new Map<string, StoredAccount>([
  [
    'maya.lin@hireflow.dev',
    {
      id: 'cand-maya',
      name: 'Maya Lin',
      email: 'maya.lin@hireflow.dev',
      role: 'candidate',
      salt: demoSalt1,
      passwordHash: hashPassword('hireflow-candidate', demoSalt1),
    },
  ],
  [
    'hiring@velocecloud.example.com',
    {
      id: 'emp-veloce',
      name: 'Alex Morgan',
      email: 'hiring@velocecloud.example.com',
      role: 'employer',
      companyName: 'Veloce Cloud',
      salt: demoSalt2,
      passwordHash: hashPassword('hireflow-employer', demoSalt2),
    },
  ],
]);

const activeSessions = new Map<string, SessionUser>();

function getSessionFromRequest(req: express.Request): SessionUser | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return activeSessions.get(token) ?? null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Bootstrap state
  app.get('/api/bootstrap', (req, res) => {
    const user = getSessionFromRequest(req);
    res.json({
      jobs,
      companies,
      candidateProfile,
      applications,
      savedJobIds: Array.from(savedJobIds),
      notifications,
      user,
    });
  });

  // Auth routes
  app.post('/api/auth/login', (req, res) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const demoRole = req.body?.demoRole as UserRole | undefined;

    if (demoRole === 'candidate' || demoRole === 'employer') {
      const targetEmail =
        demoRole === 'candidate' ? 'maya.lin@hireflow.dev' : 'hiring@velocecloud.example.com';
      const acc = accounts.get(targetEmail);
      if (!acc) {
        res.status(404).json({ error: 'Demo account unavailable.' });
        return;
      }
      const token = crypto.randomBytes(32).toString('hex');
      const user: SessionUser = {
        id: acc.id,
        name: acc.name,
        email: acc.email,
        role: acc.role,
        companyName: acc.companyName,
      };
      activeSessions.set(token, user);
      res.json({ token, user });
      return;
    }

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const account = accounts.get(email);
    if (!account || !verifyPassword(password, account.salt, account.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = crypto.randomBytes(32).toString('hex');
    const user: SessionUser = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      companyName: account.companyName,
    };
    activeSessions.set(token, user);
    res.json({ token, user });
  });

  app.post('/api/auth/signup', (req, res) => {
    const name = cleanText(req.body?.name, 100);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const role: UserRole = req.body?.role === 'employer' ? 'employer' : 'candidate';
    const companyName = cleanText(req.body?.companyName, 120);

    if (!name || !email.includes('@') || password.length < 6) {
      res.status(400).json({ error: 'Provide a valid name, email, and password (min 6 chars).' });
      return;
    }
    if (accounts.has(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const newAccount: StoredAccount = {
      id: `${role === 'employer' ? 'emp' : 'cand'}-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      role,
      companyName: role === 'employer' ? companyName || 'Veloce Cloud' : undefined,
      salt,
      passwordHash: hashPassword(password, salt),
    };
    accounts.set(email, newAccount);
    if (role === 'candidate') {
      candidateProfile = {
        ...candidateProfile,
        fullName: name,
        email,
      };
    }
    const token = crypto.randomBytes(32).toString('hex');
    const user: SessionUser = {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      companyName: newAccount.companyName,
    };
    activeSessions.set(token, user);
    res.status(201).json({ token, user });
  });

  app.post('/api/auth/logout', (req, res) => {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      activeSessions.delete(auth.slice(7).trim());
    }
    res.json({ ok: true });
  });

  // Jobs API
  app.get('/api/jobs', (_req, res) => {
    res.json({ jobs });
  });

  app.post('/api/jobs', (req, res) => {
    const title = cleanText(req.body?.title, 120);
    const companyName = cleanText(req.body?.companyName, 120) || 'Veloce Cloud';
    const category = req.body?.category as JobCategory;
    const location = cleanText(req.body?.location, 120);
    const workMode = req.body?.workMode as WorkMode;
    const jobType = req.body?.jobType as JobType;
    const experienceLevel = req.body?.experienceLevel as ExperienceLevel;
    const salaryMin = Number(req.body?.salaryMin);
    const salaryMax = Number(req.body?.salaryMax);
    const overview = cleanText(req.body?.overview, 2000);

    if (
      !title ||
      !location ||
      !overview ||
      !ALLOWED_CATEGORIES.has(category) ||
      !ALLOWED_WORK_MODES.has(workMode) ||
      !ALLOWED_JOB_TYPES.has(jobType) ||
      !ALLOWED_EXPERIENCE.has(experienceLevel) ||
      !Number.isFinite(salaryMin) ||
      !Number.isFinite(salaryMax) ||
      salaryMin < 20000 ||
      salaryMax < salaryMin
    ) {
      res.status(400).json({ error: 'Please complete all required job fields with valid compensation.' });
      return;
    }

    const matchedCompany = companies.find(
      (c) => c.name.toLowerCase() === companyName.toLowerCase()
    );

    const toCleanList = (arr: unknown, fallback: string[]) => {
      if (!Array.isArray(arr)) return fallback;
      const cleaned = arr
        .map((item) => cleanText(item, 300))
        .filter((item) => item.length > 0)
        .slice(0, 12);
      return cleaned.length > 0 ? cleaned : fallback;
    };

    const newJob: JobListing = {
      id: `job-${crypto.randomUUID().slice(0, 8)}`,
      title,
      companyId: matchedCompany ? matchedCompany.id : 'comp-veloce',
      companyName: matchedCompany ? matchedCompany.name : companyName,
      category,
      location,
      workMode,
      jobType,
      experienceLevel,
      salaryMin: Math.round(salaryMin),
      salaryMax: Math.round(salaryMax),
      postedHoursAgo: 0,
      createdAt: new Date().toISOString(),
      featured: Boolean(req.body?.featured),
      status: 'Active',
      overview,
      responsibilities: toCleanList(req.body?.responsibilities, [
        'Collaborate across product, design, and engineering to ship high-impact deliverables.',
      ]),
      requirements: toCleanList(req.body?.requirements, [
        'Relevant hands-on experience in a fast-paced collaborative environment.',
      ]),
      benefits: toCleanList(req.body?.benefits, [
        'Comprehensive health insurance & flexible PTO',
      ]),
      screeningQuestions: Array.isArray(req.body?.screeningQuestions)
        ? req.body.screeningQuestions
            .map((q: unknown) => cleanText(q, 240))
            .filter((q: string) => q.length > 0)
            .slice(0, 6)
        : [],
    };

    jobs.unshift(newJob);
    notifications.unshift({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      title: 'Job Listing Published',
      detail: `${newJob.title} at ${newJob.companyName} is now live on the job board.`,
      timeLabel: 'Just now',
      read: false,
      targetPath: `/jobs/${newJob.id}`,
    });

    res.status(201).json({ job: newJob });
  });

  app.patch('/api/jobs/:id', (req, res) => {
    const job = jobs.find((j) => j.id === req.params.id);
    if (!job) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }

    if (req.body?.status !== undefined) {
      if (!ALLOWED_JOB_STATUS.has(req.body.status)) {
        res.status(400).json({ error: 'Invalid job status.' });
        return;
      }
      job.status = req.body.status;
    }
    if (typeof req.body?.title === 'string' && req.body.title.trim()) {
      job.title = cleanText(req.body.title, 120);
    }
    if (typeof req.body?.location === 'string' && req.body.location.trim()) {
      job.location = cleanText(req.body.location, 120);
    }
    if (ALLOWED_WORK_MODES.has(req.body?.workMode)) {
      job.workMode = req.body.workMode;
    }
    if (ALLOWED_JOB_TYPES.has(req.body?.jobType)) {
      job.jobType = req.body.jobType;
    }
    if (ALLOWED_EXPERIENCE.has(req.body?.experienceLevel)) {
      job.experienceLevel = req.body.experienceLevel;
    }
    if (Number.isFinite(Number(req.body?.salaryMin)) && Number(req.body.salaryMin) >= 20000) {
      job.salaryMin = Math.round(Number(req.body.salaryMin));
    }
    if (
      Number.isFinite(Number(req.body?.salaryMax)) &&
      Number(req.body.salaryMax) >= job.salaryMin
    ) {
      job.salaryMax = Math.round(Number(req.body.salaryMax));
    }
    if (typeof req.body?.overview === 'string' && req.body.overview.trim()) {
      job.overview = cleanText(req.body.overview, 2000);
    }

    res.json({ job });
  });

  app.delete('/api/jobs/:id', (req, res) => {
    const index = jobs.findIndex((j) => j.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }
    jobs.splice(index, 1);
    savedJobIds.delete(req.params.id);
    res.json({ ok: true });
  });

  // Bookmarks
  app.post('/api/bookmarks/toggle', (req, res) => {
    const jobId = cleanText(req.body?.jobId, 64);
    if (!jobs.some((j) => j.id === jobId)) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }
    if (savedJobIds.has(jobId)) {
      savedJobIds.delete(jobId);
    } else {
      savedJobIds.add(jobId);
    }
    res.json({ savedJobIds: Array.from(savedJobIds) });
  });

  // Applications
  app.post('/api/applications', (req, res) => {
    const jobId = cleanText(req.body?.jobId, 64);
    const job = jobs.find((j) => j.id === jobId);
    if (!job) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }

    const portfolioUrl = cleanText(req.body?.portfolioUrl, 300);
    const linkedinUrl = cleanText(req.body?.linkedinUrl, 300);
    if (!isSafeHttpUrl(portfolioUrl) || !isSafeHttpUrl(linkedinUrl)) {
      res.status(400).json({ error: 'URLs must begin with http:// or https://.' });
      return;
    }

    const alreadyApplied = applications.some(
      (a) => a.jobId === jobId && a.candidateId === candidateProfile.id
    );
    if (alreadyApplied) {
      res.status(409).json({ error: 'You have already applied to this role.' });
      return;
    }

    const resumeName =
      cleanText(req.body?.resumeName, 160) || candidateProfile.defaultResumeName;
    const coverNote = cleanText(req.body?.coverNote, 2000);
    const screeningAnswers = Array.isArray(req.body?.screeningAnswers)
      ? req.body.screeningAnswers
          .map((item: { question?: unknown; answer?: unknown }) => ({
            question: cleanText(item?.question, 240),
            answer: cleanText(item?.answer, 1000),
          }))
          .filter((item: { question: string; answer: string }) => item.question.length > 0)
      : [];

    const nowIso = new Date().toISOString();
    const newApp: JobApplication = {
      id: `app-${crypto.randomUUID().slice(0, 8)}`,
      jobId,
      candidateId: candidateProfile.id,
      candidateName: cleanText(req.body?.candidateName, 120) || candidateProfile.fullName,
      candidateEmail: cleanText(req.body?.candidateEmail, 160) || candidateProfile.email,
      candidateHeadline: candidateProfile.headline,
      resumeName,
      resumePreviewText: `${candidateProfile.fullName.toUpperCase()} — ${candidateProfile.headline}\nSkills: ${candidateProfile.skills.join(', ')}\nResume File: ${resumeName}`,
      coverNote,
      portfolioUrl,
      linkedinUrl,
      screeningAnswers,
      status: 'Applied',
      appliedAt: nowIso,
      updatedAt: nowIso,
    };

    applications.unshift(newApp);
    notifications.unshift({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      title: 'Application Submitted',
      detail: `Your application for ${job.title} at ${job.companyName} has been sent.`,
      timeLabel: 'Just now',
      read: false,
      targetPath: '/dashboard/candidate',
    });

    res.status(201).json({ application: newApp });
  });

  app.patch('/api/applications/:id', (req, res) => {
    const application = applications.find((a) => a.id === req.params.id);
    if (!application) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    const nextStatus = req.body?.status as ApplicationStatus;
    if (!ALLOWED_APP_STATUS.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid application stage.' });
      return;
    }
    application.status = nextStatus;
    application.updatedAt = new Date().toISOString();

    const job = jobs.find((j) => j.id === application.jobId);
    notifications.unshift({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      title: `Stage Updated: ${nextStatus}`,
      detail: `${application.candidateName} · ${job?.title ?? 'Role'} moved to ${nextStatus}.`,
      timeLabel: 'Just now',
      read: false,
      targetPath:
        application.candidateId === candidateProfile.id
          ? '/dashboard/candidate'
          : '/dashboard/employer',
    });

    res.json({ application });
  });

  // Candidate profile
  app.put('/api/profile', (req, res) => {
    const body = req.body ?? {};
    const portfolioUrl = cleanText(body.portfolioUrl, 300);
    const linkedinUrl = cleanText(body.linkedinUrl, 300);
    if (!isSafeHttpUrl(portfolioUrl) || !isSafeHttpUrl(linkedinUrl)) {
      res.status(400).json({ error: 'Portfolio and LinkedIn URLs must use http:// or https://.' });
      return;
    }

    candidateProfile = {
      ...candidateProfile,
      fullName: cleanText(body.fullName, 120) || candidateProfile.fullName,
      email: cleanText(body.email, 160) || candidateProfile.email,
      headline: cleanText(body.headline, 160) || candidateProfile.headline,
      location: cleanText(body.location, 120) || candidateProfile.location,
      bio: cleanText(body.bio, 1200),
      defaultResumeName:
        cleanText(body.defaultResumeName, 160) || candidateProfile.defaultResumeName,
      portfolioUrl,
      linkedinUrl,
      skills: Array.isArray(body.skills)
        ? body.skills
            .map((s: unknown) => cleanText(s, 40))
            .filter((s: string) => s.length > 0)
            .slice(0, 25)
        : candidateProfile.skills,
      experience: Array.isArray(body.experience)
        ? body.experience
            .map((e: { id?: unknown; role?: unknown; company?: unknown; period?: unknown; summary?: unknown }) => ({
              id: cleanText(e?.id, 40) || `exp-${crypto.randomUUID().slice(0, 6)}`,
              role: cleanText(e?.role, 100),
              company: cleanText(e?.company, 100),
              period: cleanText(e?.period, 60),
              summary: cleanText(e?.summary, 500),
            }))
            .filter((e: { role: string; company: string }) => e.role && e.company)
            .slice(0, 12)
        : candidateProfile.experience,
      education: Array.isArray(body.education)
        ? body.education
            .map((ed: { id?: unknown; degree?: unknown; institution?: unknown; year?: unknown }) => ({
              id: cleanText(ed?.id, 40) || `edu-${crypto.randomUUID().slice(0, 6)}`,
              degree: cleanText(ed?.degree, 120),
              institution: cleanText(ed?.institution, 120),
              year: cleanText(ed?.year, 20),
            }))
            .filter((ed: { degree: string; institution: string }) => ed.degree && ed.institution)
            .slice(0, 8)
        : candidateProfile.education,
    };

    res.json({ candidateProfile });
  });

  // Notifications
  app.post('/api/notifications/read-all', (_req, res) => {
    for (const item of notifications) {
      item.read = true;
    }
    res.json({ notifications });
  });

  // Vite dev middleware or static production build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HireFlow server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HireFlow server:', err);
  process.exit(1);
});
