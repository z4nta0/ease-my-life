


/**
 * dates.ts = Dates
 *
 * @summary
 * Calendar math on plain YYYY-MM-DD dates for the simulation's checker. It is
 * written independently of the app's own utils/date.ts, so the checker can't
 * inherit a bug from the code it's checking. The helpers work on the date's
 * own year, month, and day, in UTC wherever they build a Date, so no timezone
 * or daylight saving shift can move a date; the Chicago clock only matters
 * when the suite turns a timestamp into a date, which clock.ts does.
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

const DAY_MIL_NUM = 86400000; // What: Day Milliseconds Number. Why: Day serials are whole days since the epoch, so every conversion needs the milliseconds in a day. How: This is the 86,400,000 milliseconds in a UTC day, kept as this file's own copy, since the checker is written independently of the app's utils/date.ts so it can't inherit a bug from it.

// #endregion Constants



// #region Helpers

const daySerFun = ( dayIsoStr : string ) : number => Date.parse( `${ dayIsoStr }T00:00:00Z` ) / DAY_MIL_NUM; // What: Day Serial Function. Why: Day differences are simplest as whole-day counts. How: This turns a date into days since 1970.



// #region difDayFun

/**
 * difDayFun = Difference Day Function
 *
 * @summary
 * Counts the days from one date to another, negative when the second is
 * earlier.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param froIsoStr - From ISO String: The date to count from, as YYYY-MM-DD.
 * @param endIsoStr - End ISO String: The date to count to, as YYYY-MM-DD.
 *
 * @returns The number of days between them.
 *
 * @example
 * ```ts
 * difDayFun('2026-10-05', '2026-10-08') // => 3
 * ```
 *
*/

const difDayFun = ( froIsoStr : string, endIsoStr : string ) : number => daySerFun( endIsoStr ) - daySerFun( froIsoStr ); // What: Difference Day Function. Why: Intervals and anchors are measured in days. How: This returns how many days the second date is after the first.

// #endregion difDayFun



// #region dimValFun

/**
 * dimValFun = Days-In-Month Value Function
 *
 * @summary
 * Returns how many days a month has, leap years included.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The year.
 * @param monValNum - Month Value Number: The month, 1 to 12.
 *
 * @returns The month's length in days.
 *
 * @example
 * ```ts
 * dimValFun(2028, 2) // => 29
 * ```
 *
*/

const dimValFun = ( yeaValNum : number, monValNum : number ) : number => new Date( Date.UTC( yeaValNum, monValNum, 0 ) ).getUTCDate(); // What: Days-In-Month Value Function. Why: Day-of-month rules clamp to a month's length. How: This reads day 0 of the next month, the last day of this one.

// #endregion dimValFun



// #region dowValFun

/**
 * dowValFun = Day-Of-Week Value Function
 *
 * @summary
 * Returns the weekday of a YYYY-MM-DD date, 0 for Sunday, read in UTC from
 * the date's own parts.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayIsoStr - Day ISO String: The date, as YYYY-MM-DD.
 *
 * @returns The weekday, 0 to 6.
 *
 * @example
 * ```ts
 * dowValFun('2026-10-05') // => 1
 * ```
 *
*/

const dowValFun = ( dayIsoStr : string ) : number => new Date( `${ dayIsoStr }T00:00:00Z` ).getUTCDay(); // What: Day-Of-Week Value Function. Why: Weekday rules read the weekday, 0 for Sunday. How: This reads it in UTC from the date's own parts.

// #endregion dowValFun



// #region isoParFun

/**
 * isoParFun = ISO Parts Function
 *
 * @summary
 * Writes a year, month, and day as a YYYY-MM-DD date, padding the month and
 * day to two digits.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The year.
 * @param monValNum - Month Value Number: The month, 1 to 12.
 * @param dayValNum - Day Value Number: The day of the month.
 *
 * @returns The date, as YYYY-MM-DD.
 *
 * @example
 * ```ts
 * isoParFun(2026, 10, 5) // => '2026-10-05'
 * ```
 *
*/

const isoParFun = ( yeaValNum : number, monValNum : number, dayValNum : number ) : string => `${ yeaValNum }-${ String( monValNum ).padStart( 2, '0' ) }-${ String( dayValNum ).padStart( 2, '0' ) }`; // What: ISO Parts Function. Why: Rules compute dates from a year, month, and day. How: This writes them as YYYY-MM-DD.

// #endregion isoParFun



// #region nthDayFun

/**
 * nthDayFun = Nth Day Function
 *
 * @summary
 * The day of the month that is the nth given weekday of a month, the rule
 * behind "the 2nd Tuesday" schedules. A 5th occurrence that doesn't exist
 * falls back to the 4th, the same promise the app's schedules make.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The year.
 * @param monValNum - Month Value Number: The month, 1 to 12.
 * @param nthValNum - Nth Value Number: Which occurrence, 1 to 5.
 * @param dowValNum - Day-Of-Week Value Number: The weekday, 0 for Sunday.
 *
 * @returns The day of the month.
 *
 * @example
 * ```ts
 * nthDayFun(2026, 11, 4, 4) // => 26, the 4th Thursday of November 2026
 * ```
 *
*/

const nthDayFun = ( yeaValNum : number, monValNum : number, nthValNum : number, dowValNum : number ) : number => { // What: Nth Day Function. Why: Nth-weekday schedules need the actual date. How: This finds the first such weekday, steps whole weeks, and falls back a week past the month's end.


	const firDowNum = dowValFun( isoParFun( yeaValNum, monValNum, 1 ) );               // What: First Day-Of-Week Number. Why: The first occurrence depends on what weekday the month starts on. How: This reads the 1st's weekday.
	const firDayNum = 1 + ( ( dowValNum - firDowNum + 7 ) % 7 );                       // What: First Day Number. Why: Every later occurrence is whole weeks after the first. How: This finds the first matching day.
	const canDayNum = firDayNum + ( Math.min( 5, Math.max( 1, nthValNum ) ) - 1 ) * 7; // What: Candidate Day Number. Why: The nth occurrence is n minus one weeks later. How: This steps from the first, with n clamped to 1 to 5.



	return canDayNum > dimValFun( yeaValNum, monValNum ) ? canDayNum - 7 : canDayNum; // What: Nth Day Return. Why: A missing 5th occurrence falls back to the 4th. How: This steps back a week when the candidate runs past the month.


};

// #endregion nthDayFun



// #region parIsoFun

/**
 * parIsoFun = Parts ISO Function
 *
 * @summary
 * Splits a YYYY-MM-DD date into its year, month, and day numbers.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayIsoStr - Day ISO String: The date, as YYYY-MM-DD.
 *
 * @returns The year, month, and day, in that order.
 *
 * @example
 * ```ts
 * parIsoFun('2026-10-05') // => [2026, 10, 5]
 * ```
 *
*/

const parIsoFun = ( dayIsoStr : string ) : number[] => dayIsoStr.split( '-' ).map( Number ); // What: Parts ISO Function. Why: Rules read a date's year, month, and day. How: This splits YYYY-MM-DD into numbers.

// #endregion parIsoFun



const serDayFun = ( daySerNum : number ) : string => new Date( daySerNum * DAY_MIL_NUM ).toISOString().slice( 0, 10 ); // What: Serial Day Function. Why: Arithmetic results have to become dates again. How: This turns a day count back into YYYY-MM-DD.



// #region addDayFun

/**
 * addDayFun = Add Day Function
 *
 * @summary
 * Shifts a YYYY-MM-DD date by a whole number of days, which may be negative.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayIsoStr - Day ISO String: The date, as YYYY-MM-DD.
 * @param addValNum - Add Value Number: The days to add.
 *
 * @returns The shifted date, as YYYY-MM-DD.
 *
 * @example
 * ```ts
 * addDayFun('2026-10-05', 2) // => '2026-10-07'
 * ```
 *
*/

const addDayFun = ( dayIsoStr : string, addValNum : number ) : string => serDayFun( daySerFun( dayIsoStr ) + addValNum ); // What: Add Day Function. Why: The simulation steps and looks back by whole days. How: This shifts a date by a number of days.

// #endregion addDayFun



// #region utcIsoFun

/**
 * utcIsoFun = UTC ISO Function
 *
 * @summary
 * Turns a UTC year, month, and day into a YYYY-MM-DD date. A day or month
 * past its range rolls into the next, so day 0 is the previous month's last
 * day and a day past the month's end lands in the month after, which is how
 * an observed holiday shifts across a weekend.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The year.
 * @param monValNum - Month Value Number: The month, from 1 to 12.
 * @param dayValNum - Day Value Number: The day, which may fall outside the
 *                    month.
 *
 * @returns The date, as YYYY-MM-DD.
 *
 * @example
 * ```ts
 * utcIsoFun(2026, 1, 0) // => '2025-12-31'
 * ```
 *
*/

const utcIsoFun = ( yeaValNum : number, monValNum : number, dayValNum : number ) : string => serDayFun( Date.UTC( yeaValNum, monValNum - 1, dayValNum ) / DAY_MIL_NUM ); // What: UTC ISO Function. Why: Shifted and custom holiday dates have to become dates again. How: This turns the UTC midnight into a day count and then a date.

// #endregion utcIsoFun

// #endregion Helpers



// #region Exports

export { addDayFun, difDayFun, dimValFun, dowValFun, isoParFun, nthDayFun, parIsoFun, utcIsoFun }; // What: Named Exports. Why: Date math is written once, in these helpers. How: This exports the date helpers by name.

// #endregion Exports


