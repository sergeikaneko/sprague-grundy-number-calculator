# sprague-grundy-number-calculator

Computes the Sprague-Grundy number of impartial combinatorial game positions as the minimum excludant (mex) of the Grundy numbers of their options.

```js
import { mex, grundy, memoizeGrundy } from 'sprague-grundy-number-calculator';

// A Nim heap of size n can move to any smaller heap.
const nimOptions = (n) => Array.from({ length: n }, (_, i) => i);

console.log(grundy(3, nimOptions)); // 3
console.log(mex([0, 2]));           // 1

// Memoized version for positions with shared substructure.
const fast = memoizeGrundy(nimOptions);
console.log(fast(10));              // 10
```

## Why this exists

Grundy numbers are the standard tool for combining impartial games: the
Grundy number of a disjoint sum is the bitwise XOR of the component Grundy
numbers. Computing one by hand is easy; computing one for a position whose
options are not enumerated in advance is where the mex definition needs a
small, correct implementation.

The trade-off is that this library does not know anything about your game.
It takes a position and a function returning its options. That keeps the
core tiny and correct, but it means you are responsible for termination: if
your option function can cycle, `grundy` will recurse forever. The memoized
variant does not detect cycles either; it assumes the option graph is a
DAG, which is the usual case for combinatorial games with well-founded
move order.

## The awkward edge

`memoizeGrundy` keys its cache with `JSON.stringify` by default. That is
convenient for positions made of plain numbers, strings, and arrays, but it
is wrong for positions containing `undefined`, functions, or cyclic
references, and it conflates positions that differ only in property order
or object identity. When your positions are not JSON-representable, pass
your own `keyOf` function that produces a canonical string. The key must be
injective on the positions you actually use; the library cannot check that
for you.

## API

- `mex(values)` — smallest non-negative integer not present in the iterable
  `values`. Throws `TypeError` if any value is negative or not an integer.
- `grundy(position, optionsOf)` — Grundy number of `position`. `optionsOf`
  must return an iterable of successor positions. Throws `TypeError` if it
  does not.
- `memoizeGrundy(optionsOf, keyOf?)` — returns a function that computes
  Grundy numbers with a `Map` cache. `keyOf` defaults to `JSON.stringify`.
