/**
 * Core Sprague-Grundy computation.
 *
 * The Grundy number of a position is the minimum excludant (mex) of the
 * Grundy numbers of its options. This module exposes a generic `grundy`
 * function that takes a position and a function mapping a position to its
 * options. Memoization is opt-in via `memoizeGrundy` because callers may
 * want to supply their own cache keyed by a canonical representation.
 */

/**
 * Compute the minimum excludant of a set of non-negative integers.
 *
 * The mex is the smallest non-negative integer not present in the input.
 * We use a Set for membership so the cost is linear in the number of
 * distinct values rather than quadratic in the maximum value.
 *
 * @param {Iterable<number>} values - Non-negative integers.
 * @returns {number} The smallest non-negative integer not in `values`.
 */
export function mex(values) {
  const seen = new Set();
  for (const v of values) {
    if (!Number.isInteger(v) || v < 0) {
      throw new TypeError(`mex expects non-negative integers, got ${v}`);
    }
    seen.add(v);
  }
  let candidate = 0;
  while (seen.has(candidate)) {
    candidate += 1;
  }
  return candidate;
}

/**
 * Compute the Grundy number of a position.
 *
 * @param {*} position - A position in an impartial game.
 * @param {(p: *) => Iterable<*>} optionsOf - Returns the options (successors)
 *   of a position. May return any iterable; it is consumed once per call.
 * @returns {number} The Grundy number of `position`.
 * @throws {TypeError} If `optionsOf` does not return an iterable.
 */
export function grundy(position, optionsOf) {
  const optionValues = [];
  const options = optionsOf(position);
  if (options == null || typeof options[Symbol.iterator] !== 'function') {
    throw new TypeError('optionsOf must return an iterable');
  }
  for (const next of options) {
    optionValues.push(grundy(next, optionsOf));
  }
  return mex(optionValues);
}

/**
 * Wrap a position-to-options function with a memoizing Grundy evaluator.
 *
 * The cache is keyed by whatever `keyOf` returns, so callers control
 * identity. This separation matters because many games have positions that
 * are structurally equal but not reference-equal (e.g. arrays of pile
 * sizes). A default `keyOf` based on `JSON.stringify` is provided for
 * convenience but is only correct for JSON-representable positions.
 *
 * @param {(p: *) => Iterable<*>} optionsOf - Successor function.
 * @param {(p: *) => string} [keyOf] - Cache key function. Defaults to
 *   `JSON.stringify`. Must be injective on the positions you use.
 * @returns {(p: *) => number} A function computing Grundy numbers with
 *   memoization.
 */
export function memoizeGrundy(optionsOf, keyOf = JSON.stringify) {
  if (typeof optionsOf !== 'function') {
    throw new TypeError('optionsOf must be a function');
  }
  if (typeof keyOf !== 'function') {
    throw new TypeError('keyOf must be a function');
  }
  const cache = new Map();

  function evaluate(position) {
    const key = keyOf(position);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const optionValues = [];
    const options = optionsOf(position);
    if (options == null || typeof options[Symbol.iterator] !== 'function') {
      throw new TypeError('optionsOf must return an iterable');
    }
    for (const next of options) {
      optionValues.push(evaluate(next));
    }
    const value = mex(optionValues);
    cache.set(key, value);
    return value;
  }

  return evaluate;
}
