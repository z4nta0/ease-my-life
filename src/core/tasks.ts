


// #region Imports

import { DAY_ABB_ARR } from '../utils/date.ts';      // What: Day Abbreviation Array. Why: A yearly nth-weekday summary names its weekday in short form. How: This is indexed by the task's nthWeekday number.
import { DAY_FUL_ARR } from '../utils/date.ts';      // What: Day Full Array. Why: Single-day weekly and monthly nth-weekday summaries name their weekday in full. How: This is indexed by a weekday number from daysOfWeek or nthWeekday.
import { dayGapFun   } from '../utils/date.ts';      // What: Day Gap Function. Why: The days between two dates are measured the same way everywhere. How: This is called with the later date and the earlier one, and its result is rounded where whole days are needed.
import { dayLisFun   } from '../utils/date.ts';      // What: Day List Function. Why: A multi-day weekly or every-N-weeks label names its weekdays in short form. How: This joins a weekday number list into one ordered list of short names.
import { dimCouFun   } from '../utils/date.ts';      // What: Days-In-Month Count Function. Why: Monthly and yearly clamping need a month's real length. How: This is called with a year and 1-based month.
import { HOL_NAM_OBJ } from './holidays.ts';         // What: Holidays Namespace Object. Why: A reminder's own weekend/holiday participation switches need to know whether a given date is an active day off. How: This is called for holiday lookups when a reminder's visibility or next occurrence is worked out.
import { isoDayFun   } from '../utils/date.ts';      // What: ISO Day Function. Why: Dates are stored and compared as local-calendar YYYY-MM-DD keys. How: This formats a Date (or now) as that key.
import { isoMidFun   } from '../utils/date.ts';      // What: ISO Midnight Function. Why: Stored ISO day strings are turned back into local-midnight dates for day counts and the once-date horizon. How: This is called with a YYYY-MM-DD string and returns its Date.
import { midDatFun   } from '../utils/date.ts';      // What: Midnight Date Function. Why: Day counts and the day search both start from a date with its time-of-day stripped. How: This rebuilds a Date from its own year, month, and day alone.
import { monDatFun   } from '../utils/date.ts';      // What: Month Date Function. Why: Summaries name a plain date by month and day. How: This formats such dates.
import { nwmDayFun   } from '../utils/date.ts';      // What: Nth-Weekday-Month Day Function. Why: An nth-weekday schedule needs the day that weekday falls on. How: This is called with a year, month, nth, and weekday.
import { ordSufFun   } from '../utils/date.ts';      // What: Ordinal Suffix Function. Why: Schedule summaries read days as ordinals like 1st or 22nd. How: This is called with the day number.
import { ranIdeFun   } from '../utils/random-id.ts'; // What: Random Identifier Function. Why: A new reminder with no ID of its own needs a fresh one. How: This mints a 'tk_' ID.
import { WDY_IND_ARR } from '../utils/date.ts';      // What: Weekday Index Array. Why: A Monday through Friday set is named "Every weekday". How: This holds the weekday numbers 1 to 5.
import { wkdDayFun   } from '../utils/date.ts';      // What: Weekend Day Function. Why: The weekend exclusions need one rule for which days count as the weekend. How: This is called with the date being checked.


import type { DatModTyp } from './data-model.ts'; // What: Date Mode Type. Why: datModFun hands back one of the two date modes. How: This types its return.
import type { HolStaTyp } from './data-model.ts'; // What: Holiday State Type. Why: Holiday exclusions read the saved holiday settings. How: This types every holStaObj parameter.
import type { RemClaTyp } from './data-model.ts'; // What: Reminder Class Type. Why: optForFun hands back one class's switches. How: This types its return.
import type { RemKinTyp } from './data-model.ts'; // What: Reminder Kind Type. Why: The kind list holds the two reminder classes. How: This types TAS_KIN_ARR.
import type { RemOptTyp } from './data-model.ts'; // What: Reminder Options Type. Why: Exclusions read the saved per-class switches. How: This types every remOptObj parameter.
import type { TasRcdTyp } from './data-model.ts'; // What: Task Record Type. Why: The reminder functions here read saved reminders. How: This types each task parameter and the defaulted record.

// #endregion Imports



/**
 * tasks.ts = Reminders Engine
 *
 * @summary
 * Manual, statically-scheduled tasks that live alongside the random
 * pickers. Unlike a picker (which chooses one item from many), a
 * reminder is an explicit task the user either does once or on a fixed
 * schedule.
 *
 * A reminder shows on Today only when it's due today, and completing it
 * sets lastDone to today's date. Recurring reminders come back fresh on
 * their next scheduled day; a one-time reminder is done for good (and
 * gets purged the next day).
 *
 * Schedule kinds (repeat): 'once' has no schedule at all: it's due every
 * day (starting onceDate, 'YYYY-MM-DD', defaulting to today) until
 * completed, then gone for good; setting onceDate in the future defers
 * that window instead of starting it immediately. 'weekly' is due on the
 * chosen weekdays (daysOfWeek, 0 for Sunday through 6 for Saturday),
 * every interval weeks (default 1), counted from anchor. 'interval' is
 * due every N days, counted from anchor. 'monthly' is due every interval
 * months (default 1), counted from anchor, on either a day-of-month
 * (dateMode 'date', dayOfMonth 1 through 31, clamped to the month's own
 * length) or the Nth occurrence of a weekday (dateMode 'nthWeekday',
 * nthOrdinal 1 through 5, nthWeekday 0 through 6, clamped to the 4th
 * whenever a requested 5th doesn't occur that month; every month has at
 * least 4 of any given weekday, so only a 5th can ever be missing).
 * 'annual' is due every interval years (default 1), counted from anchor,
 * within month (1 through 12), on either a day-of-month (dateMode
 * 'date', day 1 through 31, clamped for Feb 29) or the Nth weekday
 * within that month (dateMode 'nthWeekday', the same nthOrdinal/
 * nthWeekday fields and clamp as monthly).
 *
 * The persisted state shape (lives at state.tasks, an array of): { id,
 * name, repeat, daysOfWeek, interval, anchor, dateMode, dayOfMonth,
 * nthOrdinal, nthWeekday, month, day, onceDate, lastDone, skipUntil,
 * createdAt, hidden, createdFromSample }.
 *
 * The exported TAS_NAM_OBJ namespace object's own property names match
 * this file's own internal implementations exactly (defTasFun,
 * isaDueFun, nexEliFun, ...), so a caller's TAS_NAM_OBJ.propName traces
 * straight back to the function it calls. Only the persisted task fields
 * above keep their plain names, since they live in saved user data.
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

type VisCauTyp = 'holidays' | 'schedule' | 'skipUntil' | 'weekends'; // What: Visibility Cause Type. Why: A reminder can be hidden today for one of four reasons. How: This lists every reason todVisFun reports.

type TodVisTyp = { // What: Today Visibility Type. Why: The schedule editor explains why a reminder isn't showing today. How: This describes what todVisFun returns.


	cauArr : VisCauTyp[];      // What: Cause Array. Why: A fuller note can mention every reason at once. How: This lists them all.
	cauStr : VisCauTyp | null; // What: Cause String. Why: An advisory note is routed by one main reason. How: This is the first reason, or null when the reminder shows.
	cusBoo : boolean;          // What: Custom Boolean. Why: The note words a custom holiday differently. How: This is true when the blocking holiday is the user's own.
	holStr : string | null;    // What: Holiday String. Why: The note can name the holiday. How: This is its name, or null when no holiday applies.
	nexObj : Date | null;      // What: Next Object. Why: The note can say when the reminder shows again. How: This is that date, or null when it's showing or never will.
	visBoo : boolean;          // What: Visible Boolean. Why: The simplest question is whether it shows today. How: This is true when no reason applies.


};

// #endregion Types



// #region Constants

const DUE_DAY_NUM = 1; // What: Due Day Number. Why: An annual plain-date target with no saved day needs one. How: This is the 1st, read as that fallback.
const DUE_DOM_NUM = 1; // What: Due Day-Of-Month Number. Why: A monthly plain-date target with no saved day needs one. How: This is the 1st, read as that fallback.
const DUE_MON_NUM = 1; // What: Due Month Number. Why: An annual target with no saved month needs one. How: This is January, read as that fallback.
const MIN_HOR_NUM = 1100; // What: Minimum Horizon Number. Why: The search for a task's next day always covers at least this many days, about 3 years. How: nexEliFun reads it as its default and its floor.
const NTH_ORD_NUM = 1; // What: Nth Ordinal Number. Why: An nth-weekday rule with no saved occurrence needs one, and every reader must agree. How: This is the 1st occurrence, read as that fallback.
const NTH_WDY_NUM = 0; // What: Nth Weekday Number. Why: An nth-weekday rule with no saved weekday needs one, and its readers must agree. How: This is Sunday's day number, read as that fallback.
const TAS_KIN_ARR : readonly RemKinTyp[] = [ 'once', 'recurring' ]; // What: Task Kind Array. Why: The one-time and recurring reminder classes are walked together wherever both are read. How: This lists the two kinds in the order the screens show them.

// #endregion Constants



// #region Helpers

// #region curIsoFun

/**
 * curIsoFun = Current ISO Function
 *
 * @summary
 * Today's own local YYYY-MM-DD string, from the live clock. This is
 * calendar time, not the day Today was last generated for, which comes from
 * Today's generation timestamp.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns Today's local YYYY-MM-DD string.
 *
 * @example
 * ```ts
 * curIsoFun() // => '2026-09-27'
 * ```
 *
*/

const curIsoFun = () : string => isoDayFun( new Date() ); // What: Current ISO Function. Why: A brand new task's own anchor/onceDate/createdAt fields, and the one-time summary's "is this in the past" check, need today's own date as a plain string. How: This calls isoDayFun against a freshly constructed Date.

// #endregion curIsoFun



// #region Date Math

const difDayFun = ( ancIsoStr : string, cheDatObj : Date ) => { // What: Difference Day Function. Why: Weekly and interval due-ness both count whole days since a task's own anchor. How: This subtracts the parsed anchor from cheDatObj's own midnight and rounds to whole days.


	const ancDatObj = isoMidFun( ancIsoStr ); // What: Anchor Date Object. Why: An interval/weekly due-ness check needs the anchor as a real Date to subtract against, not a string. How: This parses ancIsoStr via isoMidFun.
	const cheMidObj = midDatFun( cheDatObj ); // What: Check Midnight Object. Why: The day-count subtraction below must ignore whatever time-of-day cheDatObj carries. How: This calls midDatFun on cheDatObj, dropping the time component entirely.



	return Math.round( dayGapFun( cheMidObj, ancDatObj ) ); // What: Day Difference Return. Why: The caller needs a whole day count, not a raw millisecond difference. How: This rounds the days from ancDatObj to cheMidObj.


};



const difMonFun = ( ancIsoStr : string, cheDatObj : Date ) => { // What: Difference Month Function. Why: Monthly due-ness counts whole calendar months since a task's own anchor. How: This converts both dates to a flat month count and subtracts.


	const ancDatObj = isoMidFun( ancIsoStr ); // What: Anchor Date Object. Why: A monthly due-ness check needs the anchor's own year/month, not just its ISO string. How: This parses ancIsoStr via isoMidFun.



	return ( cheDatObj.getFullYear() - ancDatObj.getFullYear() ) * 12 + ( cheDatObj.getMonth() - ancDatObj.getMonth() ); // What: Month Difference Return. Why: "Every N months" only cares which month index this is; the day-of-month itself is resolved separately via dayOfMonth/nthWeekday. How: This converts both dates to a flat month count (year times 12 plus month) and subtracts.


};



const difYeaFun = ( ancIsoStr : string, cheDatObj : Date ) => cheDatObj.getFullYear() - isoMidFun( ancIsoStr ).getFullYear(); // What: Difference Year Function. Why: An annual due-ness check only cares how many calendar years separate cheDatObj from the anchor. How: This parses ancIsoStr via isoMidFun and subtracts its own year from cheDatObj's own year.



// #region eveNthFun

/**
 * eveNthFun = Every Nth Function
 *
 * @summary
 * Whether a unit count since a task's anchor lands on its "every N"
 * cadence. An interval of 1 or less always qualifies, so no anchor is
 * needed for the plain every-unit case, while a negative count (a date
 * before the anchor) never qualifies once N is greater than 1.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param nthValNum - Nth Value Number: The task's interval, the N in "every N"
 *                    weeks, months, or years.
 * @param uniCouNum - Unit Count Number: Whole weeks, months, or years since
 *                    the anchor.
 *
 * @returns Whether this unit is one of the every-Nth units.
 *
 * @example
 * ```ts
 * eveNthFun(nthValNum, uniCouNum) // => true or false
 * ```
 *
*/

const eveNthFun = ( nthValNum : number, uniCouNum : number ) : boolean => { // What: Every Nth Function. Why: Weekly/monthly/annual all share this same "every N units" check; nthValNum defaults effectively to 1 (no anchor needed, every unit always qualifies, same as before this feature existed) and only actually consults the anchor once N is greater than 1. How: This returns true outright for nthValNum of 1 or less, otherwise checks that uniCouNum is non-negative and evenly divisible by nthValNum.


	const nthSmaBoo = nthValNum <= 1;              // What: Nth Small Boolean. Why: An interval of 1 or less lands on every unit. How: This checks the interval.
	const uniAftBoo = uniCouNum >= 0;              // What: Unit After Boolean. Why: A date before the anchor isn't on a longer schedule. How: This checks the count is not negative.
	const uniDivBoo = uniCouNum % nthValNum === 0; // What: Unit Divisible Boolean. Why: Only every Nth unit since the anchor lands. How: This checks the count divides by the interval.

	const uniDueBoo = nthSmaBoo || ( uniAftBoo && uniDivBoo ); // What: Unit Due Boolean. Why: A short interval always qualifies, and a longer one only on its own units. How: This combines the three checks.



	return uniDueBoo; // What: Unit Due Return. Why: The caller needs the verdict. How: This returns the combined check.


};

// #endregion eveNthFun

// #endregion Date Math



// #region Task State

// #region ancIsoFun

/**
 * ancIsoFun = Anchor ISO Function
 *
 * @summary
 * The date a reminder's "every N" schedule counts from: its own anchor, or
 * the day it was created when it has none.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The reminder to read.
 *
 * @returns The anchor date as an ISO date string.
 *
 * @example
 * ```ts
 * ancIsoFun(tasRcdObj) // => '2026-10-05'
 * ```
 *
*/

const ancIsoFun = ( tasRcdObj : TasRcdTyp ) : string => tasRcdObj.anchor || tasRcdObj.createdAt; // What: Anchor ISO Function. Why: An older reminder may have no anchor of its own, and every anchor read needs one date. How: This falls back to tasRcdObj's own createdAt when anchor is missing.

// #endregion ancIsoFun



// #region datModFun

/**
 * datModFun = Date Mode Function
 *
 * @summary
 * A schedule's date mode, with anything but 'nthWeekday', a missing one
 * included, read as the plain date mode.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param datModStr - Date Mode String: The saved date mode, if any.
 *
 * @returns 'nthWeekday' or 'date'.
 *
 * @example
 * ```ts
 * datModFun(undefined) // => 'date'
 * ```
 *
*/

const datModFun = ( datModStr : string | undefined ) : DatModTyp => datModStr === 'nthWeekday' ? 'nthWeekday' : 'date'; // What: Date Mode Function. Why: An older schedule may carry no dateMode at all, which should read as the plain date mode. How: This maps anything other than 'nthWeekday' to 'date'.

// #endregion datModFun



// #region defIntFun

/**
 * defIntFun = Default Interval Function
 *
 * @summary
 * Gives the "every N" count a schedule starts with: every 2 for the interval
 * kind, since every 1 day would just be daily, and every 1 for any other.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param repKinStr - Repeat Kind String: The schedule's repeat kind.
 *
 * @returns 2 for the interval kind, otherwise 1.
 *
 * @example
 * ```ts
 * defIntFun('interval') // => 2
 * ```
 *
*/

const defIntFun = ( repKinStr : string | undefined ) : number => repKinStr === 'interval' ? 2 : 1; // What: Default Interval Function. Why: A new task and a switched repeat kind start at the same count. How: This gives 2 for 'interval' and 1 otherwise.

// #endregion defIntFun



// #region defTasFun

/**
 * defTasFun = Default Task Function
 *
 * @summary
 * Builds a fully-defaulted task/reminder record from a (possibly
 * partial) input, backfilling every field a task needs. interval is
 * shared by interval/weekly/monthly/annual (each is its own "every N
 * ___"); only the 'interval' repeat's own default is 2 (a deliberately
 * non-1 starting example), every other kind defaults to 1 ("every
 * week/month/year", the only behavior any of them had before this
 * field applied to them). This matters for any caller that constructs
 * a weekly/monthly/annual task directly with no explicit interval, not
 * just the interactive editor.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasInpObj - Task Input Object: The (possibly partial) task fields to
 *                    default against, defaulting to an empty object for a
 *                    brand new draft with nothing set yet.
 *
 * @returns A fully-defaulted task/reminder record, in the persisted shape
 *          documented at the top of this file.
 *
 * @example
 * ```ts
 * defTasFun(tasInpObj) // => a fully-defaulted task record
 * ```
 *
*/

function defTasFun ( tasInpObj : Partial< TasRcdTyp > = {} ) : TasRcdTyp {


	const curDatObj = new Date(); // What: Current Date Object. Why: The weekday, day-of-month, month, and day defaults all fall back to today's own value when tasInpObj has nothing set. How: This is read once and reused by each of those defaults in the return object below.



	return { // What: Default Task Object Return. Why: The record has to carry every field a task needs, whatever the input holds. How: This builds the object below from tasInpObj's own existing fields, falling back to curDatObj/curIsoFun wherever one is missing.


		anchor     : tasInpObj.anchor || curIsoFun(),                                                       // What: Anchor. Why: Weekly/interval/monthly/annual all count their own "every N" cadence from this date. How: This keeps tasInpObj's own anchor when given, otherwise defaults to today via curIsoFun.
		createdAt  : tasInpObj.createdAt || curIsoFun(),                                                    // What: Created At. Why: Weekly, interval, monthly, and annual schedules fall back to this as their own anchor when none is set, and dueTodFun's own sort uses it to put the newest-added day first. How: This keeps tasInpObj's own createdAt when given, otherwise defaults to today via curIsoFun.
		dateMode   : datModFun( tasInpObj.dateMode ),                                                       // What: Date Mode. Why: Monthly/annual need to know whether a plain date or an Nth-weekday rule decides the due day. How: This reads tasInpObj's own dateMode through datModFun.
		day        : tasInpObj.day || curDatObj.getDate(),                                                  // What: Day. Why: An annual task in plain-date mode needs a target day within its own month. How: This keeps tasInpObj's own day when given, otherwise defaults to today's own date.
		dayOfMonth : tasInpObj.dayOfMonth || curDatObj.getDate(),                                           // What: Day Of Month. Why: A monthly task in plain-date mode needs a target day-of-month. How: This keeps tasInpObj's own dayOfMonth when given, otherwise defaults to today's own date.
		daysOfWeek : Array.isArray( tasInpObj.daysOfWeek ) ? tasInpObj.daysOfWeek : [ curDatObj.getDay() ], // What: Days Of Week. Why: A weekly task needs at least one selected weekday to start from. How: This keeps tasInpObj's own daysOfWeek only when it's a real array, defaulting to today's own weekday otherwise.
		hidden     : !!tasInpObj.hidden,                                                                    // What: Hidden. Why: A task created mid-mini-tour-checklist needs to stay out of dueTodFun's own list until the checklist's own closing Generate step. How: This coerces tasInpObj's own hidden to a real boolean.
		id         : tasInpObj.id || ranIdeFun( 'tk_' ),                                                    // What: ID. Why: Every task needs a stable identifier, generated fresh when tasInpObj carries none of its own. How: This keeps tasInpObj's own ID when given, otherwise mints a random 'tk_' prefixed one.
		interval   : tasInpObj.interval || defIntFun( tasInpObj.repeat ),                                        // What: Interval. Why: Shared by interval/weekly/monthly/annual, each its own "every N ___"; only 'interval' itself defaults to 2, every other kind to 1 (see this function's own @summary above). How: This keeps tasInpObj's own interval when given, otherwise reads defIntFun for tasInpObj's own repeat.
		lastDone   : tasInpObj.lastDone ?? null,                                                            // What: Last Done. Why: Every task needs a defined (if empty) completion marker for isaDueFun/isaDonFun to read. How: This keeps tasInpObj's own lastDone when given, otherwise defaults to null.
		month      : tasInpObj.month || curDatObj.getMonth() + 1,                                           // What: Month. Why: An annual task needs its own target month. How: This keeps tasInpObj's own month when given, otherwise defaults to today's own 1-indexed month.
		name       : tasInpObj.name || '',                                                                  // What: Name. Why: A brand new draft still needs a defined (if empty) name field to bind an input to. How: This keeps tasInpObj's own name when given, otherwise falls back to an empty string.
		nthOrdinal : tasInpObj.nthOrdinal || NTH_ORD_NUM,                                                             // What: Nth Ordinal. Why: Nth-weekday mode (monthly or annual) needs which occurrence (1st through 5th) to target. How: This keeps tasInpObj's own nthOrdinal when given, otherwise defaults to NTH_ORD_NUM.
		nthWeekday : tasInpObj.nthWeekday ?? curDatObj.getDay(),                                            // What: Nth Weekday. Why: Nth-weekday mode also needs which weekday to target. How: This keeps tasInpObj's own nthWeekday when it's a real value, otherwise defaults to today's own weekday.
		onceDate   : tasInpObj.onceDate || curIsoFun(),                                                     // What: Once Date. Why: A one-time task's own due window starts here (today by default), and setting a future date defers it. How: This keeps tasInpObj's own onceDate when given, otherwise defaults to today via curIsoFun.
		repeat     : tasInpObj.repeat || 'once',                                                            // What: Repeat. Why: Every task needs one of the 5 recognized schedule kinds; a brand new draft defaults to the simplest one. How: This keeps tasInpObj's own repeat when given, otherwise falls back to 'once'.
		skipUntil  : tasInpObj.skipUntil ?? null,                                                           // What: Skip Until. Why: Every task needs a defined (if empty) manual-skip marker for visTodFun/todVisFun to read. How: This keeps tasInpObj's own skipUntil when given, otherwise defaults to null.

		...( tasInpObj.createdFromSample ? { createdFromSample : tasInpObj.createdFromSample } : {} ) // What: Created From Sample Spread. Why: Set only when a task is created by finishing a mini-tour, linking back to the sample template it was built from (see onboarding/reminder-tours.tsx). How: This spreads in a createdFromSample field only when tasInpObj actually carries one, adding nothing otherwise.


	};


}

// #endregion defTasFun



// #region dueDayFun

/**
 * dueDayFun = Due Day Function
 *
 * @summary
 * Whether a date is the target day within its month for a monthly or annual
 * task: its Nth weekday in that mode, otherwise the plain day, clamped to
 * the month's real length.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task, read for its date mode and
 *                    weekday rule.
 * @param cheDatObj - Check Date Object: The date to judge, in the task's
 *                    target month.
 * @param tarDomNum - Target Day-Of-Month Number: The plain-date mode's day.
 *
 * @returns Whether cheDatObj is the target day.
 *
 * @example
 * ```ts
 * dueDayFun(tasRcdObj, cheDatObj, 31) // => true on 30 April
 * ```
 *
*/

const dueDayFun = ( tasRcdObj : TasRcdTyp, cheDatObj : Date, tarDomNum : number ) : boolean => { // What: Due Day Function. Why: Monthly and annual due checks resolve their target day the same way. How: This compares cheDatObj's date with the Nth weekday in that mode, else with tarDomNum clamped to the month's length.


	if ( tasRcdObj.dateMode === 'nthWeekday' ) return cheDatObj.getDate() === nwmDayFun( cheDatObj.getFullYear(), cheDatObj.getMonth() + 1, tasRcdObj.nthOrdinal || NTH_ORD_NUM, tasRcdObj.nthWeekday ?? NTH_WDY_NUM ); // What: Nth-Weekday Mode Guard. Why: In this mode the target day is whichever Nth weekday nwmDayFun resolves for cheDatObj's own month, not a plain day at all. How: This returns that comparison directly, short-circuiting the plain-date branch below.



	const dimValNum = dimCouFun( cheDatObj.getFullYear(), cheDatObj.getMonth() + 1 ); // What: Days-In-Month Value Number. Why: A plain-date target must clamp to however many real days cheDatObj's own month actually has this year. How: This calls dimCouFun for cheDatObj's own year and month.



	return cheDatObj.getDate() === Math.min( tarDomNum, dimValNum ); // What: Plain Day Return. Why: A 31st or Feb 29th target still resolves in a shorter month. How: This compares cheDatObj's date with tarDomNum clamped to dimValNum.


};

// #endregion dueDayFun



// #region intCouFun

/**
 * intCouFun = Interval Count Function
 *
 * @summary
 * A reminder's "every N" interval as a usable count: its own interval, or 1
 * when it has none, and never below 1.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The reminder to read.
 *
 * @returns The interval, at least 1.
 *
 * @example
 * ```ts
 * intCouFun(tasRcdObj) // => 2
 * ```
 *
*/

const intCouFun = ( tasRcdObj : TasRcdTyp ) : number => Math.max( 1, tasRcdObj.interval || 1 ); // What: Interval Count Function. Why: Every due check and summary of an "every N" schedule needs the same floor-1 interval count. How: This reads tasRcdObj's own interval, defaulting to 1 and flooring it at 1.

// #endregion intCouFun



// #region isaDonFun

/**
 * isaDonFun = Is-A Done Function
 *
 * @summary
 * Has tasRcdObj's own occurrence on cheDatObj already been completed?
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder record being
 *                    checked.
 * @param cheDatObj - Check Date Object: The date to check completion against,
 *                    defaulting to right now.
 *
 * @returns Whether tasRcdObj's own lastDone exactly matches cheDatObj.
 *
 * @example
 * ```ts
 * isaDonFun(tasRcdObj, cheDatObj) // => true or false
 * ```
 *
*/

function isaDonFun ( tasRcdObj : TasRcdTyp, cheDatObj : Date = new Date() ) : boolean { return !!tasRcdObj.lastDone && tasRcdObj.lastDone === isoDayFun( cheDatObj ); } // What: Is-A Done Body. Why: A single boolean answer is easier to use than lastDone's own raw string. How: This compares tasRcdObj's own lastDone against cheDatObj's own ISO string.

// #endregion isaDonFun



// #region isaDueFun

/**
 * isaDueFun = Is-A Due Function
 *
 * @summary
 * Is tasRcdObj due on cheDatObj? Dispatches per its own repeat kind;
 * see this file's own header comment for each kind's full schedule
 * semantics.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder record being
 *                    checked.
 * @param cheDatObj - Check Date Object: The date to check due-ness against,
 *                    defaulting to right now.
 *
 * @returns Whether tasRcdObj is due on cheDatObj, per its own repeat kind's
 *          rule.
 *
 * @example
 * ```ts
 * isaDueFun(tasRcdObj, cheDatObj) // => true or false
 * ```
 *
*/

function isaDueFun ( tasRcdObj : TasRcdTyp, cheDatObj : Date = new Date() ) : boolean {


	const todIsoStr = isoDayFun( cheDatObj ); // What: Today ISO String. Why: The 'once' case below compares tasRcdObj's own onceDate/lastDone against cheDatObj as a plain string. How: This converts cheDatObj via isoDayFun.


	switch ( tasRcdObj.repeat ) { // What: Repeat Switch. Why: Each of the 5 schedule kinds has its own completely different due-ness rule. How: This branches on tasRcdObj's own repeat field, falling back to false for anything unrecognized.


		case 'once': { // What: Once Case Block. Why: A one-time task is due every day (from an optional future onceDate) until completed, then still shown the day it's completed. How: This defers to onceDate first, then checks lastDone.


			if ( tasRcdObj.onceDate && todIsoStr < tasRcdObj.onceDate ) return false; // What: Deferred Start Guard. Why: An onceDate in the future defers the whole due window instead of starting it immediately. How: This returns false while todIsoStr hasn't reached tasRcdObj's own onceDate yet (a safe plain string comparison, since both sides are 'YYYY-MM-DD').



			return !tasRcdObj.lastDone || tasRcdObj.lastDone === todIsoStr; // What: Once Case Return. Why: The task stays due until completed, but the day it's completed it still shows (checked) rather than disappearing mid-day. How: This returns true when lastDone is unset, or when it exactly matches today.


		}

		case 'weekly': { // What: Weekly Case Block. Why: A weekly task is due only on its own chosen weekdays, gated further by an every-N-weeks anchor. How: This guards on daysOfWeek membership first, then defers to eveNthFun for the N-week gate.


			if ( !( tasRcdObj.daysOfWeek || [] ).includes( cheDatObj.getDay() ) ) return false; // What: Weekday Membership Guard. Why: A weekly task never fires on a day outside its own chosen set at all. How: This returns false when cheDatObj's own weekday is absent from tasRcdObj's own daysOfWeek.



			const intCouNum = intCouFun( tasRcdObj ); // What: Interval Count Number. Why: The every-N-weeks gate below needs a real, floor-1 interval count. How: This reads tasRcdObj's own interval, floored at 1.



			return eveNthFun( intCouNum, Math.floor( difDayFun( ancIsoFun( tasRcdObj ), cheDatObj ) / 7 ) ); // What: Weekly Case Return. Why: Weeks are counted as rolling 7-day blocks from the anchor, not calendar (Sun-Sat) weeks; every day within the same block counts as the same "week", the same non-calendar-aligned convention interval (days) already uses. How: This divides the anchor-to-cheDatObj day difference by 7 and checks it against intCouNum via eveNthFun.


		}

		case 'interval': { // What: Interval Case Block. Why: An interval task is due every flat N days from its own anchor, with no weekday/month concept at all. How: This computes the day difference and checks it's both non-negative and evenly divisible by N.


			const intCouNum = intCouFun( tasRcdObj );                         // What: Interval Count Number. Why: The divisibility check below needs a real, floor-1 interval count. How: This reads tasRcdObj's own interval, floored at 1.
			const delDayNum = difDayFun( ancIsoFun( tasRcdObj ), cheDatObj ); // What: Delta Day Number. Why: The divisibility check below needs the actual day count since the anchor. How: This calls difDayFun once and reuses the result.



			return delDayNum >= 0 && delDayNum % intCouNum === 0; // What: Interval Case Return. Why: The task is only due on/after its own anchor, and only every intCouNum-th day past it. How: This checks delDayNum is non-negative and its remainder against intCouNum is exactly 0.


		}

		case 'monthly': { // What: Monthly Case Block. Why: A monthly task is due every N months from its own anchor, on either a plain day-of-month or an Nth-weekday rule. How: This guards on the every-N-months gate first, then branches on dateMode for the actual target day.


			const intCouNum = intCouFun( tasRcdObj ); // What: Interval Count Number. Why: The every-N-months gate immediately below needs a real, floor-1 interval count. How: This reads tasRcdObj's own interval, floored at 1.


			if ( !eveNthFun( intCouNum, difMonFun( ancIsoFun( tasRcdObj ), cheDatObj ) ) ) return false; // What: Every-N-Months Guard. Why: A monthly task on, say, an every-3-months cadence must skip the 2 months in between entirely. How: This returns false when the anchor-to-cheDatObj month difference doesn't satisfy eveNthFun.



			return dueDayFun( tasRcdObj, cheDatObj, tasRcdObj.dayOfMonth || DUE_DOM_NUM ); // What: Monthly Case Return. Why: The monthly and annual target day is judged the same way within its month. How: This calls dueDayFun with the task's own day-of-month.


		}

		case 'annual': { // What: Annual Case Block. Why: An annual task is due every N years from its own anchor, within one fixed month, on either a plain day or an Nth-weekday rule. How: This guards on the target month first, then the every-N-years gate, then branches on dateMode for the actual target day.


			if ( cheDatObj.getMonth() + 1 !== tasRcdObj.month ) return false; // What: Wrong Month Guard. Why: An annual task can never be due outside its own single target month. How: This returns false when cheDatObj's own month doesn't match tasRcdObj's own month.



			const intCouNum = intCouFun( tasRcdObj ); // What: Interval Count Number. Why: The every-N-years gate immediately below needs a real, floor-1 interval count. How: This reads tasRcdObj's own interval, floored at 1.


			if ( !eveNthFun( intCouNum, difYeaFun( ancIsoFun( tasRcdObj ), cheDatObj ) ) ) return false; // What: Every-N-Years Guard. Why: An annual task on, say, an every-3-years cadence must skip the 2 years in between entirely. How: This returns false when the anchor-to-cheDatObj year difference doesn't satisfy eveNthFun.



			return dueDayFun( tasRcdObj, cheDatObj, tasRcdObj.day || DUE_DAY_NUM ); // What: Annual Case Return. Why: Past the month guard, the target day is judged like a monthly one. How: This calls dueDayFun with the task's own day.


		}

		default: return false; // What: Default Case Return. Why: An unrecognized repeat value has no defined due-ness rule at all. How: This returns false unconditionally for any repeat not already handled above.


	}


}

// #endregion isaDueFun



// #region dueTodFun

/**
 * dueTodFun = Due Today Function
 *
 * @summary
 * The non-hidden tasks/reminders due on cheDatObj, sorted (one-time first,
 * then newest-added). Hidden tasks (see the migrate.ts migStaFun() comment on
 * the hidden flag) are filtered out here, so a caller never has to filter
 * them out separately.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasLisArr - Task List Array: The full list of task/reminder records
 *                    to filter.
 * @param cheDatObj - Check Date Object: The date to check due-ness against,
 *                    defaulting to right now.
 *
 * @returns The due, non-hidden subset of tasLisArr, sorted one-time first,
 *          then newest createdAt first.
 *
 * @example
 * ```ts
 * dueTodFun(tasLisArr, cheDatObj) // => array of due task records
 * ```
 *
*/

function dueTodFun ( tasLisArr : TasRcdTyp[], cheDatObj : Date = new Date() ) : TasRcdTyp[] {


	return ( tasLisArr || [] ) // What: Due Today Return. Why: The caller needs the due, non-hidden subset in a predictable order. How: This filters out hidden and not-due entries, then sorts one-time first, newest-added first within each group.
		.filter( ( curTasObj ) => !curTasObj.hidden && isaDueFun( curTasObj, cheDatObj ) ) // What: Due Filter. Why: Only a non-hidden, currently-due task belongs in this list at all. How: This keeps only entries where hidden is falsy and isaDueFun returns true.
		.sort( ( tasOneObj, tasTwoObj ) => { // What: Urgency Sort. Why: One-time tasks read as more urgent than recurring ones, and within either group, the most recently added should surface first. How: This compares the 2 records' own repeat/createdAt fields below.


			if ( tasOneObj.repeat === 'once' && tasTwoObj.repeat !== 'once' ) return -1; // What: One-First Case Return. Why: A one-time task always outranks a recurring one. How: This returns -1 (tasOneObj first) when only tasOneObj is 'once'.



			if ( tasTwoObj.repeat === 'once' && tasOneObj.repeat !== 'once' ) return 1; // What: Two-First Case Return. Why: Same reasoning as above, mirrored. How: This returns 1 (tasTwoObj first) when only tasTwoObj is 'once'.



			if ( tasOneObj.createdAt === tasTwoObj.createdAt ) return 0; // What: Equal Created-At Case Return. Why: Two tasks added on the same day have no newer one, so the sort keeps their saved order. How: This returns 0 when both createdAt values match.



			return tasOneObj.createdAt < tasTwoObj.createdAt ? 1 : -1; // What: Newest-First Fallback Return. Why: Within the same urgency group, the most recently added task should surface first. How: This returns 1 (tasTwoObj first) when tasOneObj's own createdAt sorts earlier, -1 otherwise.


		} );


}

// #endregion dueTodFun



// #region isaFulFun

/**
 * isaFulFun = Is-A Full Function
 *
 * @summary
 * A completed one-time task, on any day including today, unlike isaStaFun,
 * which only catches a prior day's completion.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder record being
 *                    checked.
 *
 * @returns Whether tasRcdObj is a 'once' task with any lastDone at all.
 *
 * @example
 * ```ts
 * isaFulFun(tasRcdObj) // => true or false
 * ```
 *
*/

function isaFulFun ( tasRcdObj : TasRcdTyp ) : boolean { return tasRcdObj.repeat === 'once' && !!tasRcdObj.lastDone; } // What: Is-A Full Body. Why: A one-time task completed on any day, today included, needs a single boolean verdict. How: This checks tasRcdObj is a 'once' task with any lastDone value at all.

// #endregion isaFulFun



// #region isaReuFun

/**
 * isaReuFun = Is-A Recurring Function
 *
 * @summary
 * Whether a task recurs, meaning any repeat kind other than 'once'. The
 * reminder options split into a one-time class and a recurring class,
 * and this decides which class governs a given task.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task to classify.
 *
 * @returns Whether the task is recurring.
 *
 * @example
 * ```ts
 * isaReuFun(tasRcdObj) // => true or false
 * ```
 *
*/

const isaReuFun = ( tasRcdObj : TasRcdTyp ) : boolean => tasRcdObj.repeat !== 'once'; // What: Is-A Recurring Function. Why: optForFun needs to know which of the 2 option classes governs a given task. How: This is true for any repeat kind other than 'once'.

// #endregion isaReuFun



// #region isaStaFun

/**
 * isaStaFun = Is-A Stale Function
 *
 * @summary
 * A completed one-time task from a previous day, safe to purge.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder record being
 *                    checked.
 * @param cheDatObj - Check Date Object: The date to check staleness against,
 *                    defaulting to right now.
 *
 * @returns Whether tasRcdObj is a 'once' task completed on some day other than
 *          cheDatObj.
 * @see {@link isaStaBoo}
 *
 * @example
 * ```ts
 * isaStaFun(tasRcdObj, cheDatObj) // => true or false
 * ```
 *
*/

function isaStaFun ( tasRcdObj : TasRcdTyp, cheDatObj : Date = new Date() ) : boolean {


	const isaOncBoo = tasRcdObj.repeat === 'once';                   // What: Is-A Once Boolean. Why: Only a one-time task can go stale; a recurring one keeps coming back. How: This is true when tasRcdObj's own repeat is 'once'.
	const lasDonBoo = !!tasRcdObj.lastDone;                          // What: Last Done Boolean. Why: A one-time task that was never completed hasn't served its purpose yet. How: This is true once tasRcdObj has a lastDone date, meaning the task has been completed.
	const othDayBoo = tasRcdObj.lastDone !== isoDayFun( cheDatObj ); // What: Other Day Boolean. Why: A task completed today must stay visible for the rest of the day. How: This is true when tasRcdObj's own lastDone differs from cheDatObj's own date key.

	const isaStaBoo = isaOncBoo && lasDonBoo && othDayBoo; // What: Is-A Stale Boolean. Why: A one-time task is stale only when all three checks above agree. How: This combines the three checks above, true only for a 'once' task completed on some other day.



	return isaStaBoo; // What: Is-A Stale Return. Why: The caller needs the stale verdict back. How: This returns isaStaBoo.


}

// #endregion isaStaFun



// #region tasKinFun

/**
 * tasKinFun = Task Kind Function
 *
 * @summary
 * The kind label the reminder logs record for a task, 'recurring' for any
 * repeat kind other than 'once' and 'once' for a one-time task, which the
 * Stats tab tallies separately.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task to label.
 *
 * @returns 'recurring' when the task recurs, else 'once'.
 *
 * @example
 * ```ts
 * tasKinFun(tasRcdObj) // => 'recurring'
 * ```
 *
*/

const tasKinFun = ( tasRcdObj : TasRcdTyp ) : 'once' | 'recurring' => isaReuFun( tasRcdObj ) ? 'recurring' : 'once'; // What: Task Kind Function. Why: The skip log and the completion log both record a task's kind the same way. How: This is 'recurring' when isaReuFun says the task recurs, else 'once'.

// #endregion tasKinFun

// #endregion Task State



// #region Task Summary

// #region isaWdyFun

/**
 * isaWdyFun = Is-A Weekday Function
 *
 * @summary
 * Whether a weekly reminder's day set is exactly Monday through Friday, the
 * shape its summary names "Every weekday" or "weekdays" instead of listing
 * the five days.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dowSetArr - Day-Of-Week Set Array: The days of the week a task
 *                    repeats on, as numbers.
 *
 * @returns Whether the set holds exactly those five days.
 *
 * @example
 * ```ts
 * isaWdyFun([ 1, 2, 3, 4, 5 ]) // => true
 * ```
 *
*/

const isaWdyFun = ( dowSetArr : number[] ) : boolean => dowSetArr.length === WDY_IND_ARR.length && WDY_IND_ARR.every( ( dowValNum ) => dowSetArr.includes( dowValNum ) ); // What: Is-A Weekday Function. Why: Both weekly summary branches name an exactly Monday through Friday set, as "Every weekday" or "weekdays". How: This checks the set's length and each of WDY_IND_ARR's numbers.

// #endregion isaWdyFun



// #region isaWkdFun

/**
 * isaWkdFun = Is-A Weekend Function
 *
 * @summary
 * Whether a weekly reminder's day set is exactly Saturday and Sunday, the
 * shape its summary names "Weekends" or "weekends" instead of listing the
 * two days.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dowSetArr - Day-Of-Week Set Array: The days of the week a task
 *                    repeats on, as numbers.
 *
 * @returns Whether the set holds exactly those two days.
 * @see {@link wkdSetBoo}
 *
 * @example
 * ```ts
 * isaWkdFun([ 0, 6 ]) // => true
 * ```
 *
*/

const isaWkdFun = ( dowSetArr : number[] ) : boolean => { // What: Is-A Weekend Function. Why: Both weekly summary branches name an exactly Saturday and Sunday set, as "Weekends" or "weekends". How: This checks the set's length and both weekend days.


	const hasSatBoo = dowSetArr.includes( 6 ); // What: Has Saturday Boolean. Why: The weekend-shape check below combines 3 real checks, so each is named individually per this repo's long-boolean-expression rule. How: This is true only when dowSetArr includes Saturday (6).
	const hasSunBoo = dowSetArr.includes( 0 ); // What: Has Sunday Boolean. Why: Same reasoning as hasSatBoo above. How: This is true only when dowSetArr includes Sunday (0).
	const twoLenBoo = dowSetArr.length === 2;  // What: Two Length Boolean. Why: Same reasoning as hasSatBoo above. How: This is true only when exactly 2 days are selected.

	const wkdSetBoo = twoLenBoo && hasSunBoo && hasSatBoo; // What: Weekend Set Boolean. Why: Exactly Sun+Sat is common enough to deserve its own plain phrase instead of a 2-day list. How: This combines the 3 checks above.



	return wkdSetBoo; // What: Weekend Set Return. Why: The caller needs the weekend verdict back. How: This returns wkdSetBoo.


};

// #endregion isaWkdFun



// #region sumTasFun

/**
 * sumTasFun = Summary Task Function
 *
 * @summary
 * Short human label for a task/reminder's own schedule, e.g. "Every
 * Tuesday", "Monthly · 3rd".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder whose schedule is
 *                    being summarized.
 *
 * @returns The short human summary string.
 * @see {@link uniLabStr}
 *
 * @example
 * ```ts
 * sumTasFun(tasRcdObj) // => summary string
 * ```
 *
*/

function sumTasFun ( tasRcdObj : TasRcdTyp ) : string {


	switch ( tasRcdObj.repeat ) { // What: Repeat Switch. Why: Each of the 5 schedule kinds has its own completely different summary shape. How: This branches on tasRcdObj's own repeat field, falling back to an empty string for anything unrecognized.


		case 'once': { // What: Once Case Block. Why: onceDate defaults to today (defTasFun), so only a genuinely future date changes the label; today-or-past reads as plain "One-Time", same as before this control existed. How: This guards on that first, then formats the future date when it applies.


			if ( !tasRcdObj.onceDate || tasRcdObj.onceDate <= curIsoFun() ) return 'One-Time'; // What: Plain Label Guard. Why: A missing or already-arrived onceDate needs no extra wording at all. How: This returns the plain label when onceDate is unset or not yet in the future.



			const datLabStr = monDatFun( isoMidFun( tasRcdObj.onceDate ) ); // What: Date Label String. Why: This is the actual short, locale-formatted date the label displays. How: This turns the onceDate string into its local-midnight Date and formats it.



			return `One-Time · starts ${ datLabStr }`; // What: Deferred Once Case Return. Why: The caller needs to know this one-time task hasn't started its own due window yet. How: This interpolates datLabStr into the deferred-start label.


		}

		case 'weekly': { // What: Weekly Case Block. Why: A weekly summary reads very differently depending on whether interval is 1 (a plain day-name label) or greater (an "every N weeks" label with a secondary day clause). How: This sorts daysOfWeek once, then branches on intCouNum.


			const dowSetArr = [ ...( tasRcdObj.daysOfWeek || [] ) ].sort( ( dowOneNum, dowTwoNum ) => dowOneNum - dowTwoNum ); // What: Day-Of-Week Set Array. Why: Every branch below reads daysOfWeek in ascending order, so a stray unsorted save doesn't produce a scrambled label. How: This spreads and sorts tasRcdObj's own daysOfWeek numerically.
			const intCouNum = intCouFun( tasRcdObj );                                                                          // What: Interval Count Number. Why: This decides which of the 2 branches below applies. How: This reads tasRcdObj's own interval, floored at 1.


			if ( intCouNum === 1 ) { // What: Plain Weekly Branch. Why: The common every-1-week case reads as a plain day-name label with no "every N weeks" prefix at all. How: This chains 5 mutually exclusive day-set shapes, falling back to a raw comma list.


				if ( dowSetArr.length === 0 ) return 'Weekly'; // What: Empty Set Case Return. Why: No selected day at all still needs a defined, generic label. How: This returns the bare word when dowSetArr is empty.



				if ( dowSetArr.length === 7 ) return 'Every day'; // What: Full Week Case Return. Why: All 7 days selected reads better as a single plain phrase than a 7-day list. How: This returns the plain phrase when dowSetArr's own length is 7.



				if ( isaWdyFun( dowSetArr ) ) return 'Every weekday'; // What: Every Weekday Case Return. Why: Exactly Mon-Fri is common enough to deserve its own plain phrase instead of a 5-day list. How: This returns the plain phrase when dowSetArr is exactly the 5 weekday numbers.



				if ( isaWkdFun( dowSetArr ) ) return 'Weekends'; // What: Weekends Case Return. Why: Exactly Sun+Sat is common enough to deserve its own plain phrase instead of a 2-day list. How: This returns the plain phrase when isaWkdFun says the set is a weekend.



				if ( dowSetArr.length === 1 ) return 'Every ' + DAY_FUL_ARR[ dowSetArr[ 0 ] ]; // What: Single Day Case Return. Why: Exactly one selected day reads best as its own full weekday name. How: This looks dowSetArr's own only entry up in DAY_FUL_ARR.



				return 'Every ' + dayLisFun( dowSetArr ); // What: Fallback Day List Return. Why: Any other day combination falls back to a plain comma-separated abbreviated list. How: This lists dowSetArr's entries through dayLisFun.


			}



			const uniLabStr = `Every ${ intCouNum } weeks`; // What: Unit Label String. Why: This is the "every N weeks" prefix every branch below shares. How: This interpolates intCouNum into the plain unit phrase.



			if ( dowSetArr.length === 0 ) return uniLabStr; // What: Empty Set Case Return. Why: No selected day at all still needs a defined label, just the bare unit phrase with no secondary day clause. How: This returns uniLabStr directly when dowSetArr is empty.



			const dayLabStr = dowSetArr.length === 7 // What: Day Label String. Why: This is the secondary day-set clause the unit phrase is joined with below. How: This chains 4 mutually exclusive day-set shapes, falling back to a raw comma list, reusing isaWdyFun and isaWkdFun for the weekday and weekend shapes.
				? 'every day'                   // What: Full Week Branch. Why: All 7 days selected reads better as a single plain phrase than a 7-day list. How: This returns the plain phrase when dowSetArr's own length is 7.
				: isaWdyFun( dowSetArr )        // What: Weekdays Check. Why: Exactly Mon-Fri is common enough to deserve its own plain phrase. How: This tests isaWdyFun next.
				? 'weekdays'                    // What: Weekdays Branch. Why: See the check above. How: This returns the plain phrase when that check holds.
				: isaWkdFun( dowSetArr )        // What: Weekend Check. Why: Exactly Sun+Sat also deserves its own plain phrase. How: This tests isaWkdFun next.
				? 'weekends'                    // What: Weekends Branch. Why: See the check above. How: This returns the plain phrase when isaWkdFun says the set is a weekend.
				: dowSetArr.length === 1        // What: Single Day Check. Why: Exactly one selected day reads best as its own full weekday name. How: This tests for a single entry next.
				? DAY_FUL_ARR[ dowSetArr[ 0 ] ] // What: Single Day Branch. Why: See the check above. How: This looks dowSetArr's own only entry up in DAY_FUL_ARR.
				: dayLisFun( dowSetArr );       // What: Fallback Day List Branch. Why: Any other day combination falls back to a plain comma-separated abbreviated list. How: This lists dowSetArr's entries through dayLisFun.



			return `${ uniLabStr } · ${ dayLabStr }`; // What: Weekly Case Return. Why: The caller needs the full "every N weeks · <days>" label. How: This interpolates uniLabStr and dayLabStr together.


		}

		case 'interval': { // What: Interval Case Block. Why: An interval summary is just the plain "every N days" phrase, singularized for N of 1. How: This floors interval at 1 and picks between the 2 phrasings.


			const intCouNum = intCouFun( tasRcdObj ); // What: Interval Count Number. Why: This decides both the phrasing and the interpolated count below. How: This reads tasRcdObj's own interval, floored at 1.



			return intCouNum === 1 ? 'Every day' : `Every ${ intCouNum } days`; // What: Interval Case Return. Why: A plain daily cadence reads better as "Every day" than "Every 1 days". How: This picks the singular phrasing only when intCouNum is exactly 1.


		}

		case 'monthly': { // What: Monthly Case Block. Why: A monthly summary joins an "every N months" unit phrase with either an Nth-weekday clause or a plain ordinal day clause. How: This computes both pieces then joins them with a middle dot.


			const intCouNum = intCouFun( tasRcdObj );                                      // What: Interval Count Number. Why: This decides both the unit phrasing and the interpolated count below. How: This reads tasRcdObj's own interval, floored at 1.
			const uniLabStr = intCouNum === 1 ? 'Monthly' : `Every ${ intCouNum } months`; // What: Unit Label String. Why: A plain monthly cadence reads better as "Monthly" than "Every 1 months". How: This picks the singular phrasing only when intCouNum is exactly 1.

			const dayLabStr = tasRcdObj.dateMode === 'nthWeekday' // What: Day Label String. Why: The day clause reads completely differently depending on dateMode. How: This branches on tasRcdObj's own dateMode, naming either an Nth-weekday or a plain ordinal day.
				? `${ ordSufFun( tasRcdObj.nthOrdinal || NTH_ORD_NUM ) } ${ DAY_FUL_ARR[ tasRcdObj.nthWeekday ?? NTH_WDY_NUM ] }` // What: Nth-Weekday Branch. Why: This mode names the target occurrence and weekday. How: This joins the ordinal nthOrdinal with its full weekday name.
				: ordSufFun( tasRcdObj.dayOfMonth || DUE_DOM_NUM );                                                     // What: Plain Date Branch. Why: This mode names only the target day-of-month. How: This suffixes dayOfMonth via ordSufFun.



			return `${ uniLabStr } · ${ dayLabStr }`; // What: Monthly Case Return. Why: The caller needs the full "<unit> · <day>" label. How: This interpolates uniLabStr and dayLabStr together.


		}

		case 'annual': { // What: Annual Case Block. Why: An annual summary joins an "every N years" unit phrase with either an Nth-weekday-of-month clause or a plain month/day clause. How: This computes the pieces each clause needs, then joins the unit and day clauses with a middle dot.


			const intCouNum = intCouFun( tasRcdObj );                                                                               // What: Interval Count Number. Why: This decides both the unit phrasing and the interpolated count below. How: This reads tasRcdObj's own interval, floored at 1.
			const uniLabStr = intCouNum === 1 ? 'Yearly' : `Every ${ intCouNum } years`;                                            // What: Unit Label String. Why: A plain annual cadence reads better as "Yearly" than "Every 1 years". How: This picks the singular phrasing only when intCouNum is exactly 1.
			const monAbbStr = new Date( 2001, ( tasRcdObj.month || DUE_MON_NUM ) - 1, 1 ).toLocaleDateString( 'en-US', { month : 'short' } ); // What: Month Abbreviation String. Why: The Nth-weekday branch below needs a short month name to name the target month. How: This builds a throwaway Date (year 2001 is arbitrary) from tasRcdObj's own month and formats it.

			const dayLabStr = tasRcdObj.dateMode === 'nthWeekday' // What: Day Label String. Why: The day clause reads completely differently depending on dateMode. How: This branches on tasRcdObj's own dateMode, naming either an Nth-weekday-of-month or a plain month/day via the locale's own short date formatting.
				? `${ ordSufFun( tasRcdObj.nthOrdinal || NTH_ORD_NUM ) } ${ DAY_ABB_ARR[ tasRcdObj.nthWeekday ?? NTH_WDY_NUM ] } of ${ monAbbStr }`                           // What: Nth-Weekday Branch. Why: This mode names the target occurrence, weekday, and month. How: This joins the ordinal nthOrdinal, the short weekday name, and monAbbStr.
				: monDatFun( new Date( 2001, ( tasRcdObj.month || DUE_MON_NUM ) - 1, tasRcdObj.day || DUE_DAY_NUM ) ); // What: Plain Date Branch. Why: This mode names only the target month and day. How: This formats a throwaway Date (year 2001 is arbitrary) with the locale's own short date formatting.



			return `${ uniLabStr } · ${ dayLabStr }`; // What: Annual Case Return. Why: The caller needs the full "<unit> · <day>" label. How: This interpolates uniLabStr and dayLabStr together.


		}

		default: return ''; // What: Default Case Return. Why: An unrecognized repeat value has no defined summary at all. How: This returns an empty string unconditionally for any repeat not already handled above.


	}


}

// #endregion sumTasFun

// #endregion Task Summary



// #region Visibility Options

// #region defOptFun

/**
 * defOptFun = Default Options Function
 *
 * @summary
 * Tasks split into two classes, one-time vs recurring, each with its
 * own switches for how it participates app-wide. Defaults: count
 * toward streak + ring, appear in Stats, and never auto-skip weekends
 * or holidays.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The canonical default { once, recurring } participation-options
 *          object.
 *
 * @example
 * ```ts
 * defOptFun() // => { once: {...}, recurring: {...} }
 * ```
 *
*/

function defOptFun () : RemOptTyp {


	const basOptObj = { excludeHolidays : false, excludeWeekends : false, ring : true, stats : true, streak : true }; // What: Base Options Object. Why: This is the one shared default shape both the once and recurring classes start from. How: This is spread into each of the 2 return properties below.



	return { // What: Default Options Return. Why: The caller needs 2 independent copies, not 2 references to the same object, so editing one class's own switches later can never affect the other. How: This spreads basOptObj fresh into each of the 2 properties.


		once      : { ...basOptObj }, // What: Once. Why: One-time reminders get their own copy of the default switches. How: This spreads basOptObj into a fresh object.
		recurring : { ...basOptObj }  // What: Recurring. Why: Recurring reminders get their own copy of the default switches, separate from the one-time copy. How: This spreads basOptObj into a second fresh object.


	};


}

// #endregion defOptFun



// #region excCauFun

/**
 * excCauFun = Exclusion Cause Function
 *
 * @summary
 * The weekend and holiday exclusions that hide a task on a day, in that
 * order: 'weekends' when its class opted out of weekends and the day is
 * one, and 'holidays' when it opted out of holidays and the day is one. An
 * empty list means neither exclusion applies. It takes the day's weekend and
 * holiday flags instead of looking the day up itself, so a lookup only runs
 * where it's needed.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param optNorObj - Options Normalized Object: The weekend and holiday
 *                    switches of the class governing the task.
 * @param isaWkdBoo - Is-A Weekend Boolean: Whether the day falls on a weekend.
 * @param isaHolBoo - Is-A Holiday Boolean: Whether the day is an active
 *                    holiday.
 *
 * @returns The exclusion causes that apply, 'weekends' before 'holidays'.
 * @see {@link excCauArr}
 *
 * @example
 * ```ts
 * excCauFun(optNorObj, isaWkdBoo, isaHolBoo) // => ['weekends']
 * ```
 *
*/

function excCauFun ( optNorObj : RemClaTyp, isaWkdBoo : boolean, isaHolBoo : boolean ) : VisCauTyp[] {


	const excCauArr : VisCauTyp[] = []; // What: Exclusion Cause Array. Why: The caller needs every exclusion that applies, in a fixed order. How: This starts empty and is pushed to below, one entry per applicable cause.


	if ( optNorObj.excludeWeekends && isaWkdBoo ) excCauArr.push( 'weekends' ); // What: Weekends Cause Push. Why: This class has opted out of showing on a weekend, and the day is one. How: This pushes 'weekends' when both conditions hold.



	if ( optNorObj.excludeHolidays && isaHolBoo ) excCauArr.push( 'holidays' ); // What: Holidays Cause Push. Why: This class has opted out of showing on a holiday, and the day is one. How: This pushes 'holidays' when both conditions hold.



	return excCauArr; // What: Exclusion Cause Return. Why: The caller reads which exclusions apply, or whether any does. How: This returns excCauArr as built above.


}

// #endregion excCauFun



// #region norOptFun

/**
 * norOptFun = Normalize Options Function
 *
 * @summary
 * Merges a stored (possibly partial or missing) reminderOpts object
 * over defOptFun's own defaults, so an older or partial saved state
 * always comes out fully-shaped.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param remOptObj - Reminder Option Object: The raw, possibly partial or
 *                    missing reminderOpts state to normalize.
 *
 * @returns A fully-shaped { once, recurring } participation-options object.
 * @see {@link defOptObj}
 *
 * @example
 * ```ts
 * norOptFun(remOptObj) // => { once: {...}, recurring: {...} }
 * ```
 *
*/

function norOptFun ( remOptObj : RemOptTyp | null | undefined ) : RemOptTyp {


	const defOptObj = defOptFun(); // What: Default Options Object. Why: Every field below falls back to this canonical shape when remOptObj has nothing of its own. How: This calls defOptFun once and reuses the result.



	if ( !remOptObj ) return defOptObj; // What: Missing Options Guard. Why: A caller might pass a missing/undefined reminderOpts state entirely, which still needs a safe fallback. How: This returns defOptObj directly when remOptObj is falsy.



	return { // What: Normalized Options Return. Why: A partially-saved remOptObj (an older save missing a newer switch) must still come out fully-shaped. How: This merges each of remOptObj's own 2 classes over defOptObj's own matching class.


		once      : { ...defOptObj.once, ...( remOptObj.once || {} ) },          // What: Once. Why: This is the fully-merged once-class options object. How: This spreads defOptObj.once first, then remOptObj's own once (or an empty object when missing) over it.
		recurring : { ...defOptObj.recurring, ...( remOptObj.recurring || {} ) } // What: Recurring. Why: This is the fully-merged recurring-class options object. How: This spreads defOptObj.recurring first, then remOptObj's own recurring (or an empty object when missing) over it.


	};


}

// #endregion norOptFun



// #region optForFun

/**
 * optForFun = Options For Function
 *
 * @summary
 * The option set (once or recurring) actually governing tasRcdObj.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder whose governing
 *                    options are wanted.
 * @param remOptObj - Reminder Option Object: The raw reminderOpts state to
 *                    normalize and choose from.
 *
 * @returns tasRcdObj's own governing options object, either remOptObj's
 *          normalized once or recurring class.
 *
 * @example
 * ```ts
 * optForFun(tasRcdObj, remOptObj) // => { ring, stats, streak, ... }
 * ```
 *
*/

function optForFun ( tasRcdObj : TasRcdTyp, remOptObj : RemOptTyp | null | undefined ) : RemClaTyp {


	const optNorObj = norOptFun( remOptObj ); // What: Options Normalized Object. Why: tasRcdObj's own class must be read from the fully-shaped, defaulted options, not a possibly-partial raw remOptObj. How: This calls norOptFun once and reuses the result.



	return isaReuFun( tasRcdObj ) ? optNorObj.recurring : optNorObj.once; // What: Options For Return. Why: The caller needs whichever single class actually governs tasRcdObj. How: This picks optNorObj's own recurring or once class based on isaReuFun.


}

// #endregion optForFun



const skiActFun = ( tasRcdObj : TasRcdTyp, dayIsoStr : string ) : boolean => !!tasRcdObj.skipUntil && dayIsoStr < tasRcdObj.skipUntil; // What: Skip Active Function. Why: A manual skip holds until its date arrives, judged the same way everywhere. How: This is true while dayIsoStr is before the task's skipUntil.



// #region nexEliFun

/**
 * nexEliFun = Next Eligible Function
 *
 * @summary
 * The first date on/after tomorrow when tasRcdObj would naturally
 * appear again, honoring both its own schedule and its class's
 * weekend/holiday exclusions. Powers the "Skip until <date>?" confirmation.
 * resSkiBoo, when true, also skips any day before an already-active
 * skipUntil; it's off by default since the "Skip until <date>?" prompt
 * calls this to find the next natural occurrence to skip to, where the
 * current skipUntil must be ignored or it could never advance. A
 * caller describing when tasRcdObj will actually reappear must pass true.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder to search a next
 *                    occurrence for.
 * @param remOptObj - Reminder Option Object: The raw reminderOpts state
 *                    governing weekend/holiday participation.
 * @param holStaObj - Holiday State Object: The persisted holidays state to
 *                    check exclusions against.
 * @param froDatObj - From Date Object: The date to search forward from,
 *                    defaulting to right now.
 * @param resSkiBoo - Respect Skip Boolean: Whether to also respect an
 *                    already-active skipUntil, defaulting to false.
 *
 * @returns The next eligible Date, or null if nothing qualifies within this
 *          function's own search horizon (e.g. an annual task that always
 *          lands on an excluded holiday).
 * @see {@link curDatObj}
 *
 * @example
 * ```ts
 * nexEliFun(tasRcdObj, remOptObj, holStaObj, froDatObj, resSkiBoo) // => Date
 * ```
 *
*/

function nexEliFun ( tasRcdObj : TasRcdTyp, remOptObj : RemOptTyp | null | undefined, holStaObj : HolStaTyp | null | undefined, froDatObj : Date = new Date(), resSkiBoo : boolean = false ) : Date | null {


	const optNorObj = optForFun( tasRcdObj, remOptObj ); // What: Options Normalized Object. Why: The weekend/holiday exclusion guards inside the loop below both read from tasRcdObj's own governing class. How: This calls optForFun once and reuses the result.
	const basDatObj = midDatFun( froDatObj );            // What: Base Date Object. Why: Every candidate day stepped through below is relative to froDatObj with its own time-of-day stripped. How: This calls midDatFun on froDatObj.
	const intCouNum = intCouFun( tasRcdObj );            // What: Interval Count Number. Why: The search horizon below needs to scale with a sparse "every N ___" schedule, or it could fail to find its own next occurrence. How: This reads tasRcdObj's own interval, floored at 1.

	const horDayNum = tasRcdObj.repeat === 'annual' // What: Horizon Day Number. Why: 1,100 days (~3 years) comfortably covers the old max (annual, interval 1) but not a large "every N weeks/months/years", and a one-time task's own onceDate has no upper bound (a plain date picker), so a far-future pick needs its own horizon or this function would falsely report "this will never show". How: This picks a horizon sized to tasRcdObj's own repeat kind and interval, or (for 'once') the distance to its own onceDate plus 30 days of slack.
		? intCouNum * 366 + 366                                                      // What: Annual Horizon Branch. Why: An annual task needs at least one full interval of years plus a year of slack. How: This scales 366 days by intCouNum and adds one more year.
		: tasRcdObj.repeat === 'monthly'                                             // What: Monthly Check. Why: A monthly task needs its own month-sized horizon. How: This tests for the monthly kind next.
		? intCouNum * 31 + 31                                                        // What: Monthly Horizon Branch. Why: A monthly task needs at least one full interval of months plus a month of slack. How: This scales 31 days by intCouNum and adds one more month.
		: tasRcdObj.repeat === 'weekly'                                              // What: Weekly Check. Why: A weekly task needs its own week-sized horizon. How: This tests for the weekly kind next.
		? intCouNum * 7 + 7                                                          // What: Weekly Horizon Branch. Why: A weekly task needs at least one full interval of weeks plus a week of slack. How: This scales 7 days by intCouNum and adds one more week.
		: ( tasRcdObj.repeat === 'once' && tasRcdObj.onceDate )                      // What: Dated Once Check. Why: A one-time task's own onceDate can sit arbitrarily far in the future. How: This tests for a once task with a set onceDate next.
		? Math.round( dayGapFun( isoMidFun( tasRcdObj.onceDate ), basDatObj ) ) + 30 // What: Dated Once Horizon Branch. Why: The search must reach past onceDate itself. How: This counts the days from basDatObj to onceDate and adds 30 days of slack.
		: MIN_HOR_NUM;                                                               // What: Default Horizon Branch. Why: Interval tasks and undated one-time tasks use the original ~3 year horizon. How: This returns MIN_HOR_NUM.

	const horValNum = Math.max( MIN_HOR_NUM, horDayNum ); // What: Horizon Value Number. Why: The loop below needs a single floored-at-1,100 day count to actually iterate up to. How: This floors horDayNum at MIN_HOR_NUM.


	for ( let dayOffNum = 1; dayOffNum <= horValNum; dayOffNum++ ) { // What: Search Loop. Why: Every candidate day from tomorrow through the horizon must be checked in order, so the first one that qualifies is genuinely the next eligible one. How: This walks basDatObj forward one day at a time via dayOffNum.


		const curDatObj = new Date( basDatObj ); // What: Current Date Object. Why: Each iteration needs its own fresh Date to step forward, without mutating basDatObj itself. How: This copies basDatObj.


		curDatObj.setDate( basDatObj.getDate() + dayOffNum ); // What: Current Date Step. Why: This is the actual step to this iteration's candidate day. How: This mutates curDatObj in place to basDatObj's own date plus dayOffNum.



		if ( !isaDueFun( tasRcdObj, curDatObj ) ) continue; // What: Not-Due Guard. Why: A candidate day tasRcdObj isn't even due on can never be the next eligible one. How: This skips to the next iteration when isaDueFun returns false.



		if ( resSkiBoo && skiActFun( tasRcdObj, isoDayFun( curDatObj ) ) ) continue; // What: Active Skip Guard. Why: When resSkiBoo is honored, a day still inside an active skipUntil window can't be the next eligible one either. How: This skips to the next iteration when all 3 conditions hold.



		const isaWkdBoo = wkdDayFun( curDatObj );                                                       // What: Is-A Weekend Boolean. Why: The exclusion guard below needs to know whether curDatObj itself falls on a weekend. How: This checks curDatObj's own weekday against Sunday (0) and Saturday (6).
		const isaHolBoo = optNorObj.excludeHolidays && !!HOL_NAM_OBJ.holDatFun( holStaObj, curDatObj ); // What: Is-A Holiday Boolean. Why: The exclusion guard below needs to know whether curDatObj is a holiday, and only a class that excludes holidays cares. How: This calls holDatFun only when the class excludes holidays, coercing its name or null to a real boolean.



		if ( excCauFun( optNorObj, isaWkdBoo, isaHolBoo ).length ) continue; // What: Exclusion Guard. Why: This class has opted out of showing on a weekend or a holiday, and curDatObj is one. How: This skips to the next iteration when excCauFun finds any exclusion cause.



		return curDatObj; // What: Next Eligible Return. Why: curDatObj survived every guard above, so it's genuinely the first eligible day. How: This returns curDatObj directly.


	}



	return null; // What: No Match Return. Why: No candidate day within the whole horizon ever qualified. How: This returns null once the loop above completes without an early return.


}

// #endregion nexEliFun



// #region todVisFun

/**
 * todVisFun = Today Visibility Function
 *
 * @summary
 * Will tasRcdObj show on Today, and if not, why and when will it?
 * Tells its causes apart because they mean different things to the user:
 * 'schedule' means the repeat rule simply doesn't land on today, and
 * nothing is wrong; it will appear on its own day; 'weekends'/
 * 'holidays' means tasRcdObj is due today but its own class's
 * participation switch hides it, which is surprising, especially for
 * a one-time task with no later occurrence of its own; 'skipUntil'
 * means the user manually skipped it. The returned nexObj is the first
 * day tasRcdObj will actually appear (schedule and exclusions
 * honored), or null if nothing qualifies within nexEliFun's own search
 * horizon.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasRcdObj - Task Record Object: The task/reminder being checked.
 * @param remOptObj - Reminder Option Object: The raw reminderOpts state
 *                    governing weekend/holiday participation.
 * @param holStaObj - Holiday State Object: The persisted holidays state to
 *                    check exclusions against.
 * @param cheDatObj - Check Date Object: The date to check visibility against,
 *                    defaulting to right now.
 *
 * @returns A { visBoo, cauStr, cauArr, holStr, cusBoo, nexObj } advisory
 *          object; see this function's own @summary above for what its causes
 *          and nexObj mean.
 *
 * @example
 * ```ts
 * todVisFun(tasRcdObj, remOptObj, holStaObj, cheDatObj) // => advisory
 * ```
 *
*/

function todVisFun ( tasRcdObj : TasRcdTyp, remOptObj : RemOptTyp | null | undefined, holStaObj : HolStaTyp | null | undefined, cheDatObj : Date = new Date() ) : TodVisTyp {


	// #region Exclusion Inputs

	const optNorObj = optForFun( tasRcdObj, remOptObj );             // What: Options Normalized Object. Why: The exclusion check further below reads tasRcdObj's own governing class. How: This calls optForFun once and reuses the result.
	const isaWkdBoo = wkdDayFun( cheDatObj );                        // What: Is-A Weekend Boolean. Why: The weekend-exclusion check further below needs to know whether cheDatObj itself falls on a weekend. How: This checks cheDatObj's own weekday against Sunday (0) and Saturday (6).
	const holInfObj = HOL_NAM_OBJ.holInfFun( holStaObj, cheDatObj ); // What: Holiday Info Object. Why: A caller distinguishing a built-in holiday from a custom one needs the full record, not just its name. How: This calls holInfFun, which returns the matched holiday's record, or null when cheDatObj isn't a holiday.
	const isaHolBoo = !!holInfObj;                                   // What: Is-A Holiday Boolean. Why: The holiday-exclusion check further below only needs a plain boolean, not the full record. How: This coerces holInfObj to a real boolean.
	const cheIsoStr = isoDayFun( cheDatObj );                        // What: Check ISO String. Why: The manual-skip check further below compares tasRcdObj's own skipUntil against cheDatObj as a plain string. How: This converts cheDatObj via isoDayFun.

	// #endregion Exclusion Inputs



	// #region Cause Collection

	const cauValArr : VisCauTyp[] = []; // What: Cause Value Array. Why: More than one exclusion can apply on the same day (e.g. both an excluded weekend and an excluded holiday), and naming only the first would leave the user turning off one setting while the task still doesn't appear. How: This starts empty and is pushed to below, one entry per applicable cause.


	if ( !isaDueFun( tasRcdObj, cheDatObj ) ) cauValArr.push( 'schedule' ); // What: Schedule Cause Push. Why: A task that isn't even due today has nothing else worth checking; every exclusion below only makes sense for an already-due task. How: This pushes 'schedule' and skips the else branch entirely via isaDueFun's own result.

	else { // What: Due-Today Else Block. Why: Only once tasRcdObj is confirmed due does checking its own weekend/holiday/skip exclusions make sense. How: This pushes 0 or more of 'weekends'/'holidays'/'skipUntil', any combination of which can apply at once.


		cauValArr.push( ...excCauFun( optNorObj, isaWkdBoo, isaHolBoo ) ); // What: Exclusion Causes Push. Why: This class may have opted out of showing on a weekend or a holiday, and today may be one, and each applicable cause is named. How: This pushes 'weekends' and 'holidays' as excCauFun finds them.


		if ( skiActFun( tasRcdObj, cheIsoStr ) ) cauValArr.push( 'skipUntil' ); // What: Skip-Until Cause Push. Why: The user manually skipped tasRcdObj until a later date that hasn't arrived yet. How: This pushes 'skipUntil' while skiActFun says the skip still holds.


	}

	// #endregion Cause Collection



	const priCauStr = cauValArr[ 0 ] || null; // What: Primary Cause String. Why: Routing the advisory note to the right control needs one single primary reason, even though cauValArr may carry more. How: This reads cauValArr's own first entry, or null when it's empty.



	return { // What: Today Visibility Return. Why: The caller needs the advisory object, its fields listed in this function's own @returns above. How: This builds one plain object from the values computed above.


		cauArr : cauValArr,                                                                        // What: Cause Array. Why: A caller wording a fuller note (more than one cause can apply at once) needs the complete set. How: This is cauValArr, computed above.
		cauStr : priCauStr,                                                                        // What: Cause String. Why: The caller needs the single primary reason, for routing an advisory note to the right control. How: This is priCauStr, computed above.
		cusBoo : holInfObj ? !!holInfObj.cusBoo : false,                                           // What: Custom Boolean. Why: A caller needs to distinguish "the Christmas Day holiday" from "your Family Day custom holiday" in its own wording. How: This coerces holInfObj's own custom flag when holInfObj exists, false otherwise.
		holStr : holInfObj ? holInfObj.namStr : null,                                              // What: Holiday String. Why: A caller wording itself around a specific holiday needs its own display name. How: This reads holInfObj's own name when holInfObj exists, null otherwise.
		nexObj : priCauStr ? nexEliFun( tasRcdObj, remOptObj, holStaObj, cheDatObj, true ) : null, // What: Next Object. Why: A caller offering "It will next appear on" only needs to compute that (a real search) when tasRcdObj isn't visible at all. How: This calls nexEliFun only when priCauStr is set, null otherwise.
		visBoo : !priCauStr                                                                        // What: Visible Boolean. Why: The caller's simplest possible question is whether tasRcdObj shows at all. How: This is true only when priCauStr is null.


	};


}

// #endregion todVisFun



// #region visTodFun

/**
 * visTodFun = Visible Today Function
 *
 * @summary
 * Every task/reminder that should actually show on Today: due, minus
 * any excluded by its own class's weekend/holiday switches or an
 * active manual skip.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tasLisArr - Task List Array: The full list of task/reminder records
 *                    to filter.
 * @param remOptObj - Reminder Option Object: The raw reminderOpts state
 *                    governing weekend/holiday participation.
 * @param holStaObj - Holiday State Object: The persisted holidays state to
 *                    check exclusions against.
 * @param cheDatObj - Check Date Object: The date to check visibility against,
 *                    defaulting to right now.
 *
 * @returns The subset of tasLisArr that's both due and not excluded on
 *          cheDatObj.
 *
 * @example
 * ```ts
 * visTodFun(tasLisArr, remOptObj, holStaObj, cheDatObj) // => array
 * ```
 *
*/

function visTodFun ( tasLisArr : TasRcdTyp[], remOptObj : RemOptTyp | null | undefined, holStaObj : HolStaTyp | null | undefined, cheDatObj : Date = new Date() ) : TasRcdTyp[] {


	const isaWkdBoo = wkdDayFun( cheDatObj );                          // What: Is-A Weekend Boolean. Why: The filter below needs to know once, not per-task, whether cheDatObj itself falls on a weekend. How: This checks cheDatObj's own weekday against Sunday (0) and Saturday (6).
	const isaHolBoo = !!HOL_NAM_OBJ.holDatFun( holStaObj, cheDatObj ); // What: Is-A Holiday Boolean. Why: The filter below needs to know once, not per-task, whether cheDatObj itself is an active holiday. How: This calls holDatFun, coercing the holiday's name or null to a real boolean.
	const cheIsoStr = isoDayFun( cheDatObj );                          // What: Check ISO String. Why: The filter below compares a task's own skipUntil against cheDatObj as a plain string. How: This converts cheDatObj via isoDayFun.



	return dueTodFun( tasLisArr, cheDatObj ).filter( ( curTasObj ) => { // What: Visible Today Return. Why: A task can be due yet still hidden, by its own class's switches or a manual skip. How: This filters dueTodFun's own result down further, per curTasObj's own governing options.


		const optNorObj = optForFun( curTasObj, remOptObj ); // What: Options Normalized Object. Why: The exclusion guard below reads curTasObj's own governing class. How: This calls optForFun once per task and reuses the result.



		if ( excCauFun( optNorObj, isaWkdBoo, isaHolBoo ).length ) return false; // What: Exclusion Guard. Why: This class has opted out of showing on a weekend or a holiday, and today is one. How: This returns false when excCauFun finds any exclusion cause.



		if ( skiActFun( curTasObj, cheIsoStr ) ) return false; // What: Manual Skip Guard. Why: The user manually skipped curTasObj until a later date that hasn't arrived yet. How: This returns false while skiActFun says the skip still holds.



		return true; // What: Visible Fallback Return. Why: A due task that survived every exclusion guard above genuinely belongs on Today. How: This returns true unconditionally once every guard above has passed.


	} );


}

// #endregion visTodFun

// #endregion Visibility Options

// #endregion Helpers



// #region Exports

const TAS_NAM_OBJ = { // What: Tasks Namespace Object. Why: Consumers import this one namespace object rather than several individual named exports. How: This maps each of this file's public functions onto an external property name matching its internal name exactly, so each external name reads the same as its internal one.


	ancIsoFun   : ancIsoFun,   // What: Anchor ISO Function. Why: Callers need the date a reminder counts from by this exact name. How: This exports ancIsoFun under its own matching name.
	curIsoFun   : curIsoFun,   // What: Current ISO Function. Why: Callers need today's own ISO date string by this exact name. How: This exports curIsoFun under its own matching name.
	datModFun   : datModFun,   // What: Date Mode Function. Why: Callers read a schedule's date mode, with a missing one read as the date mode, by this exact name. How: This exports datModFun under its own matching name.
	defIntFun   : defIntFun,   // What: Default Interval Function. Why: The schedule editor starts a newly chosen repeat kind at the same count as a new task. How: This exports defIntFun under its own matching name.
	defOptFun   : defOptFun,   // What: Default Options Function. Why: Callers need the canonical default participation-options shape by this exact name. How: This exports defOptFun under its own matching name.
	defTasFun   : defTasFun,   // What: Default Task Function. Why: Callers build a fully-defaulted task/reminder record by this exact name. How: This exports defTasFun under its own matching name.
	DUE_DAY_NUM : DUE_DAY_NUM, // What: Due Day Number. Why: An unsaved annual day reads as this one fallback everywhere. How: This exports DUE_DAY_NUM under its own matching name.
	DUE_DOM_NUM : DUE_DOM_NUM, // What: Due Day-Of-Month Number. Why: An unsaved monthly day reads as this one fallback everywhere. How: This exports DUE_DOM_NUM under its own matching name.
	DUE_MON_NUM : DUE_MON_NUM, // What: Due Month Number. Why: An unsaved annual month reads as this one fallback everywhere. How: This exports DUE_MON_NUM under its own matching name.
	dueTodFun   : dueTodFun,   // What: Due Today Function. Why: Callers need the due, non-hidden, sorted task list by this exact name. How: This exports dueTodFun under its own matching name.
	isaDonFun   : isaDonFun,   // What: Is-A Done Function. Why: Callers check whether a task's own occurrence is already completed by this exact name. How: This exports isaDonFun under its own matching name.
	isaDueFun   : isaDueFun,   // What: Is-A Due Function. Why: Callers check whether a task is due on a given date by this exact name. How: This exports isaDueFun under its own matching name.
	isaFulFun   : isaFulFun,   // What: Is-A Full Function. Why: A one-time task counts as finished once it has been completed, on whichever day. How: This exports isaFulFun under its own matching name.
	isaReuFun   : isaReuFun,   // What: Is-A Recurring Function. Why: Callers check whether a task belongs to the recurring (vs one-time) options class by this exact name. How: This exports isaReuFun under its own matching name.
	isaStaFun   : isaStaFun,   // What: Is-A Stale Function. Why: Callers drop a previous-day completed one-time task by this exact name. How: This exports isaStaFun under its own matching name.
	nexEliFun   : nexEliFun,   // What: Next Eligible Function. Why: Callers need a task's own next eligible occurrence by this exact name. How: This exports nexEliFun under its own matching name.
	norOptFun   : norOptFun,   // What: Normalize Options Function. Why: Callers need a fully-shaped options object by this exact name. How: This exports norOptFun under its own matching name.
	NTH_ORD_NUM : NTH_ORD_NUM, // What: Nth Ordinal Number. Why: An unsaved occurrence reads as this one fallback everywhere. How: This exports NTH_ORD_NUM under its own matching name.
	NTH_WDY_NUM : NTH_WDY_NUM, // What: Nth Weekday Number. Why: An unsaved weekday reads as this one fallback everywhere. How: This exports NTH_WDY_NUM under its own matching name.
	optForFun   : optForFun,   // What: Options For Function. Why: Callers need a specific task's own governing options object by this exact name. How: This exports optForFun under its own matching name.
	sumTasFun   : sumTasFun,   // What: Summary Task Function. Why: Callers need a task's own human-readable schedule summary by this exact name. How: This exports sumTasFun under its own matching name.
	TAS_KIN_ARR : TAS_KIN_ARR, // What: Task Kind Array. Why: Callers walk both reminder classes by this exact name. How: This exports TAS_KIN_ARR under its own matching name.
	tasKinFun   : tasKinFun,   // What: Task Kind Function. Why: Callers need the kind label a reminder log records by this exact name. How: This exports tasKinFun under its own matching name.
	todVisFun   : todVisFun,   // What: Today Visibility Function. Why: Callers need the full visible/cause/next advisory for a single task by this exact name. How: This exports todVisFun under its own matching name.
	visTodFun   : visTodFun    // What: Visible Today Function. Why: Callers need the actually-visible-on-Today task list by this exact name. How: This exports visTodFun under its own matching name.


};



export { TAS_NAM_OBJ, type TodVisTyp }; // What: Named Exports. Why: The one namespace object carries this file's reminders engine, and TodVisTyp types todVisFun's result. How: This exports both by name at the very end of the file.

// #endregion Exports


