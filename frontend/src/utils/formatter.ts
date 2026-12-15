export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}min` : `${m}min`;
}

export function formatScore(score: number): string {
  return `${Math.round(score * 100)}%`;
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