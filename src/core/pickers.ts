


// #region Imports

import { CAD_NAM_OBJ } from './cadence.ts'; // What: Cadence Namespace Object. Why: A day range reads in its picker's own cadence unit. How: This resolves the cadence and words the unit.


import type { CadFieTyp } from './cadence.ts';    // What: Cadence Fields Type. Why: A range label reads a picker's cadence fields. How: This types ranLabFun's picker.
import type { IteRcdTyp } from './data-model.ts'; // What: Item Record Type. Why: Every picking function reads saved items. How: This types each item parameter and the picked result.
import type { PicRcdTyp } from './data-model.ts'; // What: Picker Record Type. Why: A pick runs against one saved picker's mode and settings. How: This types the picker parameter and its patch.
import type { TodEntTyp } from './data-model.ts'; // What: Today Entry Type. Why: The visible-entry filter reads Today's entries. How: This types its parameter and result.

// #endregion Imports



/**
 * pickers.ts = Pickers
 *
 * @summary
 * Picker selection algorithms. Each mode-specific branch inside picIteFun
 * runs against a snapshot of items and returns one common shape:
 * { picObj: item|null, updArr: [{id, value}], cycArr: [item, item, ...],
 * depBoo, patObj }. `updArr` is the list of items whose own value (and
 * sometimes weight/chargeStep) changed as a side effect of this one pick
 * (drift, reset, decay, fairness bookkeeping). `cycArr` is the pool the
 * cycle animation flashes through before settling on `picObj`.
 *
 * The entries of `updArr` (an item's `id` with whichever of `value`, `weight`,
 * and `chargeStep` changed) keep the saved field names, since consumers store
 * the array unmapped as an entry's pending updates and renaming those fields
 * would break any already-saved pending entry.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type PicUpdTyp = { chargeStep? : number, id : string, value? : number, weight? : number }; // What: Pick Update Type. Why: A pick can change other items' charge, weight, or step as a side effect. How: This describes one item's change, keyed by the saved field names, since the update is saved as is into a pending Today entry.

type PicResTyp = { // What: Pick Result Type. Why: Every mode's branch hands back the same shape. How: This describes what picIteFun returns.


	cycArr  : IteRcdTyp[];          // What: Cycle Array. Why: The pick animation flashes through the eligible pool. How: This lists it.
	depBoo? : boolean;              // What: Depleted Boolean. Why: An Ease Down streak can run out on this pick. How: This is true when it did, Ease Down only.
	patObj? : Partial< PicRcdTyp >; // What: Patch Object. Why: Ease Down tracks its active item on the picker. How: This holds that picker update, Ease Down only.
	picObj  : IteRcdTyp | null;     // What: Picked Object. Why: The caller shows and saves the picked item. How: This is that item, or null when nothing was eligible.
	updArr  : PicUpdTyp[];          // What: Update Array. Why: A pick's side effects land on other items too. How: This lists every item change it caused.


};

// #endregion Types



// #region Constants

const DEF_EAS_OBJ = { easeMax : 14, easeMin : 7 }; // What: Default Ease Object. Why: A brand new picker with no items yet (or an ease-mode switch before any item has its own band) needs some flat drift band to fall back to. How: Its two ends are the band an item falls back to when neither the item nor its picker's items set one.



const DEF_WEI_NUM = 1; // What: Default Weight Number. Why: A record with no weight of its own counts as weight 1. How: The weight reads that allow for a missing weight fall back to this.



const EAS_TOL_NUM = 0.5; // What: Ease Tolerance Number. Why: A threshold/N charge step (100/3, say) can land a hair under thrValNum on the very cycle it was planned to become eligible, so eligibility allows this much slack, and an Ease Down item within it of 0 counts as depleted. How: easEliFun below takes it off the threshold, and the depletion checks compare a remaining charge against it.



const MIN_ITE_NUM = 2; // What: Minimum Item Number. Why: A picker needs at least 2 items for a pick to be a real choice, and every reader must agree. How: Creating, saving, and deleting items check the pool against this.



const OTH_GRO_STR = 'Other'; // What: Other Group String. Why: A picker with no group files under one catch-all group, and that name is kept in one place. How: This is the group name read wherever a picker's own group is missing.



const PIC_EAS_OBJ = { easeMax : 20, easeMin : 10 }; // What: Picker Ease Object. Why: A new picker without its own drift band takes this wider one, apart from the per-item band in DEF_EAS_OBJ. How: A new picker without its own band takes its two ends.



const THR_VAL_NUM = 100; // What: Threshold Value Number. Why: The ease drift/day conversions and full-charge checks share this one fixed ceiling value. How: This is divided by an item's own easeMin/easeMax to get a day count, and compared against an item's own charge value.



const WEI_FLO_NUM = 0.0001; // What: Weight Floor Number. Why: A literal 0 weight still needs a sliver of a chance in a weighted draw. How: The weighted and dynamic draws raise each weight to at least this.

// #endregion Constants



// #region Helpers

// #region Name Normalization

// #region groNamFun

/**
 * groNamFun = Group Names Function
 *
 * @summary
 * Lists each group name the pickers use, once, optionally leaving one name
 * out, for the collision checks a group rename runs.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picRcdArr - Picker Record Array: The pickers to read groups from.
 * @param excGroStr - Excluded Group String: A name to leave out, such as the
 *                    group being renamed.
 *
 * @returns The distinct group names, in the pickers' order.
 *
 * @example
 * ```ts
 * groNamFun(picRcdArr, 'Chores') // => ['Meals', 'Errands']
 * ```
 *
*/

function groNamFun ( picRcdArr : PicRcdTyp[], excGroStr? : string ) : string[] {


	const groSeeSet = new Set( picRcdArr.filter( ( curPicObj ) => curPicObj.group && curPicObj.group !== excGroStr ).map( ( curPicObj ) => curPicObj.group ) ); // What: Group Seen Set. Why: Each name is wanted once. How: This collects the matching pickers' group fields in a Set.



	return [ ...groSeeSet ]; // What: Group Names Return. Why: The callers need an array they can search and add to. How: This spreads groSeeSet.


}

// #endregion groNamFun



// #region titCasFun

/**
 * titCasFun = Title Case Function
 *
 * @summary
 * Tidies a user-typed container-style name: collapses any separator run
 * (dashes, underscores, extra spaces) down to a single space, trims the
 * ends, then Title Cases every word. Any run of characters other than
 * ASCII letters, digits, apostrophes, and ampersands becomes a single
 * space, so "wind_down", "WIND-DOWN!", and "wind  down" all normalize to
 * "Wind Down", while "mom's chores" and "food & drink" keep their apostrophe
 * and ampersand as "Mom's Chores" and "Food & Drink". Shared by the group,
 * picker, and conditional name normalizers below, since all three are
 * short, container-type names that want the exact same tidy-up.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rawNamStr - Raw Name String: The raw, possibly messy, user-typed name
 *                    to tidy, or undefined when none was given.
 *
 * @returns The tidied, Title Cased name, or an empty string when rawNamStr had
 *          nothing but separator characters.
 *
 * @example
 * ```ts
 * titCasFun(rawNamStr) // => tidied, Title Cased name
 * ```
 *
*/

function titCasFun ( rawNamStr : string | undefined ) : string {


	const cleNamStr = String( rawNamStr || '' ).replace( /[^a-z0-9'’&]+/gi, ' ' ).trim().replace( /\s+/g, ' ' ); // What: Cleaned Name String. Why: A messy user-typed name needs every separator run collapsed to plain single spacing before it can be split into words. How: This coerces rawNamStr to a string, turns every run of characters other than ASCII letters, digits, apostrophes, and ampersands into one space, trims the ends, then collapses any remaining space run to one.


	if ( !cleNamStr ) return ''; // What: No Cleaned Name Guard. Why: An input made only of separator characters has nothing left to Title Case. How: This returns an empty string early when cleNamStr came out empty.



	return cleNamStr.split( ' ' ).map( ( curWorStr ) => curWorStr.charAt( 0 ).toUpperCase() + curWorStr.slice( 1 ).toLowerCase() ).join( ' ' ); // What: Title Cased Name Return. Why: The caller needs every word capitalized, not just the cleaned-up spacing. How: This splits cleNamStr on its spaces, upper-cases each word's own first letter while lower-casing the rest, then rejoins the words with single spaces.


}

// #endregion titCasFun



// #region norConFun

/**
 * norConFun = Normalize Conditional Function
 *
 * @summary
 * Title Cases a user-typed conditional name via {@link titCasFun}, the
 * same tidy-up {@link norPicFun} applies. Collision handling
 * (reusing an existing conditional on an exact case-insensitive match) is
 * left to the call site, mirroring how {@link norGroFun}'s own
 * reuse step works for groups.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rawNamStr - Raw Name String: The raw, possibly messy, user-typed
 *                    conditional name, or undefined when none was given.
 *
 * @returns The tidied, Title Cased conditional name, or an empty string when
 *          rawNamStr had nothing but separator characters.
 *
 * @example
 * ```ts
 * norConFun(rawNamStr) // => tidied conditional name
 * ```
 *
*/

function norConFun ( rawNamStr : string | undefined ) : string { return titCasFun( rawNamStr ); } // What: Normalize Conditional Body. Why: A conditional name only ever needs the shared Title Case tidy-up; collision reuse happens at the call site instead. How: This is a thin wrapper straight over titCasFun.

// #endregion norConFun



// #region norGroFun

/**
 * norGroFun = Normalize Group Function
 *
 * @summary
 * Title Cases a user-typed group name via {@link titCasFun}, then, if it
 * case-insensitively matches a group that already exists, returns that
 * existing entry's own exact spelling instead of the freshly Title Cased
 * one, so a name matching an existing group never creates a near-duplicate
 * that only differs by casing.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rawNamStr - Raw Name String: The raw, possibly messy, user-typed
 *                    group name.
 * @param exiGroArr - Existing Group Array: The list of group names already in
 *                    use, checked case-insensitively for a match; anything
 *                    other than a real array (including undefined) skips this
 *                    check entirely.
 *
 * @returns The existing group's own exact spelling on a case-insensitive
 *          match, the freshly Title Cased name otherwise, or an empty string
 *          when rawNamStr had nothing but separator characters.
 * @see {@link hitGroStr}
 * @see {@link titNamStr}
 *
 * @example
 * ```ts
 * norGroFun(rawNamStr, exiGroArr) // => resolved group name
 * ```
 *
*/

function norGroFun ( rawNamStr : string, exiGroArr? : string[] ) : string {


	const titNamStr = titCasFun( rawNamStr ); // What: Titled Name String. Why: Every further step below needs the already Title Cased version of rawNamStr to compare and possibly return. How: This calls titCasFun once and reuses the result throughout.


	if ( !titNamStr ) return ''; // What: No Titled Name Guard. Why: An input made only of separator characters has no existing group worth matching against. How: This returns an empty string early when titNamStr came out empty.



	if ( Array.isArray( exiGroArr ) ) { // What: Existing Group Array Check. Why: The case-insensitive reuse lookup below only makes sense when a real array of existing names was actually given. How: This gates the lookup block so a missing or non-array exiGroArr just falls through to the plain Title Cased return.


		const hitGroStr = exiGroArr.find( ( curGroStr ) => curGroStr.toLowerCase() === titNamStr.toLowerCase() ); // What: Hit Group String. Why: An existing group whose name only differs from titNamStr by casing must be reused, not duplicated. How: This searches exiGroArr for the first entry whose lower-cased spelling matches titNamStr's own lower-cased spelling.


		if ( hitGroStr ) return hitGroStr; // What: Hit Group Guard. Why: The existing group's own exact spelling must win over the freshly Title Cased one. How: This returns hitGroStr early the moment a case-insensitive match is found.


	}



	return titNamStr; // What: Titled Name Return. Why: No existing group matched (or none was given to check against), so the freshly Title Cased name is the final result. How: This returns the same value computed by titCasFun above.


}

// #endregion norGroFun



// #region norPicFun

/**
 * norPicFun = Normalize Picker Function
 *
 * @summary
 * Title Cases a user-typed picker name via {@link titCasFun}. Unlike
 * {@link norGroFun}, this never reuses an existing spelling on a
 * case-insensitive match, since pickers are distinct entities; a
 * same-name collision is left to the store's own call site.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rawNamStr - Raw Name String: The raw, possibly messy, user-typed
 *                    picker name, or undefined when none was given.
 *
 * @returns The tidied, Title Cased picker name, or an empty string when
 *          rawNamStr had nothing but separator characters.
 *
 * @example
 * ```ts
 * norPicFun(rawNamStr) // => tidied picker name
 * ```
 *
*/

function norPicFun ( rawNamStr : string | undefined ) : string { return titCasFun( rawNamStr ); } // What: Normalize Picker Body. Why: A picker name only ever needs the shared Title Case tidy-up, with no collision-reuse step. How: This is a thin wrapper straight over titCasFun.

// #endregion norPicFun

// #endregion Name Normalization



// #region Item State

// #region allVacFun

/**
 * allVacFun = All Vacation Function
 *
 * @summary
 * Whether a list of items holds at least one item and every one of them is on
 * vacation, so an empty list doesn't count.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteLisArr - Item List Array: The items to check.
 *
 * @returns Whether every item of a non-empty list is on vacation.
 *
 * @example
 * ```ts
 * allVacFun(iteLisArr) // => true or false
 * ```
 *
*/

const allVacFun = ( iteLisArr : IteRcdTyp[] ) : boolean => iteLisArr.length > 0 && iteLisArr.every( ( curIteObj ) => curIteObj.vacation ); // What: All Vacation Function. Why: A picker counts as inactive only when it has items and each one is on vacation. How: This checks the length, then every item's vacation flag.

// #endregion allVacFun



// #region aveEasFun

/**
 * aveEasFun = Average Ease Function
 *
 * @summary
 * Computes a fallback easeMin/easeMax drift band for an ease-up/ease-down item
 * with no band of its own, by averaging the items already on the same picker
 * (each falling back to DEF_EAS_OBJ itself, so a single bare sibling can't
 * skew this into NaN), rather than keeping a separate per-picker default in
 * sync by hand. Its result is the band a freshly added item starts with,
 * and the fallback band picIteFun rolls from for an item with no band of its
 * own.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteAllArr - Item All Array: The items to average siblings from (only
 *                    entries matching picIdeStr are actually used).
 * @param picIdeStr - Picker Identifier String: The picker ID whose own items'
 *                    band should be averaged, or undefined for an unsaved
 *                    picker, which matches no items.
 *
 * @returns { easeMin, easeMax }, averaged from iteAllArr's own matching items,
 *          or a copy of DEF_EAS_OBJ when none exist at all.
 *
 * @example
 * ```ts
 * aveEasFun(iteAllArr, picIdeStr) // => { easeMin, easeMax }
 * ```
 *
*/

function aveEasFun ( iteAllArr : IteRcdTyp[], picIdeStr : string | undefined ) : Required< Pick< IteRcdTyp, 'easeMax' | 'easeMin' > > {


	const sibIteArr = ( iteAllArr || [] ).filter( ( curIteObj ) => curIteObj.pickerId === picIdeStr ); // What: Sibling Item Array. Why: Only this picker's own items should factor into its own averaged band. How: This filters iteAllArr down to items whose own pickerId matches picIdeStr.


	if ( !sibIteArr.length ) return { ...DEF_EAS_OBJ }; // What: No Sibling Guard. Why: A picker with no items yet at all has nothing real to average. How: This returns a fresh copy of DEF_EAS_OBJ early when sibIteArr came out empty.



	const aveKeyFun = ( curKeyStr : 'easeMax' | 'easeMin' ) => sibIteArr.reduce( ( sumValNum, curIteObj ) => sumValNum + ( curIteObj[ curKeyStr ] ?? DEF_EAS_OBJ[ curKeyStr ] ), 0 ) / sibIteArr.length; // What: Average Key Function. Why: Both easeMin and easeMax need the exact same averaging logic, just keyed differently. How: This sums curKeyStr across sibIteArr (each falling back to DEF_EAS_OBJ's own value when missing), divided by the sibling count.



	return { // What: Averaged Ease Return. Why: The caller needs a real, rounded, at-least-1 band, not a raw (possibly fractional or zero) average. How: This rounds and floors-at-1 both aveKeyFun results.


		easeMax : Math.max( 1, Math.round( aveKeyFun( 'easeMax' ) ) ), // What: Ease Maximum. Why: This is the averaged fastest end of the band. How: This rounds aveKeyFun's own easeMax average and floors it at 1.
		easeMin : Math.max( 1, Math.round( aveKeyFun( 'easeMin' ) ) )  // What: Ease Minimum. Why: This is the averaged slowest end of the band. How: This rounds aveKeyFun's own easeMin average and floors it at 1.


	};


}

// #endregion aveEasFun



// #region dayDriFun

/**
 * dayDriFun = Day Drift Function
 *
 * @summary
 * Converts a day count back into the per-day drift value an ease item
 * stores, the inverse of driDayFun. A count below 1 is treated as 1, and
 * the result isn't rounded, since it's a stored drift amount rather than a
 * displayed count.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayCouNum - Day Count Number: The number of days to convert.
 *
 * @returns The drift value that takes that many days to cross the threshold.
 *
 * @example
 * ```ts
 * dayDriFun(7) // => 14.285714285714286
 * ```
 *
*/

const dayDriFun = ( dayCouNum : number ) : number => THR_VAL_NUM / Math.max( 1, dayCouNum ); // What: Day Drift Function. Why: Writing a typed day count back onto an item or conditional needs it converted into the drift value easeMin and easeMax store. How: This divides THR_VAL_NUM by dayCouNum, floored at 1 day.

// #endregion dayDriFun



// #region claDriFun

/**
 * claDriFun = Clamp Drift Function
 *
 * @summary
 * Converts a typed day count into the per-day drift value an ease item
 * stores, after clamping the count to between 1 day and a ceiling the
 * caller names. The clamp keeps a stepper's typed count inside its own
 * range before dayDriFun inverts it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayCouNum - Day Count Number: The typed number of days.
 * @param maxDayNum - Maximum Day Number: The largest count the field
 *                    accepts.
 *
 * @returns The drift value for the clamped day count.
 *
 * @example
 * ```ts
 * claDriFun(200, 100) // => 1.0
 * ```
 *
*/

const claDriFun = ( dayCouNum : number, maxDayNum : number ) : number => dayDriFun( Math.max( 1, Math.min( maxDayNum, dayCouNum ) ) ); // What: Clamp Drift Function. Why: A stepper's typed day count must stay inside its own range before it becomes a stored drift. How: This clamps the count to between 1 and the ceiling, then converts it with dayDriFun.

// #endregion claDriFun



// #region driDayFun

/**
 * driDayFun = Drift Day Function
 *
 * @summary
 * Converts an ease drift value into the whole number of days it takes to cross
 * the threshold, at least 1, treating a missing or zero drift as 1. The
 * threshold is the picker's or conditional's own, defaulting to the shared
 * THR_VAL_NUM. Ease cadence is per item, since a fridge clean and a counter
 * wipe want different rhythms, so each item carries its own drift band
 * { easeMin, easeMax }, asked as two human questions: the soonest days (least
 * time before it can come up) and the latest days (most time before it must).
 * The engine rolls each item a target day count between threshold/easeMax
 * days, the soonest, and threshold/easeMin days, the latest, and moves it by a
 * fixed step across the threshold in that many cycles (see rolSteFun); the gap
 * between the two answers is the randomness. The drift values stay the source
 * of truth on each item, and dayDriFun is the inverse.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param driValNum - Drift Value Number: The drift value to convert, easeMax
 *                    for the soonest day or easeMin for the latest.
 * @param thrValNum - Threshold Value Number: The threshold the drift crosses,
 *                    defaulting to THR_VAL_NUM.
 *
 * @returns The day count, rounded and at least 1.
 *
 * @example
 * ```ts
 * driDayFun(14) // => 7
 * driDayFun(10, 50) // => 5
 * ```
 *
*/

const driDayFun = ( driValNum : number | undefined, thrValNum : number = THR_VAL_NUM ) : number => Math.max( 1, Math.round( thrValNum / ( driValNum || 1 ) ) ); // What: Drift Day Function. Why: A soonest or latest day count is the human face of an ease drift value. How: This divides thrValNum, THR_VAL_NUM by default, by driValNum (1 when missing or zero), rounds, and floors the result at 1 day.

// #endregion driDayFun



// #region eliPooFun

/**
 * eliPooFun = Eligible Pool Function
 *
 * @summary
 * Filters iteSouArr down to items not currently on vacation. Vacation is
 * a blanket per-item override that suppresses an item from every mode's
 * pool regardless of its own weight/value/threshold state.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteSouArr - Item Source Array: The items to filter.
 *
 * @returns A new array holding only iteSouArr's own non-vacationing items.
 *
 * @example
 * ```ts
 * eliPooFun(iteSouArr) // => non-vacationing items
 * ```
 *
*/

function eliPooFun ( iteSouArr : IteRcdTyp[] ) : IteRcdTyp[] { return iteSouArr.filter( ( curIteObj ) => !curIteObj.vacation ); } // What: Eligible Pool Body. Why: The caller needs only the items actually available to pick from right now. How: This keeps every item in iteSouArr whose own vacation field is falsy.

// #endregion eliPooFun



// #region isaEasFun

/**
 * isaEasFun = Is-An Ease Function
 *
 * @summary
 * Says whether a mode is one of the two ease modes, ease-up and ease-down,
 * which plan an item's charge between a soonest and a latest day count.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: A picker's or conditional's own mode.
 *
 * @returns Whether modKeyStr is an ease mode.
 *
 * @example
 * ```ts
 * isaEasFun('ease-up') // => true
 * ```
 *
*/

const isaEasFun = ( modKeyStr : string | undefined ) : boolean => modKeyStr === 'ease-up' || modKeyStr === 'ease-down'; // What: Is-An Ease Function. Why: The ease modes share fields and controls that no other mode has. How: This is true for ease-up and ease-down.

// #endregion isaEasFun



// #region isaProFun

/**
 * isaProFun = Is-A Probability Function
 *
 * @summary
 * Says whether a mode keeps no drifting value: random and weighted, the
 * probability family, rather than dynamic, ease-up, and ease-down.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: A picker's or conditional's own mode.
 *
 * @returns Whether modKeyStr is a probability mode.
 *
 * @example
 * ```ts
 * isaProFun('random') // => true
 * ```
 *
*/

const isaProFun = ( modKeyStr : string | undefined ) : boolean => modKeyStr === 'random' || modKeyStr === 'weighted'; // What: Is-A Probability Function. Why: The probability modes have no drift to show or advance. How: This is true for random and weighted.

// #endregion isaProFun



// #region isaWeiFun

/**
 * isaWeiFun = Is-A Weight Function
 *
 * @summary
 * Says whether a mode uses a weight the user sets: weighted and dynamic.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: A picker's or conditional's own mode.
 *
 * @returns Whether modKeyStr is a weighted mode.
 *
 * @example
 * ```ts
 * isaWeiFun('dynamic') // => true
 * ```
 *
*/

const isaWeiFun = ( modKeyStr : string | undefined ) : boolean => modKeyStr === 'weighted' || modKeyStr === 'dynamic'; // What: Is-A Weight Function. Why: Only these two modes have weights to show and edit. How: This is true for weighted and dynamic.

// #endregion isaWeiFun



// #region iteEasFun

/**
 * iteEasFun = Item Ease Function
 *
 * @summary
 * Resolves an ease-mode item's own drift band: each end is the item's own
 * value when it has one, otherwise the fallback band aveEasFun gave for its
 * picker, otherwise DEF_EAS_OBJ's. Each end resolves on its own, so an item
 * with only one end of its own still takes the other from the fallback.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteDatObj - Item Data Object: The item whose own band ends, where it
 *                    has them, win.
 * @param falEasObj - Fallback Ease Object: The band {@link aveEasFun} gave for
 *                    the item's picker, or null when the picker isn't an ease
 *                    mode.
 *
 * @returns { easeMax, easeMin }, the item's resolved band.
 *
 * @example
 * ```ts
 * iteEasFun(iteDatObj, falEasObj) // => { easeMax, easeMin }
 * ```
 *
*/

function iteEasFun ( iteDatObj : Partial< Pick< IteRcdTyp, 'easeMax' | 'easeMin' > >, falEasObj : Required< Pick< IteRcdTyp, 'easeMax' | 'easeMin' > > | null ) : Required< Pick< IteRcdTyp, 'easeMax' | 'easeMin' > > {


	return { // What: Item Ease Return. Why: The caller needs both ends of the band resolved the same way. How: This takes each end from the item, then falEasObj, then DEF_EAS_OBJ.


		easeMax : iteDatObj.easeMax ?? falEasObj?.easeMax ?? DEF_EAS_OBJ.easeMax, // What: Ease Maximum. Why: This is the item's upper drift bound. How: This reads iteDatObj's own easeMax, then falEasObj's, then DEF_EAS_OBJ's.
		easeMin : iteDatObj.easeMin ?? falEasObj?.easeMin ?? DEF_EAS_OBJ.easeMin  // What: Ease Minimum. Why: This is the item's lower drift bound. How: This reads iteDatObj's own easeMin, then falEasObj's, then DEF_EAS_OBJ's.


	};


}

// #endregion iteEasFun



// #region ranLabFun

/**
 * ranLabFun = Range Label Function
 *
 * @summary
 * Words an ease item's day range, such as "range 7–14 days", in the picker's
 * own cadence unit.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param sooDayNum - Soonest Day Number: The range's earliest count.
 * @param latDayNum - Latest Day Number: The range's latest count, which also
 *                    picks the unit word's plural.
 * @param picCadObj - Picker Cadence Object: The picker whose cadence names the
 *                    unit.
 *
 * @returns The range wording.
 *
 * @example
 * ```ts
 * ranLabFun(2, 10, picCadObj) // => 'range 2–10 weeks'
 * ```
 *
*/

function ranLabFun ( sooDayNum : number, latDayNum : number, picCadObj : CadFieTyp ) : string {


	const uniWorStr = CAD_NAM_OBJ.resCadFun( picCadObj ) !== 'daily' // What: Unit Word String. Why: A cadenced picker's band is counted in its own period unit rather than days. How: This asks CAD_NAM_OBJ.uniWorFun for latDayNum's own word, or falls back to the literal "days".
		? CAD_NAM_OBJ.uniWorFun( picCadObj.cadence, latDayNum ) // What: Cadenced Branch. Why: A cadenced picker's band is counted in its own period unit. How: This asks CAD_NAM_OBJ.uniWorFun for latDayNum's own word.
		: 'days';                                                // What: Daily Branch. Why: A daily picker's band is counted in plain days. How: This returns the literal "days".



	return `range ${ sooDayNum }–${ latDayNum } ${ uniWorStr }`; // What: Range Label Return. Why: The caller shows the finished range string. How: This joins the two counts with an en dash and the unit word.


}

// #endregion ranLabFun



// #region reaValFun

/**
 * reaValFun = Readiness Value Function
 *
 * @summary
 * Computes a readiness number, at most 1 for ease-up and dynamic, for one
 * item under its own picker's mode, meant as a visual progress indicator.
 * Modes with no meaningful readiness concept (random, weighted) return null.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteRcdObj - Item Record Object: The item to compute readiness for.
 * @param modKeyStr - Mode Key String: The item's own picker's mode.
 * @param thrValNum - Threshold Value Number: The item's own picker's
 *                    threshold, defaulting to THR_VAL_NUM to match the
 *                    other threshold defaults in this file.
 *
 * @returns A readiness number, at most 1 for ease-up and dynamic, or null when
 *          modKeyStr has no meaningful readiness concept.
 *
 * @example
 * ```ts
 * reaValFun(iteRcdObj, modKeyStr, thrValNum) // => readiness number or null
 * ```
 *
*/

function reaValFun ( iteRcdObj : IteRcdTyp, modKeyStr : string, thrValNum : number = THR_VAL_NUM ) : number | null {


	if ( modKeyStr === 'ease-up' ) return Math.min( 1, iteRcdObj.value / thrValNum ); // What: Ease Up Readiness Check. Why: Ease Up's own readiness is how close the item's value has charged toward thrValNum. How: This divides iteRcdObj's own value by thrValNum, capped at 1.



	if ( modKeyStr === 'ease-down' ) return Math.max( 0, iteRcdObj.value / thrValNum ); // What: Ease Down Readiness Check. Why: Ease Down's own readiness is how much charge the active item has left before depleting. How: This divides iteRcdObj's own value by thrValNum, floored at 0.



	if ( modKeyStr === 'dynamic' ) return Math.min( 1, iteRcdObj.value / 50 ); // What: Dynamic Readiness Check. Why: Dynamic's own drift value has no fixed threshold, so this uses a flat soft cap purely for visualization. How: This divides iteRcdObj's own value by a fixed 50, capped at 1.



	return null; // What: No Readiness Return. Why: Random and weighted modes have no meaningful readiness concept at all. How: This returns null for every mode not already handled above.


}

// #endregion reaValFun



// #region rolSteFun

/**
 * rolSteFun = Roll Step Function
 *
 * @summary
 * Plans a fresh fixed step for an Ease Up or Ease Down item: it rolls a
 * target cycle count uniformly in the item's own [soonest, latest] range,
 * read from its easeMax and easeMin (or the fallback band when it has none),
 * and returns the step that moves the item across the whole threshold in
 * exactly that many cycles, charging it up from 0 or decaying it down to 0.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curIteObj - Current Item Object: The item or conditional a plan is
 *                    rolled for.
 * @param thrValNum - Threshold Value Number: The item's own picker's
 *                    threshold.
 * @param falEasObj - Fallback Ease Object: The band an item with no easeMin or
 *                    easeMax of its own rolls from, from aveEasFun.
 *
 * @returns The fixed step, the threshold over the rolled cycle count.
 *
 * @example
 * ```ts
 * rolSteFun(curIteObj, thrValNum, falEasObj) // => 25
 * ```
 *
*/

const rolSteFun = ( curIteObj : Pick< IteRcdTyp, 'easeMax' | 'easeMin' >, thrValNum : number, falEasObj : Required< Pick< IteRcdTyp, 'easeMax' | 'easeMin' > > ) : number => { // What: Roll Step Function. Why: A freshly reset or freshly chosen item needs a brand new fixed step planned, uniformly across its own eligible cycle-count range. How: This rolls a target cycle count in [sooCycNum, latCycNum], then returns the fixed step that crosses thrValNum in exactly that many cycles.


	const sooCycNum = driDayFun( curIteObj.easeMax ?? falEasObj.easeMax, thrValNum );                        // What: Soonest Cycle Number. Why: This is the fewest cycles this item's own band allows. How: This calls driDayFun with the item's easeMax (or the fallback) and thrValNum, at least 1.
	const latCycNum = Math.max( sooCycNum, driDayFun( curIteObj.easeMin ?? falEasObj.easeMin, thrValNum ) ); // What: Latest Cycle Number. Why: This is the most cycles this item's own band allows. How: This divides thrValNum by the item's easeMin (or the fallback), never below sooCycNum.
	const tarCycNum = sooCycNum + Math.floor( Math.random() * ( latCycNum - sooCycNum + 1 ) );               // What: Target Cycle Number. Why: Every duration in [sooCycNum, latCycNum] should have equal odds of being this item's own plan. How: This rolls a whole number in that range.



	return thrValNum / tarCycNum; // What: Roll Step Return. Why: A fixed step of this size crosses the whole threshold in exactly tarCycNum cycles. How: This divides thrValNum by tarCycNum.


};

// #endregion rolSteFun



// #region getSteFun

/**
 * getSteFun = Get Step Function
 *
 * @summary
 * Returns the step an Ease Up or Ease Down item moves by this cycle: its own
 * persisted chargeStep while it's mid-plan, or a freshly rolled one from
 * rolSteFun for an item with none, such as a newly added one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curIteObj - Current Item Object: The item or conditional whose step
 *                    is needed.
 * @param thrValNum - Threshold Value Number: The item's own picker's
 *                    threshold, for a roll.
 * @param falEasObj - Fallback Ease Object: The band an item with no easeMin or
 *                    easeMax of its own rolls from, for a roll.
 *
 * @returns The item's kept or freshly rolled step.
 *
 * @example
 * ```ts
 * getSteFun(curIteObj, thrValNum, falEasObj) // => 25
 * ```
 *
*/

const getSteFun = ( curIteObj : Pick< IteRcdTyp, 'chargeStep' | 'easeMax' | 'easeMin' >, thrValNum : number, falEasObj : Required< Pick< IteRcdTyp, 'easeMax' | 'easeMin' > > ) : number => ( curIteObj.chargeStep && curIteObj.chargeStep > 0 ) ? curIteObj.chargeStep : rolSteFun( curIteObj, thrValNum, falEasObj ); // What: Get Step Function. Why: An item already mid-plan must keep moving by its own step, while an item with none, such as a newly added one, rolls one. How: This returns the persisted chargeStep when positive, else a fresh roll.

// #endregion getSteFun



// #region staValFun

/**
 * staValFun = Start Value Function
 *
 * @summary
 * The value a brand new item or conditional starts from: Ease Down starts
 * fully charged at its threshold, and every other mode starts at the given
 * value.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: The picker's or conditional's mode.
 * @param thrValNum - Threshold Value Number: The full charge.
 * @param othValNum - Other Value Number: The start for every other mode,
 *                    0 by default.
 *
 * @returns The starting value.
 *
 * @example
 * ```ts
 * staValFun('ease-down', 100) // => 100
 * ```
 *
*/

const staValFun = ( modKeyStr : string | undefined, thrValNum : number, othValNum : number = 0 ) : number => modKeyStr === 'ease-down' ? thrValNum : othValNum; // What: Start Value Function. Why: A new record's starting charge depends on its mode in one way everywhere. How: This returns thrValNum for ease-down, else othValNum.

// #endregion staValFun



// #region sufEasFun

/**
 * sufEasFun = Suffix Ease Function
 *
 * @summary
 * The ease values an item's range suffix reads: the item's own, else its
 * picker's, else 1.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteRcdObj - Item Record Object: The item whose own values win.
 * @param picRcdObj - Picker Record Object: The item's picker, or a draft of
 *                    one.
 *
 * @returns { easMaxNum, easMinNum }, the resolved values.
 *
 * @example
 * ```ts
 * sufEasFun(iteRcdObj, picRcdObj) // => { easMaxNum : 20, easMinNum : 10 }
 * ```
 *
*/

function sufEasFun ( iteRcdObj : Partial< Pick< IteRcdTyp, 'easeMax' | 'easeMin' > >, picRcdObj : Partial< Pick< PicRcdTyp, 'easeMax' | 'easeMin' > > ) : { easMaxNum : number, easMinNum : number } {


	return { // What: Suffix Ease Return. Why: The range needs both ends resolved the same way. How: This takes each end from the item, then the picker, then 1.


		easMaxNum : iteRcdObj.easeMax ?? picRcdObj.easeMax ?? 1, // What: Ease Maximum Number. Why: This end gives the soonest day. How: This reads the item's easeMax, then the picker's, then 1.
		easMinNum : iteRcdObj.easeMin ?? picRcdObj.easeMin ?? 1  // What: Ease Minimum Number. Why: This end gives the latest day. How: This reads the item's easeMin, then the picker's, then 1.


	};


}

// #endregion sufEasFun



// #region thrValFun

/**
 * thrValFun = Threshold Value Function
 *
 * @summary
 * The charge ceiling a picker or conditional works to, its own threshold when
 * it has one and the shared THR_VAL_NUM otherwise. It keeps the default in
 * one place.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param thrValNum - Threshold Value Number: The record's own threshold, or
 *                    null or undefined for none.
 *
 * @returns The threshold, or THR_VAL_NUM when none is set.
 *
 * @example
 * ```ts
 * thrValFun(undefined) // => 100
 * ```
 *
*/

const thrValFun = ( thrValNum : number | null | undefined ) : number => thrValNum ?? THR_VAL_NUM; // What: Threshold Value Function. Why: A record with no threshold of its own charges toward the shared ceiling, and the pick and conditional calculations need that same default. How: This returns thrValNum, falling back to THR_VAL_NUM.

// #endregion thrValFun



// #region easEliFun

/**
 * easEliFun = Ease Eligible Function
 *
 * @summary
 * Whether an ease-mode item has charged up to its picker's threshold, within
 * EAS_TOL_NUM's tolerance, so a fixed threshold/N step that lands a hair under
 * the threshold still counts. This is the one tolerance-aware eligibility
 * check for ease-up items.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteRcdObj - Item Record Object: The item to check; a missing value
 *                    counts as 0.
 * @param thrValNum - Threshold Value Number: The picker's own threshold,
 *                    treated as THR_VAL_NUM when missing.
 *
 * @returns Whether the item is eligible to be picked.
 *
 * @example
 * ```ts
 * easEliFun(iteRcdObj, thrValNum) // => true or false
 * ```
 *
*/

const easEliFun = ( iteRcdObj : IteRcdTyp, thrValNum : number ) : boolean => ( iteRcdObj.value ?? 0 ) >= ( thrValFun( thrValNum ) - EAS_TOL_NUM ); // What: Ease Eligible Function. Why: Comparing an item's own value against its threshold directly (with no tolerance) would miss an item sitting a hair under it, such as one at 99.7. How: This treats iteRcdObj as eligible once its own value reaches thrValNum minus EAS_TOL_NUM, with thrValNum defaulted by thrValFun when missing.

// #endregion easEliFun



// #region modEliFun

/**
 * modEliFun = Mode Eligible Function
 *
 * @summary
 * Whether an item could be picked right now under its own picker's mode,
 * independent of whether the item is active. Ease-up defers to
 * easEliFun's threshold check, ease-down needs any charge left, and every
 * other mode (or a missing picker) is always eligible.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param iteRcdObj - Item Record Object: The item to check.
 * @param picRcdObj - Picker Record Object: The picker the item belongs to.
 *
 * @returns Whether the item is eligible under its picker's mode.
 *
 * @example
 * ```ts
 * modEliFun(iteRcdObj, picRcdObj) // => true or false
 * ```
 *
*/

const modEliFun = ( iteRcdObj : IteRcdTyp, picRcdObj : PicRcdTyp | null | undefined ) : boolean => { // What: Mode Eligible Function. Why: Some callers need to know whether an item could be picked right now under its own picker's mode, independent of whether the item is active/inactive. How: This branches on picRcdObj's own mode, delegating Ease Up to easEliFun, checking Ease Down for any charge left, and treating every other mode as eligible.


	if ( !picRcdObj ) return true; // What: No Picker Guard. Why: With no picker to check a mode against, nothing can be ruled ineligible. How: This returns true early when picRcdObj is missing.



	if ( picRcdObj.mode === 'ease-up' ) return easEliFun( iteRcdObj, picRcdObj.threshold ); // What: Ease Up Mode Check. Why: Ease Up's own eligibility is exactly easEliFun's own tolerance-aware threshold check. How: This delegates straight to easEliFun.



	if ( picRcdObj.mode === 'ease-down' ) return ( iteRcdObj.value ?? 0 ) > 0; // What: Ease Down Mode Check. Why: Ease Down's own eligibility is simply having any charge left at all. How: This checks iteRcdObj's own value against 0 directly.



	return true; // What: Default Mode Return. Why: Random, weighted, and dynamic modes have no additional eligibility rule beyond already being in the pool. How: This returns true for every mode not already handled above.


};

// #endregion modEliFun



// #region weiLabFun

/**
 * weiLabFun = Weight Label Function
 *
 * @summary
 * Words an item's own weight, such as "weight 3", counting a missing one as
 * DEF_WEI_NUM.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param weiValNum - Weight Value Number: The item's weight, if it has one.
 *
 * @returns The weight wording.
 *
 * @example
 * ```ts
 * weiLabFun(undefined) // => 'weight 1'
 * ```
 *
*/

const weiLabFun = ( weiValNum : number | undefined ) : string => `weight ${ weiValNum ?? DEF_WEI_NUM }`; // What: Weight Label Function. Why: The Stats tab and the Day Log word an item's weight the same way. How: This prefixes "weight" to the weight, or to DEF_WEI_NUM when it has none.

// #endregion weiLabFun

// #endregion Item State



// #region Pick Draw

// #region decStrFun

/**
 * decStrFun = Decay Streak Function
 *
 * @summary
 * Decays an Ease Down streak item by one step, never below 0. An item within
 * EAS_TOL_NUM of 0 counts as depleted and recharges to the threshold.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param basValNum - Base Value Number: The charge the step is taken from.
 * @param decValNum - Decay Value Number: The step to take off.
 * @param thrValNum - Threshold Value Number: The full charge a depleted item
 *                    recharges to.
 *
 * @returns { depEndBoo, stoValNum }, whether the item is depleted and the
 *          charge to store.
 *
 * @example
 * ```ts
 * decStrFun(25, 25, 100) // => { depEndBoo : true, stoValNum : 100 }
 * ```
 *
*/

function decStrFun ( basValNum : number, decValNum : number, thrValNum : number ) : { depEndBoo : boolean, stoValNum : number } {


	const newValNum = Math.max( 0, basValNum - decValNum ); // What: New Value Number. Why: A remaining charge must never go negative. How: This subtracts decValNum from basValNum, floored at 0.
	const depEndBoo = newValNum <= EAS_TOL_NUM;             // What: Depleted End Boolean. Why: A half-unit tolerance matches easEliFun's own, so a step that lands a hair under 0 still counts as fully depleted this cycle. How: This checks newValNum against EAS_TOL_NUM rather than a strict 0.



	return { depEndBoo, stoValNum : depEndBoo ? thrValNum : newValNum }; // What: Decay Streak Return. Why: A depleted item recharges to full instead of sitting at 0. How: This returns the flag and the charge to store.


}

// #endregion decStrFun



// #region forIteFun

/**
 * forIteFun = Forced Item Function
 *
 * @summary
 * Finds the item a manual send forced, searching the whole pool given, or
 * returns undefined when no item was forced or the forced one isn't there,
 * so a caller can fall back to its own draw with ||.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param itePooArr - Item Pool Array: The pool of items to search.
 * @param forIdeStr - Force Identifier String: The forced item's ID, if any.
 *
 * @returns The forced item, or undefined.
 *
 * @example
 * ```ts
 * forIteFun(itePooArr, forIdeStr) // => forced item or undefined
 * ```
 *
*/

const forIteFun = ( itePooArr : IteRcdTyp[], forIdeStr : string | undefined ) : IteRcdTyp | undefined => forIdeStr ? itePooArr.find( ( curIteObj ) => curIteObj.id === forIdeStr ) : undefined; // What: Forced Item Function. Why: Every mode lets a manual send's forced item win outright over its own draw. How: This looks forIdeStr up in itePooArr when one was given.

// #endregion forIteFun



// #region weiPicFun

/**
 * weiPicFun = Weighted Pick Function
 *
 * @summary
 * Picks one item from itePooArr via a weighted-random roulette-wheel
 * draw: every item's own weight (computed by weiGetFun) becomes a band on
 * a number line from 0 up to the total weight, a single random point on
 * that line is rolled, and whichever band it lands in wins. Falls back to
 * a plain uniform-random pick across itePooArr when every weight is 0 or
 * the total is otherwise non-positive, so a degenerate all-zero-weight
 * pool still produces a pick instead of always returning null.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param itePooArr - Item Pool Array: The pool of items to pick from.
 * @param weiGetFun - Weight Get Function: A function called once per item in
 *                    itePooArr, returning that item's own weight for this
 *                    draw.
 *
 * @returns The item this draw picked, or null when itePooArr is empty.
 *
 * @example
 * ```ts
 * weiPicFun(itePooArr, weiGetFun) // => picked item or null
 * ```
 *
*/

function weiPicFun ( itePooArr : IteRcdTyp[], weiGetFun : ( iteRcdObj : IteRcdTyp ) => number ) : IteRcdTyp | null {


	// #region Weight Totals

	const weiValArr = itePooArr.map( weiGetFun );                                               // What: Weight Value Array. Why: The roulette-wheel draw below needs every item's own weight resolved up front, not recomputed on each loop iteration. How: This calls weiGetFun once per item in itePooArr.
	const totWeiNum = weiValArr.reduce( ( accValNum, curValNum ) => accValNum + curValNum, 0 ); // What: Total Weight Number. Why: The roulette wheel's own full number line spans exactly the sum of every item's weight. How: This sums every value in weiValArr.

	// #endregion Weight Totals



	if ( totWeiNum <= 0 ) return itePooArr[ Math.floor( Math.random() * itePooArr.length ) ] || null; // What: Non-Positive Total Guard. Why: A degenerate all-zero (or negative) weight pool has no real roulette wheel to draw from, but should still produce a pick rather than none at all. How: This falls back to a plain uniform-random index into itePooArr.



	// #region Roulette Draw

	let rouRmnNum = Math.random() * totWeiNum; // What: Roulette Remaining Number. Why: This is the single random point rolled on the roulette wheel's own number line, decremented below until it lands inside the winning item's own band. How: This scales Math.random()'s own [0,1) output by totWeiNum.


	for ( let curIndNum = 0; curIndNum < itePooArr.length; curIndNum++ ) { // What: Roulette Walk Loop. Why: Every item's own band must be walked in order until the one containing rouRmnNum's own point is found. How: This walks curIndNum across itePooArr, subtracting each item's own weight from rouRmnNum in turn.


		rouRmnNum -= weiValArr[ curIndNum ]; // What: Roulette Remaining Decrement. Why: Subtracting this item's own weight moves the remaining point past this item's own band. How: This subtracts weiValArr's own value at curIndNum from rouRmnNum.



		if ( rouRmnNum <= 0 ) return itePooArr[ curIndNum ]; // What: Roulette Winner Guard. Why: rouRmnNum crossing to zero or below means the rolled point landed inside this item's own band. How: This returns itePooArr's own item at curIndNum the moment that happens.


	}

	// #endregion Roulette Draw



	return itePooArr[ itePooArr.length - 1 ]; // What: Roulette Fallback Return. Why: Floating-point rounding could in rare cases leave rouRmnNum still positive after every band has been walked. How: This returns the very last item in itePooArr as a safe fallback.


}

// #endregion weiPicFun



type PicOptTyp = { // What: Pick Option Type. Why: A single pick can be steered by the caller. How: This describes picIteFun's options, every one optional.


	excIdeSet? : Set< string >; // What: Exclude Identifier Set. Why: A manual spin mustn't land on an item already live on Today. How: This holds those items' IDs.
	excNamSet? : Set< string >; // What: Exclude Name Set. Why: An avoidDuplicates picker mustn't repeat a name already on today's list. How: This holds those names, lower-cased.
	forIdeStr? : string;        // What: Force Identifier String. Why: A manual send targets one specific item. How: This is that item's ID, bypassing the draw.
	forNewBoo? : boolean;       // What: Force New Boolean. Why: An Ease Down re-roll has to abandon the active item. How: This starts a fresh streak when true.


};

// #region picIteFun

/**
 * picIteFun = Pick Item Function
 *
 * @summary
 * Runs one pick against picRcdObj's own pool of eligible items, branching
 * on picRcdObj's own mode (random / weighted / dynamic / ease-up /
 * ease-down). Every branch returns the same shape: { cycArr, picObj,
 * updArr }, with ease-down additionally returning depBoo and patObj.
 * See PicResTyp for the full return shape and PicUpdTyp for why each updArr
 * entry keeps the saved field names.
 *
 * Duplicate avoidance only narrows which item can be chosen: an item
 * skipped for its name still gets its own drift, charge, or fairness
 * update like any other unchosen item, and an ease-down picker whose
 * active item is skipped returns no pick at all, pausing its streak for
 * the day.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picRcdObj - Picker Record Object: The picker record this pick runs
 *                    against (mode, threshold, activeItemId, avoidDuplicates,
 *                    ...).
 * @param iteAllArr - Item All Array: The full items snapshot, not yet filtered
 *                    down to this picker's own pool; ease-down's
 *                    abandoned-item lookup deliberately searches this instead
 *                    of the filtered pool, since an abandoned item may no
 *                    longer be eligible.
 * @param optConObj - Option Control Object: Options controlling this specific
 *                    pick: excIdeSet (a Set of item IDs already live on
 *                    Today), excNamSet (a Set of lower-cased names already on
 *                    today's list), forIdeStr (a manual, specific pick that
 *                    bypasses the normal draw), and forNewBoo (ease-down only,
 *                    abandons the current active item to start a fresh
 *                    streak).
 *
 * @returns This pick's own result, typed by PicResTyp.
 *
 * @example
 * ```ts
 * picIteFun(picRcdObj, iteAllArr, optConObj) // => pick result
 * ```
 *
*/

function picIteFun ( picRcdObj : PicRcdTyp, iteAllArr : IteRcdTyp[], optConObj? : PicOptTyp ) : PicResTyp {


	// #region Today Exclusion

	let itePooArr = eliPooFun( iteAllArr.filter( ( curIteObj ) => curIteObj.pickerId === picRcdObj.id ) ); // What: Item Pool Array. Why: Every mode below draws from this picker's own eligible items only. How: This filters iteAllArr down to this picker's own items, then drops any currently on vacation via eliPooFun.

	const excIdeSet = optConObj && optConObj.excIdeSet; // What: Exclude Identifier Set. Why: A manual "Pick One" spin must not land on an item already live on Today. How: This reads optConObj's own excIdeSet Set, if any was given.


	if ( excIdeSet && excIdeSet.size && !( optConObj && optConObj.forIdeStr ) ) { // What: Exclude IDs Check. Why: A direct forIdeStr send bypasses this drop, so a forced item is never filtered out by ID. How: This gates the filter below on a real, non-empty excIdeSet and the absence of a forced pick.


		itePooArr = itePooArr.filter( ( curIteObj ) => !excIdeSet.has( curIteObj.id ) ); // What: Item Pool Exclude-IDs Filter. Why: Every ID already live on Today must actually be dropped from the pool a normal draw can land on. How: This keeps only items whose own ID is absent from excIdeSet.


	}

	// #endregion Today Exclusion



	// #region Duplicate Avoidance

	const excNamSet = optConObj && optConObj.excNamSet; // What: Exclude Name Set. Why: A picker opted into avoidDuplicates must not resurface an item another picker already placed on Today under the same name. How: This reads optConObj's own excNamSet Set, if any was given.
	const updPooArr = itePooArr;                        // What: Update Pool Array. Why: Duplicate avoidance only limits which item can be chosen, so an item skipped for its name must still drift, charge, or gain fairness weight like any other unchosen item. How: This keeps the pool as it stood before the dedup swap below, for the dynamic, ease-up, and ease-down updates to walk.

	const avoDupBoo = !!picRcdObj.avoidDuplicates;           // What: Avoid Duplicates Boolean. Why: This behavior is opt-in per picker, so the dedup block below must never run for a picker that hasn't turned it on. How: This coerces picRcdObj's own avoidDuplicates flag to a real boolean.
	const hasSizBoo = !!( excNamSet && excNamSet.size );     // What: Has Size Boolean. Why: A picker opted into avoidDuplicates still has nothing to dedup against until another picker has actually placed something on Today under some name. How: This is true only when excNamSet exists and holds at least one entry.
	const notForBoo = !( optConObj && optConObj.forIdeStr ); // What: Not Force Boolean. Why: A direct forIdeStr send bypasses this drop, so a forced item is never filtered out by name. How: This is true whenever optConObj is missing, or present without its own forIdeStr set.

	const shoDedBoo = avoDupBoo && hasSizBoo && notForBoo; // What: Should Dedup Boolean. Why: The dedup block below applies only to a picker that opted in, has names to dedup against, and wasn't sent a forced item. How: This combines avoDupBoo, hasSizBoo, and notForBoo into the single gate the if-check below reads.


	if ( shoDedBoo ) { // What: Avoid Duplicates Check. Why: This gates the dedup block below on the picker's own flag, a real non-empty excNamSet, and the absence of a forced pick. How: This reads shoDedBoo, computed just above.


		const dedIteArr = itePooArr.filter( ( curIteObj ) => !excNamSet.has( curIteObj.name.toLowerCase() ) ); // What: Deduped Item Array. Why: This is the pool with same-named items dropped, but it must never actually replace itePooArr if doing so would leave nothing to pick from. How: This keeps only items whose own lower-cased name is absent from excNamSet.


		if ( dedIteArr.length ) itePooArr = dedIteArr; // What: Deduped Pool Guard. Why: Duplication across pickers is preferred over leaving this picker with no pick at all. How: This only swaps in dedIteArr when it actually left at least one item.


	}

	// #endregion Duplicate Avoidance



	if ( !itePooArr.length ) return { cycArr : [], picObj : null, updArr : [] }; // What: Empty Pool Guard. Why: A picker with nothing eligible at all (after vacation/exclude/dedup filtering) has no pick to make. How: This returns an empty cycle array, a null pick, and no updates.



	const thrValNum = thrValFun( picRcdObj.threshold );     // What: Threshold Value Number. Why: Every ease-mode charge, decay, and eligibility calculation below is relative to this picker's own threshold. How: This reads picRcdObj's own threshold, defaulting to THR_VAL_NUM for older pickers with none set.
	const falEasObj = aveEasFun( updPooArr, picRcdObj.id ); // What: Fallback Ease Object. Why: An ease-mode item with no easeMin/easeMax of its own still needs a drift band to roll a target cycle count from. How: This computes the sibling-average fallback band via aveEasFun.


	switch ( picRcdObj.mode ) { // What: Mode Switch. Why: Each mode below implements a completely different selection algorithm over the same itePooArr. How: This branches on picRcdObj's own mode field.


		case 'random': { // What: Random Mode Branch. Why: This is the simplest mode, an unweighted uniform-random pick with no side effects on item state. How: This either honors a forced pick or draws one uniformly-random index from itePooArr.


			const forIdeStr = optConObj && optConObj.forIdeStr;                                                                 // What: Force Identifier String. Why: A manual send targets one specific item directly. How: This reads optConObj's own forIdeStr, if any was given.
			const picResObj = forIteFun( itePooArr, forIdeStr ) || itePooArr[ Math.floor( Math.random() * itePooArr.length ) ]; // What: Picked Result Object. Why: The forced item wins outright when given and actually found; otherwise a uniform-random item is drawn. How: This tries the forced lookup first, falling back to Math.random() against itePooArr's own length.



			return { cycArr : itePooArr, picObj : picResObj, updArr : [] }; // What: Random Mode Return. Why: Random mode never mutates item state, so updates is always empty. How: This hands back the picked item alongside the full pool as the cycle animation's own candidates.


		}

		case 'weighted': { // What: Weighted Mode Branch. Why: This mode draws proportionally to each item's own user-set weight, with no drift/decay side effects. How: This either honors a forced pick or draws via weiPicFun keyed on each item's own weight.


			const forIdeStr = optConObj && optConObj.forIdeStr;                                                                                   // What: Force Identifier String. Why: A manual send targets one specific item directly. How: This reads optConObj's own forIdeStr, if any was given.
			const picResObj = forIteFun( itePooArr, forIdeStr ) || weiPicFun( itePooArr, ( curIteObj ) => Math.max( WEI_FLO_NUM, curIteObj.weight ) ); // What: Picked Result Object. Why: The forced item wins outright when given and actually found; otherwise the weighted draw picks proportionally to weight. How: This tries the forced lookup first, falling back to weiPicFun with a floored weight so a literal 0 weight still has a sliver of a chance.



			return { cycArr : itePooArr, picObj : picResObj, updArr : [] }; // What: Weighted Mode Return. Why: Weighted mode never mutates item state, so updates is always empty. How: This hands back the picked item alongside the full pool as the cycle animation's own candidates.


		}

		case 'dynamic': { // What: Dynamic Mode Branch. Why: This mode draws on base weight plus an accumulating drift value, so low-weight items reliably catch up over time instead of starving. How: This either honors a forced pick or draws via weiPicFun keyed on weight plus drift, then resets the picked item's drift and charges the others' as a side effect below.


			const forIdeStr = optConObj && optConObj.forIdeStr; // What: Force Identifier String. Why: A manual send targets one specific item directly. How: This reads optConObj's own forIdeStr, if any was given.
			const picResObj = ( forIteFun( itePooArr, forIdeStr ) || weiPicFun( itePooArr, ( curIteObj ) => Math.max( WEI_FLO_NUM, curIteObj.weight + curIteObj.value ) ) )!; // What: Picked Result Object. Why: The forced item wins outright when given and actually found; otherwise the weighted draw picks proportionally to weight plus drift. How: This tries the forced lookup first, falling back to weiPicFun with a floored weight-plus-drift value. // What: Non-Null Note. Why: weiPicFun returns null only for an empty pool. How: The empty-pool guard above already returned, so the weighted draw always lands on an item.
			const updIteArr = [];                               // What: Update Item Array. Why: Every eligible item's own drift value changes as a side effect of this one pick, whether picked or not. How: This starts empty and is pushed to once per item in the loop below.


			for ( const curIteObj of updPooArr ) { // What: Drift Charge Loop. Why: Every eligible item's own drift value must be updated by this pick, not just the picked one, including one skipped only for its name. How: This walks updPooArr, resetting the picked item to 0 and incrementing every other item by a flat +1.


				if ( curIteObj.id === picResObj.id ) updIteArr.push( { id : curIteObj.id, value : 0 } ); // What: Picked Item Reset. Why: The item that was just picked should not keep accumulating drift toward its own next pick. How: This pushes a value:0 update for the picked item.

				else { // What: Other Item Drift Branch. Why: Every eligible item that wasn't picked should get one step closer to its own next pick. How: This pushes a flat +1 drift update for every other item.


					updIteArr.push({ // What: Other Item Drift Push. Why: The caller needs this item's own incremented drift value collected alongside every other update. How: This pushes an update carrying curIteObj's own ID and its value incremented by 1.


						id    : curIteObj.id,       // What: ID. Why: The caller needs to know which item this update applies to. How: This carries curIteObj's own ID through unchanged.
						value : curIteObj.value + 1 // What: Value. Why: This is the actual drifted value the caller needs to persist. How: This adds a flat +1 onto curIteObj's own current value.


					});


				}


			}



			return { cycArr : itePooArr, picObj : picResObj, updArr : updIteArr }; // What: Dynamic Mode Return. Why: The caller needs both the pick and every drift-value change this pick caused. How: This hands back the picked item, the full drift updates, and the pool as the cycle animation's own candidates.


		}

		case 'ease-up': { // What: Ease Up Mode Branch. Why: This mode picks whichever eligible item is most overdue, on a fixed per-item charge plan rather than fresh random drift each run. How: See the Ease Up Charge Plan design-rationale comment just below for the full charge-plan model.


			// #region Ease Up Charge Plan

			/**
			 * pickers.ts = Ease Up Charge Plan
			 *
			 * @summary
			 * "Most overdue wins." Instead of a fresh random drift each run,
			 * each item rolls a target number of cycles uniformly in
			 * its own [soonest, latest] range when it resets to 0, then
			 * charges by a fixed step (threshold/N) so it lands in exactly N
			 * cycles, giving every duration in the range equal odds (the
			 * reciprocal drift-band collapse a naive per-cycle random step
			 * would have is gone). chargeStep persists that plan across
			 * cycles; an item with none, such as a newly added one, lazily
			 * rolls one via getSteFun. Among eligible items, the most overdue
			 * one wins (highest value); ties break on oldest lastPicked.
			 * Weight is deliberately not used at all here, since ease-up is a
			 * cadence system, not a preference one.
			 *
			 * @author z4nta0 <https://github.com/z4nta0>
			 *
			*/

			const chrUpdFun = ( curIteObj : IteRcdTyp ) => { // What: Charge Update Function. Why: A waiting item needs its own resolved step both applied to its value and persisted for next cycle. How: This resolves the step once via getSteFun, then returns an update carrying both the new value and that same step.


				const curSteNum = getSteFun( curIteObj, thrValNum, falEasObj ); // What: Current Step Number. Why: This item's own resolved charge step is needed twice below, for the value increment and the persisted chargeStep. How: This calls getSteFun once and reuses the result.



				return { // What: Charge Update Return. Why: The caller needs this item's own newly-charged value and the step that produced it landing together as one update. How: This builds that update from curIteObj's own ID, its incremented value, and curSteNum.


					chargeStep : curSteNum,                  // What: Charge Step. Why: Next cycle must keep charging by this exact same step, not roll a new one. How: This carries curSteNum through unchanged for getSteFun to find on the next pass.
					id         : curIteObj.id,               // What: ID. Why: The caller needs to know which item this update applies to. How: This carries curIteObj's own ID through unchanged.
					value      : curIteObj.value + curSteNum // What: Value. Why: This is the actual charged value the caller needs to persist. How: This adds curSteNum onto curIteObj's own current value.


				};


			};



			// #region Most Overdue Pick

			const eliIteArr = itePooArr.filter( ( curIteObj ) => easEliFun( curIteObj, thrValNum ) ); // What: Eligible Item Array. Why: Only items that have actually charged up to (within tolerance of) thrValNum can be picked naturally. How: This keeps every item in itePooArr that easEliFun reports as eligible.
			const forIdeStr = optConObj && optConObj.forIdeStr;                                       // What: Force Identifier String. Why: A manual send (Today's "Re-Roll") may target any item in the pool, bypassing the eligibility gate entirely. How: This reads optConObj's own forIdeStr, if any was given.
			const forIteObj = forIteFun( itePooArr, forIdeStr );                                      // What: Forced Item Object. Why: A forced pick searches the whole pool, not just eliIteArr, since the user chose this item directly. How: This looks forIdeStr up against itePooArr rather than eliIteArr.


			if ( !eliIteArr.length && !forIteObj ) { // What: No Eligible Item Guard. Why: With nothing eligible and no forced target, this cycle can only charge every waiting item, not actually pick one. How: This gates the early-return charge-only branch below.


				const updIteArr = updPooArr.map( chrUpdFun ); // What: Update Item Array. Why: Every item still needs its own charge applied even when nothing becomes eligible this cycle. How: This maps chrUpdFun across the whole pool, updPooArr, including any item skipped only for its name.



				return { cycArr : itePooArr, picObj : null, updArr : updIteArr }; // What: No Eligible Item Return. Why: The caller needs the charge updates applied even though there is no pick this cycle. How: This returns a null pick alongside updIteArr and the full pool.


			}



			const getTimFun = ( curIteObj : IteRcdTyp ) => curIteObj.lastPicked ? Date.parse( curIteObj.lastPicked ) : 0; // What: Get Time Function. Why: A tie between equally-overdue items must break on whichever waited longest. How: This resolves an item's own lastPicked into a comparable timestamp, treating a never-picked item as the oldest possible (0).



			const picResObj = ( forIteObj || eliIteArr.reduce< IteRcdTyp | null >( ( besIteObj, curIteObj ) => { // What: Picked Result Object. Why: A forced target wins outright; otherwise the most overdue eligible item (by value, ties broken by oldest lastPicked) is picked. How: This reduces eliIteArr, keeping whichever of besIteObj/curIteObj is more overdue by the rules in its own body. // What: Non-Null Note. Why: The reduce starts from null. How: The no-eligible guard above already returned unless an item is eligible or forced, so a pick always exists here.


				if ( !besIteObj ) return curIteObj; // What: First Candidate Guard. Why: The very first item walked by the reduce has nothing yet to compare against. How: This seeds besIteObj with curIteObj on that first iteration.



				if ( curIteObj.value !== besIteObj.value ) return curIteObj.value > besIteObj.value ? curIteObj : besIteObj; // What: Higher Value Check. Why: A strictly more-overdue item (higher value) always wins over a less-overdue one. How: This compares curIteObj's own value against besIteObj's own value directly.



				return getTimFun( curIteObj ) < getTimFun( besIteObj ) ? curIteObj : besIteObj; // What: Oldest Timestamp Tiebreak Return. Why: Two equally-overdue items must break their tie on whichever has waited longest. How: This compares both items' own resolved timestamps via getTimFun, keeping the older one.


			}, null ) )!;



			const updIteArr = updPooArr.map( ( curIteObj ) => curIteObj.id === picResObj.id ? { // What: Update Item Array. Why: The picked item must reset to 0 and roll a fresh plan, while every other item charges by its own existing plan, including one skipped only for its name. How: This maps updPooArr, branching per item on whether it matches picResObj's own ID.


				chargeStep : rolSteFun( curIteObj, thrValNum, falEasObj ), // What: Charge Step. Why: The picked item resets to a brand new plan, never reusing whatever step it charged under before. How: This rolls a fresh step via rolSteFun.
				id         : curIteObj.id,                                 // What: ID. Why: The caller needs to know which item this update applies to. How: This carries curIteObj's own ID through unchanged.
				value      : 0                                             // What: Value. Why: The picked item's own drift resets to 0 the moment it's picked. How: This is a fixed literal 0.


			} : chrUpdFun( curIteObj ) ); // What: Charge Update Branch. Why: Every item that wasn't picked charges by its own existing plan. How: This hands the item to chrUpdFun.

			// #endregion Most Overdue Pick



			// #region Overshoot Compression

			/**
			 * pickers.ts = Overshoot Compression
			 *
			 * @summary
			 * Values overshoot thrValNum while waiting, and with many
			 * items that overshoot can drift into the hundreds over
			 * time. This compresses it by pulling every still-waiting
			 * item (value > thrValNum) down by the smallest overshoot in
			 * that group, so the least-overdue waiter lands back at
			 * exactly thrValNum and the rest keep their own relative
			 * order. Sub-threshold charging items are untouched, so each
			 * item's own time-to-eligible (its cadence) is preserved
			 * exactly; only the unbounded slack is removed. This needs
			 * at least 2 overshooting items to mean anything; with only
			 * one, "compress relative to the smallest" degenerates into
			 * subtracting the item's own overshoot from itself,
			 * unconditionally clamping any lone waiter back to exactly
			 * thrValNum every cycle it isn't picked. That was the actual
			 * bug this guards against: items looked like they could
			 * never exceed 100.
			 *
			 * @author z4nta0 <https://github.com/z4nta0>
			 *
			*/

			const oveShoArr = updIteArr.filter( ( curUpdObj ) => curUpdObj.value > thrValNum ).map( ( curUpdObj ) => curUpdObj.value - thrValNum ); // What: Overshoot Array. Why: Compressing the inflation below needs every still-waiting item's own overshoot amount, not just which items overshot. How: This keeps updates whose value exceeds thrValNum, then maps each to how far past thrValNum it landed.


			if ( oveShoArr.length > 1 ) { // What: Multiple Overshoot Guard. Why: Compressing relative to the smallest overshoot only means something with at least 2 overshooting items; with only one, it degenerates into clamping that lone item back to exactly thrValNum every cycle. How: This gates the compression block below on there being more than one overshooting item.


				const minOveNum = Math.min( ...oveShoArr ); // What: Minimum Overshoot Number. Why: Pulling every overshooting item down by the smallest overshoot preserves their relative order while removing the shared unbounded slack. How: This finds the smallest value in oveShoArr.


				if ( minOveNum > 0 ) { // What: Positive Minimum Guard. Why: A zero minimum overshoot means nothing to compress at all. How: This gates the actual subtraction loop below on minOveNum being genuinely positive.


					for ( const curUpdObj of updIteArr ) if ( curUpdObj.value > thrValNum ) curUpdObj.value -= minOveNum; // What: Overshoot Compression Loop. Why: Every still-waiting item above thrValNum needs the same minOveNum subtracted, so the least-overdue waiter lands back at exactly thrValNum. How: This walks updIteArr, decrementing value in place for every entry still above thrValNum.


				}


			}

			// #endregion Overshoot Compression



			return { cycArr : eliIteArr, picObj : picResObj, updArr : updIteArr }; // What: Ease Up Mode Return. Why: The caller needs the pick, every item's own charge/reset update, and the naturally-eligible set as the cycle animation's own candidates. How: This hands back picResObj, updIteArr, and eliIteArr.

			// #endregion Ease Up Charge Plan


		}

		case 'ease-down': { // What: Ease Down Mode Branch. Why: This mode maintains a perpetual fair-rotation streak, one active item depleting over several cycles before a new one starts. How: See the Ease Down Fair Rotation design-rationale comment just below for the full two-counter model.


			// #region Ease Down Fair Rotation

			/**
			 * pickers.ts = Ease Down Fair Rotation
			 *
			 * @summary
			 * Perpetual fair-rotation model. Two things drive it, tracked
			 * separately. value is the active item's own remaining charge: it
			 * decays each run while active, and at or below half a unit (0.5)
			 * the item auto-recharges to full and is released back into the
			 * pool, never depleting permanently. weight is a system-managed
			 * fairness counter (not a user preference, not surfaced in the
			 * UI): it changes only when a new active item is chosen, never on
			 * the intermediate decay runs. At that moment the chosen item
			 * resets to 0 and every other item gains +1. A weight of 0 is
			 * excluded from selection, so exactly one item (the
			 * most-recently-picked) is barred from being re-picked on the very
			 * next draw; it re-enters at weight 1 on the following pick.
			 * Long-ignored items climb and grow steadily more likely, fixing
			 * truly-random's own "an item can be ignored forever / picked
			 * twice in a row" failure mode. A newly chosen item rolls a target
			 * N cycles uniformly in its own [shortest, longest] range and
			 * decays by a fixed step (thrValNum/N), emptying in exactly N
			 * cycles; chargeStep persists that plan across the streak, and a
			 * legacy item with none lazily rolls one via getSteFun.
			 *
			 * @author z4nta0 <https://github.com/z4nta0>
			 *
			*/

			// #region Streak Setup

			const forIdeStr = optConObj && optConObj.forIdeStr;                                                                  // What: Force Identifier String. Why: A manual send may target a specific item directly. How: This reads optConObj's own forIdeStr, if any was given.
			const forNewBoo = !!( optConObj && optConObj.forNewBoo ) || !!( forIdeStr && forIdeStr !== picRcdObj.activeItemId ); // What: Force New Boolean. Why: A manual send of a different item than the current active one must start a fresh streak, same as an explicit re-roll. How: This is true when optConObj.forNewBoo was given directly, or when forIdeStr names an item other than picRcdObj's own current activeItemId.
			const updIteArr = [];                                                                                                // What: Update Item Array. Why: Both branches below (continue vs. start new) need a shared place to collect their own item-state changes. How: This starts empty and is pushed to by whichever branch below actually runs.

			// #endregion Streak Setup



			// #region Continue Streak

			let actIteObj = null; // What: Active Item Object. Why: The continue-branch below needs to know whether there is a real, still-charged active item to keep decaying. How: This starts null and holds an item only when picRcdObj's own activeItemId resolves to a still-positive one.


			if ( picRcdObj.activeItemId && !forNewBoo ) { // What: Active Item Lookup Check. Why: A streak can only continue when this picker actually has an active item and this draw isn't forcing a new one. How: This gates the lookup below on both conditions holding.


				actIteObj = updPooArr.find( ( curIteObj ) => curIteObj.id === picRcdObj.activeItemId && curIteObj.value > 0 ); // What: Active Item Object Assignment. Why: An active item that has already fully depleted (value at or below 0) doesn't count as still active, while one skipped only for its name still is. How: This searches updPooArr for the item matching picRcdObj's own activeItemId with a positive value remaining.


			}



			if ( actIteObj && !itePooArr.includes( actIteObj ) ) return { cycArr : [], picObj : null, updArr : [] }; // What: Paused Streak Guard. Why: When another picker already placed the active item's own name on Today, the streak pauses for the day rather than duplicating it or abandoning a half-spent item. How: This returns the empty result, so the picker makes no pick and no updates on this run.



			if ( actIteObj ) { // What: Continue Streak Check. Why: A real active item found above means this draw continues its own depletion rather than starting a new streak. How: This gates the whole continue-branch below, which returns directly.


				const decValNum = getSteFun( actIteObj, thrValNum, falEasObj ); // What: Decay Value Number. Why: An item already mid-plan must keep decaying by its own already-rolled step; only a legacy item with none rolls a fresh one. How: This returns actIteObj's own chargeStep when it's a real positive number, rolling one via rolSteFun otherwise.
				const { depEndBoo, stoValNum } = decStrFun( actIteObj.value, decValNum, thrValNum ); // What: Depleted End Boolean. Why: The streak ends once the item's charge runs out. How: This takes it from decStrFun. // What: Stored Value Number. Why: The item keeps this charge, refilled when depleted. How: This takes it from decStrFun.


				updIteArr.push({ // What: Continue Update Push. Why: A depleted item must auto-recharge to full rather than sit at (or below) 0 forever. How: This pushes stoValNum alongside the same decValNum for the next cycle's own plan.


					chargeStep : decValNum,                        // What: Charge Step. Why: Next cycle must keep decaying by this exact same step, not roll a new one. How: This carries decValNum through unchanged for the next pass to find.
					id         : actIteObj.id,                     // What: ID. Why: The caller needs to know which item this update applies to. How: This carries actIteObj's own ID through unchanged.
					value      : stoValNum // What: Value. Why: A depleted item auto-recharges to full instead of sitting at (or below) 0. How: This is stoValNum, from decStrFun.


				});



				return { // What: Continue Streak Return. Why: The active item stays picked while it decays, releasing back into the pool (activeItemId cleared) only once fully depleted. How: This returns actIteObj as both the pick and the sole cycle candidate, updIteArr, and a patObj clearing activeItemId only when depEndBoo.


					cycArr : [ actIteObj ],                                      // What: Cycle Array. Why: A continuing streak has no real draw to cycle through, only the one item already active. How: This is a single-element array holding just actIteObj.
					depBoo : depEndBoo,                                          // What: Depleted Boolean. Why: The caller needs to know whether this decay step just fully emptied the streak. How: This carries depEndBoo through unchanged.
					patObj : { activeItemId : depEndBoo ? null : actIteObj.id }, // What: Patch Object. Why: The picker's own activeItemId must clear once depleted, or otherwise keep pointing at the still-decaying item. How: This is null when depEndBoo, else actIteObj's own ID.
					picObj : actIteObj,                                          // What: Picked Object. Why: The still-decaying active item is what the caller renders as this cycle's own pick. How: This carries actIteObj through unchanged.
					updArr : updIteArr                                           // What: Update Array. Why: The caller needs this cycle's own value/chargeStep change applied. How: This carries updIteArr, built above, through unchanged.


				};


			}

			// #endregion Continue Streak



			// #region New Streak

			const abaIdeStr = forNewBoo ? picRcdObj.activeItemId : null; // What: Abandoned Identifier String. Why: A forced new streak abandons whatever was active, which still needs recharging back to full below. How: This reads picRcdObj's own activeItemId only when forNewBoo, null otherwise.


			if ( abaIdeStr ) { // What: Abandoned Item Check. Why: An abandoned item needs recharging back to full charge, just like a naturally-released one. How: This gates the lookup-and-recharge block below on there actually being an abandoned item.


				const oldIteObj = iteAllArr.find( ( curIteObj ) => curIteObj.id === abaIdeStr ); // What: Old Item Object. Why: The abandoned item may no longer be eligible (or even still exist), so this must search the full snapshot, not just itePooArr. How: This searches iteAllArr for the item matching abaIdeStr.


				if ( oldIteObj ) updIteArr.push( { id : oldIteObj.id, value : thrValNum } ); // What: Abandoned Item Recharge Push. Why: The abandoned item must recharge to full even though this draw is choosing a different one. How: This pushes a value:thrValNum update for oldIteObj, only when it was actually found.


			}



			let canIteArr = itePooArr.filter( ( curIteObj ) => ( curIteObj.weight ?? DEF_WEI_NUM ) > 0 && curIteObj.id !== abaIdeStr ); // What: Candidate Item Array. Why: The new streak's draw excludes the single most-recently-picked item (weight 0) and the just-abandoned one. How: This keeps items with a positive (or defaulted) weight whose ID doesn't match abaIdeStr.


			if ( !canIteArr.length ) canIteArr = itePooArr.filter( ( curIteObj ) => curIteObj.id !== abaIdeStr ); // What: No Weighted Candidate Fallback. Why: An all-zero-weight pool would otherwise leave nothing to draw from. How: This falls back to every item except the abandoned one, ignoring weight entirely.



			if ( !canIteArr.length ) canIteArr = itePooArr; // What: No Candidate Fallback. Why: A pool of exactly one item (which is also the abandoned one) would otherwise leave nothing at all. How: This falls back to the full pool as a last resort.



			const choIteObj = ( forIteFun( itePooArr, forIdeStr ) || weiPicFun( canIteArr, ( curIteObj ) => Math.max( 0, curIteObj.weight ?? DEF_WEI_NUM ) ) )!; // What: Chosen Item Object. Why: A forced target wins outright when given and actually found; otherwise the new streak draws weighted by fairness weight. How: This tries the forced lookup first, falling back to weiPicFun against canIteArr. // What: Non-Null Note. Why: weiPicFun returns null only for an empty pool. How: canIteArr falls back to the whole non-empty pool, so the weighted draw always lands on an item.


			for ( const curIteObj of updPooArr ) { // What: Fairness Bookkeeping Loop. Why: Every other item's own fairness weight must climb by 1, including one skipped only for its name, and this happens only here, on a new-streak draw. How: This walks updPooArr, skipping the chosen item and pushing a weight+1 update for every other one.


				if ( curIteObj.id === choIteObj.id ) continue; // What: Chosen Item Skip. Why: The chosen item's own weight resets to 0 below instead, not +1 here. How: This skips straight to the next item when curIteObj is the one just chosen.



				updIteArr.push({ // What: Other Item Weight Increment Push. Why: Every item not chosen this draw should become steadily more likely on a future one. How: This pushes a weight update one higher than curIteObj's own current (or defaulted) weight.


					id     : curIteObj.id,                 // What: ID. Why: The caller needs to know which item this update applies to. How: This carries curIteObj's own ID through unchanged.
					weight : ( curIteObj.weight ?? DEF_WEI_NUM ) + 1 // What: Weight. Why: Every item not chosen this draw should become steadily more likely on a future one. How: This adds 1 onto curIteObj's own (or defaulted) weight.


				});


			}



			const basValNum = choIteObj.value > 0 ? choIteObj.value : thrValNum; // What: Base Value Number. Why: The freshly-chosen item decays from its own full charge, which may already be sitting at thrValNum or need defaulting there. How: This uses choIteObj's own value when positive, thrValNum otherwise.
			const decValNum = rolSteFun( choIteObj, thrValNum, falEasObj );      // What: Decay Value Number. Why: A brand new streak always rolls a fresh decay plan, never reusing a stale chargeStep. How: This calls rolSteFun directly for choIteObj.
			const { depEndBoo, stoValNum } = decStrFun( basValNum, decValNum, thrValNum ); // What: Depleted End Boolean. Why: A single-cycle plan can empty at once. How: This takes it from decStrFun. // What: Stored Value Number. Why: The item keeps this charge, refilled when depleted. How: This takes it from decStrFun.


			updIteArr.push({ // What: New Streak Update Push. Why: The chosen item's own weight resets to 0 (excluding it from the very next draw) alongside its first decay step. How: This pushes stoValNum, a weight of 0, and decValNum for next cycle's own plan.


				chargeStep : decValNum,                         // What: Charge Step. Why: Next cycle must keep decaying by this exact same step, not roll a new one. How: This carries decValNum through unchanged for the next pass to find.
				id         : choIteObj.id,                      // What: ID. Why: The caller needs to know which item this update applies to. How: This carries choIteObj's own ID through unchanged.
				value      : stoValNum,                         // What: Value. Why: A single-cycle plan could in rare cases empty immediately, so the chosen item still needs the same auto-recharge as the continue branch. How: This is stoValNum, from decStrFun.
				weight     : 0                                  // What: Weight. Why: The just-chosen item must be excluded from the very next draw, the same fairness rule the loop above relies on. How: This is a fixed literal 0.


			});



			return { // What: New Streak Return. Why: The chosen item becomes the new active one while it decays, tracked via patObj's own activeItemId. How: This returns choIteObj as the pick, updIteArr, canIteArr as the cycle candidates, and a patObj setting activeItemId to the chosen item's ID, or to null when depEndBoo.


				cycArr : canIteArr,                                          // What: Cycle Array. Why: A new streak's own draw needs the real weighted candidate pool it actually drew from, not just the winner. How: This carries canIteArr through unchanged.
				depBoo : depEndBoo,                                          // What: Depleted Boolean. Why: The caller needs to know whether this brand-new streak's own first decay step already emptied it. How: This carries depEndBoo through unchanged.
				patObj : { activeItemId : depEndBoo ? null : choIteObj.id }, // What: Patch Object. Why: The picker's own activeItemId must point at the newly-chosen item, unless its first decay step already depleted it. How: This is null when depEndBoo, else choIteObj's own ID.
				picObj : choIteObj,                                          // What: Picked Object. Why: The freshly-chosen item is what the caller renders as this cycle's own pick. How: This carries choIteObj through unchanged.
				updArr : updIteArr                                           // What: Update Array. Why: The caller needs every item's own weight/value/chargeStep change from this draw applied. How: This carries updIteArr, built above, through unchanged.


			};

			// #endregion New Streak

			// #endregion Ease Down Fair Rotation


		}

		default: return { cycArr : [], picObj : null, updArr : [] }; // What: Default Branch Return. Why: There is no algorithm defined for an unrecognized mode. How: This returns the same empty result shape used by the empty-pool guard above.


	}


}

// #endregion picIteFun



// #region weiValFun

/**
 * weiValFun = Weight Value Function
 *
 * @summary
 * The weight an item's record counts as where a record with none set, or one
 * set to 0, takes the default: new records built from a form or a sample
 * definition, and the history simulation's draws. The weighting draws of the
 * engine itself keep a set 0.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param weiIteObj - Weight Item Object: The record holding the weight, if it
 *                    has one.
 *
 * @returns The record's weight, or the default weight.
 *
 * @example
 * ```ts
 * weiValFun({ weight : 3 }) // => 3
 * ```
 *
*/

const weiValFun = ( weiIteObj : { weight? : number } ) : number => weiIteObj.weight || DEF_WEI_NUM; // What: Weight Value Function. Why: See the doc comment just above. How: This falls back to DEF_WEI_NUM when the weight is unset or 0.

// #endregion weiValFun

// #endregion Pick Draw



// #region visEntFun

/**
 * visEntFun = Visible Entry Function
 *
 * @summary
 * Keeps the Today entries that count toward totals and the streak: every entry
 * with no picker (a day-off card) and every entry whose picker isn't hidden.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picRcdArr - Picker Record Array: The pickers, read for their hidden
 *                    flags.
 * @param entArgArr - Entry Argument Array: The Today entries to filter.
 *
 * @returns The entries that don't belong to a hidden picker.
 *
 * @example
 * ```ts
 * visEntFun(pickers, entries) // => TodEntTyp[]
 * ```
 *
*/

function visEntFun ( picRcdArr : PicRcdTyp[], entArgArr : TodEntTyp[] ) : TodEntTyp[] {


	const hidPicSet = new Set( picRcdArr.filter( ( curPicObj ) => curPicObj.hidden ).map( ( curPicObj ) => curPicObj.id ) ); // What: Hidden Picker Set. Why: The filter below needs fast membership checks against every hidden picker's own ID. How: This collects the ID of every picker whose own hidden flag is true.



	return entArgArr.filter( ( curEntObj ) => !curEntObj.pickerId || !hidPicSet.has( curEntObj.pickerId ) ); // What: Visible Entry Return. Why: An entry belonging to a hidden picker must not count. How: This keeps every entry with no pickerId at all, or whose pickerId isn't in hidPicSet.


}

// #endregion visEntFun

// #endregion Helpers



// #region Exports

const PIC_NAM_OBJ = { // What: Pickers Namespace Object. Why: This is the one namespace object through which the rest of the app reaches this file's picking helpers. How: This maps each of this file's own internal implementations used elsewhere onto a matching external property name.


	allVacFun   : allVacFun,   // What: All Vacation Function. Why: Callers need to know whether a whole picker is inactive. How: This exports allVacFun under its own matching name.
	aveEasFun   : aveEasFun,   // What: Average Ease Function. Why: This gives a picker's own average ease-band value. How: This exports aveEasFun under its own matching name.
	claDriFun   : claDriFun,   // What: Clamp Drift Function. Why: This converts a typed day count into a drift value after clamping it to a stepper's own range. How: This exports claDriFun under its own matching name.
	dayDriFun   : dayDriFun,   // What: Day Drift Function. Why: This converts a typed day count back into a drift value. How: This exports dayDriFun under its own matching name.
	DEF_EAS_OBJ : DEF_EAS_OBJ, // What: Default Ease Object. Why: This is the default ease-band shape for a fresh item or a conditional with no band. How: This exports DEF_EAS_OBJ under its own matching name.
	DEF_WEI_NUM : DEF_WEI_NUM, // What: Default Weight Number. Why: Weight reads outside this file fall back to the same value. How: This exports DEF_WEI_NUM under its own matching name.
	driDayFun   : driDayFun,   // What: Drift Day Function. Why: This shows an ease band as soonest and latest days. How: This exports driDayFun under its own matching name.
	EAS_TOL_NUM : EAS_TOL_NUM, // What: Ease Tolerance Number. Why: The half-unit depletion checks outside this file use the same slack. How: This exports EAS_TOL_NUM under its own matching name.
	easEliFun   : easEliFun,   // What: Ease Eligible Function. Why: This tells whether an ease-mode item is currently eligible to be picked. How: This exports easEliFun under its own matching name.
	getSteFun   : getSteFun,   // What: Get Step Function. Why: This gives the step an ease item or conditional moves by, its own kept one or a fresh roll. How: This exports getSteFun under its own matching name.
	groNamFun   : groNamFun,   // What: Group Names Function. Why: A group rename checks the other names in use. How: This exports groNamFun under its own matching name.
	isaEasFun   : isaEasFun,   // What: Is-An Ease Function. Why: Callers need to know whether a mode is an ease mode. How: This exports isaEasFun under its own matching name.
	isaProFun   : isaProFun,   // What: Is-A Probability Function. Why: Callers need to know whether a mode is random or weighted. How: This exports isaProFun under its own matching name.
	isaWeiFun   : isaWeiFun,   // What: Is-A Weight Function. Why: Callers need to know whether a mode uses user-set weights. How: This exports isaWeiFun under its own matching name.
	iteEasFun   : iteEasFun,   // What: Item Ease Function. Why: This gives an item's own resolved ease band. How: This exports iteEasFun under its own matching name.
	MIN_ITE_NUM : MIN_ITE_NUM, // What: Minimum Item Number. Why: The pool's smallest size is shared outside this file. How: This exports MIN_ITE_NUM under its own matching name.
	modEliFun   : modEliFun,   // What: Mode Eligible Function. Why: This gives a pool item's own mode-specific eligibility. How: This exports modEliFun under its own matching name.
	OTH_GRO_STR : OTH_GRO_STR, // What: Other Group String. Why: The catch-all group name is shared outside this file. How: This exports OTH_GRO_STR under its own matching name.
	PIC_EAS_OBJ : PIC_EAS_OBJ, // What: Picker Ease Object. Why: A new picker's default drift band is shared outside this file. How: This exports PIC_EAS_OBJ under its own matching name.
	picIteFun   : picIteFun,   // What: Pick Item Function. Why: This picks a new item from a picker's own pool. How: This exports picIteFun under its own matching name.
	ranLabFun   : ranLabFun,   // What: Range Label Function. Why: The Stats tab and the Day Log word an ease range the same way. How: This exports ranLabFun under its own matching name.
	reaValFun   : reaValFun,   // What: Readiness Value Function. Why: This gives a pool item's own readiness value. How: This exports reaValFun under its own matching name.
	rolSteFun   : rolSteFun,   // What: Roll Step Function. Why: This plans a fresh fixed step for an ease item or conditional. How: This exports rolSteFun under its own matching name.
	staValFun   : staValFun,   // What: Start Value Function. Why: New records outside this file start from the same charge. How: This exports staValFun under its own matching name.
	sufEasFun   : sufEasFun,   // What: Suffix Ease Function. Why: A range suffix resolves its ease values the same way everywhere. How: This exports sufEasFun under its own matching name.
	THR_VAL_NUM : THR_VAL_NUM, // What: Threshold Value Number. Why: The full-charge ceiling is shared outside this file. How: This exports THR_VAL_NUM under its own matching name.
	thrValFun   : thrValFun,   // What: Threshold Value Function. Why: This gives a record's own threshold, defaulted to the shared ceiling. How: This exports thrValFun under its own matching name.
	visEntFun   : visEntFun,   // What: Visible Entry Function. Why: Today's counts and the streak skip a hidden picker's entries the same way. How: This exports visEntFun under its own matching name.
	weiLabFun   : weiLabFun,   // What: Weight Label Function. Why: The Stats tab and the Day Log word a weight the same way. How: This exports weiLabFun under its own matching name.
	weiPicFun   : weiPicFun,   // What: Weighted Pick Function. Why: The history simulation draws items the same weighted way the engine does. How: This exports weiPicFun under its own matching name.
	weiValFun   : weiValFun    // What: Weight Value Function. Why: The history simulation's draws, and the records the store and the stats generator build, give an unset weight the default. How: This exports weiValFun under its own matching name.


};



export { norConFun, norGroFun, norPicFun, PIC_NAM_OBJ, type PicResTyp, type PicUpdTyp }; // What: Named Exports. Why: The three name normalizers and the two pick types are exported individually beside PIC_NAM_OBJ, which carries the engine's shared functions and constants; the remaining helpers stay private to this file. How: This exports the three normalizers, PIC_NAM_OBJ, and the pick result and update types by name in one statement at the very end of the file.

// #endregion Exports


