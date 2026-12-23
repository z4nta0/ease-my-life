


// #region Imports

import { dimCouFun } from '../utils/date.ts'; // What: Days-In-Month Count Function. Why: A custom holiday's day can run past its month's end in some years. How: This gives the month's last day for clamping it.
import { isoDayFun } from '../utils/date.ts'; // What: ISO Day Function. Why: Holiday dates are matched against local-calendar YYYY-MM-DD keys. How: This formats each computed holiday date as that key.


import type { HolStaTyp } from './data-model.ts'; // What: Holiday State Type. Why: The functions that read the saved holiday settings need their shape. How: This types each holStaObj parameter.

// #endregion Imports



/**
 * holidays.ts = Holidays
 *
 * @summary
 * A local-compute, offline holiday engine: no network calls at all.
 * Most public holidays are rule-based, either a fixed calendar date
 * (Dec 25), the Nth weekday of a month (Thanksgiving is the 4th
 * Thursday of November), or the last weekday of a month (Memorial Day
 * is the last Monday of May). Holidays are computed for any year from
 * a small ruleset, so the app never has to phone home and works the
 * same in 2026 or 2046.
 *
 * Only the United States is supported for now. The shape is
 * country-keyed so more regions can be added later without touching
 * callers.
 *
 * The persisted state shape (lives at state.holidays) is:
 * { country: 'US', disabled: [holKeyStr, ...], custom: [{ id, name,
 * month, day }] }. disabled holds computed holidays the user has
 * switched off (won't trigger a skip); custom holds the user's own
 * added recurring days off, by month (1-12) and day (1-31).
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

type HolDefTyp = { // What: Holiday Definition Type. Why: Every built-in holiday is defined by exactly one of three date rules. How: This describes one HOL_DEF_ARR entry, read by datDefFun.


	fixArr? : number[]; // What: Fixed Array. Why: A fixed-date holiday falls on the same day every year. How: This is [month, day].
	keyStr  : string;   // What: Key String. Why: A holiday is disabled by its key. How: This is its stable identifier.
	lasArr? : number[]; // What: Last Array. Why: Some holidays fall on a month's last given weekday. How: This is [month, weekday].
	namStr  : string;   // What: Name String. Why: The holiday is shown by name. How: This is its display name.
	nthArr? : number[]; // What: Nth Array. Why: Some holidays fall on a month's Nth given weekday. How: This is [month, weekday, n].


};



type HolRcdTyp = { // What: Holiday Record Type. Why: Callers need one resolved shape for a computed or custom holiday in a given year. How: This describes what cmpYeaFun, actYeaFun, and holInfFun return.


	actObj? : Date;    // What: Actual Object. Why: A caller wording around an observed shift needs the true date. How: This is the unshifted date, absent on custom days.
	cusBoo? : boolean; // What: Custom Boolean. Why: Callers tell the user's own days apart from computed ones. How: This is true on a custom day and false on a computed one that actYeaFun or holInfFun returns, and absent from a bare cmpYeaFun record.
	datObj  : Date;    // What: Date Object. Why: Most callers care about the day actually taken off. How: This is the observed date.
	isoStr  : string;  // What: ISO String. Why: Callers match a holiday to a calendar day as text. How: This is the observed day as 'YYYY-MM-DD'.
	keyStr  : string;  // What: Key String. Why: A holiday is disabled by its key. How: This is its identifier, prefixed 'custom:' on custom days.
	namStr  : string;  // What: Name String. Why: The holiday is shown by name. How: This is its display name.
	obsBoo? : boolean; // What: Observed Boolean. Why: A caller words a shifted holiday differently. How: This is true when the observed day differs from the actual one.


};

// #endregion Types



// #region Constants

const MON_DAY_NUM = 1; // What: Monday Day Number. Why: A holiday rule needs a plain weekday number to test against, matching Date.getDay()'s own encoding (Sun = 0 ... Sat = 6). How: This is read inside HOL_DEF_ARR's own nth/last rule entries below.
const THU_DAY_NUM = 4; // What: Thursday Day Number. Why: Same reasoning as MON_DAY_NUM above, for the one holiday (Thanksgiving) defined against Thursday instead of Monday. How: This is read inside HOL_DEF_ARR's own nth rule entry below.



// #region HOL_DEF_ARR

/**
 * HOL_DEF_ARR = Holiday Definition Array
 *
 * @summary
 * The hard-coded table of US federal holidays this whole engine is
 * driven from. Every month value here is 1-based for readability. Each
 * entry carries exactly one of 3 rule shapes: fixArr ([month, day]) for
 * a fixed calendar date, nthArr ([month, weekday, n]) meaning the n-th
 * occurrence of that weekday in that month, or lasArr ([month,
 * weekday]) meaning the last occurrence of that weekday in that month.
 * weekday itself matches Date.getDay()'s own encoding (Sun = 0 ... Sat
 * = 6), which is why MON_DAY_NUM/THU_DAY_NUM above exist, rather than
 * spelling out the raw numbers inline below.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const HOL_DEF_ARR : HolDefTyp[] = [ // What: Holiday Definition Array. Why: This is the single source of truth every US holiday computation in this file reads from. How: This is read by cmpYeaFun below, resolving each entry's own rule via datDefFun into a concrete date for whatever year is requested.


	{ keyStr : 'newyear',      namStr : 'New Year’s Day',             fixArr : [ 1, 1 ]               }, // What: New Year Definition Object. Why: This is a fixed-date federal holiday. How: This resolves to January 1st every year.
	{ keyStr : 'mlk',          namStr : 'Martin Luther King Jr. Day', nthArr : [ 1, MON_DAY_NUM, 3 ]  }, // What: MLK Day Definition Object. Why: This is an Nth-weekday federal holiday. How: This resolves to the 3rd Monday of January every year.
	{ keyStr : 'presidents',   namStr : 'Presidents’ Day',            nthArr : [ 2, MON_DAY_NUM, 3 ]  }, // What: Presidents Day Definition Object. Why: This is an Nth-weekday federal holiday. How: This resolves to the 3rd Monday of February every year.
	{ keyStr : 'memorial',     namStr : 'Memorial Day',               lasArr : [ 5, MON_DAY_NUM ]     }, // What: Memorial Day Definition Object. Why: This is a last-weekday federal holiday. How: This resolves to the last Monday of May every year.
	{ keyStr : 'juneteenth',   namStr : 'Juneteenth',                 fixArr : [ 6, 19 ]              }, // What: Juneteenth Definition Object. Why: This is a fixed-date federal holiday. How: This resolves to June 19th every year.
	{ keyStr : 'independence', namStr : 'Independence Day',           fixArr : [ 7, 4 ]               }, // What: Independence Day Definition Object. Why: This is a fixed-date federal holiday. How: This resolves to July 4th every year.
	{ keyStr : 'labor',        namStr : 'Labor Day',                  nthArr : [ 9, MON_DAY_NUM, 1 ]  }, // What: Labor Day Definition Object. Why: This is an Nth-weekday federal holiday. How: This resolves to the 1st Monday of September every year.
	{ keyStr : 'columbus',     namStr : 'Columbus Day',               nthArr : [ 10, MON_DAY_NUM, 2 ] }, // What: Columbus Day Definition Object. Why: This is an Nth-weekday federal holiday. How: This resolves to the 2nd Monday of October every year.
	{ keyStr : 'veterans',     namStr : 'Veterans Day',               fixArr : [ 11, 11 ]             }, // What: Veterans Day Definition Object. Why: This is a fixed-date federal holiday. How: This resolves to November 11th every year.
	{ keyStr : 'thanksgiving', namStr : 'Thanksgiving Day',           nthArr : [ 11, THU_DAY_NUM, 4 ] }, // What: Thanksgiving Definition Object. Why: This is an Nth-weekday federal holiday. How: This resolves to the 4th Thursday of November every year.
	{ keyStr : 'christmas',    namStr : 'Christmas Day',              fixArr : [ 12, 25 ]             }  // What: Christmas Definition Object. Why: This is a fixed-date federal holiday. How: This resolves to December 25th every year.


];

// #endregion HOL_DEF_ARR



const REG_DEF_OBJ : Record< string, { defArr : HolDefTyp[] } > = { US : { defArr : HOL_DEF_ARR } }; // What: Region Definition Object. Why: This is the country-keyed lookup cmpYeaFun resolves its region's rule table against, shaped so more regions can be added later without touching any caller. How: This currently defines just one entry, US, holding HOL_DEF_ARR as its own rule table.

// #endregion Constants



// #region Helpers

// #region Date Math

// #region lasDayFun

/**
 * lasDayFun = Last Day Function
 *
 * @summary
 * Resolves the actual calendar date of the last occurrence of a given
 * weekday within a month, e.g. the last Monday of May.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The calendar year to resolve the date
 *                    within.
 * @param monOneNum - Month One Number: The 1-based month number (1 = January).
 * @param dayIndNum - Day Index Number: The target weekday, matching
 *                    Date.getDay()'s own encoding (Sun = 0 ... Sat = 6).
 *
 * @returns The resolved Date for the month's last occurrence of that weekday.
 *
 * @example
 * ```ts
 * lasDayFun(2026, 5, MON_DAY_NUM) // => last Monday of May 2026
 * ```
 *
*/

function lasDayFun ( yeaValNum : number, monOneNum : number, dayIndNum : number ) : Date {


	const lasDatObj = new Date( yeaValNum, monOneNum, 0 );        // What: Last Date Object. Why: Day 0 of the next month is JavaScript's own idiom for the last day of this month, which every offset below is computed from. How: This constructs a Date one month ahead with a day value of 0, which Date normalizes back to the prior month's final day.
	const shiDayNum = ( lasDatObj.getDay() - dayIndNum + 7 ) % 7; // What: Shift Day Number. Why: The number of days to subtract from the month's last day to reach the last occurrence of the target weekday must always be a non-negative offset. How: This computes ( actual - target + 7 ) % 7, wrapping a negative difference back into 0-6.



	return new Date( yeaValNum, monOneNum - 1, lasDatObj.getDate() - shiDayNum ); // What: Last Weekday Date Return. Why: The caller needs the actual resolved calendar date for the month's last occurrence of the target weekday. How: This subtracts shiDayNum days from the month's own last calendar day.


}

// #endregion lasDayFun



// #region nthDayFun

/**
 * nthDayFun = Nth Day Function
 *
 * @summary
 * Resolves the actual calendar date of the Nth occurrence of a given
 * weekday within a month, e.g. the 2nd Monday of November.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The calendar year to resolve the date
 *                    within.
 * @param monOneNum - Month One Number: The 1-based month number (1 = January).
 * @param dayIndNum - Day Index Number: The target weekday, matching
 *                    Date.getDay()'s own encoding (Sun = 0 ... Sat = 6).
 * @param nthCouNum - Nth Count Number: Which occurrence of that weekday to
 *                    resolve, 1-based (e.g. 2 for the 2nd Monday).
 *
 * @returns The resolved Date for the Nth occurrence of that weekday.
 *
 * @example
 * ```ts
 * nthDayFun(2026, 10, MON_DAY_NUM, 2) // => 2nd Monday of Oct. 2026
 * ```
 *
*/

function nthDayFun ( yeaValNum : number, monOneNum : number, dayIndNum : number, nthCouNum : number ) : Date {


	const firDatObj = new Date( yeaValNum, monOneNum - 1, 1 );    // What: First Date Object. Why: The month's own first day is the anchor every weekday-offset calculation below is computed from. How: This constructs a Date for day 1 of the given month/year.
	const shiDayNum = ( dayIndNum - firDatObj.getDay() + 7 ) % 7; // What: Shift Day Number. Why: The number of days to add to the 1st of the month to reach the first occurrence of the target weekday must always be a non-negative offset. How: This computes ( target - actual + 7 ) % 7, wrapping a negative difference back into 0-6.



	return new Date( yeaValNum, monOneNum - 1, 1 + shiDayNum + ( nthCouNum - 1 ) * 7 ); // What: Nth Weekday Date Return. Why: The caller needs the actual resolved calendar date for the requested occurrence. How: This adds shiDayNum (to reach the first occurrence) plus 7 more days per additional occurrence requested.


}

// #endregion nthDayFun



// #region obsDatFun

/**
 * obsDatFun = Observed Date Function
 *
 * @summary
 * Applies the federal "observed" shift, for fixed-date holidays only: a
 * holiday landing on Saturday is observed the Friday before it, and one
 * landing on Sunday is observed the Monday after it. The table's
 * weekday-based holidays (an nth/last rule) fall on a Monday or Thursday,
 * so they never need this.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param actDatObj - Actual Date Object: The holiday's actual date.
 *
 * @returns The observed Date: actDatObj itself, unless it fell on a Saturday
 *          or Sunday, in which case the shifted weekday instead.
 *
 * @example
 * ```ts
 * obsDatFun(actDatObj) // => observed Date
 * ```
 *
*/

function obsDatFun ( actDatObj : Date ) : Date {


	const curDayNum = actDatObj.getDay(); // What: Current Day Number. Why: The federal observed-date shift depends on which weekday the actual holiday falls on. How: This reads actDatObj's own weekday via Date.getDay().


	if ( curDayNum === 6 ) return new Date( actDatObj.getFullYear(), actDatObj.getMonth(), actDatObj.getDate() - 1 ); // What: Saturday Shift Branch. Why: A federal holiday landing on Saturday is observed the Friday before it instead. How: This returns a Date one day earlier than actDatObj.



	if ( curDayNum === 0 ) return new Date( actDatObj.getFullYear(), actDatObj.getMonth(), actDatObj.getDate() + 1 ); // What: Sunday Shift Branch. Why: A federal holiday landing on Sunday is observed the Monday after it instead. How: This returns a Date one day later than actDatObj.



	return actDatObj; // What: Unshifted Date Return. Why: A holiday landing on any weekday but Saturday/Sunday is observed on its own actual date, unshifted. How: This returns actDatObj unchanged.


}

// #endregion obsDatFun

// #endregion Date Math



// #region Holiday Resolution

// #region datDefFun

/**
 * datDefFun = Date Definition Function
 *
 * @summary
 * Resolves one HOL_DEF_ARR entry's own rule (fixArr/nthArr/lasArr) into
 * a concrete calendar date for a given year.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param holDefObj - Holiday Definition Object: The holiday definition to
 *                    resolve, one HOL_DEF_ARR entry carrying exactly one of
 *                    fixArr/nthArr/lasArr.
 * @param yeaValNum - Year Value Number: The calendar year to resolve the date
 *                    within.
 *
 * @returns The resolved Date, or null if holDefObj carries none of the 3
 *          recognized rule shapes.
 *
 * @example
 * ```ts
 * datDefFun(holDefObj, 2026) // => resolved Date, or null
 * ```
 *
*/

function datDefFun ( holDefObj : HolDefTyp, yeaValNum : number ) : Date | null {


	if ( holDefObj.fixArr ) return new Date( yeaValNum, holDefObj.fixArr[ 0 ] - 1, holDefObj.fixArr[ 1 ] ); // What: Fixed Rule Branch. Why: A fixed-date holiday's actual calendar date never depends on any weekday math at all. How: This builds the date directly from the definition's own [month, day] pair.



	if ( holDefObj.nthArr ) return nthDayFun( yeaValNum, holDefObj.nthArr[ 0 ], holDefObj.nthArr[ 1 ], holDefObj.nthArr[ 2 ] ); // What: Nth Rule Branch. Why: An Nth-weekday holiday's actual calendar date depends on which weekday the month starts on. How: This delegates to nthDayFun with the definition's own [month, weekday, n] triple.



	if ( holDefObj.lasArr ) return lasDayFun( yeaValNum, holDefObj.lasArr[ 0 ], holDefObj.lasArr[ 1 ] ); // What: Last Rule Branch. Why: A last-weekday holiday's actual calendar date depends on which weekday the month ends on. How: This delegates to lasDayFun with the definition's own [month, weekday] pair.



	return null; // What: No Rule Return. Why: A malformed definition with none of fixArr/nthArr/lasArr set has no resolvable date at all. How: This returns null rather than throwing, matching this module's general null-for-unresolvable convention.


}

// #endregion datDefFun



// #region cmpYeaFun

/**
 * cmpYeaFun = Compute Year Function
 *
 * @summary
 * Resolves every defined holiday for a country in a given year into a
 * concrete calendar record. datObj and isoStr on each returned record are the
 * observed day (what people actually get off); actObj is the true
 * calendar day, and obsBoo flags whether the two differ.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The calendar year to resolve every
 *                    holiday for.
 * @param couCodStr - Country Code String: The 2-letter country code to resolve
 *                    holidays for, defaulting to 'US' (the only region this
 *                    module currently defines a rule table for).
 *
 * @returns An array of resolved holiday records, one per definition in the
 *          resolved region's own table.
 *
 * @example
 * ```ts
 * cmpYeaFun(2026, 'US') // => array of resolved holiday records
 * ```
 *
*/

function cmpYeaFun ( yeaValNum : number, couCodStr : string = 'US' ) : HolRcdTyp[] {


	const curRegObj = REG_DEF_OBJ[ couCodStr ] || REG_DEF_OBJ.US; // What: Current Region Object. Why: Every holiday needs resolving against its own region's own rule table, falling back to the US table when the given code is unrecognized. How: This looks up couCodStr in REG_DEF_OBJ, defaulting to the US entry.



	return curRegObj.defArr.map( ( holDefObj ) => { // What: Holiday Record Map. Why: Every definition in the resolved region's table needs converting into one resolved holiday record. How: This maps curRegObj.defArr, computing each entry's actual and observed dates below.


		const actDatObj = datDefFun( holDefObj, yeaValNum )!;                    // What: Actual Date Object. Why: Every record needs its true, un-shifted calendar date before any observed-day adjustment. How: This resolves holDefObj's own fixed/nth/last rule for yeaValNum via datDefFun. // What: Non-Null Note. Why: datDefFun returns null for a definition with no date rule. How: Every built-in definition carries exactly one of the three rules, so it always resolves.
		const obsDatObj = holDefObj.fixArr ? obsDatFun( actDatObj ) : actDatObj; // What: Observed Date Object. Why: Only a fixed-date holiday can fall on a weekend in this table, since its weekday rules are on a Monday or Thursday, so only it needs the federal observed-day shift. How: This applies obsDatFun only when holDefObj carries a fixArr rule, otherwise reuses actDatObj unshifted.



		return { // What: Holiday Record Object. Why: The caller needs one denormalized record per definition, carrying both the observed and actual dates so callers can tell whether they differ. How: This builds one plain object per curRegObj.defArr entry, mixing data straight from holDefObj with the two dates resolved above.


			actObj : actDatObj,                                        // What: Actual Object. Why: A caller wording itself around an observed shift needs the true calendar date too. How: This is actDatObj, resolved above.
			datObj : obsDatObj,                                        // What: Date Object. Why: This is the observed day, what people actually get off, which is what most callers care about. How: This is obsDatObj, resolved above.
			isoStr : isoDayFun( obsDatObj ),                           // What: ISO String. Why: Callers matching against a specific calendar day need a plain comparable string, not a Date instance. How: This converts obsDatObj via isoDayFun.
			keyStr : holDefObj.keyStr,                                 // What: Key String. Why: This is the stable identifier callers use to reference this specific holiday, e.g. to disable it. How: This is copied straight from holDefObj.keyStr.
			namStr : holDefObj.namStr,                                 // What: Name String. Why: This is the human-readable label callers display for this holiday. How: This is copied straight from holDefObj.namStr.
			obsBoo : isoDayFun( obsDatObj ) !== isoDayFun( actDatObj ) // What: Observed Boolean. Why: A caller needs to know whether the observed and actual dates actually differ, to word itself accordingly. How: This compares the two dates' own ISO strings for inequality.


		};


	} );


}

// #endregion cmpYeaFun



// #region defStaFun

/**
 * defStaFun = Default State Function
 *
 * @summary
 * Returns the canonical empty holidays-state shape: the US region, no
 * holidays disabled, and no custom recurring days off.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The canonical empty holidays-state object.
 *
 * @example
 * ```ts
 * defStaFun() // => { country: 'US', custom: [], disabled: [] }
 * ```
 *
*/

function defStaFun () : HolStaTyp { return { country : 'US', custom : [], disabled : [] }; } // What: Default State Body. Why: A caller needs a safe, well-shaped holidays-state object, whether for a fresh install or as a fallback when state.holidays is missing entirely. How: This returns the canonical empty shape with no holidays disabled and no custom days off.

// #endregion defStaFun



// #region resStaFun

/**
 * resStaFun = Resolve State Function
 *
 * @summary
 * Returns the given holidays state, or the canonical empty one from
 * defStaFun when it's missing, as it is on a very old save that predates
 * the holidays field.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param holStaObj - Holiday State Object: The persisted holidays state
 *                    object, or a falsy value.
 *
 * @returns The holidays state to read from.
 *
 * @example
 * ```ts
 * resStaFun(undefined) // => { country: 'US', custom: [], disabled: [] }
 * ```
 *
*/

function resStaFun ( holStaObj : HolStaTyp | null | undefined ) : HolStaTyp { return holStaObj || defStaFun(); } // What: Resolve State Body. Why: A reader of a holidays state needs a real shape even when the state carries none. How: This returns holStaObj, falling back to defStaFun's canonical empty shape when it's falsy.

// #endregion resStaFun



// #region actYeaFun

/**
 * actYeaFun = Active Year Function
 *
 * @summary
 * Resolves the active days off in a year: every computed holiday the
 * user hasn't disabled, plus their own custom recurring days resolved
 * to this specific year, as one combined, flat list.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param holStaObj - Holiday State Object: The persisted holidays state object
 *                    ({ country, disabled, custom }), or a falsy value to fall
 *                    back to defStaFun's canonical empty shape through
 *                    resStaFun.
 * @param yeaValNum - Year Value Number: The calendar year to resolve active
 *                    days off for.
 *
 * @returns An array of active holiday/custom-day records for the year.
 *
 * @example
 * ```ts
 * actYeaFun(holStaObj, 2026) // => array of active day-off records
 * ```
 *
*/

function actYeaFun ( holStaObj : HolStaTyp | null | undefined, yeaValNum : number ) : HolRcdTyp[] {


	const resHolObj = resStaFun( holStaObj );   // What: Resolved Holidays Object. Why: A caller might pass a missing/undefined holidays state, which still needs a safe fallback to read from below. How: This falls back to defStaFun's canonical empty shape through resStaFun when holStaObj is falsy.
	const disKeyArr = resHolObj.disabled || []; // What: Disabled Key Array. Why: A very old persisted state might be missing this field entirely. How: This falls back to an empty array when resHolObj.disabled is missing.

	const cmpActArr = cmpYeaFun( yeaValNum, resHolObj.country ) // What: Computed Active Array. Why: This starts from every defined holiday for the year, before disabled ones are dropped. How: This computes every holiday record for yeaValNum against resHolObj.country.
		.filter( ( cmpRcdObj ) => !disKeyArr.includes( cmpRcdObj.keyStr ) ) // What: Disabled Filter. Why: A holiday the user has switched off must never appear in the active list. How: This keeps only records whose key is absent from disKeyArr.
		.map( ( cmpRcdObj ) => ( { ...cmpRcdObj, cusBoo : false } ) );      // What: Custom Flag Map. Why: Every surviving record needs marking as a computed (non-custom) holiday, for callers that tell the two kinds apart. How: This spreads each record and sets cusBoo to false.



	const cusDayArr = ( resHolObj.custom || [] ).map( ( cusDefObj ) => { // What: Custom Day Array. Why: The user's own recurring custom days off need resolving to this specific year too, each flagged as custom. How: This maps every saved custom definition to a concrete date for yeaValNum.


		const cusLasNum = dimCouFun( yeaValNum, cusDefObj.month );                                          // What: Custom Last Day Number. Why: A February 29 custom holiday has no February 29 in a year that isn't a leap year, and Date would roll it to March 1. How: This reads the month's last day for yeaValNum.
		const cusDatObj = new Date( yeaValNum, cusDefObj.month - 1, Math.min( cusDefObj.day, cusLasNum ) ); // What: Custom Date Object. Why: A custom definition only stores month/day; the specific year still needs resolving here, and a day past the month's end belongs on its last day. How: This constructs the Date from yeaValNum plus the definition's own month and its day, held to cusLasNum.



		return { // What: Custom Record Object. Why: Every resolved custom day needs the same record shape as a computed holiday, so callers can treat them uniformly. How: This builds one record, prefixing the key so it can never collide with a computed holiday's own key.


			cusBoo : true,                     // What: Custom Boolean. Why: A caller needs to tell this record apart from a computed built-in holiday. How: This is always true for a record built from the user's own custom list.
			datObj : cusDatObj,                // What: Date Object. Why: This is the resolved concrete date for yeaValNum. How: This is cusDatObj, resolved above.
			isoStr : isoDayFun( cusDatObj ),   // What: ISO String. Why: Callers matching against a specific calendar day need a plain comparable string, not a Date instance. How: This converts cusDatObj via isoDayFun.
			keyStr : 'custom:' + cusDefObj.id, // What: Key String. Why: This is the stable identifier for this custom day, namespaced so it can never collide with a computed holiday's own key. How: This prefixes cusDefObj.id with 'custom:'.
			namStr : cusDefObj.name            // What: Name String. Why: This is the human-readable label callers display for this custom day. How: This is copied straight from cusDefObj.name.


		};


	} );



	return [ ...cmpActArr, ...cusDayArr ]; // What: Active Holidays Return. Why: The caller wants one combined, flat list of every active day off for the year. How: This concatenates the computed and custom arrays via spread.


}

// #endregion actYeaFun



// #region holInfFun

/**
 * holInfFun = Holiday Info Function
 *
 * @summary
 * Finds the active day off a given date falls on, returning its full
 * record (or null), so a caller can tell a built-in holiday from a
 * user-added one and word itself accordingly. Checks the neighboring years
 * too, because an observed shift can push a holiday across a year boundary
 * (New Year's Day on a Saturday is observed Dec 31 of the prior year).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param holStaObj - Holiday State Object: The persisted holidays state object
 *                    to check against, in the same shape actYeaFun accepts.
 * @param cheDatObj - Check Date Object: The date being checked.
 *
 * @returns The matching full holiday/custom-day record, or null if cheDatObj
 *          is not an active day off.
 * @see {@link hitHolObj}
 *
 * @example
 * ```ts
 * holInfFun(holStaObj, cheDatObj) // => holiday record, or null
 * ```
 *
*/

function holInfFun ( holStaObj : HolStaTyp | null | undefined, cheDatObj : Date ) : HolRcdTyp | null {


	const tarIsoStr = isoDayFun( cheDatObj );  // What: Target ISO String. Why: Every candidate year's own active list needs comparing against the queried date as a plain string, not a Date instance. How: This converts cheDatObj via isoDayFun once, reused across every loop iteration below.
	const curYeaNum = cheDatObj.getFullYear(); // What: Current Year Number. Why: The neighboring-year search below needs an anchor year to offset from. How: This reads cheDatObj's own calendar year.


	for ( const cheYeaNum of [ curYeaNum - 1, curYeaNum, curYeaNum + 1 ] ) { // What: Neighboring Year Loop. Why: An observed shift can push a holiday across a year boundary, so the year before and after must be checked too, not just curYeaNum itself. How: This walks the prior, current, and next calendar year in turn.


		const hitHolObj = actYeaFun( holStaObj, cheYeaNum ).find( ( cmpRcdObj ) => cmpRcdObj.isoStr === tarIsoStr ); // What: Hit Holiday Object. Why: Whichever active record (if any) actually falls on the queried date for this candidate year is what the caller wants. How: This searches cheYeaNum's own active list for a matching ISO string.


		if ( hitHolObj ) return hitHolObj; // What: Hit Found Guard. Why: The first matching year's own record is enough; there's no need to keep searching once found. How: This returns the matched full record immediately.


	}



	return null; // What: No Hit Return. Why: None of the 3 candidate years had an active record on the queried date. How: This returns null, this module's convention for "not a day off".


}

// #endregion holInfFun



// #region holDatFun

/**
 * holDatFun = Holiday Date Function
 *
 * @summary
 * Checks whether a given date is an active day off, returning just its
 * name (or null), from the same lookup holInfFun makes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param holStaObj - Holiday State Object: The persisted holidays state object
 *                    to check against, in the same shape actYeaFun accepts.
 * @param cheDatObj - Check Date Object: The date being checked.
 *
 * @returns The matching holiday/custom-day's own name, or null if cheDatObj is
 *          not an active day off.
 *
 * @example
 * ```ts
 * holDatFun(holStaObj, cheDatObj) // => holiday name, or null
 * ```
 *
*/

function holDatFun ( holStaObj : HolStaTyp | null | undefined, cheDatObj : Date ) : string | null {


	const hitHolObj = holInfFun( holStaObj, cheDatObj ); // What: Hit Holiday Object. Why: The name comes from the same neighboring-year lookup the full record does. How: This finds the record cheDatObj falls on, or null.



	return hitHolObj ? hitHolObj.namStr : null; // What: Holiday Name Return. Why: This caller wants only the name, or null for "not a day off". How: This reads the record's own name when one was found.


}

// #endregion holDatFun

// #endregion Holiday Resolution

// #endregion Helpers



// #region Exports

const HOL_NAM_OBJ = { // What: Holidays Namespace Object. Why: This is the module's whole public API, the single object the consuming files import and call through. How: This maps the five functions the rest of the app calls onto external property names matching them exactly.


	cmpYeaFun : cmpYeaFun, // What: Compute Year Function. Why: This exposes the per-year computation of every defined holiday's record. How: This exports cmpYeaFun under its own matching name.
	defStaFun : defStaFun, // What: Default State Function. Why: This exposes the canonical empty holidays-state shape. How: This exports defStaFun under its own matching name.
	holDatFun : holDatFun, // What: Holiday Date Function. Why: This exposes the check of whether a specific date is a holiday, returning its name. How: This exports holDatFun under its own matching name.
	holInfFun : holInfFun, // What: Holiday Info Function. Why: This exposes a specific date's full holiday record. How: This exports holInfFun under its own matching name.
	resStaFun : resStaFun  // What: Resolve State Function. Why: This exposes the fallback that reads a holidays state an old save may lack. How: This exports resStaFun under its own matching name.


};



export { HOL_NAM_OBJ }; // What: Named Export. Why: The one namespace object carries this file's holiday engine. How: This exports HOL_NAM_OBJ by name at the very end of the file.

// #endregion Exports


