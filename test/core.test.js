import test from 'node:test';
import assert from 'node:assert/strict';

import { mex, grundy, memoizeGrundy } from '../src/index.js';

test('mex of an empty set is 0', () => {
  assert.equal(mex([]), 0);
});

test('mex skips present values', () => {
  assert.equal(mex([0, 1, 2]), 3);
  assert.equal(mex([1, 2, 3]), 0);
  assert.equal(mex([0, 2, 3]), 1);
});

test('mex handles duplicates and unordered input', () => {
  assert.equal(mex([2, 2, 0, 1, 0]), 3);
  assert.equal(mex([5, 3, 1]), 0);
});

test('mex rejects negative integers', () => {
  assert.throws(() => mex([-1]), TypeError);
});

test('mex rejects non-integers', () => {
  assert.throws(() => mex([1.5]), TypeError);
  assert.throws(() => mex([NaN]), TypeError);
});

test('grundy of a terminal position is 0', () => {
  const optionsOf = () => [];
  assert.equal(grundy('terminal', optionsOf), 0);
});

test('grundy of a single-pile Nim heap is its size', () => {
  // Nim heap of size n has options n-1, n-2, ..., 0, giving Grundy n.
  const optionsOf = (n) => {
    const result = [];
    for (let i = 0; i < n; i += 1) result.push(i);
    return result;
  };
  for (let n = 0; n <= 10; n += 1) {
    assert.equal(grundy(n, optionsOf), n);
  }
});

test('grundy of a path of length n is n mod 2', () => {
  // A path graph: position i can move to i-1. Terminal at 0.
  const optionsOf = (i) => (i > 0 ? [i - 1] : []);
  assert.equal(grundy(0, optionsOf), 0);
  assert.equal(grundy(1, optionsOf), 1);
  assert.equal(grundy(2, optionsOf), 0);
  assert.equal(grundy(3, optionsOf), 1);
});

test('grundy throws when optionsOf does not return an iterable', () => {
  assert.throws(() => grundy('x', () => null), TypeError);
  assert.throws(() => grundy('x', () => 42), TypeError);
});

test('memoizeGrundy caches by key and matches grundy results', () => {
  const optionsOf = (n) => {
    const result = [];
    for (let i = 0; i < n; i += 1) result.push(i);
    return result;
  };
  const fast = memoizeGrundy(optionsOf);
  for (let n = 0; n <= 8; n += 1) {
    assert.equal(fast(n), grundy(n, optionsOf));
  }
});

test('memoizeGrundy accepts a custom key function', () => {
  let calls = 0;
  const optionsOf = (n) => {
    calls += 1;
    return n > 0 ? [n - 1] : [];
  };
  const fast = memoizeGrundy(optionsOf, (n) => String(n));
  assert.equal(fast(5), 1);
  const firstCalls = calls;
  assert.equal(fast(5), 1);
  assert.equal(calls, firstCalls, 'second call should hit the cache');
});

test('memoizeGrundy validates its arguments', () => {
  assert.throws(() => memoizeGrundy(null), TypeError);
  assert.throws(() => memoizeGrundy(() => [], null), TypeError);
});
