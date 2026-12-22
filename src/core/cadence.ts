


// #region Imports

import { DAY_FUL_ARR } from '../utils/date.ts';  // What: Day Full Array. Why: Cadence summaries and the locked-day tip name a weekday in full. How: This is indexed by a weekday number such as anchorDow or nthWeekday.
import { DAY_IND_ARR } from '../utils/date.ts';  // What: Day Index Array. Why: The weekly gate falls back to every weekday when a picker has no valid daysOfWeek. How: This holds every weekday number from 0 to 6, copied where it's stored.
import { dimCouFun   } from '../utils/date.ts';  // What: Days-In-Month Count Function. Why: Monthly and yearly anchors clamp to the month's real length. How: This is called with a year and 1-based month.
import { isaIntFun   } from '../utils/guard.ts'; // What: Is-An Integer Function. Why: Saved anchor fields may be missing, and normalizing them needs TypeScript to know a passing value is a number. How: This replaces Number.isInteger in every anchor check.
import { isoDayFun   } from '../utils/date.ts';  // What: ISO Day Function. Why: Period keys are local-calendar YYYY-MM-DD strings. How: This formats a Date as that key.
import { midDatFun   } from '../utils/date.ts';  // What: Midnight Date Function. Why: Period-start comparisons must ignore whatever time-of-day a date carries. How: This rebuilds a Date from its own year, month, and day alone.
import { MON_ABB_ARR } from '../utils/date.ts';  // What: Month Abbreviation Array. Why: A yearly nth-weekday summary names its month in short form. How: This is indexed by anchorMonth minus 1.
import { nwmDayFun   } from '../utils/date.ts';  // What: Nth-Weekday-Month Day Function. Why: An nth-weekday cadence needs the day that weekday falls on. How: This is called with a year, month, nth, and weekday.
import { ordSufFun   } from '../utils/date.ts';  // What: Ordinal Suffix Function. Why: Cadence summaries read days as ordinals like 1st or 22nd. How: This is called with the day number.


import type { CadNamTyp } from './data-model.ts'; // What: Cadence Name Type. Why: isaCadFun narrows a checked string to a real cadence. How: This is its type guard's target.
import type { PclRowTyp } from './data-model.ts'; // What: Pick-Log Row Type. Why: fulPerFun searches the pick log for this period's completed run. How: This types its picLogArr parameter.
import type { PicRcdTyp } from './data-model.ts'; // What: Picker Record Type. Why: Every cadence field read here is a picker field. How: This is picked from to build CadFieTyp and CadNorTyp.

// #endregion Imports



/**
 * cadence.ts = Picker Cadence
 *
 * @summary
 * A per-picker gate controlling when a picker surfaces on Today, and (for
 * display) which unit word the ease Soonest/Latest steppers use. The
 * cadence field is one of 'daily' (the default), 'weekly', 'monthly', or
 * 'yearly'.
 *
 * Daily has no anchor at all: it surfaces every day, matching the app's
 * original behavior from before cadence existed. Weekly surfaces on a
 * chosen weekday (anchorDow, 0 for Sunday through 6 for Saturday).
 * Monthly surfaces on a chosen day of the month (dateMode 'date',
 * anchorDom 1 through 31, clamped to the month's own last day for a
 * short month, so 31 lands on Feb 28 or 29) or on the Nth occurrence of
 * a weekday within that month (dateMode 'nthWeekday', nthOrdinal 1
 * through 5, nthWeekday 0 through 6, clamped to the 4th whenever a
 * requested 5th doesn't occur that month; every month has at least 4 of
 * any given weekday, so only a 5th can ever be missing). Yearly works
 * the same way, but anchors to a chosen month and day instead of just a
 * day: dateMode 'date' with anchorMonth 1 through 12 and anchorDay 1
 * through 31 (Feb 29 clamps to Feb 28 in a common year), or dateMode
 * 'nthWeekday' with the same nthOrdinal/nthWeekday fields and clamp as
 * monthly, scoped to that one anchor month.
 *
 * The dateMode/nthOrdinal/nthWeekday fields and their semantics match
 * tasks.ts' own monthly reminders; the calendar math both share, such
 * as the days in a month, comes from utils/date.ts, while each module
 * keeps its own schedule logic.
 *
 * Period model: each cadence divides the calendar into consecutive
 * periods whose boundary is the anchor. The period a date falls in is
 * identified by its own start date (perStaFun below), the most recent
 * anchor occurrence on or before that date. A picker's pick, once
 * surfaced, persists across days until it's completed; the next anchor
 * then opens a fresh period. "Completed this period" means a done
 * pick-log row dated on or after the current period's own start.
 *
 * Charging is per run (done-gated), and a cadence picker runs once per period,
 * so the ease Soonest/Latest stepper number is periods-until-due in the
 * cadence's own unit, not calendar days at all: there is no day conversion
 * anywhere in this file. pickers.ts turns this into each item's drift.
 *
 * The exported CAD_NAM_OBJ namespace object's property names match the names
 * of the internal implementations they map to. The explicit `name : name`
 * mapping (never JS shorthand) is kept anyway, so a future internal rename
 * still has to touch the export deliberately rather than silently renaming
 * the external API.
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

type CadFieTyp = Partial< Pick< PicRcdTyp, 'anchorDay' | 'anchorDom' | 'anchorDow' | 'anchorMonth' | 'cadence' | 'dateMode' | 'daysOfWeek' | 'id' | 'lastRunPeriod' | 'nthOrdinal' | 'nthWeekday' > >; // What: Cadence Field Type. Why: The cadence helpers that take a picker read only its cadence fields, from saved pickers and half-filled drafts alike. How: This picks those fields from PicRcdTyp, all optional, since these helpers fall back to a default where one is missing.

// #endregion Types



// #region Constants

const CAD_STR_ARR : string[] = [ 'daily', 'weekly', 'monthly', 'yearly' ]; // What: Cadence String Array. Why: This is the fixed set of valid cadence values every picker's own cadence field must fall back to one of. How: This is read by isaCadFun below.

// #endregion Constants



// #region Helpers

// #region Cadence Normalization

// #region isaCadFun

/**
 * isaCadFun = Is-A Cadence Function
 *
 * @summary
 * Whether a value is one of the 4 recognized cadence strings in
 * CAD_STR_ARR. A missing or corrupted cadence (undefined, an old value,
 * a typo) returns false, so the caller can fall back to 'daily'.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param cadValStr - Cadence Value String: The value to check.
 *
 * @returns Whether cadValStr is a real cadence value.
 *
 * @example
 * ```ts
 * isaCadFun('weekly') // => true
 * ```
 *
*/

const isaCadFun = ( cadValStr : string | undefined ) : cadValStr is CadNamTyp => !!cadValStr && CAD_STR_ARR.includes( cadValStr ); // What: Is-A Cadence Function. Why: norCadFun needs to tell a real, already-valid cadence value apart from a missing or corrupted one. How: This checks cadValStr against CAD_STR_ARR.

// #endregion isaCadFun



// #region isaDayFun

/**
 * isaDayFun = Is-A Day Function
 *
 * @summary
 * Whether a picker is scheduled on a given weekday. A picker with no
 * daysOfWeek list runs every day, and one with a list runs only on the
 * weekdays it names.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker-shaped object whose
 *                    daysOfWeek is checked.
 * @param dowValNum - Day-Of-Week Value Number: The weekday to check, 0 for
 *                    Sunday through 6 for Saturday.
 *
 * @returns Whether the picker runs on that weekday.
 *
 * @example
 * ```ts
 * isaDayFun(picCadObj, 1) // => true
 * ```
 *
*/

const isaDayFun = ( picCadObj : CadFieTyp, dowValNum : number ) : boolean => !Array.isArray( picCadObj.daysOfWeek ) || picCadObj.daysOfWeek.includes( dowValNum ); // What: Is-A Day Function. Why: A picker with no weekday list runs every day, and one with a list runs only on the weekdays it names. How: This is true with no weekday list, or when dowValNum is in it.

// #endregion isaDayFun



type CadNorTyp = Required< Pick< PicRcdTyp, 'anchorDay' | 'anchorDom' | 'anchorDow' | 'anchorMonth' | 'cadence' | 'dateMode' | 'nthOrdinal' | 'nthWeekday' > >; // What: Cadence Normalized Type. Why: norCadFun hands back a complete, defaulted set of cadence fields. How: This picks those eight fields from PicRcdTyp, every one required.

// #region norCadFun

/**
 * norCadFun = Normalize Cadence Function
 *
 * @summary
 * Normalizes/defaults the cadence fields on a picker-like object.
 * picLikObj may be a partial draft (a new-picker form value), not
 * necessarily an already-persisted picker, so every field below falls
 * back to a sensible default rather than assuming it's already present.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picLikObj - Picker Like Object: The picker-like object to
 *                    normalize, defaulting to an empty object for a
 *                    brand new draft with nothing set yet.
 *
 * @returns A full { cadence, anchorDow, anchorDom, anchorMonth, anchorDay,
 *          dateMode, nthOrdinal, nthWeekday } object, every field either taken
 *          from picLikObj or defaulted: the anchors and nthWeekday to the
 *          current date's own values, cadence to 'daily', dateMode to 'date',
 *          and nthOrdinal to 1.
 *
 * @example
 * ```ts
 * norCadFun(picLikObj) // => normalized cadence fields object
 * ```
 *
*/

function norCadFun ( picLikObj : CadFieTyp = {} ) : CadNorTyp {


	const curDatObj = new Date();                                                   // What: Current Date Object. Why: The anchor and weekday defaults below fall back to today's own value when picLikObj has nothing set. How: This is read once and reused across the whole return object below.
	const curCadStr = isaCadFun( picLikObj.cadence ) ? picLikObj.cadence : 'daily'; // What: Current Cadence String. Why: An invalid or missing cadence value must fall back to 'daily' rather than propagate a bad value. How: This checks picLikObj's own cadence via isaCadFun, defaulting to 'daily' otherwise.



	return { // What: Normalized Cadence Object Return. Why: The result is a complete, defaulted set of cadence fields, whatever picLikObj did or didn't already have. How: This builds the object below from curCadStr, curDatObj, and picLikObj's own existing fields.


		anchorDay   : isaIntFun( picLikObj.anchorDay ) ? picLikObj.anchorDay : curDatObj.getDate(),          // What: Anchor Day. Why: A yearly cadence also needs its own chosen day within anchorMonth, defaulted to today's when not yet set. How: This keeps picLikObj's own anchorDay when it's a real integer, curDatObj's own date otherwise.
		anchorDom   : isaIntFun( picLikObj.anchorDom ) ? picLikObj.anchorDom : curDatObj.getDate(),          // What: Anchor Day-Of-Month. Why: A monthly cadence needs its own chosen day-of-month, defaulted to today's when not yet set. How: This keeps picLikObj's own anchorDom when it's a real integer, curDatObj's own date otherwise.
		anchorDow   : isaIntFun( picLikObj.anchorDow ) ? picLikObj.anchorDow : curDatObj.getDay(),           // What: Anchor Day-Of-Week. Why: A weekly cadence needs its own chosen weekday, defaulted to today's when not yet set. How: This keeps picLikObj's own anchorDow when it's a real integer, curDatObj's own weekday otherwise.
		anchorMonth : isaIntFun( picLikObj.anchorMonth ) ? picLikObj.anchorMonth : curDatObj.getMonth() + 1, // What: Anchor Month. Why: A yearly cadence needs its own chosen month, defaulted to today's when not yet set. How: This keeps picLikObj's own anchorMonth when it's a real integer, curDatObj's own 1-indexed month otherwise.
		cadence     : curCadStr,                                                                             // What: Cadence. Why: This is the already-validated/defaulted cadence value computed above. How: This is just curCadStr, computed above via isaCadFun.
		dateMode    : picLikObj.dateMode === 'nthWeekday' ? 'nthWeekday' : 'date',                           // What: Date Mode. Why: Monthly/yearly cadences need to know whether a plain date or an nth-weekday rule decides the anchor day. How: This keeps 'nthWeekday' only when picLikObj already says so, 'date' otherwise.
		nthOrdinal  : isaIntFun( picLikObj.nthOrdinal ) ? picLikObj.nthOrdinal : 1,                          // What: Nth Ordinal. Why: Nth-weekday mode needs which occurrence (1st through 5th) to target. How: This keeps picLikObj's own nthOrdinal when it's a real integer, 1 otherwise.
		nthWeekday  : isaIntFun( picLikObj.nthWeekday ) ? picLikObj.nthWeekday : curDatObj.getDay()          // What: Nth Weekday. Why: Nth-weekday mode also needs which weekday to target. How: This keeps picLikObj's own nthWeekday when it's a real integer, curDatObj's own weekday otherwise.


	};


}

// #endregion norCadFun



// #region resCadFun

/**
 * resCadFun = Resolve Cadence Function
 *
 * @summary
 * The cadence a picker runs on, 'daily' when it has none set. The weekday,
 * period, summary, and pick-log helpers in this file read a picker's cadence
 * through this one default, so a picker with no cadence of its own behaves as
 * a daily one there.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker-shaped object to read,
 *                    or null or undefined for none.
 *
 * @returns The picker's cadence, or 'daily' when it has none.
 *
 * @example
 * ```ts
 * resCadFun(picCadObj) // => 'weekly'
 * ```
 *
*/

const resCadFun = ( picCadObj : CadFieTyp | null | undefined ) : CadNamTyp => picCadObj?.cadence || 'daily'; // What: Resolve Cadence Function. Why: A picker with no cadence of its own is a daily one, and every cadence branch needs that same default. How: This reads picCadObj's own cadence, falling back to 'daily'.

// #endregion resCadFun



// #region enfWeeFun

/**
 * enfWeeFun = Enforce Weekly Function
 *
 * @summary
 * Weekly cadence and daysOfWeek could otherwise contradict each other
 * (anchor Monday while Mondays are excluded means every run is
 * permanently deferred and every label is wrong). So a weekly picker's
 * own anchor day is added to daysOfWeek when it is missing there.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker-shaped object to
 *                    check.
 *
 * @returns The corrected daysOfWeek array (with the anchor day added when it
 *          was missing), or the same array unchanged when nothing needs
 *          adding.
 * @see {@link dowSetArr}
 *
 * @example
 * ```ts
 * enfWeeFun(picCadObj) // => corrected daysOfWeek array
 * ```
 *
*/

function enfWeeFun ( picCadObj : CadFieTyp | null | undefined ) : number[] {


	const dowSetArr = picCadObj && Array.isArray( picCadObj.daysOfWeek ) ? picCadObj.daysOfWeek : [ ...DAY_IND_ARR ]; // What: Day-Of-Week Set Array. Why: A missing or malformed daysOfWeek must still fall back to every day allowed. How: This keeps picCadObj's own daysOfWeek only when it's a real array, defaulting to all 7 days otherwise.



	if ( !picCadObj || resCadFun( picCadObj ) !== 'weekly' ) return dowSetArr; // What: Non-Weekly Guard. Why: This enforcement only applies to a weekly cadence at all. How: This returns dowSetArr unchanged when picCadObj is missing or not weekly.



	const ancDowNum = isaIntFun( picCadObj.anchorDow ) ? picCadObj.anchorDow : null; // What: Anchor Day-Of-Week Number. Why: The check below needs a real anchor day to compare against, not a possibly-missing one. How: This reads picCadObj's own anchorDow only when it's a real integer, null otherwise.


	if ( ancDowNum === null || dowSetArr.includes( ancDowNum ) ) return dowSetArr; // What: Already-Included Guard. Why: With no real anchor day, or one already inside dowSetArr, there is nothing to add. How: This returns dowSetArr unchanged in either case.



	return [ ...dowSetArr, ancDowNum ].sort( ( dowOneNum, dowTwoNum ) => dowOneNum - dowTwoNum ); // What: Corrected Return. Why: The anchor day must be added and the result kept in ascending weekday order. How: This appends ancDowNum to dowSetArr and sorts the result numerically.


}

// #endregion enfWeeFun

// #endregion Cadence Normalization



// #region Period Resolution

// #region tarDayFun

/**
 * tarDayFun = Target Day Function
 *
 * @summary
 * Resolves a day-of-month for either a monthly (anchorDom) or yearly
 * (anchorDay, within its own fixed anchor month) cadence, honoring
 * nth-weekday mode for either. domFieStr is which raw field on
 * picCadObj holds its plain date-of-month value ('anchorDom' for
 * monthly, 'anchorDay' for yearly), shared so perStaFun's monthly and
 * yearly branches don't each duplicate the dateMode branch below.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker whose cadence
 *                    fields (dateMode, nthOrdinal, nthWeekday, and
 *                    whichever field domFieStr names) are being
 *                    resolved.
 * @param yeaValNum - Year Value Number: The calendar year to compute
 *                    against.
 * @param monOneNum - Month One Number: The 1-indexed month to compute
 *                    against.
 * @param domFieStr - Day-Of-Month Field String: Which of picCadObj's
 *                    own fields holds its plain date-of-month value,
 *                    'anchorDom' or 'anchorDay'.
 *
 * @returns The resolved day-of-month, from picCadObj's own plain value
 *          (clamped to the month's own real length) or, in nth-weekday mode,
 *          from nwmDayFun.
 *
 * @example
 * ```ts
 * tarDayFun(picCadObj, yeaValNum, monOneNum, domFieStr) // => day number
 * ```
 *
*/

function tarDayFun ( picCadObj : CadFieTyp, yeaValNum : number, monOneNum : number, domFieStr : 'anchorDay' | 'anchorDom' ) : number { return picCadObj.dateMode === 'nthWeekday' ? nwmDayFun( yeaValNum, monOneNum, picCadObj.nthOrdinal ?? 1, picCadObj.nthWeekday ?? 0 ) : Math.min( picCadObj[ domFieStr ] ?? 1, dimCouFun( yeaValNum, monOneNum ) ); } // What: Target Day Body. Why: perStaFun needs this exact same dateMode branch for both monthly and yearly cadences. How: This resolves via nwmDayFun in nth-weekday mode, or picCadObj's own plain field (clamped to the real month length) otherwise.

// #endregion tarDayFun



// #region perStaFun

/**
 * perStaFun = Period Start Function
 *
 * @summary
 * The start date (a Date at midnight) of the period cheDatObj falls in,
 * the most recent anchor on or before cheDatObj. Daily returns cheDatObj
 * itself (at midnight).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker whose cadence sets the
 *                    period.
 * @param cheDatObj - Check Date Object: The moment to check; defaults to right
 *                    now.
 *
 * @returns The Date (at midnight) that starts cheDatObj's own current period.
 * @see {@link midDatObj}
 * @see {@link weeStaObj}
 * @see {@link curAncObj}
 *
 * @example
 * ```ts
 * perStaFun(picCadObj, cheDatObj) // => period start Date
 * ```
 *
*/

function perStaFun ( picCadObj : CadFieTyp, cheDatObj : Date = new Date() ) : Date {


	const curCadStr = resCadFun( picCadObj ); // What: Current Cadence String. Why: Every branch below needs picCadObj's own cadence, defaulted to 'daily'. How: This reads picCadObj.cadence, falling back to 'daily' when missing.
	const midDatObj = midDatFun( cheDatObj ); // What: Midnight Date Object. Why: Every branch below computes its own period start relative to cheDatObj with its time-of-day stripped. How: This calls midDatFun once and reuses the result throughout.


	if ( curCadStr === 'daily' ) return midDatObj; // What: Daily Case Return. Why: Daily has no anchor, so every day is its own period, starting at its own midnight. How: This returns midDatObj directly.



	if ( curCadStr === 'weekly' ) { // What: Weekly Case Check. Why: A weekly period's own start needs stepping back to the most recent anchor weekday, a multi-step calculation unlike daily's direct return. How: This branches into the anchor-weekday step-back below whenever curCadStr is 'weekly'.


		const ancDowNum = picCadObj.anchorDow ?? midDatObj.getDay();  // What: Anchor Day-Of-Week Number. Why: A weekly period's own start is whichever weekday anchorDow names. How: This reads picCadObj's own anchorDow, defaulting to midDatObj's own weekday (a no-op) when missing.
		const bacDayNum = ( midDatObj.getDay() - ancDowNum + 7 ) % 7; // What: Back Day Number. Why: The period start is whatever anchor weekday most recently occurred on or before midDatObj. How: This computes how many days to step back from midDatObj's own weekday to reach ancDowNum, wrapping via modulo 7.
		const weeStaObj = new Date( midDatObj );                      // What: Weekly Start Object. Why: The actual period-start date must be built from a fresh Date, since setDate below mutates in place. How: This copies midDatObj so the setDate call below mutates the copy and leaves midDatObj unchanged.


		weeStaObj.setDate( midDatObj.getDate() - bacDayNum ); // What: Weekly Start Date Set. Why: This is the actual step back to the most recent anchor weekday. How: This mutates weeStaObj in place to midDatObj's own date minus bacDayNum.



		return weeStaObj; // What: Weekly Case Return. Why: The caller needs the freshly-stepped-back Date, not midDatObj itself. How: This returns weeStaObj, already stepped back above.


	}



	if ( curCadStr === 'monthly' ) { // What: Monthly Case Check. Why: A monthly period's own start depends on whether midDatObj has already reached this month's anchor day or still belongs to the previous month's, a multi-step resolution unlike daily's direct return. How: This branches into the current-month guard and previous-month fallback below whenever curCadStr is 'monthly'.


		const curTarNum = tarDayFun( picCadObj, midDatObj.getFullYear(), midDatObj.getMonth() + 1, 'anchorDom' ); // What: Current Target Number. Why: This month's own anchor day-of-month must be known before deciding whether midDatObj has already passed it. How: This calls tarDayFun for midDatObj's own year and month.


		if ( midDatObj.getDate() >= curTarNum ) return new Date( midDatObj.getFullYear(), midDatObj.getMonth(), curTarNum ); // What: Current Month Guard. Why: Once midDatObj has reached (or passed) this month's own anchor day, that day itself is the period start. How: This returns that anchor date directly when midDatObj's own date is already at or past curTarNum.



		const preMonObj = new Date( midDatObj.getFullYear(), midDatObj.getMonth() - 1, 1 );                       // What: Previous Month Object. Why: Before this month's own anchor day, the period actually started back in the previous month. How: This builds a Date for the 1st of the month before midDatObj's own.
		const preTarNum = tarDayFun( picCadObj, preMonObj.getFullYear(), preMonObj.getMonth() + 1, 'anchorDom' ); // What: Previous Target Number. Why: The previous month's own anchor day is what the period actually started on. How: This calls tarDayFun for preMonObj's own year and month.



		return new Date( preMonObj.getFullYear(), preMonObj.getMonth(), preTarNum ); // What: Monthly Case Return. Why: The caller needs the previous month's own anchor date as the period start. How: This builds that Date from preMonObj's own year/month and preTarNum.


	}



	if ( curCadStr === 'yearly' ) { // What: Yearly Case Check. Why: A yearly period's own start depends on whether midDatObj has already reached this year's anchor date or still belongs to the previous year's, a multi-step resolution unlike daily's direct return. How: This branches into the current-year guard and previous-year fallback below whenever curCadStr is 'yearly'.


		const monIndNum = ( picCadObj.anchorMonth ?? 1 ) - 1;                                          // What: Month Index Number. Why: The Date constructors below need the anchor month as a 0-indexed JS Date month, and each tarDayFun call adds 1 back to it. How: This subtracts 1 from picCadObj's own anchorMonth, defaulted to January.
		const curTarNum = tarDayFun( picCadObj, midDatObj.getFullYear(), monIndNum + 1, 'anchorDay' ); // What: Current Target Number. Why: This year's own anchor day within anchorMonth must be known before deciding whether midDatObj has already passed it. How: This calls tarDayFun for midDatObj's own year and monIndNum.
		const curAncObj = new Date( midDatObj.getFullYear(), monIndNum, curTarNum );                   // What: Current Anchor Object. Why: The guard below needs a real Date to compare midDatObj against, not just a day number. How: This builds that Date from midDatObj's own year, monIndNum, and curTarNum.


		if ( midDatObj >= curAncObj ) return curAncObj; // What: Current Year Guard. Why: Once midDatObj has reached (or passed) this year's own anchor date, that date itself is the period start. How: This returns curAncObj directly when midDatObj is already at or past it.



		const preYeaNum = midDatObj.getFullYear() - 1;                                   // What: Previous Year Number. Why: Before this year's own anchor date, the period actually started back in the previous year. How: This subtracts 1 from midDatObj's own year.
		const preTarNum = tarDayFun( picCadObj, preYeaNum, monIndNum + 1, 'anchorDay' ); // What: Previous Target Number. Why: The previous year's own anchor day is what the period actually started on. How: This calls tarDayFun for preYeaNum and monIndNum.



		return new Date( preYeaNum, monIndNum, preTarNum ); // What: Yearly Case Return. Why: The caller needs the previous year's own anchor date as the period start. How: This builds that Date from preYeaNum, monIndNum, and preTarNum.


	}



	return midDatObj; // What: Fallback Return. Why: An unrecognized cadence value has no defined period rule, so this defaults to treating cheDatObj's own midnight as the period start, same as daily. How: This returns midDatObj for any cadence not already handled above.


}

// #endregion perStaFun



// #region perKeyFun

/**
 * perKeyFun = Period Key Function
 *
 * @summary
 * The ISO string of picCadObj's own current period start, the "period
 * key" used to tag a today-entry and to compare against pick-log rows.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker whose cadence sets the
 *                    period.
 * @param cheDatObj - Check Date Object: The moment to check; defaults to right
 *                    now.
 *
 * @returns The ISO date string of picCadObj's own current period start.
 *
 * @example
 * ```ts
 * perKeyFun(picCadObj, cheDatObj) // => 'YYYY-MM-DD'
 * ```
 *
*/

function perKeyFun ( picCadObj : CadFieTyp, cheDatObj : Date = new Date() ) : string { return isoDayFun( perStaFun( picCadObj, cheDatObj ) ); } // What: Period Key Body. Why: A period key has to be a plain comparable string, not a Date instance. How: This formats perStaFun's own resolved period start via isoDayFun.

// #endregion perKeyFun



// #region fulPerFun

/**
 * fulPerFun = Full Period Function
 *
 * @summary
 * Has an item from picCadObj been completed within the current period?
 * picLogArr rows carry { pickerId, date (ISO), done }. Skips/rejects
 * don't count. A completed charging card counts too: it writes no
 * pick-log row, since there is no item, so completing a non-daily
 * pick or charging card records its period on the picker itself as
 * lastRunPeriod (pending-mutations.ts), and a match there also satisfies
 * the period.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker whose cadence sets the
 *                    period.
 * @param picLogArr - Pick Log Array: The full pick log to search.
 * @param cheDatObj - Check Date Object: The moment to check; defaults to right
 *                    now.
 *
 * @returns Whether picCadObj's own lastRunPeriod is the current period, or a
 *          done pick-log row for it exists dated on or after the current
 *          period's own start. Always false for a daily cadence.
 *
 * @example
 * ```ts
 * fulPerFun(picCadObj, picLogArr, cheDatObj) // => true or false
 * ```
 *
*/

function fulPerFun ( picCadObj : CadFieTyp, picLogArr : PclRowTyp[] | null | undefined, cheDatObj : Date = new Date() ) : boolean {


	if ( resCadFun( picCadObj ) === 'daily' ) return false; // What: Daily Cadence Guard. Why: A daily cadence has no period to check here. How: This returns false early whenever picCadObj's own (defaulted) cadence is 'daily'.



	const staIsoStr = perKeyFun( picCadObj, cheDatObj ); // What: Start ISO String. Why: Both the picker's own recorded period and every pick-log row's own date are compared against the current period's start as a plain string. How: This calls perKeyFun once and reuses the result below.


	if ( picCadObj.lastRunPeriod === staIsoStr ) return true; // What: Recorded Period Guard. Why: A completed charging card has no pick-log row, so the picker's own recorded period is the only trace of it. How: This returns true when lastRunPeriod matches this period's own start.



	return ( picLogArr || [] ).some( ( curRowObj ) => { // What: Completed Period Return. Why: The caller needs to know whether any matching row satisfies all 3 conditions at once. How: This searches picLogArr (or an empty array when missing) for a row matching picCadObj's own ID, marked done, dated on or after staIsoStr.


		const datWitBoo = curRowObj.date >= staIsoStr;         // What: Date Within Boolean. Why: Only a row from the current period counts, not one from an earlier period. How: This is true when curRowObj's own date is on or after staIsoStr.
		const picMatBoo = curRowObj.pickerId === picCadObj.id; // What: Picker Match Boolean. Why: Only a row logged for this picker counts toward its own period. How: This is true when curRowObj's own pickerId equals picCadObj's own ID.
		const rowDonBoo = curRowObj.done;                      // What: Row Done Boolean. Why: A logged pick that was never completed doesn't count as this period's run. How: This reads curRowObj's own done flag.

		const rowMatBoo = picMatBoo && rowDonBoo && datWitBoo; // What: Row Match Boolean. Why: A row only proves this period ran when all 3 checks above hold at once. How: This combines picMatBoo, rowDonBoo, and datWitBoo.



		return rowMatBoo; // What: Row Match Return. Why: The some() call needs each row's own verdict back. How: This returns rowMatBoo.


	} );


}

// #endregion fulPerFun

// #endregion Period Resolution



// #region Display Copy

// #region locTipFun

/**
 * locTipFun = Locked Tip Function
 *
 * @summary
 * The tooltip copy shown when a user tries to turn off a weekly
 * picker's own anchor day in the days control, naming both the locked day
 * and the control that locked it. An unknown day index reads as "that
 * day" rather than breaking the sentence.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dowValNum - Day-Of-Week Value Number: The locked weekday, 0 for
 *                    Sunday through 6 for Saturday.
 * @param souLabStr - Source Label String: The name of the control that set
 *                    the anchor day, defaulting to "How often?".
 *
 * @returns The full tooltip sentence.
 *
 * @example
 * ```ts
 * locTipFun(1, 'Repeat') // => 'Because you selected Monday ...'
 * ```
 *
*/

const locTipFun = ( dowValNum : number, souLabStr : string = 'How often?' ) : string => `Because you selected ${ DAY_FUL_ARR[ dowValNum ] || 'that day' } in the “${ souLabStr }” control, this day cannot be turned off.`; // What: Locked Tip Function. Why: The tip shown when a user tries to turn off the locked weekly anchor day names both the day and the control that set it. How: This looks dowValNum up in DAY_FUL_ARR and interpolates it alongside souLabStr into the message.

// #endregion locTipFun



// #region sumCadFun

/**
 * sumCadFun = Summary Cadence Function
 *
 * @summary
 * Short human label for a picker's cadence, for chips/summaries (e.g.
 * "Weekly · Tuesday", "Monthly · 3rd").
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picCadObj - Picker Cadence Object: The picker whose cadence is
 *                    being summarized.
 *
 * @returns The short human summary string.
 *
 * @example
 * ```ts
 * sumCadFun(picCadObj) // => summary string
 * ```
 *
*/

function sumCadFun ( picCadObj : CadFieTyp ) : string {


	const curCadStr = resCadFun( picCadObj ); // What: Current Cadence String. Why: Every branch below needs picCadObj's own cadence, defaulted to 'daily'. How: This reads picCadObj.cadence, falling back to 'daily' when missing.


	if ( curCadStr === 'daily' ) return 'Daily'; // What: Daily Case Return. Why: A daily cadence has no anchor to summarize at all. How: This returns the plain label unconditionally.



	if ( curCadStr === 'weekly' ) return 'Weekly · ' + DAY_FUL_ARR[ picCadObj.anchorDow ?? 0 ]; // What: Weekly Case Return. Why: A weekly cadence's own summary names its anchor weekday. How: This looks picCadObj's own anchorDow (defaulted to Sunday) up in DAY_FUL_ARR.



	if ( curCadStr === 'monthly' ) { // What: Monthly Case Check. Why: A monthly cadence's own summary branches on dateMode, a multi-line ternary unlike daily's and weekly's plain one-line returns. How: This branches into the nth-weekday-versus-plain-date summary below whenever curCadStr is 'monthly'.


		return picCadObj.dateMode === 'nthWeekday' // What: Monthly Case Return. Why: A monthly cadence summarizes differently depending on dateMode. How: This branches on picCadObj's own dateMode, naming either an nth-weekday or a plain day-of-month.
			? `Monthly · ${ ordSufFun( picCadObj.nthOrdinal ?? 1 ) } ${ DAY_FUL_ARR[ picCadObj.nthWeekday ?? 0 ] }` // What: Nth-Weekday Branch. Why: This mode names the target occurrence and weekday. How: This joins the ordinal nthOrdinal with its full weekday name.
			: 'Monthly · ' + ordSufFun( picCadObj.anchorDom ?? 1 );                                                 // What: Plain Date Branch. Why: This mode names only the anchor day-of-month. How: This suffixes anchorDom via ordSufFun.


	}



	if ( curCadStr === 'yearly' ) { // What: Yearly Case Check. Why: A yearly cadence's own summary needs one of two entirely different string shapes depending on dateMode, unlike daily's and weekly's plain one-line returns. How: This branches into the nth-weekday-versus-plain-date summary below whenever curCadStr is 'yearly'.


		if ( picCadObj.dateMode === 'nthWeekday' ) return `Yearly · ${ ordSufFun( picCadObj.nthOrdinal ?? 1 ) } ${ DAY_FUL_ARR[ picCadObj.nthWeekday ?? 0 ] } of ${ MON_ABB_ARR[ ( picCadObj.anchorMonth ?? 1 ) - 1 ] }`; // What: Yearly Nth-Weekday Case Return. Why: A yearly cadence in nth-weekday mode names its ordinal, weekday, and anchor month all at once. How: This builds the summary string from picCadObj's own nthOrdinal/nthWeekday/anchorMonth.



		return 'Yearly · ' + new Date( 2001, ( picCadObj.anchorMonth ?? 1 ) - 1, picCadObj.anchorDay ?? 1 ).toLocaleDateString( undefined, { day : 'numeric', month : 'short' } ); // What: Yearly Plain-Date Case Return. Why: A yearly cadence in plain-date mode names its anchor month and day via the locale's own short date formatting. How: This builds a throwaway Date (year 2001 is a plain non-leap year, so a Feb 29 anchor rolls to Mar 1 there) from picCadObj's own anchorMonth/anchorDay and formats it.


	}



	return 'Daily'; // What: Fallback Return. Why: An unrecognized cadence value has no defined summary, so this defaults to the same plain label as daily. How: This returns 'Daily' for any cadence not already handled above.


}

// #endregion sumCadFun



// #region tipMesFun

/**
 * tipMesFun = Tip Message Function
 *
 * @summary
 * The "?" tooltip copy for a cadence, explaining how it interacts with
 * the days control below it. Weekly warns that its anchor day gets
 * locked on; monthly and yearly warn that an anchor on an excluded day
 * is deferred rather than dropped; daily (or a missing cadence) just
 * hints that the days control filters when it runs. The days control is
 * named differently per surface, so its label is passed in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param cadValStr - Cadence Value String: The picker's own cadence value,
 *                    treated as 'daily' when missing.
 * @param dayLabStr - Day Label String: The days control's own visible
 *                    name on this surface, defaulting to "Days".
 *
 * @returns The tooltip copy for that cadence.
 *
 * @example
 * ```ts
 * tipMesFun('weekly', 'Days') // => 'Warning: The day you select ...'
 * ```
 *
*/

const tipMesFun = ( cadValStr : string, dayLabStr : string = 'Days' ) : string => { // What: Tip Message Function. Why: The "?" InfTipCom on each cadence needs copy explaining how that cadence interacts with the Days control, and the control is named differently per surface. How: This switches on cadValStr (defaulted to 'daily'), interpolating dayLabStr into whichever message applies.


	switch ( cadValStr || 'daily' ) { // What: Cadence Tip Switch. Why: Each cadence needs its own tip copy explaining how it interacts with the Days control, defaulted to 'daily' when the cadence is missing. How: This branches on cadValStr, falling through the shared monthly/yearly warning and defaulting to a plain hint for daily.


		case 'weekly': return `Warning: The day you select here will be auto-selected in the “${ dayLabStr }” control below and cannot be deselected.`; // What: Weekly Case Return. Why: A weekly cadence force-selects its own anchor day in the days control below (see enfWeeFun), which the user needs to be warned about. How: This returns a warning explaining that lock.

		case 'monthly': // What: Monthly Case. Why: A monthly or yearly anchor landing on an excluded day is silently deferred rather than dropped, which the user needs to be warned about. How: This falls through to the shared 'yearly' return just below.
		case 'yearly': return `Warning: If the day that you select here falls on a day that is not selected in the “${ dayLabStr }” control below, the picker will be deferred until the next eligible day.`; // What: Yearly Case Return. Why: Same warning as monthly, since both cadences share this exact deferral behavior. How: This returns the shared warning message.

		default: return `Hint: You can select which days it will run using the “${ dayLabStr }” control below.`; // What: Default Case Return. Why: A daily cadence has no anchor at all, so the days control is just a plain filter, not something that can conflict with it. How: This returns a plain hint instead of a warning.


	}


};

// #endregion tipMesFun



// #region uniWorFun

/**
 * uniWorFun = Unit Word Function
 *
 * @summary
 * The unit word for a cadence's ease Soonest/Latest steppers, singular
 * or plural depending on couValNum.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param cadValStr - Cadence Value String: The picker's own cadence
 *                    value, or nothing for a picker without one, which
 *                    counts in days.
 * @param couValNum - Count Value Number: How many of the unit are being
 *                    displayed; exactly 1 gets the singular form,
 *                    anything else the plural.
 *
 * @returns The matching unit word, e.g. 'week' or 'weeks'.
 *
 * @example
 * ```ts
 * uniWorFun(cadValStr, couValNum) // => unit word
 * ```
 *
*/

function uniWorFun ( cadValStr : string | null | undefined, couValNum : number ) : string {


	switch ( cadValStr ) { // What: Cadence Switch. Why: Each cadence has its own unit word, singular or plural per couValNum. How: This branches on cadValStr, falling back to the daily day/days pair for anything else.


		case 'weekly'  : return couValNum === 1 ? 'week'  : 'weeks';  // What: Weekly Case Return. Why: A weekly cadence's own stepper counts in weeks. How: This returns the singular form only when couValNum is exactly 1.
		case 'monthly' : return couValNum === 1 ? 'month' : 'months'; // What: Monthly Case Return. Why: A monthly cadence's own stepper counts in months. How: This returns the singular form only when couValNum is exactly 1.
		case 'yearly'  : return couValNum === 1 ? 'year'  : 'years';  // What: Yearly Case Return. Why: A yearly cadence's own stepper counts in years. How: This returns the singular form only when couValNum is exactly 1.
		default        : return couValNum === 1 ? 'day'   : 'days';   // What: Default Case Return. Why: Daily (or an unrecognized cadence) counts in days. How: This returns the singular form only when couValNum is exactly 1.


	}


}

// #endregion uniWorFun

// #endregion Display Copy

// #endregion Helpers



// #region Exports

const CAD_NAM_OBJ = { // What: Cadence Namespace Object. Why: This file's cadence logic is reached through one namespace object rather than several individual named exports. How: This maps each exported implementation onto an external property name matching it exactly.


	enfWeeFun : enfWeeFun, // What: Enforce Weekly Function. Why: Callers need a weekly picker's own anchor day folded back into its selected days by this exact name. How: This exports enfWeeFun under its own matching name.
	fulPerFun : fulPerFun, // What: Full Period Function. Why: Callers check whether a picker has already completed its own current period by this exact name. How: This exports fulPerFun under its own matching name.
	isaCadFun : isaCadFun, // What: Is-A Cadence Function. Why: Callers validate an arbitrary string as a real cadence value by this exact name. How: This exports isaCadFun under its own matching name.
	isaDayFun : isaDayFun, // What: Is-A Day Function. Why: Callers check whether a picker runs on a given weekday by this exact name. How: This exports isaDayFun under its own matching name.
	locTipFun : locTipFun, // What: Locked Tip Function. Why: Callers need the explanatory tooltip text for a weekly cadence's own locked anchor day by this exact name. How: This exports locTipFun under its own matching name.
	norCadFun : norCadFun, // What: Normalize Cadence Function. Why: Callers need every cadence-related field a picker needs filled in, defaulted consistently, by this exact name. How: This exports norCadFun under its own matching name.
	perKeyFun : perKeyFun, // What: Period Key Function. Why: Callers need a given date's own comparable period key by this exact name. How: This exports perKeyFun under its own matching name.
	resCadFun : resCadFun, // What: Resolve Cadence Function. Why: Callers read a picker's own cadence, defaulted to daily, by this exact name. How: This exports resCadFun under its own matching name.
	sumCadFun : sumCadFun, // What: Summary Cadence Function. Why: This is the human-readable cadence summary this file offers through the namespace. How: This exports sumCadFun under its own matching name.
	tipMesFun : tipMesFun, // What: Tip Message Function. Why: Callers need the explanatory tooltip text for a given cadence by this exact name. How: This exports tipMesFun under its own matching name.
	uniWorFun : uniWorFun  // What: Unit Word Function. Why: Callers need a cadence's own human-readable unit word (day/week/month/year) by this exact name. How: This exports uniWorFun under its own matching name.


};



export { CAD_NAM_OBJ, type CadFieTyp }; // What: Named Exports. Why: The namespace object carries this file's cadence logic, and CadFieTyp types a picker's cadence fields. How: This exports CAD_NAM_OBJ and CadFieTyp by name at the very end of the file.

// #endregion Exports


