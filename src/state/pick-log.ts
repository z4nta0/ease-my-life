


// #region Imports

import { ideMakFun } from '../utils/sequence-id.ts'; // What: Identifier Make Function. Why: Each pick-log row ID joins a timestamp and a counter of this file's own. How: This makes newLogFun once, in Module State.
import { isoDayFun } from '../utils/date.ts';        // What: ISO Day Function. Why: Dates are stored and compared as local-calendar YYYY-MM-DD keys. How: This formats a Date (or now) as that key.


import type { PclRowTyp } from '../core/data-model.ts'; // What: Pick-Log Row Type. Why: logRowFun builds one pick-log row. How: This types its return.
import type { PclSouTyp } from '../core/data-model.ts'; // What: Pick-Log Source Type. Why: A row records how its pick was made. How: This types logFieObj's source.
import type { StaAppTyp } from '../core/data-model.ts'; // What: State App Type. Why: logRowFun looks the item and picker up in the current state. How: This types curStaObj.

// #endregion Imports



/**
 * pick-log.ts = Pick Log
 *
 * @summary
 * The pick log (state.pickLog) is an append-only, per-pick history that
 * powers the Stats tab: one flat list, not a table per picker, filtered
 * by date/pickerId as needed. Each row is a single pick that landed on
 * the Today list:
 *   { id, eid, date, pickerId, itemId, itemName, pickerName, group,
 *     done, completedAt, source, outcome?, depletedEnd? }
 * date is the 'YYYY-MM-DD' the pick was placed on Today; eid links to a live
 * today.entries row (null once the day rolls); source is 'auto' (placed by the
 * Daily Generator), 'manual' (sent from the Pickers tab), or 'reroll'.
 * itemName/pickerName/group are denormalized so the log survives an
 * item/picker rename or delete, the same trick reminderLog uses. The old
 * per-day aggregate `history` is gone: Stats derives daily totals, rankings,
 * and streaks from this log on the fly.
 *
 * Sections:
 *  - Module State
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Module State

// #region newLogFun

/**
 * newLogFun = New Log Function
 *
 * @summary
 * Mints a new, distinct ID for one state.pickLog row, counting with a
 * counter of this file's own so two IDs minted in the same millisecond
 * still never collide.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns A new pick-log row ID string, prefixed 'pl_'.
 *
 * @example
 * ```ts
 * newLogFun() // => 'pl_abc123xy'
 * ```
 *
*/

const newLogFun = ideMakFun( 'pl_' ); // What: New Log Function. Why: The caller needs a short, collision-resistant ID. How: This is the ID function the factory makes for the 'pl_' prefix, with a counter of this file's own.

// #endregion newLogFun

// #endregion Module State



// #region Helpers

// #region isaLivFun

/**
 * isaLivFun = Is-A Live Function
 *
 * @summary
 * Whether a pick-log row is an entry's live one: it carries the entry's own ID
 * and has no outcome, so it wasn't rolled away or skipped.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param logRowObj - Log Row Object: The pick-log row to check.
 * @param entIdeStr - Entry Identifier String: The entry's own ID.
 *
 * @returns Whether the row is the entry's live log row, as a boolean.
 *
 * @example
 * ```ts
 * isaLivFun(logRowObj, entIdeStr) // => true
 * ```
 *
*/

const isaLivFun = ( logRowObj : PclRowTyp, entIdeStr : string | null ) : boolean => logRowObj.eid === entIdeStr && !logRowObj.outcome; // What: Is-A Live Function. Why: Which row counts as an entry's live one is one decision. How: This matches the entry's ID on a row with no outcome.

// #endregion isaLivFun



// #region logRowFun

/**
 * logRowFun = Log Row Function
 *
 * @summary
 * Builds a fresh state.pickLog row for itemId under pickerId,
 * denormalizing the item's/picker's own current name/group so the row
 * survives a later rename or delete of either.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curStaObj             - Current State Object: The current state,
 *                                read (not mutated) to look up the item and
 *                                picker being logged.
 * @param logFieObj             - Log Field Object: The row's own fields, read
 *                                by property since their keys are the
 *                                persisted row's own.
 * @param logFieObj.date        - Date: The 'YYYY-MM-DD' to stamp the row with;
 *                                defaults to today.
 * @param logFieObj.depletedEnd - Depleted End: Whether this row ends an Ease
 *                                Down depletion streak; defaults to false.
 * @param logFieObj.eid         - Entry Identifier: Links the row to its
 *                                live today.entries row; defaults to null.
 * @param logFieObj.itemId      - Item ID: The item that was picked.
 * @param logFieObj.pickerId    - Picker ID: The picker the pick belongs to.
 * @param logFieObj.source      - Source: How the pick was made: 'auto' |
 *                                'manual' | 'reroll'.
 *
 * @returns A new pickLog row, in state.pickLog's own shape.
 *
 * @example
 * ```ts
 * logRowFun(curStaObj, { itemId, pickerId, source: 'auto' }) // => row
 * ```
 *
*/

function logRowFun ( curStaObj : StaAppTyp, logFieObj : { date? : string, depletedEnd? : boolean, eid? : string | null, itemId : string, pickerId : string, source : PclSouTyp } ) : PclRowTyp {


	const curIteObj = curStaObj.items.find( ( iteFinObj ) => iteFinObj.id === logFieObj.itemId );     // What: Current Item Object And Guard. Why: The row below needs the item's own live name, or a removed-item fallback. How: This looks up logFieObj.itemId in curStaObj.items, undefined once removed.
	const curPicObj = curStaObj.pickers.find( ( picFinObj ) => picFinObj.id === logFieObj.pickerId ); // What: Current Picker Object And Guard. Why: The row below needs the picker's own live name/group, or removed-picker fallbacks. How: This looks up logFieObj.pickerId in curStaObj.pickers, undefined once removed.



	return { // What: Pick-Log Row Return. Why: The caller needs one fresh row shaped to state.pickLog's own contract. How: This builds the row from logFieObj's fields plus the lookups above.


		completedAt : null,                                               // What: Completed At. Why: A freshly-logged pick has no completion timestamp yet. How: This is always null for a brand-new row.
		date        : logFieObj.date || isoDayFun(),                      // What: Date. Why: Stats groups/filters rows by their own calendar day. How: This uses the given logFieObj.date, defaulting to isoDayFun() when omitted.
		done        : false,                                              // What: Done. Why: A freshly-logged pick was never yet completed. How: This is always false for a brand-new row.
		eid         : logFieObj.eid === undefined ? null : logFieObj.eid, // What: Entry Identifier. Why: This links the row back to its live today.entries row, until the day rolls. How: This copies logFieObj.eid, defaulting to null when omitted.
		group       : curPicObj ? curPicObj.group : '',                   // What: Group. Why: Stats groups rows by their own picker's group. How: This reads curPicObj's own group, else empty when the picker is gone.
		id          : newLogFun(),                                        // What: ID. Why: Every row needs its own stable, unique identifier. How: This mints one via newLogFun.
		itemId      : logFieObj.itemId,                                   // What: Item ID. Why: Every row must record which item it belongs to. How: This is copied straight from logFieObj.itemId.
		itemName    : curIteObj ? curIteObj.name : '(removed)',           // What: Item Name. Why: This denormalized copy lets the row survive a later rename or deletion of the item itself. How: This reads curIteObj's own name, else a removed-item placeholder.
		pickerId    : logFieObj.pickerId,                                 // What: Picker ID. Why: Every row must record which picker it belongs to. How: This is copied straight from logFieObj.pickerId.
		pickerName  : curPicObj ? curPicObj.name : '(removed)',           // What: Picker Name. Why: This denormalized copy lets the row survive a later rename or deletion of the picker itself. How: This reads curPicObj's own name, else a removed-picker placeholder.
		source      : logFieObj.source,                                   // What: Source. Why: Stats breaks rows down by how the pick was made. How: This is copied straight from logFieObj.source.

		...( logFieObj.depletedEnd ? { depletedEnd : true } : {} ) // What: Depleted End Spread. Why: Only a row ending an Ease Down depletion streak needs this flag at all. How: This spreads in depletedEnd:true only when logFieObj.depletedEnd is truthy, so an omitted flag adds nothing.


	};


}

// #endregion logRowFun

// #endregion Helpers



// #region Exports

export { isaLivFun, logRowFun }; // What: Named Exports. Why: Pick-log rows are built and matched through these helpers. How: This exports both by name; the ID generator and its counter stay private to this file.

// #endregion Exports


