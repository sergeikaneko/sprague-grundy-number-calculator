/**
 * Public entry point for the Sprague-Grundy Number Calculator.
 *
 * Re-exports the core functions so consumers can import from the package
 * root without reaching into `core.js`.
 */
export { mex, grundy, memoizeGrundy } from './core.js';
