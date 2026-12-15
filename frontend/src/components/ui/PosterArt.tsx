import { useState } from 'react';
import { hashId, AVATAR_GRADIENTS } from '../../utils/palette';
import { IconTv, IconFilm } from './icons';
import type { SourceType } from '../../types/content';

interface Props {
  id: string;
  title: string;
  sourceType: SourceType;
  posterUrl?: string;
  className?: string;
}

export function PosterArt({ id, title, sourceType, posterUrl, className = '' }: Props) {
  const [imgOk, setImgOk] = useState(true);
  const h = hashId(id);
  const [a, b] = AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
  const ang = 110 + (h % 140);
  const num = 10 + (h % 80);
  const cx = 40 + (h % 80);
  const cy = 30 + (h % 60);

  return (
    <div
      className={`relative overflow-hidden bg-night-800 ${className}`}
      style={{
        background: `linear-gradient(${ang}deg, ${a}2E 0%, ${b}40 100%), linear-gradient(180deg, #0D1426 0%, #070B16 100%)`,
      }}
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <circle cx={cx} cy={cy} r="70" stroke={a} strokeOpacity="0.22" strokeWidth="1.5" fill="none" />
        <circle cx={cx} cy={cy} r="100" stroke={b} strokeOpacity="0.16" strokeWidth="1.5" fill="none" />
        <circle cx={cx} cy={cy} r="130" stroke={a} strokeOpacity="0.1" strokeWidth="1.5" fill="none" />
        <path d={`M0 ${140 - (h % 40)} Q 80 ${100 - (h % 50)} 160 ${130 - (h % 30)} T 320 ${120 - (h % 40)}`} stroke={b} strokeOpacity="0.35" strokeWidth="2" fill="none" />
        <path d={`M0 ${155 - (h % 35)} Q 90 ${115 - (h % 45)} 170 ${145 - (h % 25)} T 320 ${135 - (h % 35)}`} stroke={a} strokeOpacity="0.25" strokeWidth="1.5" fill="none" />
      </svg>
      <span className="absolute left-3 top-2 font-display text-4xl font-extrabold tracking-tight text-white/10">
        {sourceType === 'broadcast' ? `CH ${num}` : title.slice(0, 2).toUpperCase()}
      </span>
      <span className="chip absolute right-2.5 top-2.5 border border-white/10 bg-night-950/60 text-mist-300">
        {sourceType === 'broadcast'
          ? <IconTv className="h-3.5 w-3.5 text-onair-400" />
          : <IconFilm className="h-3.5 w-3.5 text-signal-400" />}
        {sourceType === 'broadcast' ? 'TV' : 'VOD'}
      </span>
      <span className="absolute bottom-2.5 left-3 right-3 truncate font-display text-sm font-bold text-white/85">
        {title}
      </span>
      {posterUrl && imgOk && (
        <img src={posterUrl} alt="" onError={() => setImgOk(false)}
          className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
}