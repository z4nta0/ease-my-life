


// #region Imports

import { PIC_NAM_OBJ } from './pickers.ts'; // What: Pickers Namespace Object. Why: A conditional reads the pickers' shared full-charge ceiling, default drift band, and charge step helpers. How: This reads those values and calls those helpers through the namespace object. It also checks which kind a mode is.


import type { ConRcdTyp } from './data-model.ts'; // What: Conditional Record Type. Why: The conditional functions here read a saved conditional or return a partial update to one. How: This types those parameters and patches.

// #endregion Imports



/**
 * conditionals.ts = Conditionals
 *
 * @summary
 * This is a single-slot per-day gate: a conditional resolves to
 * triggered (true) or not each day, and while triggered, every picker
 * that depends on it (via its own conditionalId field) skips for the
 * day entirely. This is suppress-only: there is no "run only when
 * true" direction. The picker that would otherwise run instead
 * surfaces a single day-off card (its own custom cardText), whose
 * completion drives the conditional's own reset or discharge.
 *
 * A conditional's persisted shape is ConRcdTyp in data-model.ts, whose
 * field comments document each field. A dependent picker points back at
 * its own gating conditional via its own conditionalId field.
 *
 * Two timing families mirror pickers.ts's own mode split. The
 * probability family (random, weighted) rolls triggered fresh at
 * generate time, with same-day effect: random is a fixed fifty
 * percent, weighted draws from oddsPct (ten to ninety percent, by
 * ten); its day-off card is purely informational, completing it
 * changes no conditional state at all. The value family (ease-up,
 * ease-down, dynamic) is completion-driven instead: value only advances on the
 * first completion of an item from a dependent picker each day. Ease-up climbs
 * value to threshold, which triggers on the next generate; completing its card
 * resets it (value 0, triggered false). Ease-down starts triggered (value at
 * threshold), shows its card daily, and each card completion discharges value
 * by the ease amount until it empties (triggered false); this is one-shot,
 * since a dependent then runs until its own first completion refills value
 * back to threshold. Dynamic rolls a coin flip at generate time like weighted,
 * but its own odds climb by ten points on every day's first dependent
 * completion (a miss makes tomorrow likelier); a completed card resets it,
 * same as ease-up.
 *
 * The exported CON_NAM_OBJ namespace object's property names match the names
 * of the internal implementations they map to.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const DEF_CAR_STR = 'Day off';     // What: Default Card String. Why: A conditional without its own card text, and a day-off card with no names, need one shared wording. How: This is the text read as that fallback.
const DEF_NAM_STR = 'Conditional'; // What: Default Name String. Why: A conditional saved with a blank name still needs one, and every reader must agree. How: This is the name read as that fallback.
const DEF_ODD_NUM = 50;            // What: Default Odds Number. Why: A weighted or dynamic conditional saved without its own odds, and a brand-new draft, both need one shared starting value. How: This is the odds percentage every oddsPct fallback reads.

// #endregion Constants



// #region Helpers

// #region claValFun

/**
 * claValFun = Clamp Value Function
 *
 * @summary
 * Keeps a number inside a [min, max] band: a value below the minimum returns
 * the minimum and one above the maximum returns the maximum.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curValNum - Current Value Number: The number to clamp.
 * @param minValNum - Minimum Value Number: The band's lower bound.
 * @param maxValNum - Maximum Value Number: The band's upper bound.
 *
 * @returns The clamped number.
 *
 * @example
 * ```ts
 * claValFun(120, 0, 100) // => 100
 * ```
 *
*/

const claValFun = ( curValNum : number, minValNum : number, maxValNum : number ) => Math.max( minValNum, Math.min( maxValNum, curValNum ) ); // What: Clamp Value Function. Why: Several value-family calculations below need a result kept within a hard [min, max] band, most often [0, threshold]. How: This nests Math.min/Math.max to floor curValNum at minValNum after first ceiling it at maxValNum.

// #endregion claValFun



// #region modValFun

/**
 * modValFun = Mode Value Function
 *
 * @summary
 * Whether a conditional's mode belongs to the value family (ease-up,
 * ease-down, dynamic), whose state advances on dependent completions,
 * rather than the probability family (random, weighted), which rolls
 * fresh each generate.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: The conditional's own mode value.
 *
 * @returns Whether modKeyStr is a value-family mode.
 *
 * @example
 * ```ts
 * modValFun('ease-up') // => true
 * ```
 *
*/

const modValFun = ( modKeyStr : string | undefined ) : boolean => !!modKeyStr && [ 'dynamic', 'ease-down', 'ease-up' ].includes( modKeyStr ); // What: Mode Value Function. Why: Callers need to know whether a conditional's own mode is completion-driven instead of rolled. How: This is true for exactly the three value-family modes, ease-up, ease-down, and dynamic.

// #endregion modValFun



// #region namTakFun

/**
 * namTakFun = Name Taken Function
 *
 * @summary
 * Whether a conditional other than the skipped one already has the name,
 * ignoring case.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conObjArr - Conditional Object Array: The conditionals to search.
 * @param namValStr - Name Value String: The name to look for.
 * @param skiIdeStr - Skip Identifier String: The ID of a conditional to leave
 *                    out, such as the one being renamed.
 *
 * @returns Whether the name is taken.
 *
 * @example
 * ```ts
 * namTakFun(conObjArr, 'Rest Day') // => true
 * ```
 *
*/

const namTakFun = ( conObjArr : ConRcdTyp[], namValStr : string, skiIdeStr? : string | null ) : boolean => conObjArr.some( ( conCurObj ) => conCurObj.id !== skiIdeStr && ( conCurObj.name || '' ).toLowerCase() === namValStr.toLowerCase() ); // What: Name Taken Function. Why: Conditional names have to stay unique wherever one is typed. How: This compares namValStr, ignoring case, against every conditional but skiIdeStr's.

// #endregion namTakFun



// #region staTrgFun

/**
 * staTrgFun = Start Triggered Function
 *
 * @summary
 * Whether a brand new conditional starts triggered: only Ease Down does,
 * since it starts charged.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: The conditional's mode.
 *
 * @returns Whether it starts triggered.
 *
 * @example
 * ```ts
 * staTrgFun('ease-down') // => true
 * ```
 *
*/

const staTrgFun = ( modKeyStr : string | undefined ) : boolean => modKeyStr === 'ease-down'; // What: Start Triggered Function. Why: A new conditional's starting state depends on its mode in one way everywhere. How: This is true only for ease-down.

// #endregion staTrgFun



// #region Day Resolution

// #region supGatFun

/**
 * supGatFun = Suppress Gate Function
 *
 * @summary
 * A dependent picker is suppressed today if and only if its own
 * conditional is enabled (active, since a disabled one never
 * suppresses) and currently triggered.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conCurObj - Conditional Current Object: The conditional to check, or
 *                    a nullish value (checked defensively, since a picker's
 *                    own conditionalId may not resolve to a live conditional
 *                    at all).
 *
 * @returns True when conCurObj currently suppresses its own dependent pickers,
 *          false otherwise.
 *
 * @example
 * ```ts
 * supGatFun(conCurObj) // => true or false
 * ```
 *
*/

function supGatFun ( conCurObj : ConRcdTyp | null | undefined ) : boolean { return !!( conCurObj && conCurObj.active !== false && conCurObj.triggered ); } // What: Suppress Gate Body. Why: The caller needs one single boolean covering both the enabled check and the triggered check at once. How: This combines both conditions with &&, wrapped in !! so a nullish conCurObj resolves to a real false rather than undefined.

// #endregion supGatFun



// #region truOddFun

/**
 * truOddFun = True Odds Function
 *
 * @summary
 * Odds that a probability/dynamic conditional resolves true this run,
 * as a probability from 0 to 1 (the percentages below divided by 100).
 * random = fixed 50%. weighted = oddsPct (10 to 90, by 10). dynamic =
 * oddsPct + boost value (+10 per miss), clamped to 100%.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conCurObj - Conditional Current Object: The conditional to resolve
 *                    odds for.
 *
 * @returns A probability in [0, 1] that this conditional resolves true this
 *          run.
 *
 * @example
 * ```ts
 * truOddFun(conCurObj) // => probability in [0, 1]
 * ```
 *
*/

function truOddFun ( conCurObj : ConRcdTyp ) : number {


	if ( conCurObj.mode === 'random' ) return 0.5; // What: Random Mode Guard. Why: A random-mode conditional always resolves at a fixed fifty percent, with no oddsPct or value involved at all. How: This returns 0.5 immediately when conCurObj's own mode is 'random'.



	const basPerNum = conCurObj.oddsPct ?? DEF_ODD_NUM;                                                // What: Base Percentage Number. Why: Every non-random mode starts from the conditional's own configured odds, defaulting to DEF_ODD_NUM for a legacy conditional with none. How: This reads conCurObj.oddsPct, falling back to DEF_ODD_NUM when it is nullish.
	const finPerNum = conCurObj.mode === 'dynamic' ? basPerNum + ( conCurObj.value || 0 ) : basPerNum; // What: Final Percentage Number. Why: A dynamic-mode conditional's own odds climb by its own accrued value (a miss boost), while every other mode stays at its base. How: This adds conCurObj.value on top of basPerNum only when conCurObj's own mode is 'dynamic'.



	return claValFun( finPerNum, 0, 100 ) / 100; // What: True Odds Return. Why: The caller needs a plain [0, 1] probability, not a raw (and possibly out-of-range) percentage. How: This clamps finPerNum to [0, 100] via claValFun, then divides the result by 100.


}

// #endregion truOddFun



// #region resDayFun

/**
 * resDayFun = Resolve Day Function
 *
 * @summary
 * Phase A of generate: resolves the day's own triggered state for every active
 * conditional, leaving an inactive one's as it was. Probability and dynamic
 * modes roll fresh now (dynamic's own odds already include its accrued value);
 * ease-up and ease-down instead carry forward whatever triggered state their
 * own last completion left behind, with the actual effect deferred to this
 * next generate. Also clears every conditional's own per-day charge guard. A
 * conditional's own active field (enabled or not) is separate and is never
 * touched here.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conAllArr - Conditional All Array: Every persisted conditional to
 *                    resolve for the day, in no particular order; a missing or
 *                    empty array yields an empty patch.
 *
 * @returns A patch object keyed by conditional ID, each value holding
 *          chargedToday, plus triggered for an active conditional, to apply to
 *          that conditional before today's picker gating runs.
 * @see {@link patIdeObj}
 *
 * @example
 * ```ts
 * resDayFun(conAllArr) // => patch object keyed by conditional ID
 * ```
 *
*/

function resDayFun ( conAllArr : ConRcdTyp[] | null | undefined ) : Record< string, Partial< ConRcdTyp > > {


	const patIdeObj : Record< string, Partial< ConRcdTyp > > = {}; // What: Patch Identifier Object. Why: This collects every conditional's own resolved-for-today patch, to apply before this generate's own picker gating runs. How: This starts empty and is written to once per conditional in the loop below.


	for ( const conCurObj of conAllArr || [] ) { // What: Conditional Walk Loop. Why: Each persisted conditional needs its own patch for today, independently of every other one. How: This iterates conAllArr, falling back to an empty array when none was given.


		if ( conCurObj.active === false ) { // What: Inactive Guard. Why: A disabled conditional is frozen, with no roll and no change to its triggered state. How: This writes only the charge-guard reset for conCurObj, then skips straight to the next conditional.


			patIdeObj[ conCurObj.id ] = { chargedToday : false }; // What: Frozen Patch Write. Why: An inactive conditional still needs its own per-day charge guard cleared, even though nothing else about it changes. How: This writes just chargedToday:false under conCurObj's own ID.



			continue; // What: Next Conditional Continue. Why: An inactive conditional has nothing further to resolve this iteration. How: This skips the rest of the loop body, moving on to the next conCurObj.


		}



		let trgValBoo = conCurObj.triggered; // What: Triggered Value Boolean. Why: Ease-up and ease-down carry their own persisted triggered state forward unchanged, so this starts from it before the roll below may overwrite it. How: This reads conCurObj's own current triggered field.


		if ( PIC_NAM_OBJ.isaProFun( conCurObj.mode ) || conCurObj.mode === 'dynamic' ) trgValBoo = Math.random() < truOddFun( conCurObj ); // What: Probability Roll Check. Why: These three modes resolve triggered fresh every day, rather than carrying yesterday's value forward. How: This rolls a fresh random draw against truOddFun's own odds for conCurObj, replacing trgValBoo when conCurObj's own mode calls for it.



		patIdeObj[ conCurObj.id ] = { chargedToday : false, triggered : trgValBoo }; // What: Resolved Patch Write. Why: This conditional's own resolved-for-today state must be recorded under its own ID, alongside the usual per-day charge-guard reset. How: This writes a cleared chargedToday and trgValBoo under conCurObj's own ID.


	}



	return patIdeObj; // What: Patch Identifier Return. Why: The caller needs every conditional's own resolved-for-today patch, keyed by ID, to apply before gating. How: This returns the same object written to throughout the loop above.


}

// #endregion resDayFun

// #endregion Day Resolution



// #region Value Charging

// #region advValFun

/**
 * advValFun = Advance Value Function
 *
 * @summary
 * First-dependent-completion charge step, value-family modes only.
 * Advances a conditional's own value at most once per day. Handles
 * ease-down's own one-shot refill after it has fully discharged: a
 * new streak starts there, so a fresh plan is rolled the same way a
 * newly-chosen picker item rolls its own fresh decay plan.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conCurObj - Conditional Current Object: The dependent picker's own
 *                    gating conditional whose first completion of the day is
 *                    being applied.
 *
 * @returns A patch object with the fields its branch sets, among
 *          value/triggered/chargedToday/chargeStep, changed or not, or null
 *          when conCurObj is missing, disabled, not a value-family mode, or
 *          already charged today.
 *
 * @example
 * ```ts
 * advValFun(conCurObj) // => patch object or null
 * ```
 *
*/

function advValFun ( conCurObj : ConRcdTyp | null | undefined ) : Partial< ConRcdTyp > | null {


	const disConBoo = conCurObj?.active === false;   // What: Disabled Conditional Boolean. Why: A disabled conditional is frozen and never charges. How: This reads conCurObj's own active flag, safely skipping a nullish conCurObj.
	const misConBoo = !conCurObj;                    // What: Missing Conditional Boolean. Why: There is nothing to advance for a conditional that doesn't exist. How: This is true when conCurObj is nullish.
	const nonValBoo = !modValFun( conCurObj?.mode ); // What: Non Value Boolean. Why: A probability-family conditional never charges at all. How: This negates modValFun for conCurObj's own mode, safely skipping a nullish conCurObj.

	const ineConBoo = misConBoo || disConBoo || nonValBoo; // What: Ineligible Conditional Boolean. Why: The guard below needs one answer for whether this conditional can advance at all. How: This combines the three checks above with ||.


	if ( ineConBoo ) return null; // What: Ineligible Guard. Why: There is nothing to advance for a missing conditional, a disabled one, or a probability-family one. How: This returns null immediately when ineConBoo holds.



	if ( conCurObj.chargedToday ) return null; // What: Already Charged Guard. Why: Value only advances once per day, no matter how many dependent completions happen after the first. How: This returns null immediately when conCurObj's own chargedToday guard is already set.



	const thrValNum = PIC_NAM_OBJ.thrValFun( conCurObj.threshold ); // What: Threshold Value Number. Why: The ease-up and ease-down branches below need the same resolved charge ceiling, defaulting to the shared full-charge ceiling for a legacy conditional with none. How: This reads conCurObj.threshold, falling back to PIC_NAM_OBJ.THR_VAL_NUM when it is nullish.


	if ( conCurObj.mode === 'ease-up' ) { // What: Ease Up Mode Check. Why: An ease-up conditional's own advance needs a charge roll before it can build its patch, unlike dynamic's fixed 10-point accrual just below. How: This branches into the charge roll and patch object below whenever conCurObj's own mode is 'ease-up'.


		const steValNum = PIC_NAM_OBJ.getSteFun( conCurObj, thrValNum, PIC_NAM_OBJ.DEF_EAS_OBJ ); // What: Step Value Number. Why: This completion's own advance needs the conditional's already-rolled (or freshly-rolled) fixed step before it can compute a new charge. How: This calls getSteFun with conCurObj and thrValNum.
		const newValNum = claValFun( ( conCurObj.value || 0 ) + steValNum, 0, thrValNum );        // What: New Value Number. Why: The advanced charge must be clamped to [0, thrValNum] so it never over- or under-shoots. How: This adds steValNum onto conCurObj's own current value (defaulting a missing one to 0) and clamps the result via claValFun.



		return { // What: Ease Up Advance Return. Why: The caller needs this completion's own resolved charge, triggered state, and rolled step all landing together as one patch. How: This builds that patch from newValNum, thrValNum, and steValNum.


			chargedToday : true,                   // What: Charged Today. Why: This completion must not also charge this same conditional again later today. How: This is fixed true whenever this branch runs at all.
			chargeStep   : steValNum,              // What: Charge Step. Why: The already-rolled plan for this streak must carry forward unchanged. How: This carries steValNum through unchanged.
			triggered    : newValNum >= thrValNum, // What: Triggered. Why: The conditional fires the moment its charge actually reaches thrValNum. How: This compares newValNum against thrValNum directly.
			value        : newValNum               // What: Value. Why: This completion's own newly-advanced charge must land in the returned patch. How: This carries newValNum through unchanged.


		};


	}



	if ( conCurObj.mode === 'dynamic' ) return { // What: Dynamic Miss Accrual Return. Why: A dynamic conditional's own odds should climb after a completion that means today's roll did not fire. How: This adds a fixed 10 percentage points onto conCurObj's own value.


		chargedToday : true,                         // What: Charged Today. Why: This completion must not also charge this same conditional again later today. How: This is fixed true whenever this branch runs at all.
		value        : ( conCurObj.value || 0 ) + 10 // What: Value. Why: A dynamic conditional's own odds climb by a fixed amount after a miss. How: This adds 10 onto conCurObj's own current value, defaulting a missing value to 0 first.


	};



	if ( conCurObj.mode === 'ease-down' ) { // What: Ease Down Mode Check. Why: An ease-down conditional's own advance branches between a one-shot refill and an ordinary charge-guard patch, unlike the other modes' single return each. How: This branches into the refill guard and mid-streak return below whenever conCurObj's own mode is 'ease-down'.


		if ( !conCurObj.triggered ) return { // What: One-Shot Refill Guard. Why: A fully-discharged ease-down conditional starts a brand new streak on its own next dependent completion, which must roll a fresh plan rather than reuse the just-finished one. How: This re-arms conCurObj at full charge only when it is not currently triggered.


			chargedToday : true,                                                                   // What: Charged Today. Why: This completion must not also charge this same conditional again later today. How: This is fixed true whenever this branch runs at all.
			chargeStep   : PIC_NAM_OBJ.rolSteFun( conCurObj, thrValNum, PIC_NAM_OBJ.DEF_EAS_OBJ ), // What: Charge Step. Why: A brand new streak needs its own freshly rolled plan. How: This calls rolSteFun for conCurObj and thrValNum.
			triggered    : true,                                                                   // What: Triggered. Why: A refilled ease-down conditional starts triggered again. How: This is fixed true on a refill.
			value        : thrValNum                                                               // What: Value. Why: A refill starts back at full charge. How: This is thrValNum itself.


		};



		return { chargedToday : true }; // What: Mid-Streak Charge Return. Why: A still-triggered ease-down conditional has nothing left to advance from this particular completion; only its own charge guard needs setting. How: This patches just chargedToday:true, leaving value/triggered untouched.


	}



	return null; // What: Default Return. Why: Every value-family mode is already handled above, so this line is only a type-level fallback. How: This is the function's own final fallback.


}

// #endregion advValFun



// #region carFulFun

/**
 * carFulFun = Card Full Function
 *
 * @summary
 * Day-off card completion. Drives a reset for ease-up and dynamic, or
 * a discharge step for ease-down. A probability-family mode's own
 * card is purely informational, so it changes no state at all.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conCurObj - Conditional Current Object: The conditional whose own
 *                    day-off card was just completed.
 *
 * @returns A patch object with the fields its branch sets, among
 *          value/triggered/chargeStep, changed or not, or null for a missing
 *          conCurObj or a probability-family mode.
 *
 * @example
 * ```ts
 * carFulFun(conCurObj) // => patch object or null
 * ```
 *
*/

function carFulFun ( conCurObj : ConRcdTyp | null | undefined ) : Partial< ConRcdTyp > | null {


	if ( !conCurObj ) return null; // What: No Conditional Guard. Why: There is nothing to reset or discharge for a conditional that does not exist. How: This returns null immediately when conCurObj is nullish.



	const thrValNum = PIC_NAM_OBJ.thrValFun( conCurObj.threshold ); // What: Threshold Value Number. Why: The ease-up and ease-down branches below need the same resolved charge ceiling, defaulting to the shared full-charge ceiling for a legacy conditional with none. How: This reads conCurObj.threshold, falling back to PIC_NAM_OBJ.THR_VAL_NUM when it is nullish.


	if ( conCurObj.mode === 'ease-up' ) return { // What: Ease Up Reset Return. Why: Completing the card both resets this cycle and rolls a fresh plan for the next one, mirroring pickers.ts's own reset-on-pick behavior. How: This zeroes value, clears triggered, and rolls a brand new chargeStep via rolSteFun.


		chargeStep : PIC_NAM_OBJ.rolSteFun( conCurObj, thrValNum, PIC_NAM_OBJ.DEF_EAS_OBJ ), // What: Charge Step. Why: The next cycle needs its own freshly rolled plan. How: This calls rolSteFun for conCurObj and thrValNum.
		triggered  : false,                                                                  // What: Triggered. Why: A completed card ends the fired day-off. How: This is fixed false on a reset.
		value      : 0                                                                       // What: Value. Why: A reset cycle starts from empty. How: This is fixed 0 on a reset.


	};



	if ( conCurObj.mode === 'dynamic' ) return { triggered : false, value : 0 }; // What: Dynamic Reset Return. Why: Completing the card means the fired day-off was actually handled, so the miss-accrual value resets for the next cycle. How: This clears triggered and zeroes value.



	if ( conCurObj.mode === 'ease-down' ) { // What: Ease Down Mode Check. Why: Completing an ease-down conditional's own card needs its own multi-step discharge-and-patch build, unlike ease-up's and dynamic's fixed resets just above. How: This branches into the discharge roll and patch object below whenever conCurObj's own mode is 'ease-down'.


		const steValNum = PIC_NAM_OBJ.getSteFun( conCurObj, thrValNum, PIC_NAM_OBJ.DEF_EAS_OBJ );  // What: Step Value Number. Why: This card completion's own discharge needs the conditional's already-rolled (or freshly-rolled) fixed step before it can compute a new charge. How: This calls getSteFun with conCurObj and thrValNum.
		const newValNum = claValFun( ( conCurObj.value ?? thrValNum ) - steValNum, 0, thrValNum ); // What: New Value Number. Why: The discharged charge must be clamped to [0, thrValNum] so it never over- or under-shoots. How: This subtracts steValNum from conCurObj's own current value (defaulting a missing one to thrValNum) and clamps the result via claValFun.



		return { // What: Ease Down Discharge Return. Why: The caller needs this card completion's own resolved value, triggered state, and rolled step all landing together as one patch. How: This builds that patch from newValNum and steValNum.


			chargeStep : steValNum,     // What: Charge Step. Why: The already-rolled plan for this streak must carry forward unchanged. How: This carries steValNum through unchanged.
			triggered  : newValNum > 0, // What: Triggered. Why: This streak stays triggered only while it hasn't fully discharged to 0 yet. How: This compares newValNum against 0 directly.
			value      : newValNum      // What: Value. Why: This completion's own newly-discharged value must land in the returned patch. How: This carries newValNum through unchanged.


		};


	}



	return null; // What: Default Return. Why: Every non-probability mode is already handled above, so this only fires for a probability-family mode (purely informational) or an unrecognized one. How: This is the function's own final fallback.


}

// #endregion carFulFun

// #endregion Value Charging

// #endregion Helpers



// #region Exports

const CON_NAM_OBJ = { // What: Conditionals Namespace Object. Why: This is the single public entry point other files import. How: This maps each internal function another file uses, plus the defaults other files read, onto an external property name matching it exactly.


	advValFun   : advValFun,   // What: Advance Value Function. Why: Callers advance a conditional's value on a dependent picker's first completion of the day by this exact name. How: This exports advValFun under its own matching name.
	carFulFun   : carFulFun,   // What: Card Full Function. Why: Callers get the patch for a completed day-off card by this exact name. How: This exports carFulFun under its own matching name.
	DEF_CAR_STR : DEF_CAR_STR, // What: Default Card String. Why: Callers fall back to this one day-off card text. How: This exports DEF_CAR_STR under its own matching name.
	DEF_NAM_STR : DEF_NAM_STR, // What: Default Name String. Why: Callers fall back to this one name. How: This exports DEF_NAM_STR under its own matching name.
	DEF_ODD_NUM : DEF_ODD_NUM, // What: Default Odds Number. Why: Callers fall back to the same odds for a conditional saved without its own by this exact name. How: This exports DEF_ODD_NUM under its own matching name.
	modValFun   : modValFun,   // What: Mode Value Function. Why: Callers classify a conditional's own mode by this exact name. How: This exports modValFun under its own matching name.
	namTakFun   : namTakFun,   // What: Name Taken Function. Why: Callers check that a conditional's name is free. How: This exports namTakFun under its own matching name.
	resDayFun   : resDayFun,   // What: Resolve Day Function. Why: Callers roll or carry each conditional's triggered state for the day by this exact name. How: This exports resDayFun under its own matching name.
	staTrgFun   : staTrgFun,   // What: Start Triggered Function. Why: Callers give a new conditional its starting state by this exact name. How: This exports staTrgFun under its own matching name.
	supGatFun   : supGatFun    // What: Suppress Gate Function. Why: Callers decide whether a dependent picker's day-off card shows instead of a real pick by this exact name. How: This exports supGatFun under its own matching name.


};



export { CON_NAM_OBJ }; // What: Named Export. Why: The namespace object carries this file's conditional logic. How: This exports CON_NAM_OBJ by name at the very end of the file.

// #endregion Exports


