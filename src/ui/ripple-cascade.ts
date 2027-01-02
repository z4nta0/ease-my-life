


// #region Imports

import { durMilFun } from '../utils/rhythm.ts'; // What: Duration Millisecond Function. Why: Timers that wait on a CSS animation must end with it. How: This returns a duration step's length in milliseconds.

// #endregion Imports



/**
 * ripple-cascade.ts = Ripple Cascade
 *
 * @summary
 * The timing of the "Ripple" celebration's card cascade, where each card
 * exhales a beat after the one before it: how long a card waits to start, and
 * how long the whole cascade lasts.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region exhDelFun

/**
 * exhDelFun = Exhale Delay Function
 *
 * @summary
 * Gives one card's delay before its exhale starts, one stagger step for each
 * card before it, as a CSS time.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carIndNum - Card Index Number: The card's place in the cascade,
 *                    counted from 0.
 *
 * @returns The delay in milliseconds, with its "ms" unit.
 *
 * @example
 * ```ts
 * exhDelFun(2) // => a string such as '135.8...ms'
 * ```
 *
*/

const exhDelFun = ( carIndNum : number ) : string => `${ carIndNum * durMilFun( 'm03' ) }ms`; // What: Exhale Delay Function. Why: Each card starts its exhale a beat after the one before it. How: This multiplies one m03 duration step by the card's index. // Duration Base Minus 3 ~= 67.9ms

// #endregion exhDelFun



// #region exhTotFun

/**
 * exhTotFun = Exhale Total Function
 *
 * @summary
 * Gives how long a cascade over the given cards lasts: one stagger step per
 * card plus the exhale itself, so the total outlasts the last card's own delay
 * and animation.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carCouNum - Card Count Number: How many cards the cascade covers.
 *
 * @returns The length in milliseconds.
 *
 * @example
 * ```ts
 * exhTotFun(3) // => about 1,334
 * ```
 *
*/

const exhTotFun = ( carCouNum : number ) : number => carCouNum * durMilFun( 'm03' ) + durMilFun( 'p07' ); // What: Exhale Total Function. Why: A cleanup must wait for the last card to finish. How: This adds one m03 step per card to the p07 exhale step. // Duration Base Minus 3 ~= 67.9ms, Duration Base Plus 7 ~= 1,130.0ms

// #endregion exhTotFun

// #endregion Helpers



// #region Exports

export { exhDelFun, exhTotFun }; // What: Named Exports. Why: Both ripple celebrations time their cascades with these. How: This exports exhDelFun and exhTotFun by name.

// #endregion Exports


