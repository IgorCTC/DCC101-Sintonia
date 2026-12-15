import type { ReactNode } from 'react';
import type { Mood } from '../../types/content';
import { IconEquals, IconBolt, IconLeaf, IconTarget, IconHistory } from './icons';

export type MoodIcon = (p: { className?: string }) => ReactNode;

export const MOOD_META: Record<Mood, { label: string; Icon: MoodIcon }> = {
  neutro: { label: 'Neutro', Icon: IconEquals },
  animado: { label: 'Animado', Icon: IconBolt },
  relaxar: { label: 'Relaxar', Icon: IconLeaf },
  focado: { label: 'Focado', Icon: IconTarget },
  nostalgico: { label: 'Nostálgico', Icon: IconHistory },
};

export const MOOD_LIST: Mood[] = ['neutro', 'animado', 'relaxar', 'focado', 'nostalgico'];