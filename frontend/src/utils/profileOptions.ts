export const GENRES: string[] = [
  'ação', 'animação', 'comédia', 'drama', 'documentário', 'esporte',
  'ficção científica', 'infantil', 'música', 'notícias', 'romance', 'suspense',
];

export const AGE_STEPS: number[] = [0, 10, 12, 14, 16, 18];

export function ageLabel(v: number): string {
  return v === 0 ? 'Livre' : `${v} anos`;
}