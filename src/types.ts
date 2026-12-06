export type JobCategory =
  | 'Engineering'
  | 'Design'
  | 'Marketing'
  | 'Sales'
  | 'Finance'
  | 'Healthcare'
  | 'Operations'
  | 'Customer Support';

export type JobType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';
export type ExperienceLevel = 'Entry' | 'Mid' | 'Senior' | 'Lead';
export type JobStatus = 'Active' | 'Paused' | 'Closed';

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Offer'
  | 'Rejected';

export type UserRole = 'candidate' | 'employer';

export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  size: string;
  website: string;
  description: string;
  foundedYear: number;
  logoVariant: 'veloce' | 'linearity' | 'northstar' | 'kestrel' | 'solstice' | 'harbor';
  benefitsHighlight: string[];
}

export interface JobListing {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  category: JobCategory;
  location: string;
  workMode: WorkMode;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  salaryMin: number;
  salaryMax: number;
  postedHoursAgo: number;
  createdAt: string;
  featured: boolean;
  status: JobStatus;
  overview: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  screeningQuestions: string[];
}

export interface WorkExperience {
  id: string;
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
}

export interface CandidateProfile {
  id: string;
  fullName: string;
  email: string;
  headline: string;
  location: string;
  bio: string;
  avatarUrl: string;
  defaultResumeName: string;
  portfolioUrl: string;
  linkedinUrl: string;
  skills: string[];
  experience: WorkExperience[];
  education: EducationItem[];
}

export interface JobApplication {
  id: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidateHeadline: string;
  resumeName: string;
  resumePreviewText: string;
  coverNote: string;
  portfolioUrl: string;
  linkedinUrl: string;
  screeningAnswers: Array<{ question: string; answer: string }>;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
  targetPath: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
}
