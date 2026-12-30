import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schedule, readReview, saveReview } from '../lib/review.ts';
import { defaultSession, saveSession, loadSession } from '../lib/storage.ts';

test('recall intervals grow, reset and cap at 90 days', () => {
  const now = 1000;
  const first = schedule(undefined, 'good', now);
  assert.equal(first.due, now + 3 * 86400000);
  assert.equal(schedule(first, 'good', now).days, 6);
  assert.equal(schedule(first, 'hard', now).days, 4);
  assert.equal(schedule(first, 'easy', now).days, 9);
  assert.equal(schedule({ days: 80, due: now }, 'easy', now).days, 90);
  assert.deepEqual(schedule(first, 'again', now), { days: 0, due: now + 600000 });
});

test('review preserves original notes and handles corrupted records', () => {
  const data = new Map();
  globalThis.localStorage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  globalThis.window = {};
  saveSession({ ...defaultSession('a'), userNotes: 'original' });
  saveSession(defaultSession('a'), true);
  assert.equal(loadSession('a').userNotes, 'original');
  assert.equal(loadSession('a', true).userNotes, '');
  const review = schedule(undefined, 'hard', 0);
  assert.ok(saveReview('a', review));
  assert.deepEqual(readReview('a'), review);
  data.set('codeguide_review_a', '{');
  assert.equal(readReview('a'), undefined);
});
