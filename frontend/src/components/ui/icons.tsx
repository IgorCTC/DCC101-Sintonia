import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;

function S({ children, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
      {children}
    </svg>
  );
}

export const IconPlay = (p: P) => <S {...p}><path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none" /></S>;
export const IconPause = (p: P) => <S {...p}><rect x="6" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" /></S>;
export const IconNext = (p: P) => <S {...p}><path d="M5 5l9 7-9 7z" fill="currentColor" stroke="none" /><rect x="16" y="5" width="3" height="14" rx="1" fill="currentColor" stroke="none" /></S>;
export const IconPrev = (p: P) => <S {...p}><path d="M19 5l-9 7 9 7z" fill="currentColor" stroke="none" /><rect x="5" y="5" width="3" height="14" rx="1" fill="currentColor" stroke="none" /></S>;
export const IconRewind = (p: P) => <S {...p}><path d="M11 5l-7 7 7 7z" fill="currentColor" stroke="none" /><path d="M20 5l-7 7 7 7z" fill="currentColor" stroke="none" /></S>;
export const IconForward = (p: P) => <S {...p}><path d="M4 5l7 7-7 7z" fill="currentColor" stroke="none" /><path d="M13 5l7 7-7 7z" fill="currentColor" stroke="none" /></S>;
export const IconBack = (p: P) => <S {...p}><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></S>;
export const IconPlus = (p: P) => <S {...p}><path d="M12 5v14" /><path d="M5 12h14" /></S>;
export const IconMinus = (p: P) => <S {...p}><path d="M5 12h14" /></S>;
export const IconPencil = (p: P) => <S {...p}><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" /></S>;
export const IconTrash = (p: P) => <S {...p}><path d="M4 7h16" /><path d="M9 7V5h6v2" /><path d="M6 7l1 13h10l1-13" /><path d="M10 11v6" /><path d="M14 11v6" /></S>;
export const IconRefresh = (p: P) => <S {...p}><path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" /></S>;
export const IconSparkles = (p: P) => <S {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="currentColor" stroke="none" /><path d="M19 15l.9 2.4L22 18l-2.1.6L19 21l-.9-2.4L16 18l2.1-.6z" fill="currentColor" stroke="none" /></S>;
export const IconTv = (p: P) => <S {...p}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 3l4 4 4-4" /></S>;
export const IconFilm = (p: P) => <S {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16" /><path d="M17 4v16" /><path d="M3 9h4" /><path d="M3 15h4" /><path d="M17 9h4" /><path d="M17 15h4" /></S>;
export const IconCheck = (p: P) => <S {...p}><path d="M4 12l5 5L20 7" /></S>;
export const IconX = (p: P) => <S {...p}><path d="M6 6l12 12" /><path d="M18 6L6 18" /></S>;
export const IconVolume = (p: P) => <S {...p}><path d="M4 9v6h4l6 5V4L8 9H4z" fill="currentColor" stroke="none" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></S>;
export const IconVolumeX = (p: P) => <S {...p}><path d="M4 9v6h4l6 5V4L8 9H4z" fill="currentColor" stroke="none" /><path d="M17 9l4 6" /><path d="M21 9l-4 6" /></S>;
export const IconUser = (p: P) => <S {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></S>;
export const IconChevronRight = (p: P) => <S {...p}><path d="M9 5l7 7-7 7" /></S>;
export const IconBolt = (p: P) => <S {...p}><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor" stroke="none" /></S>;
export const IconLeaf = (p: P) => <S {...p}><path d="M5 19C5 9 13 4 20 4c0 8-5 15-15 15z" /><path d="M5 19c3-6 8-10 12-12" /></S>;
export const IconTarget = (p: P) => <S {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /></S>;
export const IconHistory = (p: P) => <S {...p}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 8v4l3 2" /></S>;
export const IconEquals = (p: P) => <S {...p}><path d="M5 9h14" /><path d="M5 15h14" /></S>;
export const IconAlert = (p: P) => <S {...p}><path d="M12 3l10 18H2z" /><path d="M12 10v5" /><path d="M12 18h.01" /></S>;

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id="sin-lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38E8FF" />
          <stop offset="1" stopColor="#FF2E9A" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="4.5" fill="url(#sin-lg)" />
      <path d="M15 33a12.5 12.5 0 0 1 0-18" stroke="url(#sin-lg)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M33 15a12.5 12.5 0 0 1 0 18" stroke="url(#sin-lg)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M9 39a21 21 0 0 1 0-30" stroke="url(#sin-lg)" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.45" />
      <path d="M39 9a21 21 0 0 1 0 30" stroke="url(#sin-lg)" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}