export type Recall = 'again' | 'hard' | 'good' | 'easy';

export interface Review {
  due: number;
  days: number;
}

export function schedule(previous: Review | undefined, recall: Recall, now: number): Review {
  const last = previous?.days ?? 0;
  const days = {
    again: 0,
    hard: Math.max(1, Math.ceil(last * 1.2)),
    good: last ? last * 2 : 3,
    easy: last ? last * 3 : 7,
  }[recall];
  const interval = Math.min(days, 90);
  return { days: interval, due: now + (interval ? interval * 86400000 : 600000) };
}

export function readReview(id: string): Review | undefined {
  try {
    const value = JSON.parse(localStorage.getItem('codeguide_review_' + id) ?? 'null');
    if (Number.isFinite(value?.due) && Number.isInteger(value.days) && value.days >= 0 && value.days <= 90) {
      return value;
    }
  } catch {
    return undefined;
  }
}

export function saveReview(id: string, review: Review): boolean {
  try {
    localStorage.setItem('codeguide_review_' + id, JSON.stringify(review));
    return true;
  } catch {
    return false;
  }
}
