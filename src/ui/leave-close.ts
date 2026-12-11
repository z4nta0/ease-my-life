


// #region Imports

import { durMilFun } from '../utils/rhythm.ts'; // What: Duration Millisecond Function. Why: The close timer must end with the leaving animation it waits on. How: This returns a duration step's length in milliseconds.
import { redMotFun } from '../utils/motion.ts'; // What: Reduced Motion Function. Why: A user who prefers reduced motion should see a confirm close at once. How: This is checked before staging the leave animation.

// #endregion Imports



/**
 * leave-close.ts = Leave Close
 *
 * @summary
 * The close behavior shared by the app's inline confirmations: under reduced
 * motion the confirmation closes at once, and otherwise it is flagged as
 * leaving so its exit animation plays, then closes once the exit's base
 * duration step has passed.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region leaCloFun

/**
 * leaCloFun = Leave Close Function
 *
 * @summary
 * Closes an inline confirmation with its leave animation. Under reduced
 * motion it calls finCloFun at once. Otherwise it calls staLeaFun, which
 * flags the confirmation as leaving, and calls finCloFun once the exit's
 * base duration step has passed, which unmounts it and clears the flag.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param finCloFun - Finish Close Function: Closes the confirmation and
 *                    clears its leaving flag.
 * @param staLeaFun - Start Leaving Function: Flags the confirmation as
 *                    leaving, which starts its exit animation.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * leaCloFun(finCloFun, staLeaFun) // => void
 * ```
 *
*/

function leaCloFun ( finCloFun : () => void, staLeaFun : () => void ) : void {


	if ( redMotFun() ) { finCloFun(); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see the confirmation close immediately, not play a leave animation. How: This closes it at once and bails out when redMotFun() reports true.



	staLeaFun(); // What: Leaving Start Call. Why: This is what actually triggers the leave animation. How: This calls the caller's function that flags the confirmation as leaving.



	setTimeout( finCloFun, durMilFun( 'bas' ) ); // What: Delayed Close Call. Why: The confirmation must not unmount until its leave animation has had time to play. How: This waits out the exit's base duration step, then calls finCloFun. // Duration Base ~= 157.8ms


}

// #endregion leaCloFun

// #endregion Helpers



// #region Exports

export { leaCloFun }; // What: Named Export. Why: The leave-then-close behavior is one shared helper. How: This exports leaCloFun by name.

// #endregion Exports


