export interface Tier {
  name: string;
  next: string | null;
  base: number;
  max: number;
}

export function tierFor(points: number): Tier {
  if (points >= 5000) return { name: 'Kazoku 家族', next: null, base: 5000, max: 10000 };
  if (points >= 1000) return { name: 'Nakama 仲間', next: 'Kazoku 家族', base: 1000, max: 5000 };
  return { name: 'Tomodachi 友達', next: 'Nakama 仲間', base: 0, max: 1000 };
}
