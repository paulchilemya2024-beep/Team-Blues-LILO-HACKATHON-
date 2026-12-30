'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { readReview, saveReview, schedule, type Recall, type Review } from '@/lib/review';
import type { Problem } from '@/types';

const choices: Record<Recall, string> = {
  again: 'Forgot',
  hard: 'Needed hints',
  good: 'Recalled',
  easy: 'Fluent',
};

export function RecallRating({ id }: { id: string }) {
  const [saved, setSaved] = useState<Review>();
  const [error, setError] = useState(false);

  function rate(choice: Recall) {
    const next = schedule(readReview(id), choice, Date.now());
    if (saveReview(id, next)) setSaved(next);
    else setError(true);
  }

  return (
    <section className="my-6 border border-[#e3a448] p-5 text-[#f6f3ec]">
      <h2 className="text-xl font-semibold">How well did you recall the approach?</h2>
      {saved ? (
        <p role="status" className="mt-2">
          Next review in {saved.days ? saved.days + (saved.days === 1 ? ' day' : ' days') : '10 minutes'}.
          {' '}<Link className="underline" href="/#review">View practice queue</Link>
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(choices) as Recall[]).map(choice => (
            <button type="button" key={choice} onClick={() => rate(choice)}
              className="border border-[#e3a448] px-3 py-2 hover:bg-[#e3a448] hover:text-[#12151c]">
              {choices[choice]}
            </button>
          ))}
        </div>
      )}
      {error && !saved && <p role="alert">Could not save. Check browser storage permissions.</p>}
    </section>
  );
}

export function ReviewQueue({ problems }: { problems: Problem[] }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  if (!now) return null;
  const queue = problems.flatMap(problem => {
    const review = readReview(problem.id);
    return review ? [{ problem, due: review.due }] : [];
  }).sort((a, b) => a.due - b.due);
  if (!queue.length) return null;
  const due = queue.filter(entry => entry.due <= now).length;

  return (
    <section id="review" className="mt-10 border border-[#e3a448] bg-[#191e28] p-5 text-[#f6f3ec]">
      <h2 className="text-xl font-semibold">Practice queue · {due} due</h2>
      <p className="mt-1 text-sm">Try recalling the solution before opening your notes. Reviews stay on this device.</p>
      <ul className="mt-3 divide-y divide-slate-600">
        {queue.map(({ problem, due }) => (
          <li key={problem.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <Link href={'/solve/' + problem.id + '?review=1'} className="underline">{problem.title}</Link>
            <span className="text-sm">{due <= now ? 'Due now' : new Date(due).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
