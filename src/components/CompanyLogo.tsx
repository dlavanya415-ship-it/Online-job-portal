import type { Company } from '../types.ts';

interface CompanyLogoProps {
  variant?: Company['logoVariant'];
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CompanyLogo({ variant, name, size = 'md' }: CompanyLogoProps) {
  const dims =
    size === 'sm'
      ? 'w-9 h-9 rounded-lg'
      : size === 'lg'
        ? 'w-14 h-14 rounded-xl'
        : 'w-11 h-11 rounded-xl';

  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 28 : 22;

  switch (variant) {
    case 'veloce':
      return (
        <div
          className={`${dims} bg-indigo-600 text-white flex items-center justify-center shrink-0 border border-indigo-700/20`}
          aria-hidden="true"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path d="M4 6L12 19L20 6H15.5L12 12.2L8.5 6H4Z" fill="currentColor" />
            <circle cx="12" cy="5.5" r="1.8" fill="#A5B4FC" />
          </svg>
        </div>
      );
    case 'linearity':
      return (
        <div
          className={`${dims} bg-slate-900 text-white flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <rect x="4" y="4" width="6.5" height="16" rx="1.5" fill="currentColor" />
            <rect x="13" y="4" width="7" height="7" rx="1.5" fill="#818CF8" />
            <rect x="13" y="13.5" width="7" height="6.5" rx="1.5" fill="currentColor" fillOpacity="0.65" />
          </svg>
        </div>
      );
    case 'northstar':
      return (
        <div
          className={`${dims} bg-emerald-600 text-white flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2.5L14.6 9.4L21.5 12L14.6 14.6L12 21.5L9.4 14.6L2.5 12L9.4 9.4L12 2.5Z"
              fill="currentColor"
            />
          </svg>
        </div>
      );
    case 'kestrel':
      return (
        <div
          className={`${dims} bg-slate-800 text-white flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path d="M5 4H9V20H5V4Z" fill="currentColor" />
            <path d="M11 12L18.5 4H20L13.5 12L20 20H18.5L11 12Z" fill="#34D399" />
          </svg>
        </div>
      );
    case 'solstice':
      return (
        <div
          className={`${dims} bg-indigo-950 text-white flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="5" fill="#818CF8" />
            <path
              d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M19.1 4.9L17 7M7 17L4.9 19.1"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
    case 'harbor':
      return (
        <div
          className={`${dims} bg-sky-700 text-white flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M4 16C6.5 16 6.5 14 9 14C11.5 14 11.5 16 14 16C16.5 16 16.5 14 19 14"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path d="M6 10H18V6.5C18 5.67 17.33 5 16.5 5H7.5C6.67 5 6 5.67 6 6.5V10Z" fill="#BAE6FD" />
          </svg>
        </div>
      );
    default: {
      const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');
      return (
        <div
          className={`${dims} bg-slate-900 text-white flex items-center justify-center shrink-0 font-display font-bold text-sm`}
          aria-hidden="true"
        >
          {initials || 'HF'}
        </div>
      );
    }
  }
}
