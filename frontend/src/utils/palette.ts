export const AVATAR_GRADIENTS: ReadonlyArray<readonly [string, string]> = [
  ['#38E8FF', '#2563EB'],
  ['#FF5FB0', '#7C3AED'],
  ['#FFC24D', '#FF3B5C'],
  ['#5CF5A8', '#0D9488'],
  ['#A78BFA', '#38E8FF'],
  ['#FF8A3D', '#FF2E9A'],
];

export function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function avatarGradient(p: { id: string; avatarHue?: number }): string {
  const i = (p.avatarHue ?? hashId(p.id)) % AVATAR_GRADIENTS.length;
  const [a, b] = AVATAR_GRADIENTS[i];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

export function initials(name: string): string {
  return (
    name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?'
  );
}