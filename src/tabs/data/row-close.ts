


// #region Imports

import { durMilFun } from '../../utils/rhythm.ts';     // What: Duration Millisecond Function. Why: The deferred drop of a cancelled new row and the deferred finish of a closed row must wait out the row's collapse animation. How: This reads the duration step the collapse plays at.
import { firTarFun } from '../../ui/focus-handoff.ts'; // What: First Target Function. Why: A removed row must name its first focus choice and its fallbacks as one lookup. How: This returns the first usable control.
import { redMotFun } from '../../utils/motion.ts';     // What: Reduced Motion Function. Why: A user who prefers reduced motion should see a row's finish happen at once. How: This reports whether the visitor asked for reduced motion.


import type { Dispatch       } from 'react';                     // What: Dispatch Type. Why: The close and cancel helpers take a state setter. How: This types the open row setter.
import type { RefObject      } from 'react';                     // What: Reference Object Type. Why: The cancel helper writes two of the list's refs. How: This types them.
import type { SetStateAction } from 'react';                     // What: Set State Action Type. Why: The open row setter takes an updater function. How: This types the setter's argument.
import type { TrgMapTyp      } from '../../ui/focus-handoff.ts'; // What: Trigger Map Type. Why: The removal helper looks up the neighboring rows' buttons and the add button by key. How: This types its trgMapObj.

// #endregion Imports



/**
 * row-close.ts = Row Close
 *
 * @summary
 * The steps the Data tab's lists of editable rows share when a row's editor
 * closes: closing the row only while it is still the open one, cancelling a
 * row's edits, which drops a brand-new row after its collapse, and finishing
 * a row's close work at once or after its collapse, plus the focus choice for
 * a removed row. Each list passes in its own refs, setters, and finish
 * functions.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region cloOpeFun

/**
 * cloOpeFun = Close Open Function
 *
 * @summary
 * Closes a row's editor, but only while that row is still the open one, so a
 * close arriving after another row opened leaves that row alone.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rowIdeStr - Row Identifier String: The ID of the row that is closing.
 * @param setOpeFun - Set Open Function: The list's own setter for its open
 *                    row ID.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * cloOpeFun(rowIdeStr, setOpeFun) // => void
 * ```
 *
*/

const cloOpeFun = ( rowIdeStr : string, setOpeFun : Dispatch< SetStateAction< string | null > > ) => setOpeFun( ( curOpeStr ) => curOpeStr === rowIdeStr ? null : curOpeStr ); // What: Close Open Function. Why: A close arriving after another row opened must leave that row open. How: This sets the open ID to null only when it still equals rowIdeStr.

// #endregion cloOpeFun



// #region canRowFun

/**
 * canRowFun = Cancel Row Function
 *
 * @summary
 * Cancels a row's edits: marks its draft as handled so the row's unmount
 * doesn't keep it, and closes the row. When the row was brand new, it also
 * clears the new-row mark, asks the caller to move focus off the row that is
 * about to go, and drops the local row once its collapse animation has had
 * time to play.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param draDatObj   - Draft Data Object: The row's open draft, which is
 *                      recorded as handled.
 * @param hanDraRef   - Handled Draft Reference: The list's ref that remembers
 *                      the draft already handled.
 * @param newRowRef   - New Row Reference: The list's ref holding the ID of its
 *                      brand-new row, cleared when that row is the one
 *                      cancelled.
 * @param onDroRowFun - On Drop Row Function: Called after the collapse
 *                      animation to drop the local new row.
 * @param onFocRowFun - On Focus Row Function: Called when a brand-new row is
 *                      cancelled, to request focus for the control that stays.
 * @param rowIdeStr   - Row Identifier String: The ID of the row being
 *                      cancelled.
 * @param setOpeFun   - Set Open Function: The list's own setter for its open
 *                      row ID.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * canRowFun(draDatObj, hanDraRef, newRowRef, ...) // => void
 * ```
 *
*/

function canRowFun< T > ( draDatObj : T | null, hanDraRef : RefObject< T | null >, newRowRef : RefObject< string | null >, onDroRowFun : () => void, onFocRowFun : () => void, rowIdeStr : string, setOpeFun : Dispatch< SetStateAction< string | null > > ) : void {


	hanDraRef.current = draDatObj; // What: Handled Draft Mark. Why: The row's unmount must not keep a draft its own "Cancel" dropped. How: This records the dropped draft.


	cloOpeFun( rowIdeStr, setOpeFun ); // What: Open Row Close Call. Why: This row closes only while it is still the open one. How: This clears the open ID only when it currently equals rowIdeStr.



	if ( newRowRef.current === rowIdeStr ) { // What: Discard New Guard. Why: A brand-new, unsaved row's own "Cancel" removes it entirely, after the row plays the same collapse-close animation as "Save". How: This clears the new-row mark, asks for focus, and schedules the local row's drop, only when the cancelled row is the new one.


		newRowRef.current = null; // What: New Row Clear. Why: This row is no longer brand new and undiscarded once its discard is underway. How: This clears newRowRef.


		onFocRowFun(); // What: Focus Request Call. Why: The dropped row goes with its focused "Cancel", so focus would fall to the page. How: This calls onFocRowFun.

		setTimeout( onDroRowFun, durMilFun( 'p02' ) ); // What: Deferred Drop Call. Why: The local row must stay until its own collapse animation finishes. How: This calls onDroRowFun after that animation's duration. // Duration Base Plus 2 ~= 277.0ms


	}


}

// #endregion canRowFun



// #region finRowFun

/**
 * finRowFun = Finish Row Function
 *
 * @summary
 * Runs the work that follows a row's close, at once when the visitor asked
 * for reduced motion, otherwise after the row's collapse animation has had
 * time to play.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param finWorFun - Finish Work Function: The work to run once the row has
 *                    closed.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * finRowFun(finWorFun) // => void
 * ```
 *
*/

function finRowFun ( finWorFun : () => void ) : void {


	if ( redMotFun() ) { finWorFun(); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this happen instantly. How: This calls finWorFun synchronously and returns early.



	setTimeout( finWorFun, durMilFun( 'p02' ) ); // What: Deferred Finish Call. Why: The finish work must wait until the collapse animation finishes. How: This calls finWorFun after the collapse animation's own p02 duration step. // Duration Base Plus 2 ~= 277.0ms


}

// #endregion finRowFun



// #region rmvTarFun

/**
 * rmvTarFun = Remove Target Function
 *
 * @summary
 * Builds the focus lookup for a row that is about to be removed: the next
 * row's button, then the list's add button, then the previous row's button,
 * then any last fallback the list passes in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param disRowArr - Displayed Row Array: The list's rows in the order shown.
 * @param rmvIdeStr - Remove Identifier String: The ID of the row being
 *                    removed.
 * @param trgMapObj - Trigger Map Object: The list's map of row and add
 *                    buttons.
 * @param addKeyStr - Add Key String: The key the add button is filed under.
 * @param lasCanFun - Last Candidate Function: An optional lookup tried after
 *                    the others.
 *
 * @returns A lookup returning the first usable control, or null.
 *
 * @example
 * ```ts
 * rmvTarFun(disRowArr, rmvIdeStr, ...) // => () => HTMLElement | null
 * ```
 *
*/

function rmvTarFun ( disRowArr : Array< { id : string } >, rmvIdeStr : string, trgMapObj : TrgMapTyp, addKeyStr : string, lasCanFun? : () => HTMLElement | null ) : () => HTMLElement | null {


	const rmvIndNum = disRowArr.findIndex( ( rowCurObj ) => rowCurObj.id === rmvIdeStr ); // What: Remove Index Number. Why: The rows around the removed one are found from its place. How: This finds the row by ID.
	const nexIdeStr = disRowArr[ rmvIndNum + 1 ]?.id;                                     // What: Next Identifier String. Why: Focus should land on the row that takes this one's place. How: This reads the ID of the row after it, undefined for the last row.
	const preIdeStr = disRowArr[ rmvIndNum - 1 ]?.id;                                     // What: Previous Identifier String. Why: A deleted last row has no next one to take its focus. How: This reads the ID of the row before it, undefined for the first row.


	return firTarFun( trgMapObj.getFun( nexIdeStr ?? '' ), trgMapObj.getFun( addKeyStr ), trgMapObj.getFun( preIdeStr ?? '' ), ...( lasCanFun ? [ lasCanFun ] : [] ) ); // What: Removal Target Return. Why: The caller hands this lookup to its focus request. How: This orders the candidates, adding lasCanFun only when given.


}

// #endregion rmvTarFun

// #endregion Helpers



// #region Exports

export { canRowFun, cloOpeFun, finRowFun, rmvTarFun }; // What: Named Exports. Why: These row-close steps are this file's public bindings. How: This exports each by name.

// #endregion Exports


