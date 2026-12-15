export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}min` : `${m}min`;
}

export function formatScore(score: number): string {
  return `${Math.round(score * 100)}%`;
}

export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function getDaypart(hour: number): string {
  if (hour < 6) return 'madrugada';
  if (hour < 12) return 'manha';
  if (hour < 18) return 'tarde';
  if (hour < 23) return 'primetime';
  return 'late';
}

export function formatDaypart(daypart: string): string {
  const map: Record<string, string> = {
    madrugada: 'Madrugada',
    manha: 'Manhã',
    tarde: 'Tarde',
    primetime: 'Horário Nobre',
    late: 'Fim de Noite',
  };
  return map[daypart] ?? daypart;
}