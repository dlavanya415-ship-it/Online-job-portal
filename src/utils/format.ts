import type { CandidateProfile } from '../types.ts';

export function formatSalaryRange(min: number, max: number): string {
  const fmt = (val: number) => `$${Math.round(val / 1000)}k`;
  return `${fmt(min)} – ${fmt(max)}`;
}

export function formatPostedTime(hoursAgo: number, createdAt?: string): string {
  let effectiveHours = hoursAgo;
  if (createdAt) {
    const diffMs = Date.now() - new Date(createdAt).getTime();
    if (Number.isFinite(diffMs) && diffMs >= 0) {
      const computed = Math.floor(diffMs / (1000 * 60 * 60));
      effectiveHours = Math.max(hoursAgo, computed);
    }
  }
  if (effectiveHours < 1) return 'Just now';
  if (effectiveHours < 24) return `${effectiveHours}h ago`;
  const days = Math.floor(effectiveHours / 24);
  if (days === 1) return '1d ago';
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? '1w ago' : `${weeks}w ago`;
}

export function safeHref(url: string | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function calculateProfileCompleteness(profile: CandidateProfile): number {
  let score = 0;
  if (profile.fullName.trim()) score += 15;
  if (profile.headline.trim()) score += 15;
  if (profile.location.trim()) score += 10;
  if (profile.bio.trim().length > 20) score += 15;
  if (profile.defaultResumeName.trim()) score += 15;
  if (profile.skills.length >= 3) score += 15;
  if (profile.experience.length >= 1) score += 10;
  if (profile.education.length >= 1) score += 5;
  return Math.min(100, score);
}
