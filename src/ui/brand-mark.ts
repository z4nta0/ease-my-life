


/**
 * brand-mark.ts = Brand Mark
 *
 * @summary
 * The app's brand glyph as SVG path data, the squiggle drawn inside the logo
 * badge and beside the wordmark, so the logo mark component draws it from
 * one copy.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const BRA_MAR_STR = 'M 24.467 527.792 C 67.266 416.298 77.088 228.913 172.207 434.412 C 200.739 535.77 262.562 434.412 314.873 292.51 C 381.45 120.201 450.381 44.636 528.854 24.365 C 521.725 22.337 512.215 24.365 493.193 34.5 C 369.548 105.451 295.85 292.51 234.029 363.461 C 186.473 414.14 167.451 241.831 124.651 262.102 C 101.828 270.008 60.133 375.754 24.467 527.792 Z'; // What: Brand Mark String. Why: The brand glyph is one shape that the logo mark component draws. How: This is the path data the glyph's SVG path element takes as its d attribute.

// #endregion Constants



// #region Exports

export { BRA_MAR_STR }; // What: Named Export. Why: The logo mark component needs the glyph's path. How: This exports BRA_MAR_STR by name.

// #endregion Exports


