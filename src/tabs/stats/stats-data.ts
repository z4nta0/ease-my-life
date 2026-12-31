


// #region Imports

import { CON_NAM_OBJ } from '../../core/conditionals.ts'; // What: Conditionals Namespace Object. Why: A conditional without its own odds falls back to the shared default odds. How: This reads CON_NAM_OBJ.DEF_ODD_NUM.
import { dayGapFun   } from '../../utils/date.ts';        // What: Day Gap Function. Why: This measures the days between two dates. How: This is called with the later date and then the earlier one.
import { PIC_NAM_OBJ } from '../../core/pickers.ts';      // What: Pickers Namespace Object. Why: An ease-mode conditional without its own band falls back to the pickers' default band. How: This reads PIC_NAM_OBJ.DEF_EAS_OBJ.


import type { CdlRowTyp } from '../../core/data-model.ts'; // What: Conditional-Log Row Type. Why: conStaFun folds the conditional log. How: This types its log parameter.
import type { ConRcdTyp } from '../../core/data-model.ts'; // What: Conditional Record Type. Why: conStaFun seeds a row from each live definition. How: This types its definition parameter.
import type { PclRowTyp } from '../../core/data-model.ts'; // What: Pick-Log Row Type. Why: The gap helpers walk the pick rows. How: This types their row parameter.
import type { VclRowTyp } from '../../core/data-model.ts'; // What: Vacation-Log Row Type. Why: vacCheFun replays the vacation toggles. How: This types its log parameter.

// #endregion Imports



/**
 * stats-data.ts = Stats Data
 *
 * @summary
 * The pure derivations behind the Stats tab's breakdowns: the per-conditional
 * summary, the vacation replay that tells whether an item was inactive on a
 * day, and the per-item pick gap and spent cycle averages. Each takes the
 * data it reads as parameters.
 *
 * Sections:
 *  - Types
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type VacCheTyp = { inaDayFun : ( iteIdeStr : string, dayIsoStr : string ) => boolean, retAftFun : ( iteIdeStr : string, dayIsoStr : string ) => boolean }; // What: Vacation Check Type. Why: The vacation replay's two functions are returned by one helper and read by another. How: This describes the object vacCheFun returns.

// #endregion Types



// #region Helpers

type ConStaTyp = { actBoo? : boolean, delBoo : boolean, firArr : string[], firNum : number, ideStr : string, intNum : number | null, lasStr : string | null, maxNum? : number, minNum? : number, modStr : string, namStr : string, oddNum? : number, ratNum : number | null, totNum : number }; // What: Conditional Stats Type. Why: Each conditional's summary row carries its totals, fire dates, and rate, and a deleted one lacks the settings only a live one has. How: This describes one row conStaFun returns, with the live-only fields optional.

// #region freGapFun

/**
 * freGapFun = Frequency Gap Function
 *
 * @summary
 * Works out, for each item of a single picker, the average gap between its own
 * consecutive pick days, both in calendar days and in days the item was
 * eligible (not inactive). It returns an empty map for any scope but a single
 * non-ease-down picker.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param isaPicBoo - Is-A Picker Boolean: Whether a single real picker is the
 *                    scope.
 * @param easDowBoo - Ease Down Boolean: Whether that picker is ease-down.
 * @param picRowArr - Pick Row Array: The active pick rows in scope.
 * @param actDatArr - Active Date Array: Every distinct date with a pick.
 * @param vacCheObj - Vacation Check Object: The inactive-day replay for each
 *                    item.
 *
 * @returns A map of item ID to its gaps and pick-day count.
 * @see {@link outGapMap}
 *
 * @example
 * ```ts
 * freGapFun(isaPicBoo, easDowBoo, picRowArr, ...) // => gap map
 * ```
 *
*/

function freGapFun ( isaPicBoo : boolean, easDowBoo : boolean, picRowArr : PclRowTyp[], actDatArr : string[], vacCheObj : VacCheTyp ) : Map< string, FreGapTyp > {


	const outGapMap = new Map(); // What: Output Gap Map. Why: The per-item gap results need a fresh accumulator to build up as the loop below runs. How: This starts empty and is filled below.



	if ( !isaPicBoo || easDowBoo ) return outGapMap; // What: Scope Guard. Why: "Frequency" only applies to a single-picker, non-ease-down scope; an ease-down picker uses "Spent" instead. How: This returns the still-empty map otherwise.



	const iteDatMap = new Map(); // What: Item Date Map. Why: Each item's own pick dates need grouping before gaps between them can be measured. How: This starts empty and is filled by the loop below.


	for ( const rowCurObj of picRowArr ) { // What: Date Grouping Loop. Why: Every logged pick contributes one date to its own item's set. How: This adds rowCurObj's own date to that item's own Set, lazily creating it on first use.


		if ( !iteDatMap.has( rowCurObj.itemId ) ) iteDatMap.set( rowCurObj.itemId, new Set() ); // What: Lazy Set Guard. Why: An item's own date set must exist before a date can be added to it. How: This seeds an empty Set the first time an item's ID is seen.



		iteDatMap.get( rowCurObj.itemId ).add( rowCurObj.date ); // What: Date Add. Why: This is the actual filing of the date under its own item. How: This adds rowCurObj.date to that item's own Set.


	}



	for ( const [ iteIdeStr, iteDatSet ] of iteDatMap ) { // What: Per-Item Gap Loop. Why: Every item with at least one pick date needs its own average-gap computation in both units. How: This sorts the item's own dates, builds an eligible-day index, then averages consecutive gaps.


		const sorDatArr = [ ...iteDatSet ].sort();                                                           // What: Sorted Date Array. Why: Consecutive-gap math requires the item's own pick dates in chronological order. How: This spreads and sorts the item's own date Set.
		const eliDatArr = actDatArr.filter( ( dayIsoStr ) => !vacCheObj.inaDayFun( iteIdeStr, dayIsoStr ) ); // What: Eligible Date Array. Why: The eligible-day index must exclude any day this specific item was inactive, even if the picker itself ran that day. How: This filters actDatArr down to days vacCheObj.inaDayFun reports as active for this item.
		const eliIndMap = new Map( eliDatArr.map( ( dayIsoStr, indCurNum ) => [ dayIsoStr, indCurNum ] ) );  // What: Eligible Index Map. Why: Converting a calendar date into its own eligible-day position requires a fast lookup. How: This maps each eligible date to its own position in eliDatArr.

		let gapEliNum = null; // What: Gap Eligible Number. Why: The eligible-unit average defaults to "no data" until at least two pick dates exist. How: This starts null and is overwritten below when there's enough data.
		let gapCalNum = null; // What: Gap Calendar Number. Why: The calendar-unit average defaults to "no data" until at least two pick dates exist. How: This starts null and is overwritten below when there's enough data.


		if ( sorDatArr.length >= 2 ) { // What: Enough Data Check. Why: An average gap needs at least two pick dates to measure a gap between. How: This computes both sums only when there are at least two dates.


			let eliSumNum = 0; // What: Eligible Sum Number. Why: The loop below needs a running eligible-unit total before it can be averaged. How: This starts at zero and is added to below.
			let calSumNum = 0; // What: Calendar Sum Number. Why: The loop below needs a running calendar-unit total before it can be averaged. How: This starts at zero and is added to below.


			for ( let indCurNum = 1; indCurNum < sorDatArr.length; indCurNum++ ) { // What: Consecutive Gap Loop. Why: Every consecutive pair of pick dates contributes one gap in each unit. How: This adds the eligible-index difference and the calendar-day difference for each pair.


				eliSumNum += ( eliIndMap.get( sorDatArr[ indCurNum ] ) ?? 0 ) - ( eliIndMap.get( sorDatArr[ indCurNum - 1 ] ) ?? 0 ); // What: Eligible Gap Add. Why: This is the actual eligible-day distance between one pick and the next. How: This subtracts the earlier date's own eligible index from the later one's.
				calSumNum += Math.round( dayGapFun( new Date( sorDatArr[ indCurNum ] ), new Date( sorDatArr[ indCurNum - 1 ] ) ) );   // What: Calendar Gap Add. Why: This is the actual wall-clock day distance between one pick and the next. How: This adds the rounded days between the two dates.


			}



			gapEliNum = eliSumNum / ( sorDatArr.length - 1 ); // What: Average Eligible Gap Assignment. Why: The finished eligible-unit average needs storing for the metric to read. How: This divides the summed eligible gaps by the number of gaps measured.
			gapCalNum = calSumNum / ( sorDatArr.length - 1 ); // What: Average Calendar Gap Assignment. Why: The finished calendar-unit average needs storing for the metric to read. How: This divides the summed calendar gaps by the number of gaps measured.


		}



		outGapMap.set( iteIdeStr, { calNum : gapCalNum, couNum : sorDatArr.length, eliNum : gapEliNum } ); // What: Item Gap Store. Why: The "Frequency" metric needs both averages plus the item's distinct pick-day count. How: This sets the finished per-item result under its own iteIdeStr key.


	}



	return outGapMap; // What: Frequency Gap Return. Why: This is the finished per-item gap map the "Frequency" metric reads from. How: This returns the map built above.


}

// #endregion freGapFun



// #region isaRanFun

/**
 * isaRanFun = Is-A Range Function
 *
 * @summary
 * Whether a day counts inside the active range: every day with no cutoff,
 * otherwise a day on or after the cutoff.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayIsoStr - Day ISO String: The day being checked.
 * @param cutIsoStr - Cutoff ISO String: The earliest date that counts, none
 *                    for all time.
 *
 * @returns True while the day is in range.
 *
 * @example
 * ```ts
 * isaRanFun(dayIsoStr, cutIsoStr) // => boolean
 * ```
 *
*/

const isaRanFun = ( dayIsoStr : string, cutIsoStr : string | null ) : boolean => !cutIsoStr || dayIsoStr >= cutIsoStr; // What: Is-A Range Function. Why: Every range-filtered figure on the tab has to agree on which days count. How: This passes every day with no cutoff, else a day on or after it.

// #endregion isaRanFun



// #region conStaFun

/**
 * conStaFun = Conditional Stats Function
 *
 * @summary
 * Folds the conditional log into one summary row per conditional: every live
 * definition gets a row even if it never fired, a conditional that was deleted
 * keeps a row built from its log history, and each row carries its totals,
 * fire dates, average interval, and fire rate. Only log rows inside the range
 * cutoff count. Live conditionals come first in their own order, then the
 * deleted ones.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conDefArr - Conditional Definition Array: The live conditional
 *                    definitions.
 * @param conLogArr - Conditional Log Array: Every logged trigger evaluation.
 * @param cutIsoStr - Cutoff ISO String: The earliest date that counts, none
 *                    for all time.
 *
 * @returns The ordered summary rows.
 * @see {@link outConArr}
 *
 * @example
 * ```ts
 * conStaFun(conDefArr, conLogArr, cutIsoStr) // => the summary rows
 * ```
 *
*/

function conStaFun ( conDefArr : ConRcdTyp[], conLogArr : CdlRowTyp[], cutIsoStr : string | null ) : ConStaTyp[] {


	// #region Accumulator Build

	const ranRowArr = conLogArr.filter( ( rowCurObj ) => isaRanFun( rowCurObj.date, cutIsoStr ) ); // What: Ranged Row Array. Why: Only trigger evaluations inside the active range should count toward the summarized stats. How: This keeps every log row whose own date is on or after cutIsoStr, or every row at all when there's no cutoff.
	const conAccMap = new Map();                                                                      // What: Conditional Accumulator Map. Why: Both live and deleted conditionals need one shared accumulator, keyed by ID, to build up their own totals into. How: This starts empty and is populated by the two loops below.


	for ( const conCurObj of conDefArr ) { // What: Live Conditional Seed Loop. Why: Every live conditional needs a starting accumulator row, even one that never fired in range. How: This seeds one entry per live definition with its own current config values and zeroed history fields.


		conAccMap.set( conCurObj.id, { // What: Live Accumulator Seed Call. Why: This is the actual starting row for one live conditional. How: This stores a zeroed accumulator under the conditional's own ID.


			actBoo : conCurObj.active !== false,                           // What: Active Boolean. Why: A disabled conditional gets its own "inactive" tag. How: This treats a missing active flag as active.
			delBoo : false,                                                // What: Deleted Boolean. Why: A live conditional is never flagged deleted. How: This is always false here.
			firArr : [],                                                   // What: Fire Array. Why: The average interval needs every fire date. How: This starts empty and is pushed to below.
			firNum : 0,                                                    // What: Fired Number. Why: The fired count starts at zero. How: This is incremented per triggered row below.
			ideStr : conCurObj.id,                                         // What: Identifier String. Why: Each row needs a stable React key. How: This copies the conditional's own ID.
			lasStr : null,                                                 // What: Last String. Why: Nothing has fired yet. How: This is advanced to the latest fire date below.
			maxNum : conCurObj.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax, // What: Maximum Number. Why: An ease-mode conditional's own target band needs its max drift. How: This copies easeMax, defaulting to the pickers' default band, DEF_EAS_OBJ.
			minNum : conCurObj.easeMin ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin, // What: Minimum Number. Why: An ease-mode conditional's own target band needs its min drift. How: This copies easeMin, defaulting to the pickers' default band, DEF_EAS_OBJ.
			modStr : conCurObj.mode,                                       // What: Mode String. Why: The row's own mode tag and target both read the mode. How: This copies the conditional's own mode.
			namStr : conCurObj.name,                                       // What: Name String. Why: Every row needs a visible name. How: This copies the conditional's own name.
			oddNum : conCurObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM,         // What: Odds Number. Why: A weighted or dynamic conditional's own target shows its trigger odds. How: This copies oddsPct, defaulting to CON_NAM_OBJ.DEF_ODD_NUM.
			totNum : 0                                                     // What: Total Number. Why: The evaluated-cycle count starts at zero. How: This is incremented per ranged row below.


		} );


	}



	for ( const rowCurObj of ranRowArr ) { // What: Trigger History Accumulation Loop. Why: Every ranged log row needs to be folded into its own conditional's accumulator, including a since-deleted conditional with no live seed above. How: This looks up (or lazily creates, for a deleted conditional) the accumulator row, then increments its totals and fire history.


		let conRowObj = conAccMap.get( rowCurObj.condId ); // What: Conditional Row Object. Why: The accumulator for this specific row's own conditional might already exist (live) or might not (deleted). How: This looks it up by the row's own condId.


		if ( !conRowObj ) { // What: Deleted Conditional Lazy-Seed Check. Why: A trigger row can outlive the conditional it belonged to, since the log is append-only and never rewritten on delete. How: This creates a minimal accumulator, flagged deleted, using the row's own denormalized name/mode.


			conRowObj = { // What: Deleted Accumulator Assignment. Why: A deleted conditional still needs a row to fold its history into. How: This builds a zeroed accumulator from the log row's own denormalized fields.


				delBoo : true,                                    // What: Deleted Boolean. Why: This conditional no longer exists live. How: This flags the row deleted.
				firArr : [],                                      // What: Fire Array. Why: The average interval needs every fire date. How: This starts empty.
				firNum : 0,                                       // What: Fired Number. Why: The fired count starts at zero. How: This is incremented below.
				ideStr : rowCurObj.condId,                        // What: Identifier String. Why: Each row needs a stable React key. How: This copies the log row's own condId.
				lasStr : null,                                    // What: Last String. Why: Nothing has fired yet. How: This is advanced below.
				modStr : rowCurObj.mode,                          // What: Mode String. Why: The row still needs a mode tag. How: This copies the log row's own denormalized mode.
				namStr : rowCurObj.name || 'Deleted conditional', // What: Name String. Why: The row still needs a visible name. How: This copies the log row's own denormalized name, with a fallback.
				totNum : 0                                        // What: Total Number. Why: The evaluated-cycle count starts at zero. How: This is incremented below.


			};


			conAccMap.set( rowCurObj.condId, conRowObj ); // What: Deleted Accumulator Store. Why: Later rows for the same deleted conditional must reuse this accumulator. How: This stores it under the row's own condId.


		}



		conRowObj.totNum++; // What: Total Increment. Why: Every evaluated cycle, fired or not, counts toward the conditional's own total. How: This increments the accumulator's totNum field by one.


		if ( rowCurObj.triggered ) { // What: Triggered Branch. Why: Only a row where the conditional actually fired should count toward firNum/lasStr/firArr. How: This increments firNum, records the fire date, and advances lasStr when this row is more recent.


			conRowObj.firNum++; // What: Fired Increment. Why: This row actually fired. How: This increments the accumulator's firNum field by one.


			conRowObj.firArr.push( rowCurObj.date ); // What: Fire Date Push. Why: The average interval below needs every fire date. How: This appends the row's own date.


			if ( !conRowObj.lasStr || rowCurObj.date > conRowObj.lasStr ) conRowObj.lasStr = rowCurObj.date; // What: Last Fired Update. Why: Only a later fire date should replace the recorded one. How: This advances lasStr whenever this row is more recent.


		}


	}



	for ( const conRowObj of conAccMap.values() ) { // What: Rate And Interval Finalize Loop. Why: The average fire interval and fire-rate percentage can only be computed once every row has been folded in. How: This computes intNum from sorted firArr (when there are at least two), and ratNum as a simple fired/total percentage.


		if ( conRowObj.firArr.length >= 2 ) { // What: Interval Computable Check. Why: An average gap needs at least two fire dates to measure a gap between. How: This sorts the fire dates and averages the day-gaps between each consecutive pair.


			const sorDatArr = conRowObj.firArr.slice().sort(); // What: Sorted Date Array. Why: Consecutive-gap math requires the fire dates in chronological order. How: This is a plain string sort, safe since ISO dates sort lexicographically in date order.

			let gapSumNum = 0; // What: Gap Sum Number. Why: The running total of day-gaps needs an accumulator before the loop below can average it. How: This starts at zero and is added to by every consecutive pair.


			for ( let indCurNum = 1; indCurNum < sorDatArr.length; indCurNum++ ) gapSumNum += dayGapFun( new Date( sorDatArr[ indCurNum ] ), new Date( sorDatArr[ indCurNum - 1 ] ) ); // What: Gap Accumulation Loop. Why: Every consecutive pair of fire dates contributes one day-gap to the running average. How: This adds the unrounded days between the two dates to gapSumNum.



			conRowObj.intNum = Math.round( gapSumNum / ( sorDatArr.length - 1 ) ); // What: Interval Number Assignment. Why: The finished average needs to be stored back onto the accumulator for the breakdown list to read. How: This divides the summed gaps by the number of gaps (one fewer than the date count) and rounds to a whole day.


		}

		else conRowObj.intNum = null; // What: No Interval Case. Why: Fewer than two fire dates means there's no gap at all to average. How: This explicitly marks intNum as null rather than leaving it undefined.



		conRowObj.ratNum = conRowObj.totNum ? Math.round( ( conRowObj.firNum / conRowObj.totNum ) * 100 ) : null; // What: Rate Number Assignment. Why: The breakdown list's own default sort and display both need a plain fire-rate percentage. How: This divides firNum by totNum, guarding against a zero total, rounding to a whole percent.


	}

	// #endregion Accumulator Build



	// #region Output Ordering

	const outConArr = []; // What: Output Conditional Array. Why: The finished stats list live conditionals first in their own definition order, then the deleted ones. How: This starts empty and is filled below.


	for ( const conCurObj of conDefArr ) outConArr.push( conAccMap.get( conCurObj.id ) ); // What: Live Order Push Loop. Why: Live conditionals should list in the same order their own definitions are stored in. How: This looks each one back up by ID and appends it.



	for ( const conRowObj of conAccMap.values() ) if ( conRowObj.delBoo ) outConArr.push( conRowObj ); // What: Deleted Append Loop. Why: A deleted conditional's history should still surface, appended after every live one. How: This appends every accumulator flagged deleted.

	// #endregion Output Ordering



	return outConArr; // What: Conditional Stats Return. Why: This is the finished, per-conditional summary the headline numbers and breakdown list both read from. How: This returns the ordered array built above.


}

// #endregion conStaFun



type FreGapTyp = { calNum : number | null, couNum : number, eliNum : number | null }; // What: Frequency Gap Type. Why: An item's average pick gap is kept in two units beside its distinct pick-day count. How: This describes one entry freGapFun returns, with each average null until two pick days exist.

type SpeGapTyp = { calNum : number, eliNum : number }; // What: Spent Gap Type. Why: An ease-down item's average cycle is kept in calendar days and in picks. How: This describes one entry speGapFun returns.

// #region speGapFun

/**
 * speGapFun = Spent Gap Function
 *
 * @summary
 * Finds each ease-down item's completed cycles, runs of consecutive pick days
 * on one item that ended with the pool depleted, and averages their length in
 * picks and in calendar days. It returns an empty map unless the scope is an
 * ease-down picker.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param easDowBoo - Ease Down Boolean: Whether the scope is an ease-down
 *                    picker.
 * @param picRowArr - Pick Row Array: The active pick rows in scope.
 *
 * @returns A map of item ID to its average cycle length.
 * @see {@link outSpeMap}
 *
 * @example
 * ```ts
 * speGapFun(easDowBoo, picRowArr) // => spent map
 * ```
 *
*/

function speGapFun ( easDowBoo : boolean, picRowArr : PclRowTyp[] ) : Map< string, SpeGapTyp > {


	const outSpeMap = new Map(); // What: Output Spent Map. Why: The per-item spent results need a fresh accumulator to build up below. How: This starts empty and is filled below.



	if ( !easDowBoo ) return outSpeMap; // What: Ease Down Guard. Why: "Spent" only applies to an ease-down picker. How: This returns the still-empty map otherwise.



	// #region Day Info Build

	const dayInfMap = new Map(); // What: Day Info Map. Why: The run-detection loop below needs each date's own item and depleted-end flag, keyed for lookup. How: This maps each pick date to a small { ideStr, depBoo } record.


	for ( const rowCurObj of picRowArr ) dayInfMap.set( rowCurObj.date, { // What: Day Info Population Loop. Why: Every logged pick contributes its own date's item/depleted-end pair. How: This sets one entry per row, keyed by its own date.


		depBoo : !!rowCurObj.depletedEnd, // What: Depleted Boolean. Why: Run detection below ends a streak on the day the pool ran out. How: This coerces the row's own depletedEnd flag to a real boolean.
		ideStr : rowCurObj.itemId         // What: Identifier String. Why: Run detection below groups consecutive dates by the same item. How: This copies the row's own picked item ID.


	} );

	// #endregion Day Info Build



	// #region Run Detection

	const sorDatArr = [ ...dayInfMap.keys() ].sort();                              // What: Sorted Date Array. Why: Run detection below depends on walking the picker's own dates in chronological order. How: This spreads and sorts dayInfMap's own keys.
	const iteStkMap = new Map< string, { calNum : number, runNum : number }[] >(); // What: Item Streak Map. Why: Every completed depletion streak needs filing under its own item before it can be averaged. How: This starts empty and is filled by the run-walk loop below.

	let staIndNum = 0; // What: Start Index Number. Why: The run-walk loop below needs a cursor marking where the current same-item run began. How: This starts at 0 and advances past each completed run.


	while ( staIndNum < sorDatArr.length ) { // What: Run Walk Loop. Why: Every maximal run of consecutive same-item dates needs detecting, one at a time. How: This finds the run's own end index, then checks whether it ended depleted before recording it.


		const runIteStr = dayInfMap.get( sorDatArr[ staIndNum ] ).ideStr; // What: Run Item String. Why: A run is defined as consecutive dates belonging to the same item. How: This reads the item at the run's own starting date.

		let endIndNum = staIndNum; // What: End Index Number. Why: The inner loop below needs a cursor to advance while the same item continues. How: This starts at the run's own start and advances below.


		while ( endIndNum + 1 < sorDatArr.length && dayInfMap.get( sorDatArr[ endIndNum + 1 ] ).ideStr === runIteStr ) endIndNum++; // What: Run Extension Loop. Why: The run continues for as long as the next date's own item still matches. How: This advances endIndNum while the next date belongs to the same item.



		if ( dayInfMap.get( sorDatArr[ endIndNum ] ).depBoo ) { // What: Completed Cycle Check. Why: Only a run that actually ended in depletion (not an abandoned re-roll/inactive/manual switch) counts toward this average. How: This checks the run's own final date for its depletedEnd flag.


			const runCouNum = endIndNum - staIndNum + 1;                                                                             // What: Run Count Number. Why: The eligible-unit average needs the run's own length in picks. How: This is the inclusive distance between the run's start and end indices.
			const calDayNum = Math.round( dayGapFun( new Date( sorDatArr[ endIndNum ] ), new Date( sorDatArr[ staIndNum ] ) ) ) + 1; // What: Calendar Day Number. Why: The calendar-unit average needs the run's own wall-clock span, inclusive of both endpoints. How: This rounds the days between the two dates, then adds 1 to make it inclusive.


			if ( !iteStkMap.has( runIteStr ) ) iteStkMap.set( runIteStr, [] ); // What: Lazy Array Guard. Why: An item's own streak array must exist before a completed streak can be pushed onto it. How: This seeds an empty array the first time this item's ID completes a streak.



			iteStkMap.get( runIteStr )!.push( { calNum : calDayNum, runNum : runCouNum } ); // What: Streak Push. Why: This is the actual filing of the completed streak's own two measurements under its own item. How: This appends the { calNum, runNum } pair. // What: Non-Null Note. Why: The lazy check just above creates this item's array before anything is pushed. How: The ! tells TypeScript the get returns it.


		}



		staIndNum = endIndNum + 1; // What: Start Index Advance. Why: The outer loop must continue searching from right after the run just processed. How: This moves staIndNum past the run's own end index.


	}

	// #endregion Run Detection



	for ( const [ iteIdeStr, stkRunArr ] of iteStkMap ) { // What: Per-Item Average Loop. Why: Every item with at least one completed streak needs its own averaged eligible and calendar values. How: This averages every recorded streak's own runNum and calNum fields.


		if ( !stkRunArr.length ) continue; // What: Empty Guard. Why: An item that never appears in iteStkMap already has no entry, but this guards a theoretical empty array too. How: This skips straight to the next item.



		outSpeMap.set( iteIdeStr, { // What: Item Spent Store. Why: The "Spent" metric needs both unit averages per item. How: This averages every streak's own calNum/runNum field.


			calNum : stkRunArr.reduce( ( sumRunNum, stkRunObj ) => sumRunNum + stkRunObj.calNum, 0 ) / stkRunArr.length, // What: Calendar Number. Why: The calendar-mode "Spent" value is the average wall-clock span. How: This averages every streak's own calNum.
			eliNum : stkRunArr.reduce( ( sumRunNum, stkRunObj ) => sumRunNum + stkRunObj.runNum, 0 ) / stkRunArr.length  // What: Eligible Number. Why: The eligible-mode "Spent" value is the average run length. How: This averages every streak's own runNum.


		} );


	}



	return outSpeMap; // What: Spent Gap Return. Why: This is the finished per-item spent map the "Spent" metric reads from. How: This returns the map built above.


}

// #endregion speGapFun



// #region vacCheFun

/**
 * vacCheFun = Vacation Check Function
 *
 * @summary
 * Groups the vacation log by item and sorts each item's events by date, then
 * returns two functions that replay them: whether an item was inactive on a
 * given day, and whether it was deactivated after a given day.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param vacLogArr - Vacation Log Array: The logged vacation toggles, or
 *                    nothing.
 *
 * @returns The two replay functions.
 *
 * @example
 * ```ts
 * vacCheFun(vacLogArr) // => { inaDayFun, retAftFun }
 * ```
 *
*/

function vacCheFun ( vacLogArr : VclRowTyp[] | undefined ) : VacCheTyp {


	// #region Event Grouping

	const iteEveMap = new Map< string, VclRowTyp[] >(); // What: Item Event Map. Why: Each item's own vacation-toggle history needs to be grouped before it can be replayed. How: This starts empty and is filled by the loop below.


	for ( const rowCurObj of ( vacLogArr || [] ) ) { // What: Vacation Row Grouping Loop. Why: Every logged toggle event needs filing under its own item. How: This appends each row to that item's own array, lazily creating it on first use.


		if ( !iteEveMap.has( rowCurObj.itemId ) ) iteEveMap.set( rowCurObj.itemId, [] ); // What: Lazy Array Check. Why: An item's own event array must exist before rows can be pushed onto it. How: This seeds an empty array the first time an item's ID is seen.



		iteEveMap.get( rowCurObj.itemId )!.push( rowCurObj ); // What: Event Push. Why: This is the actual filing of the row under its own item. How: This appends rowCurObj to that item's own array. // What: Non-Null Note. Why: The lazy check just above creates this item's array before anything is pushed. How: The ! tells TypeScript the get returns it.


	}



	for ( const iteEveArr of iteEveMap.values() ) iteEveArr.sort( ( eveOneObj, eveTwoObj ) => ( eveOneObj.date < eveTwoObj.date ? -1 : 1 ) ); // What: Chronological Sort Loop. Why: The replay functions below assume each item's own events are in chronological order. How: This sorts every item's own array by its own date field.

	// #endregion Event Grouping



	// #region Replay Functions

	const inaDayFun = ( iteIdeStr : string, dayIsoStr : string ) => { // What: Inactive Day Function. Why: Several metrics need to ask "was this item inactive on this specific day", replayed from its own toggle history. How: This walks the item's own sorted events up through dayIsoStr, remembering the most recent on/off state.


		const iteEveArr = iteEveMap.get( iteIdeStr ); // What: Item Event Array. Why: An item with no vacation history at all has nothing to replay. How: This looks up the item's own event array, which may be undefined.


		if ( !iteEveArr ) return false; // What: No History Guard. Why: An item that's never toggled vacation at all was never inactive. How: This returns false immediately when there's no event array for it.



		let inaStaBoo = false; // What: Inactive State Boolean. Why: The replay below needs a running "current state" to update as it walks forward. How: This starts false (active) and is overwritten by each event up to dayIsoStr.


		for ( const eveCurObj of iteEveArr ) { // What: Replay Walk Loop. Why: Only events on or before the asked-about day should affect the answer. How: This keeps overwriting inaStaBoo while an event's own date qualifies, stopping at the first one that doesn't.


			if ( eveCurObj.date <= dayIsoStr ) inaStaBoo = eveCurObj.on; // What: Qualifying Event Branch. Why: An event on or before dayIsoStr is the most recent state known as of that day. How: This overwrites inaStaBoo with eveCurObj's own on value.

			else break; // What: Future Event Stop. Why: Once an event is found still in the future relative to dayIsoStr, every later event (iteEveArr is chronological) is too. How: This breaks out of the loop immediately.


		}



		return inaStaBoo; // What: Inactive Day Return. Why: This is the replayed inactive/active state as of dayIsoStr. How: This returns the final inaStaBoo value after the walk above.


	};



	const retAftFun = ( iteIdeStr : string, dayIsoStr : string ) => { // What: Return After Function. Why: The "was inactive" label needs to know whether an item was deactivated after a specific day, which for a now-active item means it has since returned. How: This checks the item's own event array for any later event flagged on, a deactivation.


		const iteEveArr = iteEveMap.get( iteIdeStr ); // What: Item Event Array. Why: An item with no vacation history at all can't have a later transition either. How: This looks up the item's own event array, which may be undefined.



		return !!iteEveArr && iteEveArr.some( ( eveCurObj ) => eveCurObj.on && eveCurObj.date > dayIsoStr ); // What: Return After Return. Why: This answers whether a later deactivation event exists at all. How: This checks for any event flagged on whose own date is after dayIsoStr.


	};

	// #endregion Replay Functions



	return { // What: Vacation Check Return. Why: The two replay functions travel together, closing over the same grouped and sorted event data. How: This returns the small two-function API object.


		inaDayFun : inaDayFun, // What: Inactive Day Function. Why: Metrics ask whether an item was inactive on a given day. How: This exposes inaDayFun under its own name.
		retAftFun : retAftFun  // What: Return After Function. Why: The "was inactive" tag asks whether an item was deactivated after a given day. How: This exposes retAftFun under its own name.


	};


}

// #endregion vacCheFun

// #endregion Helpers



// #region Exports

const STA_NAM_OBJ = { // What: Stats Namespace Object. Why: This file's derivations are reached through one namespace object rather than several individual named exports. How: This maps each helper another file uses onto an external property name matching it exactly.


	conStaFun : conStaFun, // What: Conditional Stats Function. Why: The tab builds its per-conditional summary rows by this exact name. How: This exports conStaFun under its own matching name.
	freGapFun : freGapFun, // What: Frequency Gap Function. Why: The tab builds each item's average pick gaps by this exact name. How: This exports freGapFun under its own matching name.
	isaRanFun : isaRanFun, // What: Is-A Range Function. Why: The tab filters its own rows by the same range test. How: This exports isaRanFun under its own matching name.
	speGapFun : speGapFun, // What: Spent Gap Function. Why: The tab builds each ease-down item's average cycle lengths by this exact name. How: This exports speGapFun under its own matching name.
	vacCheFun : vacCheFun  // What: Vacation Check Function. Why: The tab replays each item's vacation toggles by this exact name. How: This exports vacCheFun under its own matching name.


};



export { STA_NAM_OBJ }; // What: Named Export. Why: The namespace object carries this file's derivations. How: This exports STA_NAM_OBJ by name at the very end of the file.

// #endregion Exports


