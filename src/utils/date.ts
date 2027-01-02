


/**
 * date.ts = Date
 *
 * @summary
 * App-agnostic date helpers shared across the app, such as the local-calendar
 * ISO day key that dated state fields and log rows use. Nothing here knows
 * about pickers, tasks, or app state.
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

const DAY_ABB_ARR = [ 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat' ];                                    // What: Day Abbreviation Array. Why: Compact schedule summaries name a weekday by its short form. How: This lists Sun through Sat in the order getDay numbers them, so a weekday number indexes it directly.
const DAY_FUL_ARR = [ 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday' ];       // What: Day Full Array. Why: Schedule summaries and weekday controls name a weekday in full. How: This lists Sunday through Saturday in the order getDay numbers them, so a weekday number indexes it directly.
const DAY_IND_ARR = [ 0, 1, 2, 3, 4, 5, 6 ];                                                                // What: Day Index Array. Why: A weekday selection that is empty or missing needs a default of every weekday, and that default belongs in one place. How: This lists every weekday number getDay gives, 0 for Sunday through 6 for Saturday, so a site that stores it copies it first.
const DAY_MIL_NUM = 86400000;                                                                               // What: Day Milliseconds Number. Why: Day counts and day-based horizons are worked out from millisecond timestamps. How: This is the 86,400,000 milliseconds in a 24-hour day, the length a difference of two local-midnight timestamps is divided by.
const MON_ABB_ARR = [ 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec' ]; // What: Month Abbreviation Array. Why: Compact schedule summaries and month selects name a month by its short form. How: This lists Jan through Dec in the order getMonth numbers them, so a zero-based month indexes it directly.
const MON_FUL_ARR = [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' ]; // What: Month Full Array. Why: Schedule summaries and month selects name a month in full. How: This lists January through December in the order getMonth numbers them, so a zero-based month indexes it directly.
const WDY_IND_ARR = [ 1, 2, 3, 4, 5 ];                                                                      // What: Weekday Index Array. Why: Monday through Friday are named and offered as one set. How: This lists their getDay numbers, so a site that stores it copies it first.

// #endregion Constants



// #region Helpers

// #region dayGapFun

/**
 * dayGapFun = Day Gap Function
 *
 * @summary
 * The number of days from one Date to another, as the difference of their
 * timestamps divided by the length of a day. It isn't rounded, so a caller
 * that wants whole days rounds the result itself, which is what a pair of
 * local-midnight dates needs when a daylight saving change makes a day 23 or
 * 25 hours long.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param latDatObj - Later Date Object: The date the gap runs to.
 * @param earDatObj - Earlier Date Object: The date the gap runs from.
 *
 * @returns The days from earDatObj to latDatObj, negative when latDatObj
 *          comes first.
 *
 * @example
 * ```ts
 * dayGapFun(latDatObj, earDatObj) // => 2
 * ```
 *
*/

const dayGapFun = ( latDatObj : Date, earDatObj : Date ) : number => ( latDatObj.getTime() - earDatObj.getTime() ) / DAY_MIL_NUM; // What: Day Gap Function. Why: Several sites measure the days between two dates the same way. How: This divides the difference of the two timestamps by DAY_MIL_NUM.

// #endregion dayGapFun



// #region dayLisFun

/**
 * dayLisFun = Day List Function
 *
 * @summary
 * The weekday numbers of a selection as one comma-separated list of short
 * names in week order. It sorts a copy, so the caller's array keeps its own
 * order, and a repeated number is listed as often as it appears.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dowSetArr - Day-Of-Week Set Array: The weekday numbers to list, 0
 *                    for Sunday through 6 for Saturday.
 *
 * @returns The short weekday names joined with a comma and a space.
 *
 * @example
 * ```ts
 * dayLisFun([ 5, 1, 3 ]) // => 'Mon, Wed, Fri'
 * ```
 *
*/

const dayLisFun = ( dowSetArr : number[] ) : string => [ ...dowSetArr ].sort( ( dowOneNum, dowTwoNum ) => dowOneNum - dowTwoNum ).map( ( dowValNum ) => DAY_ABB_ARR[ dowValNum ] ).join( ', ' ); // What: Day List Function. Why: Schedule summaries and sentences list chosen weekdays by short name in week order. How: This sorts a copy of dowSetArr ascending, maps each number to its abbreviation, and joins them with a comma and a space.

// #endregion dayLisFun



// #region dimCouFun

/**
 * dimCouFun = Days-In-Month Count Function
 *
 * @summary
 * The number of real days in a given month, e.g. 29 for February in a
 * leap year. Month numbers are 1-based here, unlike JS Date months.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The calendar year to check.
 * @param monOneNum - Month One Number: The 1-indexed month to check (1 for
 *                    January through 12 for December).
 *
 * @returns The month's own day count, 28 through 31.
 *
 * @example
 * ```ts
 * dimCouFun(2028, 2) // => 29
 * ```
 *
*/

const dimCouFun = ( yeaValNum : number, monOneNum : number ) : number => new Date( yeaValNum, monOneNum, 0 ).getDate(); // What: Days-In-Month Count Function. Why: Monthly/yearly clamping and nth-weekday math both need to know how many days a given month actually has. How: This asks for day 0 of the following month, which JS's own Date resolves back to the last real day of monOneNum.

// #endregion dimCouFun



// #region ancDimFun

/**
 * ancDimFun = Anchor Days-In-Month Function
 *
 * @summary
 * The most days a yearly anchor can hold in a given month: the month's
 * length in the leap year 2024, so February counts 29 days and a Feb 29
 * anchor stays choosable. Month numbers are 1-based.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param monOneNum - Month One Number: The 1-indexed month to check (1 for
 *                    January through 12 for December).
 *
 * @returns The month's own day count in a leap year, 29 through 31.
 *
 * @example
 * ```ts
 * ancDimFun(2) // => 29
 * ```
 *
*/

const ancDimFun = ( monOneNum : number ) : number => dimCouFun( 2024, monOneNum ); // What: Anchor Days-In-Month Function. Why: A yearly anchor day select counts February as 29 days so a Feb 29 anchor fits, and that choice belongs in one place. How: This calls dimCouFun with the leap year 2024 and the given month.

// #endregion ancDimFun



// #region ancClaFun

/**
 * ancClaFun = Anchor Clamp Function
 *
 * @summary
 * A yearly anchor day capped at the most days its month can hold, so a day
 * kept from a longer month still names one the chosen month has. Month
 * numbers are 1-based.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayValNum - Day Value Number: The anchor day to cap.
 * @param monOneNum - Month One Number: The 1-indexed month to cap it to (1
 *                    for January through 12 for December).
 *
 * @returns The anchor day, no larger than the month's leap year length.
 *
 * @example
 * ```ts
 * ancClaFun(31, 4) // => 30
 * ```
 *
*/

const ancClaFun = ( dayValNum : number, monOneNum : number ) : number => Math.min( dayValNum, ancDimFun( monOneNum ) ); // What: Anchor Clamp Function. Why: Capping an anchor day to its month's length is one decision. How: This takes the smaller of the day and ancDimFun's month length.

// #endregion ancClaFun



// #region isoDayFun

/**
 * isoDayFun = ISO Day Function
 *
 * @summary
 * Converts a Date into its own local-timezone calendar day, as a plain
 * 'YYYY-MM-DD' string. It gives the key that dated state fields and log
 * rows use, so "today" means the local calendar day rather than UTC's.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param datInpObj - Date Input Object: The date to convert; defaults to the
 *                    current moment when omitted.
 *
 * @returns datInpObj's own local calendar day, as a 'YYYY-MM-DD' string.
 *
 * @example
 * ```ts
 * isoDayFun(new Date()) // => 'YYYY-MM-DD'
 * ```
 *
*/

const isoDayFun = ( datInpObj : Date = new Date() ) : string => { // What: ISO Day Function. Why: Dated state fields (pick-log dates, say) need one local-calendar day format. How: This formats datInpObj, defaulting to now, as a local YYYY-MM-DD string.


	const datCopObj = new Date( datInpObj ); // What: Date Copy Object. Why: datInpObj itself must not be mutated by the timezone shift below. How: This constructs a fresh Date instance from datInpObj.


	datCopObj.setMinutes( datCopObj.getMinutes() - datCopObj.getTimezoneOffset() ); // What: Date Copy Minutes Adjustment. Why: Shifting by the local timezone offset is what makes the ISO string below reflect the local calendar day instead of UTC's. How: This subtracts the local timezone offset, in minutes, from the copy's own minutes.



	return datCopObj.toISOString().slice( 0, 10 ); // What: ISO Day String Return. Why: The caller only wants the calendar-day portion, not a full timestamp. How: This takes the shifted copy's own ISO string and slices off everything after the first 10 characters.


};

// #endregion isoDayFun



// #region isoMidFun

/**
 * isoMidFun = ISO Midnight Function
 *
 * @summary
 * Turns a 'YYYY-MM-DD' string back into a Date at that local calendar
 * day's midnight, the inverse of isoDayFun. A missing month or day part
 * reads as 1, so a partial string still gives a real date.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param isoValStr - ISO Value String: The 'YYYY-MM-DD' day to turn into a
 *                    Date.
 *
 * @returns A Date at isoValStr's own local midnight.
 *
 * @example
 * ```ts
 * isoMidFun('2026-12-07') // => Date at Dec 7, 2026, 00:00 local
 * ```
 *
*/

const isoMidFun = ( isoValStr : string ) : Date => { // What: ISO Midnight Function. Why: Stored ISO day strings need turning back into real local-midnight Dates by several callers. How: This splits isoValStr into its numbers and builds a Date from them in local time.


	const [ yeaValNum, monValNum, dayValNum ] = ( isoValStr || '' ).split( '-' ).map( Number ); // What: Year Value Number. Why: The Date below needs the year. How: This is the first dash-separated part of isoValStr, converted to a number. // What: Month Value Number. Why: The Date below needs the month. How: This is the second part, converted to a number. // What: Day Value Number. Why: The Date below needs the day. How: This is the third part, converted to a number.



	return new Date( yeaValNum, ( monValNum || 1 ) - 1, dayValNum || 1 ); // What: Parsed ISO Date Return. Why: Callers need a real local-midnight Date, not the string. How: This builds the Date from the parts, reading a missing month or day as 1.


};

// #endregion isoMidFun



// #region locTimFun

/**
 * locTimFun = Locale Time Function
 *
 * @summary
 * A date's time of day in the visitor's own locale, with no seconds.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param datValObj - Date Value Object: The date to format.
 *
 * @returns The time of day, such as "3:42 PM".
 *
 * @example
 * ```ts
 * locTimFun(datValObj) // => '3:42 PM'
 * ```
 *
*/

const locTimFun = ( datValObj : Date ) : string => datValObj.toLocaleTimeString( [], { hour : 'numeric', minute : '2-digit' } ); // What: Locale Time Function. Why: Several views show a time of day in the visitor's own locale. How: This formats datValObj with no seconds.

// #endregion locTimFun



// #region lonDatFun

/**
 * lonDatFun = Long Date Function
 *
 * @summary
 * The US English date with the full weekday name, the short month, and the
 * day, for the long-form date displays.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param datValObj - Date Value Object: The day to format.
 *
 * @returns The formatted date.
 *
 * @example
 * ```ts
 * lonDatFun(new Date(2026, 4, 13)) // => 'Wednesday, May 13'
 * ```
 *
*/

const lonDatFun = ( datValObj : Date ) : string => datValObj.toLocaleDateString( 'en-US', { day : 'numeric', month : 'short', weekday : 'long' } ); // What: Long Date Function. Why: Several views show a date with its full weekday name. How: This formats datValObj through the locale API.

// #endregion lonDatFun



// #region midDatFun

/**
 * midDatFun = Midnight Date Function
 *
 * @summary
 * A copy of a Date moved back to the start of its own local calendar day,
 * with the time of day dropped. Day counts and period-start comparisons use
 * it so they ignore whatever time the date carries.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param inpDatObj - Input Date Object: The date whose calendar day to keep.
 *
 * @returns A new Date at local midnight of inpDatObj's own day.
 *
 * @example
 * ```ts
 * midDatFun(new Date(2026, 11, 7, 15, 30)) // => Date for Dec 7, 2026 00:00
 * ```
 *
*/

const midDatFun = ( inpDatObj : Date ) : Date => new Date( inpDatObj.getFullYear(), inpDatObj.getMonth(), inpDatObj.getDate() ); // What: Midnight Date Function. Why: Day counts and period-start comparisons must ignore whatever time-of-day a Date carries. How: This rebuilds a Date from inpDatObj's own year, month, and day alone, dropping the time component entirely.

// #endregion midDatFun



// #region dayAgoFun

/**
 * dayAgoFun = Day Ago Function
 *
 * @summary
 * Local midnight of the day a given number of days before today, as a fresh
 * Date, rolling over months and years. It gives the real date a given
 * number of days back.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dayAgoNum - Day Ago Number: How many days before today to step back.
 *
 * @returns A new Date at local midnight, dayAgoNum days before today.
 * @see {@link offDatObj}
 *
 * @example
 * ```ts
 * dayAgoFun(3) // => Date for the day three days ago, 00:00
 * ```
 *
*/

const dayAgoFun = ( dayAgoNum : number ) : Date => { // What: Day Ago Function. Why: A day count needs the real date that many days before today. How: This takes today's midnight and steps its date back by dayAgoNum days.


	const offDatObj = midDatFun( new Date() ); // What: Offset Date Object. Why: The day-offset arithmetic below needs a Date at today's midnight to move. How: This calls midDatFun on the current moment.


	offDatObj.setDate( offDatObj.getDate() - dayAgoNum ); // What: Offset Date Day Subtraction. Why: This is the actual day-offset arithmetic the whole function exists to perform. How: This moves offDatObj back by dayAgoNum days, rolling over months and years.



	return offDatObj; // What: Offset Date Return. Why: The caller needs the resolved real date back. How: This returns the date moved in place above.


};

// #endregion dayAgoFun



// #region monDatFun

/**
 * monDatFun = Month Date Function
 *
 * @summary
 * The US English short month and day, for dates that need no weekday or
 * year.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param datValObj - Date Value Object: The day to format.
 *
 * @returns The formatted date.
 *
 * @example
 * ```ts
 * monDatFun(new Date(2026, 4, 13)) // => 'May 13'
 * ```
 *
*/

const monDatFun = ( datValObj : Date ) : string => datValObj.toLocaleDateString( 'en-US', { day : 'numeric', month : 'short' } ); // What: Month Date Function. Why: Several views show a date as its short month and day. How: This formats datValObj through the locale API.

// #endregion monDatFun



// #region nexDatFun

/**
 * nexDatFun = Next Date Function
 *
 * @summary
 * Formats a next-eligible date as a full prose label, not a compact
 * one. The year is included whenever the date falls outside the
 * current year, and whenever alwYeaBoo is true, as for a yearly reminder,
 * where "Monday, January 25" would otherwise read like a date days away
 * rather than next year's occurrence.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param nexDatObj - Next Date Object: The next-eligible date to format, or a
 *                    falsy value when there is none.
 * @param alwYeaBoo - Always Year Boolean: Whether the year must always be
 *                    included, regardless of whether nexDatObj falls in the
 *                    current year (true for a yearly reminder).
 *
 * @returns The full prose date label, or null when nexDatObj is falsy.
 *
 * @example
 * ```ts
 * nexDatFun(nexDatObj, alwYeaBoo) // => 'Monday, January 25, 2027'
 * ```
 *
*/

function nexDatFun ( nexDatObj : Date | null, alwYeaBoo : boolean ) : string | null {


	if ( !nexDatObj ) return null; // What: Missing Date Guard. Why: A caller with no next-eligible date at all still needs a defined, safe return value. How: This returns null outright when nexDatObj is falsy.



	const shoYeaBoo = alwYeaBoo || nexDatObj.getFullYear() !== new Date().getFullYear(); // What: Show Year Boolean. Why: The year clutters a same-year date but is essential context for a yearly reminder or a date in a different year. How: This is true when alwYeaBoo is true, or when nexDatObj's own year differs from the current year.

	const forOptObj : Intl.DateTimeFormatOptions = shoYeaBoo // What: Format Options Object. Why: The date's own locale format depends on whether the year shows. How: This picks one of the two options objects below based on shoYeaBoo.
		? { day : 'numeric', month : 'long', weekday : 'long', year : 'numeric' } // What: With-Year Format Object. Why: This is the full "Weekday, Month Day, Year" format used whenever shoYeaBoo is true. How: This is passed as toLocaleDateString's own options argument.
		: { day : 'numeric', month : 'long', weekday : 'long' };                  // What: Without-Year Format Object. Why: This is the shorter "Weekday, Month Day" format used for a same-year date on a non-yearly reminder. How: This is passed as toLocaleDateString's own options argument.



	return nexDatObj.toLocaleDateString( [], forOptObj ); // What: Next Date Return. Why: The caller needs the formatted label itself. How: This formats nexDatObj with forOptObj in the user's own locale.


}

// #endregion nexDatFun



// #region nwmDayFun

/**
 * nwmDayFun = Nth-Weekday-Month Day Function
 *
 * @summary
 * Day-of-month of the Nth (1 through 5) occurrence of a given weekday in
 * a given year/month. Clamps down to the 4th whenever a requested 5th
 * doesn't exist: every month has at least 4 of any weekday (the
 * shortest month is 28 days, exactly 4 weeks), so only the 5th can ever
 * be missing, and the 4th is always a valid fallback.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param yeaValNum - Year Value Number: The calendar year to compute
 *                    against.
 * @param monOneNum - Month One Number: The 1-indexed month to compute
 *                    against (1 for January through 12 for December).
 * @param nthValNum - Nth Value Number: Which occurrence to find, 1
 *                    through 5.
 * @param wdyValNum - Weekday Value Number: The target weekday, 0 for
 *                    Sunday through 6 for Saturday.
 *
 * @returns The day-of-month (1 through 31) of that Nth weekday occurrence,
 *          clamped to the 4th when a requested 5th doesn't exist.
 *
 * @example
 * ```ts
 * nwmDayFun(yeaValNum, monOneNum, nthValNum, wdyValNum) // => day number
 * ```
 *
*/

function nwmDayFun ( yeaValNum : number, monOneNum : number, nthValNum : number, wdyValNum : number ) : number {


	const firWdyNum = new Date( yeaValNum, monOneNum - 1, 1 ).getDay();                // What: First Weekday Number. Why: Finding the Nth occurrence of wdyValNum needs to know which weekday the month itself starts on. How: This reads the weekday of that month's own 1st day.
	const firOccNum = 1 + ( ( wdyValNum - firWdyNum + 7 ) % 7 );                       // What: First Occurrence Number. Why: This is the day-of-month of the very first occurrence of wdyValNum in this month, the base every later occurrence is counted from. How: This walks forward from firWdyNum to wdyValNum, wrapping via modulo 7.
	const dimValNum = dimCouFun( yeaValNum, monOneNum );                               // What: Days-In-Month Value Number. Why: The clamp below needs to know how many real days this month actually has. How: This calls dimCouFun once and reuses the result.
	const canDayNum = firOccNum + ( Math.max( 1, Math.min( 5, nthValNum ) ) - 1 ) * 7; // What: Candidate Day Number. Why: This is the day-of-month the requested Nth occurrence would land on before any clamping. How: This adds 7 days per occurrence past the first, with nthValNum itself clamped to [1, 5].



	return canDayNum > dimValNum ? canDayNum - 7 : canDayNum; // What: Nth-Weekday-Month Day Return. Why: A requested 5th occurrence that overshoots the month's own real length must fall back to the 4th instead. How: This steps canDayNum back by exactly one week whenever it lands past dimValNum.


}

// #endregion nwmDayFun



// #region ordSufFun

/**
 * ordSufFun = Ordinal Suffix Function
 *
 * @summary
 * Appends the correct English ordinal suffix to a number (1st, 2nd,
 * 3rd, 4th, 11th, 21st, ...).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param ordValNum - Ordinal Value Number: The number to suffix.
 *
 * @returns ordValNum followed by its correct ordinal suffix, as a string.
 *
 * @example
 * ```ts
 * ordSufFun(ordValNum) // => '1st', '2nd', '3rd', '4th', ...
 * ```
 *
*/

function ordSufFun ( ordValNum : number ) : string {


	const sufTexArr = [ 'th', 'st', 'nd', 'rd' ]; // What: Suffix Text Array. Why: Every English ordinal suffix boils down to one of just these 4 words. How: This is indexed below by lasTwoNum's own value.
	const lasTwoNum = ordValNum % 100;            // What: Last Two Number. Why: English ordinal suffixes are decided by a number's own last two digits (11th/12th/13th are the exception every other rule must respect). How: This is ordValNum modulo 100.

	const defSufStr = sufTexArr[ 0 ];                       // What: Default Suffix String. Why: Every number neither lookup below matched takes 'th'. How: This reads sufTexArr's own first entry.
	const lowSufStr = sufTexArr[ lasTwoNum ];               // What: Low Suffix String. Why: Below 20, only 1, 2, and 3 take their own suffix, so 11th, 12th, and 13th fall through to 'th'. How: This reads sufTexArr at lasTwoNum directly, which is undefined from 4 upward.
	const oneSufStr = sufTexArr[ ( lasTwoNum - 20 ) % 10 ]; // What: Ones Suffix String. Why: Past 20, the suffix follows the last digit alone (21st, 22nd, 23rd, 31st, ...). How: This reads sufTexArr at lasTwoNum minus 20, modulo 10, which is undefined below 20 (except at 0 and 10, where it reads 'th') and for any last digit past 3.

	const finSufStr = oneSufStr || lowSufStr || defSufStr; // What: Final Suffix String. Why: The ones suffix, the low suffix, and the default must be tried in that order. How: This takes the first of the three that is defined.



	return ordValNum + finSufStr; // What: Ordinal Suffix Return. Why: The caller needs the full suffixed string back, not just the suffix. How: This appends finSufStr to ordValNum.


}

// #endregion ordSufFun



// #region parDatFun

/**
 * parDatFun = Parse Date Function
 *
 * @summary
 * Builds a Date from an ISO date string, or the current moment when the
 * string is omitted, null, or empty.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param isoDatStr - ISO Date String: The date to parse, or omitted or null
 *                    for now.
 *
 * @returns The parsed Date, or the current moment when none is given.
 *
 * @example
 * ```ts
 * parDatFun('2026-09-27') // => new Date('2026-09-27')
 * ```
 *
*/

const parDatFun = ( isoDatStr? : string | null ) : Date => isoDatStr ? new Date( isoDatStr ) : new Date(); // What: Parse Date Function. Why: Several date formatters below take an ISO string or nothing, meaning now. How: This parses the string, or makes the current date when none is given.

// #endregion parDatFun



// #region forLonFun

/**
 * forLonFun = Format Long Function
 *
 * @summary
 * The same as forDatFun, but with the full weekday name, for the few
 * long-form date displays. With no argument it formats right now.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param isoDatStr - ISO Date String: The date to format, or omitted or null
 *                    for now.
 *
 * @returns The formatted date, e.g. 'Sunday, Sep 27'.
 *
 * @example
 * ```ts
 * forLonFun('2026-09-27T12:00:00') // => 'Sunday, Sep 27'
 * ```
 *
*/

const forLonFun = ( isoDatStr? : string | null ) : string => { // What: Format Long Function. Why: A few spots (long-form date displays) need the full weekday name instead of the short 3-letter one. How: This builds a Date from isoDatStr (or now, when omitted) and formats it through lonDatFun.


	const parDatObj = parDatFun( isoDatStr ); // What: Parsed Date Object. Why: The argument may be an ISO string or omitted for "right now". How: This calls parDatFun, which builds a Date from isoDatStr when given, otherwise the current moment.



	return lonDatFun( parDatObj ); // What: Long Date Return. Why: The caller needs the actual formatted string, not the Date object itself. How: This formats parDatObj through lonDatFun.


};

// #endregion forLonFun



// #region forTimFun

/**
 * forTimFun = Format Time Function
 *
 * @summary
 * Formats a time as a plain hour and minute with no seconds. With no
 * argument it formats right now.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param isoDatStr - ISO Date String: The moment to format, or omitted or
 *                    null for now.
 *
 * @returns The formatted time, e.g. '3:42 PM'.
 *
 * @example
 * ```ts
 * forTimFun(isoDatStr) // => '3:42 PM'
 * ```
 *
*/

const forTimFun = ( isoDatStr? : string | null ) : string => { // What: Format Time Function. Why: A few spots need a plain "3:42 PM" style time with no seconds. How: This builds a Date from isoDatStr (or now, when omitted) and formats it via toLocaleTimeString.


	const parDatObj = parDatFun( isoDatStr ); // What: Parsed Date Object. Why: The argument may be an ISO string or omitted for "right now". How: This calls parDatFun, which builds a Date from isoDatStr when given, otherwise the current moment.



	return parDatObj.toLocaleTimeString( 'en-US', { hour : 'numeric', minute : '2-digit' } ); // What: Time Return. Why: The caller needs the actual formatted string, not the Date object itself. How: This formats parDatObj as e.g. "3:42 PM" via the locale API.


};

// #endregion forTimFun



// #region shoDatFun

/**
 * shoDatFun = Short Date Function
 *
 * @summary
 * Formats a Date as a compact English weekday, month, and day.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param datValObj - Date Value Object: The date to format.
 *
 * @returns The formatted date, e.g. 'Sun, Sep 27'.
 *
 * @example
 * ```ts
 * shoDatFun(datValObj) // => 'Sun, Sep 27'
 * ```
 *
*/

const shoDatFun = ( datValObj : Date ) : string => datValObj.toLocaleDateString( 'en-US', { day : 'numeric', month : 'short', weekday : 'short' } ); // What: Short Date Function. Why: Several views show a date in this one compact form. How: This formats datValObj with fixed English options.

// #endregion shoDatFun



// #region forDatFun

/**
 * forDatFun = Format Date Function
 *
 * @summary
 * Formats a date the compact way: short weekday, short month, day. With no
 * argument it formats right now.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param isoDatStr - ISO Date String: The date to format, or omitted for now.
 *
 * @returns The formatted date, e.g. 'Sun, Sep 27'.
 *
 * @example
 * ```ts
 * forDatFun('2026-09-27T12:00:00') // => 'Sun, Sep 27'
 * ```
 *
*/

const forDatFun = ( isoDatStr? : string ) : string => { // What: Format Date Function. Why: A compact date needs one short weekday/month/day format. How: This builds a Date from isoDatStr (or now, when omitted) and formats it via toLocaleDateString.


	const parDatObj = parDatFun( isoDatStr ); // What: Parsed Date Object. Why: The argument may be an ISO string or omitted for "right now". How: This calls parDatFun, which builds a Date from isoDatStr when given, otherwise the current moment.



	return shoDatFun( parDatObj ); // What: Short Date Return. Why: The caller needs the actual formatted string, not the Date object itself. How: This formats parDatObj as e.g. "Wed, May 13" via the locale API.


};

// #endregion forDatFun



// #region wkdDayFun

/**
 * wkdDayFun = Weekend Day Function
 *
 * @summary
 * Whether a date falls on a weekend, a Saturday or a Sunday, in local time.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param cheDatObj - Check Date Object: The date to check.
 *
 * @returns Whether cheDatObj is a Saturday or a Sunday.
 *
 * @example
 * ```ts
 * wkdDayFun(new Date(2026, 10, 21)) // => true
 * ```
 *
*/

const wkdDayFun = ( cheDatObj : Date ) : boolean => cheDatObj.getDay() === 0 || cheDatObj.getDay() === 6; // What: Weekend Day Function. Why: Weekend exclusions need one rule for which days count as the weekend. How: This checks cheDatObj's own weekday against Sunday (0) and Saturday (6).

// #endregion wkdDayFun

// #endregion Helpers



// #region Exports

export { ancClaFun, ancDimFun, DAY_ABB_ARR, DAY_FUL_ARR, DAY_IND_ARR, DAY_MIL_NUM, dayAgoFun, dayGapFun, dayLisFun, dimCouFun, forDatFun, forLonFun, forTimFun, isoDayFun, isoMidFun, locTimFun, lonDatFun, midDatFun, MON_ABB_ARR, MON_FUL_ARR, monDatFun, nexDatFun, nwmDayFun, ordSufFun, parDatFun, shoDatFun, WDY_IND_ARR, wkdDayFun }; // What: Named Exports. Why: These constants and helpers are the module's public date API. How: This exports the constants and public helpers above by name.

// #endregion Exports


