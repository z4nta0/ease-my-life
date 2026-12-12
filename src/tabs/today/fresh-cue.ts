


// #region Imports

import { durMilFun } from '../../utils/rhythm.ts'; // What: Duration Millisecond Function. Why: The clear must wait for the check ripple's own animation to end. How: This returns the step's length in milliseconds for the timer.

// #endregion Imports



/**
 * fresh-cue.ts = Fresh Cue
 *
 * @summary
 * The brief "fresh" cue a Today row plays right after it is checked done.
 * staFreFun publishes the row's ID into the tab's just-checked state and
 * clears it again once the check ripple ends, so the Today tab's entry cards
 * and the Reminders section's cards stage it the same way.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region staFreFun

/**
 * staFreFun = Stage Fresh Function
 *
 * @summary
 * Stages a row's fresh cue. It publishes the row's ID through the setter, then
 * clears it after the given duration step, but only if no newer check has
 * claimed the state in the meantime, so a stale timer can't stop a later cue.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param jusSetFun - Just-Checked Setter Function: The state setter holding
 *                    the ID of the row just checked.
 * @param freIdeStr - Fresh Identifier String: The ID of the row just checked.
 * @param freSteStr - Fresh Step String: The duration step the cue lasts, in
 *                    the stylesheet's naming, such as 'p05'.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * staFreFun(setJusCheStr, entRcdObj.eid, 'p05') // => void
 * ```
 *
*/

const staFreFun = ( jusSetFun : React.Dispatch< React.SetStateAction< string | null > >, freIdeStr : string, freSteStr : string ) => { // What: Stage Fresh Function. Why: A just-checked row needs a brief fresh cue that clears itself once its check ripple ends. How: This publishes freIdeStr through jusSetFun, then schedules the guarded clear.


	jusSetFun( freIdeStr ); // What: Just-Checked Stage Call. Why: The row's own fresh-cue check needs this exact ID to compare against. How: This publishes freIdeStr into the setter's state.

	setTimeout( () => jusSetFun( ( curIdeStr ) => curIdeStr === freIdeStr ? null : curIdeStr ), durMilFun( freSteStr ) ); // What: Just-Checked Clear Timeout. Why: The cue must clear itself once its check ripple ends, but only if a newer check hasn't already claimed the state in the meantime. How: This clears the state back to null after the step's own duration, guarded so a stale timeout can't stop a later cue.


};

// #endregion staFreFun

// #endregion Helpers



// #region Exports

export { staFreFun }; // What: Named Export. Why: Both the Today tab and the Reminders section stage the cue the same way. How: This exports staFreFun by name.

// #endregion Exports


