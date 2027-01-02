


// #region Imports

import { CON_NAM_OBJ } from '../core/conditionals.ts'; // What: Conditionals Namespace Object. Why: A day-off card's completion advances or reverts its conditional through this module's own logic. How: This is aliased to conModObj inside cotAplFun.
import { ideMakFun   } from '../utils/sequence-id.ts'; // What: Identifier Make Function. Why: Each conditional-log row ID joins a timestamp and a counter of this file's own. How: This makes nclIdeFun once, in Module State.
import { isaLivFun   } from './pick-log.ts';           // What: Is-A Live Function. Why: Only an entry's live log row carries the depletion flag. How: This tests each row against the entry's ID.
import { isaTruFun   } from '../utils/guard.ts';       // What: Is-A Truthy Function. Why: The touched-ID set drops a missing picked ID. How: This filters the IDs through the shared truthy guard, so TypeScript sees only real IDs.
import { isoDayFun   } from '../utils/date.ts';        // What: ISO Day Function. Why: Dates are stored and compared as local-calendar YYYY-MM-DD keys. How: This formats a Date (or now) as that key.
import { PIC_NAM_OBJ } from '../core/pickers.ts';      // What: Pickers Namespace Object. Why: A reworked decay starts from the shared full-charge ceiling when its picker has no threshold of its own. How: This calls PIC_NAM_OBJ.thrValFun in rebPenFun to read the picker's threshold, falling back to that ceiling.


import type { CdlRowTyp } from '../core/data-model.ts'; // What: Conditional-Log Row Type. Why: Completing a day-off card logs its outcome. How: This types cdlAplFun's return.
import type { ConRcdTyp } from '../core/data-model.ts'; // What: Conditional Record Type. Why: Completing a day-off card advances its conditional. How: This types cotAplFun's return.
import type { EntRevTyp } from '../core/data-model.ts'; // What: Entry Revert Type. Why: Applying a pending records how to undo it. How: This types enpAplFun's revert snapshot.
import type { IteRcdTyp } from '../core/data-model.ts'; // What: Item Record Type. Why: Applying and reverting rewrite items. How: This types EnpResTyp's items.
import type { PclRowTyp } from '../core/data-model.ts'; // What: Pick-Log Row Type. Why: Applying and reverting update the pick log. How: This types EnpResTyp's pick log.
import type { PicRcdTyp } from '../core/data-model.ts'; // What: Picker Record Type. Why: Applying and reverting patch pickers. How: This types EnpResTyp's pickers.
import type { PicUpdTyp } from '../core/pickers.ts';    // What: Pick Update Type. Why: Rows staged for the same item are merged before applying. How: This types the merged update map.
import type { StaAppTyp } from '../core/data-model.ts'; // What: State App Type. Why: The helpers that take the state read it. How: This types each curStaObj parameter.
import type { TodEntTyp } from '../core/data-model.ts'; // What: Today Entry Type. Why: The apply, revert, rebase, and drop helpers work on Today's entries. How: This types each entry parameter.

// #endregion Imports



/**
 * pending-mutations.ts = Pending Mutations
 *
 * @summary
 * A pick's own value consequences (item value/weight changes, an activeItemId
 * patch, a non-daily run's lastRunPeriod, picks/lastPicked bumps, depletedEnd
 * on the log) are not applied when an entry is generated, re-rolled, or sent
 * to Today; only when the entry is marked done. Until then nothing about item
 * state changes, so an untouched item keeps its own charge and keeps
 * resurfacing. The staged mutation rides on the entry as entry.pending;
 * applying it records an entry.revert snapshot so unchecking restores exactly:
 *   pending = { updates:[{id,value?,weight?,chargeStep?}], pickerPatch?,
 *               depletedEnd?, pickedId?, bumpPick? }
 *
 * A direct edit to an item's own value ("Fill", "Refill", "Reset", all three
 * living on entry-editor.tsx's EntEdiCom, patched via store.ts's own
 * updIteFun) is meant to win immediately, so it deliberately bypasses this
 * staging. But picIteFun calls in ease-up/dynamic mode stash an updates row
 * for every pool item on each not-yet-done entry's own pending, not just the
 * one actually picked (see picIteFun's own ease-up/dynamic cases in
 * pickers.ts), snapshotted from value at generation time. Left alone, later
 * completing a sibling entry for the same picker would silently overwrite the
 * fresh direct edit with that stale snapshot via enpAplFun below, which is the
 * actual bug spuDroFun exists to prevent (items looked like they "lost" a
 * manual "Fill", "Refill", or "Reset"). spuDroFun strips the touched item's
 * own stale row from every other entry's pending; an item's own entry is left
 * alone on purpose, since its completion is still supposed to perform its
 * designed effect regardless of an interim "Fill". The one exception is Ease
 * Down, whose designed effect is one decay step: its planned value was worked
 * out from the value at pick time, so rebPenFun reworks it to start from the
 * new value, keeping a refilled item active.
 *
 * Sections:
 *  - Types
 *  - Module State
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type EnpResTyp = { items : IteRcdTyp[], pickers : PicRcdTyp[], pickLog : PclRowTyp[] }; // What: Entry-Pending Result Type. Why: Applying and reverting an entry's pending both hand back the three arrays they change. How: This describes those fresh items, pickers, and pick log.

// #endregion Types



// #region Module State

// #region nclIdeFun

/**
 * nclIdeFun = New-Conditional-Log Identifier Function
 *
 * @summary
 * Mints a new, distinct ID for one state.conditionalLog row, with a
 * counter of this file's own and its own prefix, so its IDs can never
 * collide with the pick log's.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns A new conditional-log row ID string, prefixed 'cl_'.
 *
 * @example
 * ```ts
 * nclIdeFun() // => 'cl_abc123xy'
 * ```
 *
*/

const nclIdeFun = ideMakFun( 'cl_' ); // What: New-Conditional-Log Identifier Function. Why: The caller needs a short, collision-resistant ID. How: This is the ID function the factory makes for the 'cl_' prefix, with a counter of this file's own.

// #endregion nclIdeFun

// #endregion Module State



// #region Helpers

// #region depDonFun

/**
 * depDonFun = Dependent Done Function
 *
 * @summary
 * Counts how many of a conditional's dependent entries are done in a Today
 * list: entries that aren't day-off cards, are done, and come from a picker
 * that shares the conditional.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curStaObj - Current State Object: The state whose pickers link each
 *                    entry to its conditional.
 * @param nexEntArr - Next Entry Array: The Today entries after the toggle.
 * @param conIdeStr - Conditional Identifier String: The conditional's ID.
 *
 * @returns The number of done dependent entries.
 *
 * @example
 * ```ts
 * depDonFun(curStaObj, nexEntArr, conIdeStr) // => 1
 * ```
 *
*/

function depDonFun ( curStaObj : StaAppTyp, nexEntArr : TodEntTyp[], conIdeStr : string ) : number {


	return nexEntArr.filter( ( curEntObj ) => { // What: Dependent Done Return. Why: The caller needs how many entries are this conditional's done dependents. How: This filters the entries and reads the kept ones' length.


		if ( curEntObj.kind === 'dayoff' || !curEntObj.done ) return false; // What: Non-Dependent Guard. Why: A day-off card, or an entry that isn't done, never counts as a dependent completion. How: This excludes both cases from the count.



		const matPicObj = curStaObj.pickers.find( ( picFinObj ) => picFinObj.id === curEntObj.pickerId ); // What: Matched Picker Object And Guard. Why: Only an entry whose own picker shares this exact conditional counts. How: This looks up curEntObj's own pickerId in curStaObj.pickers.



		return matPicObj && matPicObj.conditionalId === conIdeStr; // What: Dependent Match Return. Why: The filter above needs a truthy or falsy verdict for each entry. How: This is true only when matPicObj exists and shares conIdeStr.


	} ).length; // What: Match Count Read. Why: The caller only needs how many entries matched. How: This reads the filtered array's own length.


}

// #endregion depDonFun



// #region cdlAplFun

/**
 * cdlAplFun = Conditional-Log Apply Function
 *
 * @summary
 * Mirrors cotAplFun's own completion edges, but records one row per
 * conditional per cycle (keyed condId + ISO day) in state.conditionalLog
 * instead of mutating the conditional itself. A day-off card completion logs
 * triggered:true when its cycle has no row yet; the first dependent completion
 * of an untriggered cycle logs triggered:false (the "evaluated but didn't
 * fire" denominator). An inactive conditional (active:false) logs nothing.
 * Undo removes the cycle's own row once the confirming completion is gone.
 * Rows denormalize name and mode so the log survives edits/deletes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curStaObj - Current State Object: The current state, read (not
 *                    mutated) for its own pickers/conditionals/conditionalLog.
 * @param nexEntArr - Next Entry Array: today.entries after this toggle has
 *                    already been applied to it, used to count dependent
 *                    completions.
 * @param togEntObj - Toggle Entry Object: The entry that was just toggled.
 * @param nowDonBoo - Now Done Boolean: Whether togEntObj is now done (true)
 *                    or was just un-done (false).
 *
 * @returns The updated conditionalLog array, or the same reference when
 *          nothing about it actually changes.
 * @see {@link curLogArr}
 *
 * @example
 * ```ts
 * cdlAplFun(curStaObj, nexEntArr, togEntObj, true) // => conditionalLog
 * ```
 *
*/

function cdlAplFun ( curStaObj : StaAppTyp, nexEntArr : TodEntTyp[], togEntObj : TodEntTyp, nowDonBoo : boolean ) : CdlRowTyp[] {


	const curLogArr = curStaObj.conditionalLog || []; // What: Current Log Array. Why: Every branch below either returns this untouched or derives a new array from it. How: This reads curStaObj's own conditionalLog, defaulting to empty.
	const curConArr = curStaObj.conditionals || [];   // What: Current Conditionals Array And Guard. Why: The lookups below need the live conditionals list. How: This reads curStaObj's own conditionals, defaulting to empty.


	if ( !curConArr.length ) return curLogArr; // What: No-Conditionals Guard. Why: An app with no conditionals at all has nothing to log. How: This returns curLogArr unchanged when curConArr is empty.



	// #region Conditional Resolution

	let conIdeStr = null;  // What: Conditional Identifier String. Why: Both branches below need somewhere to record which conditional (if any) this toggle concerns. How: This starts null and is set by whichever branch below actually matches.
	let trgValBoo = false; // What: Triggered Value Boolean. Why: Both branches below need somewhere to record whether this toggle counts as triggered. How: This starts false and is set alongside conIdeStr by whichever branch below actually matches, so it's always a real boolean once conIdeStr is.


	if ( togEntObj.kind === 'dayoff' && togEntObj.conditionalId ) { // What: Day-Off Card Branch. Why: A day-off card's own completion counts as triggered. How: This sets conIdeStr/trgValBoo directly from togEntObj.


		conIdeStr = togEntObj.conditionalId; // What: Conditional ID String Set. Why: A day-off card's own log entry names the exact conditional it belongs to. How: This sets conIdeStr to togEntObj's own conditionalId.

		trgValBoo = true; // What: Trigger Value Boolean Set. Why: A day-off card's own completion always counts as triggered. How: This sets trgValBoo true.


	}

	else if ( togEntObj.pickerId ) { // What: Dependent Picker Branch. Why: A dependent entry's own conditional is looked up through its picker, and always logs as not-yet-triggered. How: This looks up the picker and, if gated, sets conIdeStr/trgValBoo.


		const curPicObj = curStaObj.pickers.find( ( picFinObj ) => picFinObj.id === togEntObj.pickerId ); // What: Current Picker Object And Guard. Why: Only a gated picker's entry logs anything at all. How: This looks up togEntObj's own pickerId in curStaObj.pickers.


		if ( curPicObj && curPicObj.conditionalId ) { // What: Gated-Picker Guard. Why: An ungated picker's entry logs nothing. How: This sets conIdeStr/trgValBoo only when curPicObj exists and carries a conditionalId.


			conIdeStr = curPicObj.conditionalId; // What: Conditional ID String Set. Why: The log entry needs to know which conditional this dependent picker is actually gated by. How: This sets conIdeStr to curPicObj's own conditionalId.

			trgValBoo = false; // What: Trigger Value Boolean Set. Why: A dependent entry always logs as not-yet-triggered. How: This sets trgValBoo false.


		}


	}



	if ( !conIdeStr ) return curLogArr; // What: No-Match Guard. Why: Neither branch above found a conditional to log against. How: This returns curLogArr unchanged when conIdeStr is still null.



	const curConObj = curConArr.find( ( conFinObj ) => conFinObj.id === conIdeStr ); // What: Current Conditional Object And Guard. Why: An inactive conditional must log nothing at all. How: This looks up conIdeStr in curConArr.


	if ( !curConObj || curConObj.active === false ) return curLogArr; // What: Inactive Guard. Why: An inactive conditional (or one that vanished) runs no logic and logs nothing. How: This returns curLogArr unchanged when curConObj is missing or explicitly inactive.

	// #endregion Conditional Resolution



	// #region Log Update

	const curDayStr = isoDayFun();                                                                                       // What: Current Day String. Why: A conditionalLog row is keyed by conditional ID plus this exact calendar day. How: This reads today's own isoDayFun().
	const exiRowObj = curLogArr.find( ( curRowObj ) => curRowObj.condId === conIdeStr && curRowObj.date === curDayStr ); // What: Existing Row Object And Guard. Why: Only one row per conditional per cycle is ever kept. How: This looks up an existing row sharing conIdeStr and curDayStr.


	if ( nowDonBoo ) { // What: Now-Done Branch. Why: A completion may add a new row, subject to the one-row-per-cycle and first-dependent rules. How: This either returns curLogArr unchanged or appends one fresh row.


		if ( exiRowObj ) return curLogArr; // What: One-Row-Per-Cycle Guard. Why: This cycle already has its own row; a second completion mustn't duplicate it. How: This returns curLogArr unchanged when exiRowObj already exists.



		if ( !trgValBoo && depDonFun( curStaObj, nexEntArr, conIdeStr ) !== 1 ) return curLogArr; // What: First-Dependent Guard. Why: An untriggered cycle only logs on its first dependent completion, not every subsequent one. How: This returns curLogArr unchanged when trgValBoo is false and depDonFun's count isn't exactly 1.



		return [ // What: Appended Row Return. Why: The caller needs this cycle's own new row appended. How: This appends one row shaped to state.conditionalLog's own contract.


			...curLogArr, // What: Current Log Spread. Why: Every earlier row must stay in place. How: This spreads curLogArr first.

			{ // What: New Row Object. Why: This is the cycle's own new conditional-log row. How: Its fields below follow state.conditionalLog's contract.


				condId    : conIdeStr,      // What: Conditional Identifier. Why: The row must name the conditional it belongs to. How: This is conIdeStr.
				date      : curDayStr,      // What: Date. Why: A conditionalLog row records the calendar day it belongs to. How: This is today's own ISO date.
				id        : nclIdeFun(),    // What: Identifier. Why: Every log row needs its own unique ID. How: This draws the next conditional-log ID.
				mode      : curConObj.mode, // What: Mode. Why: Log rows denormalize the mode so history survives a later mode change. How: This copies the conditional's own mode.
				name      : curConObj.name, // What: Name. Why: Log rows denormalize the name so history survives a rename. How: This copies the conditional's own name.
				triggered : trgValBoo       // What: Triggered. Why: This records whether the gate fired this cycle. How: This is trgValBoo.


			}


		];


	}



	if ( !exiRowObj ) return curLogArr; // What: No-Existing-Row Guard. Why: Un-doing a completion that never actually logged a row has nothing to remove. How: This returns curLogArr unchanged when exiRowObj is missing.



	if ( !trgValBoo && depDonFun( curStaObj, nexEntArr, conIdeStr ) > 0 ) return curLogArr; // What: Still-Confirmed Guard. Why: Another dependent completion still stands, so this cycle's own row must stay. How: This returns curLogArr unchanged when trgValBoo is false and depDonFun's count is still above 0.



	return curLogArr.filter( ( curRowObj ) => !( curRowObj.condId === conIdeStr && curRowObj.date === curDayStr ) ); // What: Row-Removed Return. Why: The confirming completion is gone, so this cycle's own row must be dropped. How: This filters out the one row sharing conIdeStr and curDayStr.

	// #endregion Log Update


}

// #endregion cdlAplFun



// #region cotAplFun

/**
 * cotAplFun = Conditional-Toggle Apply Function
 *
 * @summary
 * Resolves the conditional consequences of toggling one Today entry
 * done/undone. A day-off card entry (kind:'dayoff') drives its own
 * conditional's carFulFun (ease-up/dynamic reset, ease-down discharge) with an
 * undo snapshot in _cardPrev. A dependent picker entry (whose own
 * picker.conditionalId is set) advances its conditional's own value on the
 * first dependent completion of the day (the 0-to-1 count edge), and reverts
 * when the count returns to 0, with an undo snapshot in _chargePrev.
 * _cardPrev/_chargePrev are real persisted fields on the conditional, not
 * local bookkeeping.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curStaObj - Current State Object: The current state, read (not
 *                    mutated) for its own pickers/conditionals.
 * @param nexEntArr - Next Entry Array: today.entries after this toggle has
 *                    already been applied to it, used to count dependent
 *                    completions.
 * @param togEntObj - Toggle Entry Object: The entry that was just toggled.
 * @param nowDonBoo - Now Done Boolean: Whether togEntObj is now done (true)
 *                    or was just un-done (false).
 *
 * @returns The updated conditionals array, or the same reference when nothing
 *          about it actually changes.
 * @see {@link curConArr}
 *
 * @example
 * ```ts
 * cotAplFun(curStaObj, nexEntArr, togEntObj, true) // => conditionals
 * ```
 *
*/

function cotAplFun ( curStaObj : StaAppTyp, nexEntArr : TodEntTyp[], togEntObj : TodEntTyp, nowDonBoo : boolean ) : ConRcdTyp[] {


	const curConArr = curStaObj.conditionals || []; // What: Current Conditionals Array And Guard. Why: Every branch below reads/maps over the live conditionals list. How: This reads curStaObj's own conditionals, defaulting to empty.


	if ( !curConArr.length ) return curConArr; // What: No-Conditionals Guard. Why: An app with no conditionals at all has nothing to resolve. How: This returns curConArr unchanged when it's empty.



	const conModObj = CON_NAM_OBJ; // What: Conditional Module Object. Why: Both branches below call helpers from the conditionals module (carFulFun, modValFun, advValFun). How: This aliases the imported CON_NAM_OBJ namespace for brevity below.


	if ( togEntObj.kind === 'dayoff' && togEntObj.conditionalId ) { // What: Day-Off Card Branch. Why: A day-off card entry's own completion drives its conditional's carFulFun instead of the dependent-picker charging logic below. How: This maps curConArr, resolving only the one matching conditional.


		return curConArr.map( ( curConObj ) => { // What: Card Toggle Conditionals Map. Why: Every conditional except the one matching togEntObj.conditionalId must pass through untouched, while the matching one needs its own day-off completion/reversion resolved. How: This maps curConArr, guarding on ID first, then branching on nowDonBoo to apply carFulFun's own patch (completion) or restore the earlier _cardPrev snapshot (reversion).


			if ( curConObj.id !== togEntObj.conditionalId ) return curConObj; // What: Non-Matching Guard. Why: Every other conditional is untouched by this card's own toggle. How: This returns curConObj unchanged when its own ID doesn't match.



			if ( nowDonBoo ) { // What: Now-Done Branch. Why: Completing the card is what actually drives its own mode-specific completion effect. How: This calls carFulFun and snapshots the pre-effect fields into _cardPrev before applying its own patch.


				const patValObj = conModObj.carFulFun( curConObj ); // What: Patch Value Object And Guard. Why: Some modes (probability) treat completion as informational only, returning no patch. How: This calls conModObj's own carFulFun on curConObj.


				if ( !patValObj ) return curConObj; // What: No-Patch Guard. Why: A probability-mode card has nothing to actually mutate on completion. How: This returns curConObj unchanged when patValObj is falsy.



				return { ...curConObj, _cardPrev : { chargeStep : curConObj.chargeStep, triggered : curConObj.triggered, value : curConObj.value }, ...patValObj }; // What: Applied Card Patch Return. Why: The caller needs curConObj patched, with its own pre-effect fields snapshotted for undo. How: This spreads curConObj, its own _cardPrev snapshot, then patValObj's own fields.


			}



			const preSnaObj = curConObj._cardPrev; // What: Previous Snapshot Object And Guard. Why: Un-completing the card only makes sense if it actually recorded a snapshot to restore. How: This reads curConObj's own _cardPrev field.


			if ( !preSnaObj ) return curConObj; // What: No-Snapshot Guard. Why: A card that was never completed (or already reverted) has nothing to restore. How: This returns curConObj unchanged when preSnaObj is falsy.



			const { _cardPrev : carPreObj, ...rmnFieObj } = curConObj; // What: Card Previous Object. Why: The restored object below must drop the now-consumed _cardPrev snapshot. How: This destructures _cardPrev off curConObj as carPreObj, which goes unused. // What: Remaining Fields Object. Why: Every other field is restored. How: This keeps them in rmnFieObj.



			return { ...rmnFieObj, chargeStep : preSnaObj.chargeStep, triggered : preSnaObj.triggered, value : preSnaObj.value }; // What: Restored Card Return. Why: The caller needs curConObj's own pre-completion fields restored exactly. How: This spreads rmnFieObj, overriding value/triggered/chargeStep from preSnaObj.


		} );


	}



	const curPicObj = curStaObj.pickers.find( ( picFinObj ) => picFinObj.id === togEntObj.pickerId ); // What: Current Picker Object And Guard. Why: A dependent entry's own conditional is looked up through its picker, not the entry itself. How: This looks up togEntObj's own pickerId in curStaObj.pickers.
	const conIdeStr = curPicObj && curPicObj.conditionalId;                                           // What: Conditional Identifier String And Guard. Why: An entry whose picker has no conditionalId gates nothing. How: This reads curPicObj's own conditionalId, or stays falsy when curPicObj is missing.


	if ( !conIdeStr ) return curConArr; // What: No-Conditional Guard. Why: An ungated picker's entry has no dependent conditional to charge. How: This returns curConArr unchanged when conIdeStr is falsy.



	const depDonNum = depDonFun( curStaObj, nexEntArr, conIdeStr ); // What: Dependent Done Number. Why: The charging edge below only fires on the first dependent completion of the day, so the done dependent entries for this same conditional must be counted. How: This counts them through depDonFun.



	return curConArr.map( ( curConObj ) => { // What: Charged Conditionals Return. Why: Only the one matching value-mode conditional can advance or revert here. How: This maps curConArr, resolving the charging/reverting edges for the matching conditional only.


		if ( curConObj.id !== conIdeStr || !conModObj.modValFun( curConObj.mode ) ) return curConObj; // What: Non-Matching Guard. Why: Every other conditional, and a non-value-mode match, is untouched here. How: This returns curConObj unchanged when either condition holds.



		if ( nowDonBoo && depDonNum === 1 && !curConObj.chargedToday ) { // What: Charging-Edge Branch. Why: The first dependent completion of an as-yet-uncharged day is what actually advances the conditional's own value. How: This calls advValFun and snapshots the pre-effect fields into _chargePrev before applying its own patch.


			const patValObj = conModObj.advValFun( curConObj ); // What: Patch Value Object And Guard. Why: Some modes may decline to advance at all. How: This calls conModObj's own advValFun on curConObj.


			if ( !patValObj ) return curConObj; // What: No-Patch Guard. Why: A decline to advance leaves curConObj with nothing to mutate. How: This returns curConObj unchanged when patValObj is falsy.



			return { ...curConObj, _chargePrev : { chargedToday : curConObj.chargedToday, chargeStep : curConObj.chargeStep, triggered : curConObj.triggered, value : curConObj.value }, ...patValObj }; // What: Applied Charge Patch Return. Why: The caller needs curConObj patched, with its own pre-effect fields snapshotted for undo. How: This spreads curConObj, its own _chargePrev snapshot, then patValObj's own fields.


		}



		const depZerBoo = depDonNum === 0;         // What: Dependents Zero Boolean. Why: The charge only reverts once the last dependent completion of the day is un-done. How: This is true when depDonNum is 0.
		const hasPreBoo = !!curConObj._chargePrev; // What: Has Previous Boolean. Why: There's nothing to restore unless the charge left its own snapshot. How: This is true when curConObj carries its own _chargePrev.
		const nowUndBoo = !nowDonBoo;              // What: Now Undone Boolean. Why: Only an un-done toggle can revert an earlier charge. How: This negates nowDonBoo.

		const revEdgBoo = nowUndBoo && depZerBoo && hasPreBoo; // What: Reverting Edge Boolean. Why: The earlier charge must be undone only when all three checks above hold at once. How: This combines nowUndBoo, depZerBoo, and hasPreBoo.


		if ( revEdgBoo ) { // What: Reverting-Edge Branch. Why: Once the last dependent completion of the day is un-done, the earlier charge must be undone too. How: This restores curConObj's own pre-charge fields from _chargePrev.


			const preSnaObj = curConObj._chargePrev!; // What: Previous Snapshot Object. Why: The restoration below needs the exact pre-charge fields recorded earlier. How: This reads curConObj's own _chargePrev field. // What: Non-Null Note. Why: This branch only runs when hasPreBoo found a snapshot. How: The ! tells TypeScript _chargePrev is set here.

			const { _chargePrev : chrPreObj, ...rmnFieObj } = curConObj; // What: Charge Previous Object. Why: The restored object below must drop the now-consumed _chargePrev snapshot. How: This destructures _chargePrev off curConObj as chrPreObj, which goes unused. // What: Remaining Fields Object. Why: Every other field is restored. How: This keeps them in rmnFieObj.



			return { ...rmnFieObj, chargedToday : preSnaObj.chargedToday, chargeStep : preSnaObj.chargeStep, triggered : preSnaObj.triggered, value : preSnaObj.value }; // What: Restored Charge Return. Why: The caller needs curConObj's own pre-charge fields restored exactly. How: This spreads rmnFieObj, overriding value/triggered/chargedToday/chargeStep from preSnaObj.


		}



		return curConObj; // What: Unchanged Conditional Return. Why: Neither edge condition applied, so curConObj passes through untouched. How: This returns curConObj as-is.


	} );


}

// #endregion cotAplFun



// #region enpAplFun

/**
 * enpAplFun = Entry-Pending Apply Function
 *
 * @summary
 * Applies one Today entry's own staged entry.pending mutation (see the
 * design-rationale comment above) to items/pickers/pickLog, and returns
 * a revert snapshot so the exact reverse can be replayed later. A
 * completed non-daily pick or charging card also records its periodKey
 * on its picker as lastRunPeriod, since a charging card writes no
 * pick-log row for cadence.ts's fulPerFun to find; a day-off card never
 * counts as the picker's run.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curStaObj - Current State Object: The current state, read (not
 *                    mutated) for its own items/pickers/pickLog.
 * @param curEntObj - Current Entry Object: The entry being checked off.
 *
 * @returns { items, pickers, pickLog, revert } with pending applied, or the
 *          same items/pickers/pickLog and revert:null when curEntObj has no
 *          pending at all.
 *
 * @example
 * ```ts
 * enpAplFun(state, entry) // => { items, pickers, pickLog, revert }
 * ```
 *
*/

function enpAplFun ( curStaObj : StaAppTyp, curEntObj : TodEntTyp ) : EnpResTyp & { revert : EntRevTyp | null } {


	const curPenObj = curEntObj.pending; // What: Current Pending Object And Guard. Why: The mutations below are driven by this entry's own staged pending payload, plus its own period key for the run period. How: This reads curEntObj's own pending field.


	if ( !curPenObj ) return { // What: No-Pending Guard. Why: An entry with nothing staged has nothing to apply. How: This returns the state's own arrays untouched, with revert:null.


		items   : curStaObj.items,         // What: Items. Why: Nothing is applied, so the items stay as they are. How: This passes curStaObj's own items through.
		pickers : curStaObj.pickers,       // What: Pickers. Why: Nothing is applied, so the pickers stay as they are. How: This passes curStaObj's own pickers through.
		pickLog : curStaObj.pickLog || [], // What: Pick Log. Why: The pick log is always handed back as an array. How: This passes the pick log through, defaulting to an empty array.
		revert  : null                     // What: Revert. Why: There is nothing to undo later. How: This is null.


	};



	// #region Staged Update Index

	const touIdeSet = new Set( [ ...( curPenObj.updates || [] ).map( ( curUpdObj ) => curUpdObj.id ), curPenObj.pickedId ].filter( isaTruFun ) ); // What: Touched Identifier Set. Why: Both the revert snapshot and the items map below need to know every item ID this pending payload actually touches. How: This unions every updates row's own ID with pickedId, dropping falsy entries.
	const updIdeMap = new Map< string, PicUpdTyp >();                                                                                             // What: Update Identifier Map. Why: The items map below needs O(1) lookup of a touched item's own staged update. How: This starts empty and is filled by the merge loop below, one entry per item.


	for ( const curUpdObj of curPenObj.updates || [] ) updIdeMap.set( curUpdObj.id, { ...updIdeMap.get( curUpdObj.id ), ...curUpdObj } ); // What: Update Merge Loop. Why: An item can carry more than one row, such as an abandoned Ease Down item's recharge and its fairness weight, and a later row must add to the earlier one rather than replace it. How: This spreads each row over whatever is already stored for its item.



	const revIteArr = curStaObj.items.filter( ( curIteObj ) => touIdeSet.has( curIteObj.id ) ).map( ( curIteObj ) => ( // What: Revert Item Array. Why: An exact undo later needs each touched item's own pre-apply snapshot. How: This filters to just the touched items and copies their own ID, value, weight, picks, lastPicked, and chargeStep.


		{ chargeStep : curIteObj.chargeStep, id : curIteObj.id, lastPicked : curIteObj.lastPicked, picks : curIteObj.picks, value : curIteObj.value, weight : curIteObj.weight } // What: Item Snapshot Object. Why: The revert needs each touched field exactly as it was. How: This copies the item's own ID, value, weight, picks, lastPicked, and chargeStep.


	) );

	// #endregion Staged Update Index



	// #region Item Patching

	const nowIsoStr = new Date().toISOString(); // What: Now ISO String. Why: A picked-and-bumped item needs a real completion timestamp. How: This reads the current instant as an ISO string.


	const nexIteArr = curStaObj.items.map( ( curIteObj ) => { // What: Next Item Array. Why: Every item must be checked for a staged update or a pick bump before the caller gets a fresh items array. How: This maps curStaObj.items, applying updIdeMap's own patch and/or the pick bump to a touched item, leaving everything else unchanged.


		if ( !touIdeSet.has( curIteObj.id ) ) return curIteObj; // What: Untouched-Item Guard. Why: An item this pending payload never mentions must pass through unchanged. How: This returns curIteObj unchanged when it isn't in touIdeSet.



		const matUpdObj = updIdeMap.get( curIteObj.id ); // What: Matched Update Object And Guard. Why: This item may or may not have its own staged value/weight/chargeStep patch. How: This looks up curIteObj's own ID in updIdeMap, undefined when only pickedId touched it.
		const nexIteObj = { ...curIteObj };              // What: Next Item Object. Why: The patch below must not mutate curIteObj itself. How: This starts as a shallow copy of curIteObj.


		if ( matUpdObj ) { // What: Staged Patch Application. Why: Only the fields actually present on matUpdObj are meant to change. How: This conditionally overwrites value/weight/chargeStep on nexIteObj when each key is present on matUpdObj.


			if ( 'value' in matUpdObj ) nexIteObj.value = matUpdObj.value!; // What: Value Patch. Why: An updates row only sometimes carries a new value. How: This applies matUpdObj's own value only when the key is present. // What: Non-Null Note. Why: The pickers only add a value key to an updates row along with a real number. How: The ! tells TypeScript the value is set once the key is present.



			if ( 'weight' in matUpdObj ) nexIteObj.weight = matUpdObj.weight!; // What: Weight Patch. Why: An updates row only sometimes carries a new weight. How: This applies matUpdObj's own weight only when the key is present. // What: Non-Null Note. Why: The pickers only add a weight key to an updates row along with a real number. How: The ! tells TypeScript the weight is set once the key is present.



			if ( 'chargeStep' in matUpdObj ) nexIteObj.chargeStep = matUpdObj.chargeStep; // What: Charge Step Patch. Why: An updates row only sometimes carries a new chargeStep. How: This applies matUpdObj's own chargeStep only when the key is present.


		}



		if ( curIteObj.id === curPenObj.pickedId && curPenObj.bumpPick ) { // What: Pick Bump Guard. Why: Only the actually-picked item, and only when bumpPick was requested, gets its own picks/lastPicked bumped. How: This increments picks and stamps lastPicked on nexIteObj when both conditions hold.


			nexIteObj.picks = ( curIteObj.picks || 0 ) + 1; // What: Picks Increment. Why: The actually-picked item's own pick count must reflect this new pick. How: This increments nexIteObj.picks by 1.

			nexIteObj.lastPicked = nowIsoStr; // What: Last Picked Stamp. Why: The actually-picked item's own last-picked timestamp must reflect this new pick. How: This sets nexIteObj.lastPicked to nowIsoStr.


		}



		return nexIteObj; // What: Next Item Return. Why: The caller needs this item's own patched copy. How: This returns nexIteObj, built above.


	} );

	// #endregion Item Patching



	// #region Picker Patch Build

	const hasPipBoo = !!curPenObj.pickerPatch;                                        // What: Has Picker-Patch Boolean. Why: The previous-active lookup below only snapshots activeItemId when a pickerPatch is actually being applied. How: This coerces curPenObj's own pickerPatch to a real boolean.
	const perRunStr = ( curEntObj.kind !== 'dayoff' && curEntObj.periodKey ) || null; // What: Period Run String. Why: Completing a non-daily pick or charging card is this picker's run for the period, which the cadence check must see even when no pick-log row exists. How: This is the entry's own periodKey, or null for a daily entry or a day-off card, whose completion never counts as a run.

	const curPicObj : Partial< PicRcdTyp > = curStaObj.pickers.find( ( picFinObj ) => picFinObj.id === curEntObj.pickerId ) || {}; // What: Current Picker Object. Why: Both revert snapshots below need the entry's own picker as it stands before this apply. How: This finds the picker by the entry's own pickerId, else an empty object.

	const praIdeStr = hasPipBoo // What: Previous-Active Identifier String. Why: The revert snapshot needs the picker's own activeItemId as it stood before this apply, but only when a pickerPatch is actually being applied. How: This looks up curEntObj's own picker and reads its current activeItemId, else stays undefined.
		? curPicObj.activeItemId // What: Picker Active Item Branch. Why: A pickerPatch is about to overwrite activeItemId, so its old value must be kept. How: This reads the entry's own picker's current activeItemId.
		: undefined;             // What: No Patch Branch. Why: Without a pickerPatch nothing about the picker changes. How: This leaves the value undefined, which enpRevFun reads as nothing to restore.



	const nexPatObj = { // What: Next Patch Object. Why: The staged pickerPatch and the recorded run period land on the picker together. How: This spreads pickerPatch (if any), then adds lastRunPeriod when perRunStr is set.


		...curPenObj.pickerPatch,                             // What: Picker Patch Spread. Why: The staged pickerPatch (e.g. Ease Down's activeItemId) is part of what the picker takes on completion. How: This spreads curPenObj's own pickerPatch, contributing nothing when there is none.
		...( perRunStr ? { lastRunPeriod : perRunStr } : {} ) // What: Run Period Spread. Why: A completed non-daily run must record its period on the picker. How: This adds lastRunPeriod only when perRunStr is set.


	};

	const nexPicArr = Object.keys( nexPatObj ).length // What: Next Picker Array. Why: Only a pending payload carrying pickerPatch (e.g. Ease Down's activeItemId) or a run period needs any picker actually rewritten. How: This patches curEntObj's own picker with nexPatObj's own fields, else passes pickers through unchanged.
		? curStaObj.pickers.map( ( picMapObj ) => picMapObj.id === curEntObj.pickerId ? { ...picMapObj, ...nexPatObj } : picMapObj ) // What: Patched Pickers Branch. Why: The entry's own picker takes the staged patch. How: This spreads nexPatObj onto the matching picker only.
		: curStaObj.pickers; // What: Unchanged Pickers Branch. Why: Without a patch nothing about the pickers changes. How: This passes the pickers through.

	// #endregion Picker Patch Build



	const nexLogArr = curPenObj.depletedEnd // What: Next Log Array. Why: depletedEnd is a value consequence, so it's only recorded on the live log row once the pending payload is actually applied. How: This flags the live (no outcome) row sharing curEntObj's own eid, else passes pickLog through unchanged.
		? ( curStaObj.pickLog || [] ).map( ( curRowObj ) => isaLivFun( curRowObj, curEntObj.eid ) ? { ...curRowObj, depletedEnd : true } : curRowObj ) // What: Depleted Flag Branch. Why: The live log row records that this pick ended a depletion streak. How: This flags only the entry's own live row.
		: ( curStaObj.pickLog || [] ); // What: Unchanged Log Branch. Why: Without depletedEnd the log stays as it is. How: This passes the pick log through, defaulting to an empty array.



	return { // What: Applied Pending Result Return. Why: The patched arrays and a revert snapshot are handed back together, so the apply can be undone exactly. How: This bundles nexIteArr/nexPicArr/nexLogArr with a revert object capturing revIteArr/praIdeStr/the entry's own pickerId, plus the picker's previous lastRunPeriod when one was recorded.


		items   : nexIteArr, // What: Items. Why: The caller writes the patched items back to state. How: This is nexIteArr.
		pickers : nexPicArr, // What: Pickers. Why: The caller writes the patched pickers back to state. How: This is nexPicArr.
		pickLog : nexLogArr, // What: Pick Log. Why: The caller writes the updated pick log back to state. How: This is nexLogArr.

		revert : { // What: Revert. Why: The entry must be able to undo this apply exactly. How: This snapshots the touched items, the picker's previous activeItemId, and its previous lastRunPeriod when a run period was recorded.


			activeItemId : praIdeStr,          // What: Active Item ID. Why: An applied pickerPatch may have moved the picker's active item. How: This is praIdeStr, undefined when there was no pickerPatch.
			items        : revIteArr,          // What: Items. Why: Every touched item needs its own pre-apply fields back. How: This is revIteArr.
			pickerId     : curEntObj.pickerId, // What: Picker ID. Why: The revert must know which picker to restore. How: This is the entry's own pickerId.

			...( perRunStr ? { lastRunPeriod : curPicObj.lastRunPeriod || null } : {} ) // What: Last Run Period Spread. Why: Unchecking a non-daily run must restore the period the picker last ran in. How: This snapshots the previous lastRunPeriod, null when it never ran, only when this apply recorded one.


		}


	};


}

// #endregion enpAplFun



// #region enpRevFun

/**
 * enpRevFun = Entry-Pending Revert Function
 *
 * @summary
 * Exactly undoes enpAplFun's own effect using the entry.revert
 * snapshot it recorded, restoring each touched item's own pre-apply
 * value/weight/picks/lastPicked/chargeStep and, when a pickerPatch was
 * applied, the picker's own prior activeItemId, plus its prior
 * lastRunPeriod when the apply recorded one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curStaObj - Current State Object: The current state, read (not
 *                    mutated) for its own items/pickers/pickLog.
 * @param curEntObj - Current Entry Object: The Today entry being un-done,
 *                    whose own revert snapshot drives the restoration.
 *
 * @returns { items, pickers, pickLog } restored to their pre-apply values, or
 *          the state's own arrays untouched when curEntObj has no revert
 *          snapshot at all.
 *
 * @example
 * ```ts
 * enpRevFun(state, entry) // => { items, pickers, pickLog }
 * ```
 *
*/

function enpRevFun ( curStaObj : StaAppTyp, curEntObj : TodEntTyp ) : EnpResTyp {


	const curRevObj = curEntObj.revert; // What: Current Revert Object And Guard. Why: The item and picker restorations below are driven by this entry's own recorded snapshot. How: This reads curEntObj's own revert field.


	if ( !curRevObj ) return { // What: No-Revert Guard. Why: An entry that was never applied (or already reverted) has nothing to restore. How: This returns the state's own arrays untouched.


		items   : curStaObj.items,        // What: Items. Why: Nothing is reverted, so the items stay as they are. How: This passes curStaObj's own items through.
		pickers : curStaObj.pickers,      // What: Pickers. Why: Nothing is reverted, so the pickers stay as they are. How: This passes curStaObj's own pickers through.
		pickLog : curStaObj.pickLog || [] // What: Pick Log. Why: The pick log is always handed back as an array. How: This passes the pick log through, defaulting to an empty array.


	};



	// #region Item Restore

	const revIdeMap = new Map( curRevObj.items.map( ( curSnaObj ) => [ curSnaObj.id, curSnaObj ] ) ); // What: Revert Identifier Map. Why: The items map below needs O(1) lookup of each item's own pre-apply snapshot. How: This maps every curRevObj.items row by its own ID.


	const nexIteArr = curStaObj.items.map( ( curIteObj ) => { // What: Next Item Array. Why: Every item must be checked for a matching snapshot to restore. How: This maps curStaObj.items, restoring a matched item's own value/weight/picks/lastPicked/chargeStep, else leaving it unchanged.


		const matRevObj = revIdeMap.get( curIteObj.id ); // What: Matched Revert Object And Guard. Why: Only items this snapshot actually covers get restored. How: This looks up curIteObj's own ID in revIdeMap, undefined when it wasn't touched.



		return matRevObj // What: Restored Item Return. Why: The caller needs either the restored copy or the item untouched. How: This spreads curIteObj with matRevObj's own fields when matched, else returns curIteObj as-is.
			? { ...curIteObj, chargeStep : matRevObj.chargeStep, lastPicked : matRevObj.lastPicked, picks : matRevObj.picks, value : matRevObj.value, weight : matRevObj.weight } // What: Restored Item Branch. Why: A matched item gets its snapshot fields back. How: This spreads the snapshot's own fields over curIteObj.
			: curIteObj; // What: Untouched Item Branch. Why: An item with no snapshot never changed. How: This returns curIteObj as it is.


	} );

	// #endregion Item Restore



	// #region Picker Restore

	const resPatObj = { // What: Restore Patch Object. Why: Each picker field the apply snapshotted must come back, and only those. How: This collects activeItemId when it was recorded and lastRunPeriod when the snapshot carries one, so a snapshot saved before lastRunPeriod existed restores exactly as it did.


		...( curRevObj.activeItemId !== undefined ? { activeItemId : curRevObj.activeItemId } : {} ), // What: Active Item Spread. Why: A recorded previous activeItemId must be restored. How: This adds activeItemId only when the snapshot recorded one.
		...( 'lastRunPeriod' in curRevObj ? { lastRunPeriod : curRevObj.lastRunPeriod } : {} )        // What: Last Run Period Spread. Why: A recorded previous run period must be restored, including null for a picker that had never run. How: This adds lastRunPeriod only when the snapshot carries the key.


	};

	const nexPicArr = Object.keys( resPatObj ).length // What: Next Picker Array. Why: Only a snapshot that actually recorded a picker field needs any picker rewritten back. How: This restores resPatObj onto curRevObj's own pickerId, else passes pickers through unchanged.
		? curStaObj.pickers.map( ( picMapObj ) => picMapObj.id === curRevObj.pickerId ? { ...picMapObj, ...resPatObj } : picMapObj ) // What: Restored Pickers Branch. Why: The entry's own picker gets its previous fields back. How: This spreads resPatObj onto the matching picker only.
		: curStaObj.pickers; // What: Unchanged Pickers Branch. Why: With nothing recorded there is nothing to restore. How: This passes the pickers through.

	// #endregion Picker Restore



	const nexLogArr = ( curStaObj.pickLog || [] ).map( ( curRowObj ) => ( // What: Next Log Array. Why: A reverted day no longer counts as ending an Ease Down depletion streak. How: This strips depletedEnd back to false on the live (no outcome) row sharing curEntObj's own eid.


		isaLivFun( curRowObj, curEntObj.eid ) ? { ...curRowObj, depletedEnd : false } : curRowObj // What: Depleted Flag Clear. Why: Only the entry's own live row carried the flag. How: This sets depletedEnd back to false on that row and passes every other row through.


	) );



	return { items : nexIteArr, pickers : nexPicArr, pickLog : nexLogArr }; // What: Reverted Result Return. Why: The restored arrays are handed back together. How: This bundles nexIteArr/nexPicArr/nexLogArr together.


}

// #endregion enpRevFun



// #region rebPenFun

/**
 * rebPenFun = Rebase Pending Function
 *
 * @summary
 * Reworks an Ease Down entry's own staged decay after a direct edit to its
 * item's value (a "Refill"), so completing the entry decays the item from its
 * new value rather than from the value it had when it was picked. Without
 * it, an item refilled just before running out kept its old plan, so
 * completing the entry ended the streak as depleted and the next day picked
 * a new item. It reworks a not-yet-done entry only when the entry is for the
 * edited item, its picker is in Ease Down, and its pending holds a decay row
 * for the item (one carrying a chargeStep), so a manual send's recharge row
 * is left alone.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param todEntArr - Today Entry Array: The today.entries array to scan.
 * @param picRcdArr - Picker Record Array: The pickers, read for each entry's
 *                    mode and threshold.
 * @param iteIdeStr - Item Identifier String: The item whose value was set.
 * @param newValNum - New Value Number: The value the item was just set to.
 *
 * @returns The same todEntArr reference when nothing changed, else a new array
 *          with the reworked entries.
 *
 * @example
 * ```ts
 * rebPenFun(state.today.entries, state.pickers, itemId, 100) // => entries
 * ```
 *
*/

function rebPenFun ( todEntArr : TodEntTyp[], picRcdArr : PicRcdTyp[], iteIdeStr : string, newValNum : number ) : TodEntTyp[] {


	let entChaBoo = false; // What: Entry Changed Boolean. Why: The caller only wants a new array reference when something actually changed. How: This starts false and flips true the first time an entry is reworked.


	const nexEntArr = todEntArr.map( ( curEntObj ) => { // What: Next Entry Array. Why: The edited item's own Ease Down entry has to decay from the item's new value. How: This maps todEntArr, returning each entry unchanged unless it's that entry.


		const entDonBoo = curEntObj.done;                 // What: Entry Done Boolean. Why: A done entry has already applied its pending. How: This reads the entry's done flag.
		const iteDifBoo = curEntObj.itemId !== iteIdeStr; // What: Item Different Boolean. Why: Another item's entry isn't affected by this edit. How: This compares the entry's item ID with iteIdeStr.
		const penMisBoo = !curEntObj.pending;             // What: Pending Missing Boolean. Why: An entry with nothing staged has nothing to rework. How: This is true when the entry holds no pending.

		const othEntBoo = entDonBoo || iteDifBoo || penMisBoo; // What: Other Entry Boolean. Why: Any of the three leaves the entry as it is. How: This combines them.


		if ( othEntBoo ) return curEntObj; // What: Other Entry Guard. Why: Only the edited item's own entry with a pending still waiting can need reworking. How: This returns curEntObj unchanged when it's done, is for another item, or has nothing staged.



		const curPicObj = picRcdArr.find( ( picFinObj ) => picFinObj.id === curEntObj.pickerId ); // What: Current Picker Object And Guard. Why: Only an Ease Down picker plans its items' decay ahead. How: This looks up the entry's own picker.


		if ( !curPicObj || curPicObj.mode !== 'ease-down' ) return curEntObj; // What: Ease Down Guard. Why: Other modes keep their designed completion effect regardless of a direct edit. How: This returns curEntObj unchanged unless its picker is in Ease Down.



		const decUpdObj = curEntObj.pending!.updates.find( ( curUpdObj ) => curUpdObj.id === iteIdeStr && ( curUpdObj.chargeStep ?? 0 ) > 0 ); // What: Decay Update Object And Guard. Why: Only the row that decays the item by its step needs reworking. How: This finds the item's own row carrying a chargeStep. // What: Non-Null Note. Why: An entry with nothing pending returned at the guard above. How: The ! tells TypeScript pending is set here.


		if ( !decUpdObj ) return curEntObj; // What: No Decay Row Guard. Why: A manual send's pending only recharges or activates, with no decay to rework. How: This returns curEntObj unchanged when no decay row is staged.



		const thrValNum = PIC_NAM_OBJ.thrValFun( curPicObj.threshold );     // What: Threshold Value Number. Why: A depleted item recharges to its picker's own threshold. How: This reads the picker's threshold, defaulting to PIC_NAM_OBJ.THR_VAL_NUM.
		const basValNum = newValNum > 0 ? newValNum : thrValNum;            // What: Base Value Number. Why: The decay starts from the item's new value, the same way a new streak starts from a full one when the item is empty. How: This uses newValNum, or thrValNum when it's 0.
		const rmnValNum = Math.max( 0, basValNum - decUpdObj.chargeStep! ); // What: Remaining Value Number. Why: Completing the entry takes one step off the new value. How: This subtracts the row's chargeStep, floored at 0. // What: Non-Null Note. Why: decUpdObj was found only when its chargeStep is above 0. How: The ! tells TypeScript the step is set.
		const depEndBoo = rmnValNum <= PIC_NAM_OBJ.EAS_TOL_NUM;             // What: Depleted End Boolean. Why: The streak ends only when this step empties the item, with the same half-unit tolerance pickers.ts uses. How: This checks rmnValNum against PIC_NAM_OBJ.EAS_TOL_NUM.



		entChaBoo = true; // What: Entry Changed Flag Set. Why: This entry's pending is about to be reworked. How: This flips entChaBoo to true.



		return { // What: Reworked Entry Return. Why: The entry's decay row, depletion flag, and active item patch all follow from the new value. How: This spreads curEntObj and its pending, overriding those three.


			...curEntObj, // What: Current Entry Spread. Why: Every field of this entry other than pending must carry over unchanged. How: This spreads curEntObj before the pending override below.

			pending : { // What: Pending. Why: The staged decay has to start from the item's new value. How: This rebuilds pending from its own current fields plus the reworked ones.


				...curEntObj.pending, // What: Current Pending Spread. Why: Every other staged field must carry over unchanged. How: This spreads curEntObj.pending before the overrides below.

				depletedEnd : depEndBoo, // What: Depleted End. Why: The log marks the streak ended only when this step really empties the item. How: This is depEndBoo.

				updates : curEntObj.pending!.updates.map( ( curUpdObj ) => curUpdObj === decUpdObj ? { ...curUpdObj, value : depEndBoo ? thrValNum : rmnValNum } : curUpdObj ), // What: Updates. Why: The decay row has to land on the reworked value. How: This replaces decUpdObj's value with thrValNum when depEndBoo, else rmnValNum, keeping every other row. // What: Non-Null Note. Why: An entry with nothing pending returned at the guard above. How: The ! tells TypeScript pending is set here.

				pickerPatch : { // What: Picker Patch. Why: The item stays the picker's active one unless this step empties it. How: This keeps any other staged picker change and sets activeItemId from depEndBoo.


					...curEntObj.pending!.pickerPatch, // What: Current Picker Patch Spread. Why: Any other staged picker change must carry over unchanged. How: This spreads the existing pickerPatch before activeItemId. // What: Non-Null Note. Why: An entry with nothing pending returned at the guard above. How: The ! tells TypeScript pending is set here.

					activeItemId : depEndBoo ? null : iteIdeStr // What: Active Item ID. Why: An emptied item releases the picker for a new streak, and any other keeps it. How: This is null when depEndBoo, else iteIdeStr.


				}


			}


		};


	} );



	return entChaBoo ? nexEntArr : todEntArr; // What: Conditional Entry Array Return. Why: The caller relies on reference equality to know nothing changed. How: This returns nexEntArr only when entChaBoo is true.


}

// #endregion rebPenFun



// #region spuDroFun

/**
 * spuDroFun = Stale-Pending-Updates Drop Function
 *
 * @summary
 * Strips any stale updates row for the given item IDs from every not-yet-done
 * entry's own pending, except an entry whose own itemId is one of those IDs.
 * See the design-rationale comment at the top of this file for why this
 * exists.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param todEntArr - Today Entry Array: The today.entries array to scan.
 * @param iteIdeArr - Item Identifier Array: The item IDs whose stale
 *                    pending rows should be dropped.
 *
 * @returns The same todEntArr reference when nothing changed, else a new array
 *          with the affected entries' own pending.updates filtered.
 *
 * @example
 * ```ts
 * spuDroFun(state.today.entries, [itemId]) // => entries
 * ```
 *
*/

function spuDroFun ( todEntArr : TodEntTyp[], iteIdeArr : string[] ) : TodEntTyp[] {


	const iteIdeSet = new Set( iteIdeArr ); // What: Item Identifier Set. Why: The scan below needs fast membership checks against the touched IDs. How: This wraps iteIdeArr in a Set.


	if ( !iteIdeSet.size ) return todEntArr; // What: No-IDs Guard. Why: Nothing was touched, so there's nothing stale to drop. How: This returns todEntArr unchanged when iteIdeSet is empty.



	let entChaBoo = false; // What: Entry Changed Boolean. Why: The caller only wants a new array reference when something actually changed. How: This starts false and flips true the first time a pending.updates row is actually dropped below.


	const nexEntArr = todEntArr.map( ( curEntObj ) => { // What: Next Entry Array. Why: Every entry must be checked for a stale pending row belonging to one of the touched items. How: This maps todEntArr, returning each entry unchanged unless it needs its own pending.updates filtered.


		if ( curEntObj.done || !curEntObj.pending || !curEntObj.pending.updates || !curEntObj.pending.updates.length ) return curEntObj; // What: Nothing-To-Strip Guard. Why: A done entry's pending no longer matters, and an entry with no pending.updates has nothing to filter. How: This returns curEntObj unchanged whenever any of those hold.



		if ( curEntObj.itemId && iteIdeSet.has( curEntObj.itemId ) ) return curEntObj; // What: Own-Entry Guard. Why: An item's own entry must keep its designed completion effect regardless of an interim "Fill" (see the design-rationale comment above). How: This returns curEntObj unchanged when its own itemId is one of the touched IDs.



		const filUpdArr = curEntObj.pending.updates.filter( ( curUpdObj ) => !iteIdeSet.has( curUpdObj.id ) ); // What: Filtered Updates Array. Why: Only rows for other touched items are the actual stale ones to drop. How: This keeps every update row whose own ID isn't in iteIdeSet.


		if ( filUpdArr.length === curEntObj.pending.updates.length ) return curEntObj; // What: Unchanged-Length Guard. Why: Nothing was actually dropped for this entry, so its own reference can stay stable. How: This returns curEntObj unchanged when filUpdArr's own length matches the original.



		entChaBoo = true; // What: Entry Changed Flag Set. Why: At least one entry's own pending.updates was actually filtered. How: This flips entChaBoo to true.



		return { // What: Filtered Entry Return. Why: The caller needs this entry's own pending.updates replaced with the stale rows stripped. How: This spreads curEntObj and its own pending, overriding just updates.


			...curEntObj, // What: Current Entry Spread. Why: Every field of this entry other than pending must carry over unchanged. How: This spreads curEntObj before the pending override below.

			pending : { // What: Pending. Why: Only the updates list inside pending changes, so every other staged field must survive. How: This rebuilds pending from its own current fields plus the filtered updates.


				...curEntObj.pending, // What: Current Pending Spread. Why: Every other staged field (pickedId, ...) must carry over unchanged. How: This spreads curEntObj.pending before the updates override below.

				updates : filUpdArr // What: Updates. Why: This is the entry's own staged update list with the stale rows removed. How: This is filUpdArr.


			}


		};


	} );



	return entChaBoo ? nexEntArr : todEntArr; // What: Conditional Entry Array Return. Why: The caller relies on reference equality to know nothing changed. How: This returns nexEntArr only when entChaBoo is true, else the original todEntArr.


}

// #endregion spuDroFun

// #endregion Helpers



// #region Exports

export { cdlAplFun, cotAplFun, enpAplFun, enpRevFun, rebPenFun, spuDroFun }; // What: Named Exports. Why: Pending pick consequences are applied, reverted, reworked, and dropped through these. How: This exports the mechanism functions by name; the conditional-log ID generator stays private to this file.

// #endregion Exports


