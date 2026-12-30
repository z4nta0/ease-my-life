


// #region Imports

import cssModObj from './day-log.module.css'; // What: CSS Module Object. Why: The Day Log's own styles live in its module. How: Each className reads its hashed class from here.
import React     from 'react';                // What: React. Why: This is the UI library every component in this file is built on. How: This is used directly (React.useState, for one) throughout, instead of importing individual named hooks.


import { CAD_NAM_OBJ  } from '../../core/cadence.ts';      // What: Cadence Namespace Object. Why: An ease-mode item's subline needs CAD_NAM_OBJ.uniWorFun to phrase its range in the picker's own cadence unit (days/weeks/months/years) instead of always "days". How: This is called once inside iteSubFun below.
import { ColDisCom    } from '../../ui/collapse.tsx';      // What: Collapse Disclosure Component. Why: PicBloCom's own item table only needs to exist in the DOM while its block is actually expanded. How: This wraps that table, driven by PicBloCom's own open/closed state.
import { CON_NAM_OBJ  } from '../../core/conditionals.ts'; // What: Conditionals Namespace Object. Why: The conditional rows and the picker suppression check read the conditionals engine's own helpers, such as the mode check, and the odds labels fall back to its shared default odds. How: This calls CON_NAM_OBJ helpers (modValFun, for one) and reads DEF_ODD_NUM.
import { dayGapFun    } from '../../utils/date.ts';        // What: Day Gap Function. Why: The days between two dates are measured the same way everywhere. How: This is called with the later date and the earlier one, and its result is rounded where whole days are needed.
import { InfTipCom    } from '../../ui/info-tip.tsx';      // What: Info Tip Component. Why: The item, conditional, reminder, and mode labels in this file can truncate and need the shared reveal-on-truncation tooltip. How: This wraps those labels in the panel components below.
import { isoDayFun    } from '../../utils/date.ts';        // What: ISO Day Function. Why: Dates are stored and compared as local-calendar YYYY-MM-DD keys. How: This formats a Date (or now) as that key.
import { isoMidFun    } from '../../utils/date.ts';        // What: ISO Midnight Function. Why: The due-day count starts from the day key as a real date. How: This is called with a YYYY-MM-DD string and returns its local-midnight Date.
import { midDatFun    } from '../../utils/date.ts';        // What: Midnight Date Function. Why: The due-day count compares two midnights. How: This rebuilds a Date from its own year, month, and day alone.
import { parDatFun    } from '../../utils/date.ts';        // What: Parse Date Function. Why: Today's reminders are generator-driven, so their date checks pin to the last generation's own date. How: This parses that generation timestamp, or gives the current moment when there is none.
import { PIC_NAM_OBJ  } from '../../core/pickers.ts';      // What: Pickers Namespace Object. Why: Ease day-range math in this file converts a drift band to days against the shared full-charge ceiling, a conditional's own range falls back to the pickers' default band, and a picker with no group falls under the shared name for ungrouped pickers. How: This calls the pickers' drift-to-day conversion and reads their shared defaults, such as THR_VAL_NUM.
import { SED_NAM_OBJ  } from '../../state/seed.ts';        // What: Seed Namespace Object. Why: PicBloCom and ConSecCom label a mode with the same display names the mode radios use. How: This reads modLabFun's label for a picker's or conditional's mode.
import { TAS_NAM_OBJ  } from '../../core/tasks.ts';        // What: Tasks Namespace Object. Why: RemLogCom needs the reminders engine's own scheduling helpers, such as the check for which tasks are due today. How: These are called in RemLogCom below.
import { useLeaMouFun } from '../../ui/leave-mount.ts';    // What: Use Leave Mount Function. Why: A status chip or done count that goes away fades out before it unmounts. How: This is called by StaIcoCom and DonChiCom to hold the chip through its leave.


import type { ConRcdTyp } from '../../core/data-model.ts'; // What: Conditional Record Type. Why: The log describes each conditional gating a group. How: This types conSubFun's conRcdObj.
import type { IteRcdTyp } from '../../core/data-model.ts'; // What: Item Record Type. Why: The log describes each picker's items. How: This types iteSubFun's iteRcdObj.
import type { PclRowTyp } from '../../core/data-model.ts'; // What: Pick-Log Row Type. Why: Item flags come from today's pick log rows. How: This types dayFlaFun's picLogArr.
import type { PicRcdTyp } from '../../core/data-model.ts'; // What: Picker Record Type. Why: The log is organized by picker. How: This types the pickers its helpers and blocks read.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The log panels read the logs, pickers, and reminders in the app state. How: This types their staAppObj.

// #endregion Imports



/**
 * day-log.tsx = Day Log
 *
 * @summary
 * A per-group, today-only audit of what the generator did, surfaced by a "Log"
 * chip on each group title (and the Reminders title). The panel shows, per
 * picker, a table of each item's value at generation versus after ("N/A" where
 * its mode tracks none), plus status icons derived from the pick log
 * (auto-picked, pushed, rolled off, skipped, completed). Conditionals attached
 * to the group's pickers get their own section (same row shape, a
 * "Triggered"/"Not triggered" pill, and a strip listing the pickers they
 * affect). Reminders get a schedule-based log instead.
 *
 * The picker events it shows are read from state.pickLog (source:
 * auto/manual/reroll, outcome: rejected/skipped, done), and the values at
 * generation from the per-generation snapshot at state.today.genLog.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Hooks
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type StaKeyTyp = 'auto' | 'done' | 'push' | 'roll' | 'skip'; // What: Status Key Type. Why: Each status chip is named by one of five keys, which the status table is keyed by. How: This is a union of those five key strings.

type IteFlaTyp = { anyBoo : boolean, autBoo : boolean, donBoo : boolean, pusBoo : boolean, rolBoo : boolean, skiBoo : boolean }; // What: Item Flags Type. Why: Each item's row shows status chips for what happened to it today. How: This types the flags dayFlaFun builds and StaChiCom reads, each true once a pick log row sets it.

// #endregion Types



// #region Constants

// #region STA_TAB_OBJ

/**
 * STA_TAB_OBJ = Status Table Object
 *
 * @summary
 * The five statuses an item can earn in the Day Log, keyed by status. The
 * status chips, the legend, and the reminder rows' done and skipped glyphs
 * read their glyph and stroke weight here, so those can't drift apart.
 * Each row holds:
 *
 * - `icoStr` (String): Icon String: Which glyph the status draws.
 *
 * - `labStr` (String): Label String: The status's name, shown as its chip's
 *   title and its legend label.
 *
 * - `widNum` (Number): Width Number: The glyph's stroke width.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const STA_TAB_OBJ : Record< StaKeyTyp, { icoStr : string, labStr : string, widNum : number } > = { // What: Status Table Object. Why: The chips, the legend, and the reminder rows' done and skipped glyphs all read this table, so their glyph and stroke weight are written once, with the label shared by the chips and the legend. How: This maps each status key to its row.


	auto : { icoStr : 'shuEle', labStr : 'Auto-picked', widNum : 2   }, // What: Auto-Picked Status Row. Why: An auto pick is the first status. How: This holds its glyph, label, and stroke width.
	done : { icoStr : 'cheEle', labStr : 'Completed',   widNum : 3   }, // What: Completed Status Row. Why: A completed item is a status. How: This holds its glyph, label, and stroke width.
	push : { icoStr : 'pusEle', labStr : 'Pushed',      widNum : 2.4 }, // What: Pushed Status Row. Why: A pushed item is a status. How: This holds its glyph, label, and stroke width.
	roll : { icoStr : 'rolEle', labStr : 'Rolled off',  widNum : 2.2 }, // What: Rolled Off Status Row. Why: A rolled-off item is a status. How: This holds its glyph, label, and stroke width.
	skip : { icoStr : 'croEle', labStr : 'Skipped',     widNum : 2.6 }  // What: Skipped Status Row. Why: A skipped item is a status. How: This holds its glyph, label, and stroke width.


};

// #endregion STA_TAB_OBJ



const CHI_KEY_ARR : StaKeyTyp[] = [ 'auto', 'push', 'roll', 'skip', 'done' ]; // What: Chip Key Array. Why: A row's status chips read in this fixed order, and each keeps its own place so it can leave on its own. How: StaChiCom maps this into one StaIcoCom per key.

// #endregion Constants



// #region Helpers

// #region dayFlaFun

/**
 * dayFlaFun = Day Flags Function
 *
 * @summary
 * Builds a per-item status-flags map for one picker on one day, purely
 * derived from state.pickLog's own rows (never mutated). Every row
 * matching this picker/day contributes to its own item's flags: auto
 * for an auto-picked row, pushed for a manual/reroll row, rolled off or
 * skipped from the row's own outcome, and completed once a row is
 * marked done without a rejected or skipped outcome.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picLogArr - Pick Log Array: The full state.pickLog array to scan.
 * @param picIdeStr - Picker Identifier String: Which picker's own rows to
 *                    keep.
 * @param dayKeyStr - Day Key String: {@link dayKeyStr}
 *
 * @returns A Map from itemId to its own { anyBoo, autBoo, donBoo, pusBoo,
 *          rolBoo, skiBoo } flags.
 * @see {@link iteFlaMap}
 *
 * @example
 * ```ts
 * dayFlaFun(picLogArr, picIdeStr, dayKeyStr) // => iteFlaMap
 * ```
 *
*/

function dayFlaFun ( picLogArr : PclRowTyp[], picIdeStr : string, dayKeyStr : string ) : Map< string, IteFlaTyp > {


	const iteFlaMap = new Map< string, IteFlaTyp >(); // What: Item Flags Map. Why: Every matching row below folds into this same per-item accumulator. How: This starts empty and is populated by the loop below, keyed by itemId.


	for ( const logRowObj of ( picLogArr || [] ) ) { // What: Pick Log Row Loop. Why: Every row in picLogArr is a candidate contribution to iteFlaMap. How: This walks picLogArr (or an empty array when it's missing), skipping any row that isn't for this exact picker/day.


		if ( logRowObj.date !== dayKeyStr || logRowObj.pickerId !== picIdeStr ) continue; // What: Wrong Picker Or Day Guard. Why: Only a row for this exact picker on this exact day belongs in the result at all. How: This skips the rest of this iteration otherwise.



		let iteFlaObj = iteFlaMap.get( logRowObj.itemId ); // What: Item Flags Object. Why: Every row for the same item must fold into the same flags object, not a fresh one each time. How: This reads whatever iteFlaMap already has for logRowObj's own itemId, if anything.


		if ( !iteFlaObj ) { // What: First Row Guard. Why: The very first matching row for an item must create its own fresh flags object. How: This builds and registers a new, all-false iteFlaObj only when none exists yet.


			iteFlaObj = { anyBoo : false, autBoo : false, donBoo : false, pusBoo : false, rolBoo : false, skiBoo : false }; // What: Fresh Item Flags Object. Why: Every flag starts false until a real row below sets it. How: This is the initial shape stored into iteFlaMap for a newly-seen item.


			iteFlaMap.set( logRowObj.itemId, iteFlaObj ); // What: Item Flags Register Call. Why: Every later row for this same item must find and reuse this exact object. How: This stores iteFlaObj under logRowObj's own itemId.


		}



		iteFlaObj.anyBoo = true; // What: Any Flag Set. Why: The caller needs to distinguish "genuinely no rows" from "rows exist but none of the specific flags below fired". How: This is set true the moment any row at all matched.


		if ( logRowObj.source === 'auto' ) iteFlaObj.autBoo = true; // What: Auto Flag Set. Why: An auto-sourced row means the generator picked this item on its own. How: This flips autBoo true when logRowObj's own source is 'auto'.



		if ( logRowObj.source === 'manual' || logRowObj.source === 'reroll' ) iteFlaObj.pusBoo = true; // What: Pushed Flag Set. Why: A manual or reroll row means a person pushed/rerolled this item onto Today. How: This flips pusBoo true when logRowObj's own source is either 'manual' or 'reroll'.



		if ( logRowObj.outcome === 'rejected' ) iteFlaObj.rolBoo = true; // What: Rolled Off Flag Set. Why: A rejected outcome means this item's own value rolled off without being completed. How: This flips rolBoo true when logRowObj's own outcome is 'rejected'.

		else if ( logRowObj.outcome === 'skipped' ) iteFlaObj.skiBoo = true; // What: Skipped Flag Set. Why: A skipped outcome is a distinct status from a rejected one. How: This flips skiBoo true when logRowObj's own outcome is 'skipped'.

		else if ( logRowObj.done ) iteFlaObj.donBoo = true; // What: Completed Flag Set. Why: A done row (neither rejected nor skipped) means this item was actually completed. How: This flips donBoo true when logRowObj's own done field is truthy.


	}



	return iteFlaMap; // What: Item Flags Map Return. Why: The caller needs the fully-populated map back. How: This returns iteFlaMap directly.


}

// #endregion dayFlaFun



// #region easRanFun

/**
 * easRanFun = Ease Range Function
 *
 * @summary
 * Works out the soonest and latest day counts an ease mode's range spans,
 * from the threshold a charge must reach and the largest and smallest ease
 * values. The soonest is at least 1, and the latest is never earlier than the
 * soonest.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param thrValNum - Threshold Value Number: The charge threshold.
 * @param easMaxNum - Ease Maximum Number: The largest ease value, which gives
 *                    the soonest day.
 * @param easMinNum - Ease Minimum Number: The smallest ease value, which gives
 *                    the latest day.
 *
 * @returns An object holding the soonest and latest day counts.
 *
 * @example
 * ```ts
 * easRanFun(100, 50, 10) // => { latDayNum: 10, sooDayNum: 2 }
 * ```
 *
*/

const easRanFun = ( thrValNum : number, easMaxNum : number, easMinNum : number ) => { // What: Ease Range Function. Why: See the doc comment just above. How: This converts each ease value to days through driDayFun and keeps the latest day from falling before the soonest.


	const sooDayNum = PIC_NAM_OBJ.driDayFun( easMaxNum, thrValNum );                        // What: Soonest Day Number. Why: This is the earliest day count the range can show. How: This calls driDayFun with easMaxNum and thrValNum, which floors the result at 1.
	const latDayNum = Math.max( sooDayNum, PIC_NAM_OBJ.driDayFun( easMinNum, thrValNum ) ); // What: Latest Day Number. Why: This is the latest day count the range can show, never earlier than sooDayNum. How: This takes the larger of sooDayNum and driDayFun of easMinNum and thrValNum.



	return { latDayNum, sooDayNum }; // What: Range Return. Why: The caller needs both day counts back. How: This returns them as one object.


};

// #endregion easRanFun



// #region conSubFun

/**
 * conSubFun = Conditional Subline Function
 *
 * @summary
 * Computes a conditional's own subline text: a soonest-latest day
 * range for ease modes, an odds percentage for dynamic/weighted, or a
 * flat "50% odds" for random.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conRcdObj - Conditional Record Object: The conditional record itself.
 *
 * @returns The conditional's own subline string.
 *
 * @example
 * ```ts
 * conSubFun(conRcdObj) // => subline string
 * ```
 *
*/

function conSubFun ( conRcdObj : ConRcdTyp ) : string {


	if ( conRcdObj.mode === 'ease-up' || conRcdObj.mode === 'ease-down' ) { // What: Ease Mode Branch. Why: Both ease modes phrase their own subline as a soonest-latest day range. How: This computes that range from conRcdObj's own threshold/ease-min/ease-max.


		const thrValNum = PIC_NAM_OBJ.thrValFun( conRcdObj.threshold ); // What: Threshold Value Number. Why: This conditional's own range is relative to its own threshold, falling back to the shared default. How: This reads conRcdObj's own threshold, falling back to PIC_NAM_OBJ.THR_VAL_NUM.

		const { latDayNum, sooDayNum } = easRanFun( thrValNum, conRcdObj.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax, conRcdObj.easeMin ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin ); // What: Latest Day Number. Why: The range needs its latest day count. How: This takes it from easRanFun, using the conditional's own ease values or the shared defaults. // What: Soonest Day Number. Why: The range needs its earliest day count. How: This takes it from easRanFun, using the conditional's own ease values or the shared defaults.



		return `range ${ sooDayNum }–${ latDayNum } days`; // What: Ease Range Return. Why: The caller needs the final range string back. How: This joins sooDayNum and latDayNum with an en dash between them.


	}



	if ( conRcdObj.mode === 'dynamic' ) return `${ conRcdObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM }%+ odds`; // What: Dynamic Mode Return. Why: Dynamic odds are a floor rather than a fixed value. How: This reads conRcdObj's own oddsPct, defaulting to CON_NAM_OBJ.DEF_ODD_NUM, with a trailing "+" to signal the boost can raise the odds above that value.



	if ( conRcdObj.mode === 'weighted' ) return `${ conRcdObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM }% odds`; // What: Weighted Mode Return. Why: Weighted odds are a fixed value, unlike dynamic's floor. How: This reads conRcdObj's own oddsPct, defaulting to CON_NAM_OBJ.DEF_ODD_NUM.



	return '50% odds'; // What: Random Mode Return. Why: Random mode always runs at a flat 50/50. How: This is the final fallback once neither the ease, dynamic, nor weighted branches above matched.


}

// #endregion conSubFun



// #region forDueFun

/**
 * forDueFun = Format Due Function
 *
 * @summary
 * Phrases a not-yet-due reminder's own next occurrence as a short
 * relative label ("Due tomorrow", "Due in N days") or, from 2 weeks out
 * on, a plain calendar date.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param dueDatObj - Due Date Object: The date the task is next due.
 * @param dayKeyStr - Day Key String: {@link dayKeyStr}
 *
 * @returns A short due-date label string.
 *
 * @example
 * ```ts
 * forDueFun(dueDatObj, dayKeyStr) // => due label string
 * ```
 *
*/

function forDueFun ( dueDatObj : Date | null, dayKeyStr : string ) : string {


	if ( !dueDatObj ) return 'Not due again'; // What: Not Due Again Guard. Why: A reminder with no real next occurrence at all needs its own plain label. How: This returns immediately when dueDatObj is falsy.



	const curMidObj = isoMidFun( dayKeyStr );                          // What: Current Midnight Object. Why: The day-count below must compare 2 midnights, not 2 arbitrary times of day. How: This turns dayKeyStr into its local-midnight Date.
	const dueMidObj = midDatFun( dueDatObj );                          // What: Due Midnight Object. Why: The day-count below must compare 2 midnights, not 2 arbitrary times of day. How: This calls midDatFun on dueDatObj, dropping its time component.
	const dayDifNum = Math.round( dayGapFun( dueMidObj, curMidObj ) ); // What: Day Difference Number. Why: The branches below phrase their own label from a whole day count, not a raw millisecond difference. How: This rounds the days from curMidObj to dueMidObj.


	if ( dayDifNum <= 1 ) return 'Due tomorrow'; // What: Due Tomorrow Return. Why: 0 or 1 day out reads better as "tomorrow" than a bare day count. How: This returns once dayDifNum falls at or below 1.



	if ( dayDifNum <= 13 ) return `Due in ${ dayDifNum } days`; // What: Due In Days Return. Why: Under 2 weeks out still reads well as a relative count. How: This returns once dayDifNum falls at or below 13.



	return 'Due ' + dueDatObj.toLocaleDateString( 'en-US', { day : 'numeric', month : 'short' } ); // What: Due Date Return. Why: Two weeks out or more reads better as a plain calendar date than a large day count. How: This formats dueDatObj as e.g. "Due Jun 12".


}

// #endregion forDueFun



const genTimFun = ( isoTimStr : string | null ) => { // What: Generated Time Function. Why: GroLogCom's kicker needs a plain "3:42 PM" style time for when the day was generated, and a day not yet generated must show no time, where utils/date.ts's forTimFun would format now. How: This builds a Date from isoTimStr and formats it via toLocaleTimeString, returning an empty string when isoTimStr is missing.


	if ( !isoTimStr ) return ''; // What: Missing Time Guard. Why: A day that hasn't been generated yet has no time to show, and new Date( null ) would read as the epoch. How: This returns an empty string when isoTimStr is missing.



	try { return new Date( isoTimStr ).toLocaleTimeString( [], { hour : 'numeric', minute : '2-digit' } ); } // What: Format Attempt. Why: An otherwise-valid isoTimStr should render as a plain local time. How: This builds a Date from isoTimStr and formats it with no seconds.

	catch { return ''; } // What: Format Error Guard. Why: A formatting error must not crash the caller. How: This returns an empty string instead of letting the error propagate.


};



const hasValFun = ( picModStr : string ) => { // What: Has Value Function. Why: PicBloCom needs to know whether a picker's own mode tracks a numeric value at all, since random/weighted modes have nothing to show in the "At generation" and "After" columns. How: This is called with a picker's own mode string.


	const dynModBoo = picModStr === 'dynamic';   // What: Dynamic Mode Boolean. Why: This mode is one of the 3 that track a numeric value. How: This checks picModStr against the literal 'dynamic' mode key.
	const easDowBoo = picModStr === 'ease-down'; // What: Ease Down Boolean. Why: This mode is one of the 3 that track a numeric value. How: This checks picModStr against the literal 'ease-down' mode key.
	const easUpwBoo = picModStr === 'ease-up';   // What: Ease Upward Boolean. Why: This mode is one of the 3 that track a numeric value. How: This checks picModStr against the literal 'ease-up' mode key.

	const hasValBoo = easUpwBoo || easDowBoo || dynModBoo; // What: Has Value Boolean. Why: The caller only needs one combined answer, not the 3 individual mode checks. How: This is true whenever any one of the 3 value-tracking modes matched.



	return hasValBoo; // What: Has Value Return. Why: The caller needs the combined answer back. How: This returns hasValBoo directly.


};



// #region iteSubFun

/**
 * iteSubFun = Item Subline Function
 *
 * @summary
 * Computes an item's own subline text (or, for dynamic mode, a small
 * mixed text/JSX fragment): a weight for weighted/dynamic modes, a
 * soonest-latest day range for ease modes, or "no weight" for random.
 * Dynamic also appends its own boost, the drift value added to the
 * base weight for today's roll (effective weight = weight + boost,
 * see pickers.ts), shown in the same green as a positive delta since
 * it carries the same quantity the value columns track. "(+0)" is
 * shown explicitly, since a blank there would read as broken rather
 * than as "no boost", but in muted grey like a flat delta so zero
 * doesn't compete visually with a real boost.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picRcdObj - Picker Record Object: The item's own picker record.
 * @param iteRcdObj - Item Record Object: The item record itself.
 * @param booValNum - Boost Value Number: This item's own at-generation boost
 *                    snapshot (dynamic mode only), or null when not
 *                    applicable.
 *
 * @returns The item's own subline, as either a plain string or a small
 *          React.Fragment.
 *
 * @example
 * ```ts
 * iteSubFun(picRcdObj, iteRcdObj, booValNum) // => subline content
 * ```
 *
*/

function iteSubFun ( picRcdObj : PicRcdTyp, iteRcdObj : IteRcdTyp, booValNum : number | null ) : React.ReactNode {


	const picModStr = picRcdObj.mode; // What: Picker Mode String. Why: Every branch below decides its own subline shape from this same picker mode. How: This reads picRcdObj's own mode once for reuse throughout.


	if ( picModStr === 'dynamic' ) { // What: Dynamic Mode Branch. Why: Dynamic is the only mode that also shows a boost alongside its own weight. How: See the design-rationale block above for the full boost/weight relationship.


		const booRouNum = booValNum == null ? null : Math.round( booValNum ); // What: Boost Rounded Number. Why: A raw drift value can carry fractional cycles; only the rounded whole number is ever shown. How: This rounds booValNum, staying null when there is no snapshot at all.



		return (


			<React.Fragment>{ /* What: Dynamic Subline Fragment. Why: This item's own subline needs both a plain weight string and an optional boost span, without an extra wrapping DOM element. How: This renders the weight text, then booRouNum's own boost span when it isn't null. */ }


				{ `weight ${ iteRcdObj.weight ?? 1 }` }{ /* What: Weight Text. Why: Every dynamic item still shows its own base weight first. How: This renders iteRcdObj's own weight, defaulting to 1 for an older item with none set. */ }

				{ booRouNum == null ? null : ( // What: Boost Span Visibility Check. Why: A boost is only ever known at generation time, not for a manually-added item with no snapshot. How: This renders the "(+N)" boost span, muted via data-boost-zero-active when booRouNum is exactly 0.


					<span
						className={ cssModObj.booValSpa }

						data-boost-zero-active={ !booRouNum || undefined } // What: Boost Zero Active Attribute. Why: No boost reads faint. How: This sets the presence-only attribute while booRouNum is 0.
					> (+{ booRouNum })</span> // What: Boost Value Span Element. Why: A dynamic item's boost shows beside its weight. How: This renders booRouNum in parentheses, faint when it's zero.


				) }


			</React.Fragment>


		);


	}



	if ( picModStr === 'weighted' ) return `weight ${ iteRcdObj.weight ?? 1 }`; // What: Weighted Mode Return. Why: A weighted item's subline is just its own plain weight. How: This reads iteRcdObj's own weight, defaulting to 1 for an older item with none set.



	if ( picModStr === 'ease-up' || picModStr === 'ease-down' ) { // What: Ease Mode Branch. Why: Both ease modes phrase their own subline as a soonest-latest day range instead of a weight. How: This computes that range from iteRcdObj's own (or picRcdObj's own) ease-min/ease-max.


		const easMinNum = iteRcdObj.easeMin ?? picRcdObj.easeMin ?? 1; // What: Ease Minimum Number. Why: The range below needs this item's own effective ease-min, falling back to its picker's own. How: This reads iteRcdObj's own easeMin, then picRcdObj's own, then 1.
		const easMaxNum = iteRcdObj.easeMax ?? picRcdObj.easeMax ?? 1; // What: Ease Maximum Number. Why: The range below needs this item's own effective ease-max, falling back to its picker's own. How: This reads iteRcdObj's own easeMax, then picRcdObj's own, then 1.

		const { latDayNum, sooDayNum } = easRanFun( PIC_NAM_OBJ.THR_VAL_NUM, easMaxNum, easMinNum ); // What: Latest Day Number. Why: The range needs its latest day count. How: This takes it from easRanFun, using this item's own ease values. // What: Soonest Day Number. Why: The range needs its earliest day count. How: This takes it from easRanFun, using this item's own ease values.

		const uniWorStr = ( picRcdObj.cadence && picRcdObj.cadence !== 'daily' ) ? CAD_NAM_OBJ.uniWorFun( picRcdObj.cadence, latDayNum ) : 'days'; // What: Unit Word String. Why: A non-daily cadence needs its own scaled unit word (e.g. "weeks") instead of always "days". How: This calls CAD_NAM_OBJ.uniWorFun for a real non-daily cadence, otherwise falls back to the literal word "days".



		return `range ${ sooDayNum }–${ latDayNum } ${ uniWorStr }`; // What: Ease Range Return. Why: The caller needs the final range string back. How: This joins sooDayNum, latDayNum, and uniWorStr with an en dash between the two numbers.


	}



	return 'no weight'; // What: No Weight Return. Why: Random mode has no weight or range to show at all. How: This is the final fallback once neither the dynamic, weighted, nor ease branches above matched.


}

// #endregion iteSubFun



// #region neuModFun

/**
 * neuModFun = Neutral Mode Function
 *
 * @summary
 * Says whether a mode reads neutral: the weighted and random modes get a
 * visually neutral pill instead of a tinted one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: The mode key to check.
 *
 * @returns True for the weighted and random modes, false for any other.
 *
 * @example
 * ```ts
 * neuModFun('random') // => true
 * ```
 *
*/

const neuModFun = ( modKeyStr : string ) : boolean => modKeyStr === 'weighted' || modKeyStr === 'random'; // What: Neutral Mode Function. Why: See the doc comment just above. How: This checks modKeyStr against both literal keys.

// #endregion neuModFun

// #endregion Helpers



// #region Hooks

// #region useHasMouFun

/**
 * useHasMouFun = Use Has Mounted Function
 *
 * @summary
 * Reads false on a component's first render and true from the render after its
 * mount, so a child that appears later can tell it arrived after the rest.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns Whether the component has mounted.
 * @see {@link hasMouBoo}
 *
 * @example
 * ```ts
 * useHasMouFun() // => hasMouBoo
 * ```
 *
*/

function useHasMouFun () : boolean {


	const [ hasMouBoo, setHasMouBoo ] = React.useState( false ); // What: Has Mounted Boolean And Setter. Why: The first render has to read as not yet mounted. How: This starts false and is flipped by the effect below.


	React.useEffect( () => { setHasMouBoo( true ); }, [] ); // What: Mounted Effect. Why: The flag flips once the component is on the page. How: This sets hasMouBoo true after the first render.



	return hasMouBoo; // What: Has Mounted Return. Why: The caller hands it to the children that may arrive later. How: This returns the flag.


}

// #endregion useHasMouFun

// #endregion Hooks



// #region Components

type ApcProTyp = { arrClaStr : string, children : React.ReactNode, claNamStr : string, cloBoo? : boolean, hasMouBoo : boolean, onLeaEndFun? : ( aniEveObj : React.AnimationEvent ) => void, titStr? : string }; // What: Arrival-Span-Component Props Type. Why: A tile or chip that appears after its log has opened eases in, while the ones there from the start stay still. How: This types ArrSpaCom's props, named Apc since Asc already belongs to another component.

// #region ArrSpaCom

/**
 * ArrSpaCom = Arrival Span Component
 *
 * @summary
 * A span that takes its arrival class only when it mounted after the log
 * around it had, so a status that turns up later fades in. While it is
 * leaving it is marked so, and it reports the end of that animation.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.arrClaStr   - Arrival Class String: The module class that
 *                            plays the arrival.
 * @param props.children    - Children: What the span holds.
 * @param props.claNamStr   - Class Name String: The span's own classes.
 * @param props.cloBoo      - Closing Boolean: True while the span is leaving,
 *                            omitted for a span that never leaves.
 * @param props.hasMouBoo   - Has Mounted Boolean: {@link useHasMouFun}
 * @param props.onLeaEndFun - On Leave End Function: Receives the span's
 *                            animation end events, omitted for a span that
 *                            never leaves.
 * @param props.titStr      - Title String: The span's title text, omitted
 *                            when it has none.
 *
 * @returns The span.
 *
 * @example
 * ```tsx
 * ArrSpaCom({ arrClaStr, children, claNamStr, ... }) // => <ArrSpaCom />
 * ```
 *
*/

function ArrSpaCom ( { arrClaStr, children, claNamStr, cloBoo, hasMouBoo, onLeaEndFun, titStr } : ApcProTyp ) : React.JSX.Element {


	const [ arrBoo ] = React.useState( hasMouBoo ); // What: Arrived Boolean. Why: Only the first look at the flag says whether this span arrived later. How: This keeps the value hasMouBoo had when the span mounted.



	return (


		<span
			className={ arrBoo ? ` ${ claNamStr }   ${ arrClaStr } ` : claNamStr }

			data-chip-leave-active={ cloBoo || undefined } // What: Chip Leave Active Attribute. Why: A chip that is going away fades out. How: This sets the presence-only attribute while the leave plays.

			title={ titStr }

			onAnimationEnd={ onLeaEndFun } // What: On Animation End. Why: A leaving chip unmounts once its fade out has ended. How: This hands the end event to the leave, when the span has one.
		>{ children }</span> // What: Arrival Span Element. Why: The chip or tile is the thing that fades in and out. How: This adds the arrival class when the span arrived after its log.


	);


}

// #endregion ArrSpaCom



type IecProTyp = { className? : string, icoKeyStr : string, stoWidNum? : number }; // What: Icon-Set-Component Props Type. Why: A status icon draws one named shape, optionally styled and stroked by its parent. How: This types IcoSetCom's props, named Iec since Isc already belongs to another component.

// #region IcoSetCom

/**
 * IcoSetCom = Icon Set Component
 *
 * @summary
 * A small self-contained icon renderer, deliberately independent of
 * icon.tsx's own IcoSvgCom so this whole log panel never depends on
 * the app-wide icon set changing shape underneath it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.className - Class Name: A class from the parent's own module
 *                          that sizes or colors this icon where it sits.
 * @param props.icoKeyStr - Icon Key String: Which shape to render; looked up
 *                          in this component's own isePatObj.
 * @param props.stoWidNum - Stroke Width Number: The SVG stroke width,
 *                          defaulting to 2.
 *
 * @returns This component's own single rendered SVG element.
 *
 * @example
 * ```tsx
 * IcoSetCom({ className, icoKeyStr, stoWidNum }) // => <IcoSetCom />
 * ```
 *
*/

function IcoSetCom ( { className, icoKeyStr, stoWidNum = 2 } : IecProTyp ) : React.JSX.Element {


	const isePatObj : Record< string, React.JSX.Element > = { // What: Icon-Shape-Element Path Object. Why: This is the lookup table mapping every icon key this file uses to its own inline SVG shape markup. How: This is indexed below by icoKeyStr to pick which shape the rendered SVG actually draws.


		braEle : <><path d='M4 4v10a4 4 0 0 0 4 4h12' /><path d='m16 14 4 4-4 4' /></>,                                                 // What: Branch Element. Why: This marks the strip listing which pickers a conditional affects. How: This draws a branching arrow shape.
		cheEle : <><path d='M20 6 9 17l-5-5' /></>,                                                                                     // What: Check Element. Why: This marks a completed status. How: This draws a single checkmark stroke.
		chvEle : <><path d='m6 9 6 6 6-6' /></>,                                                                                        // What: Chevron Element. Why: This marks PicBloCom's own expand/collapse toggle. How: This draws a plain downward chevron, keyed chvEle (escalated past the usual che truncation, since that collides with cheEle just above, per the Naming-conflict resolution rule).
		clcEle : <><path d='M12 8v4l3 3' /><circle cx='12' cy='12' r='9' /></>,                                                         // What: Clock Element. Why: This marks RemLogCom's own kicker. How: This draws a plain clock face, keyed clcEle (escalated past the usual clo truncation, since clo already heavily means Close throughout this codebase, per the Naming-conflict resolution rule).
		croEle : <><path d='M18 6 6 18M6 6l12 12' /></>,                                                                                // What: Cross Element. Why: This marks a skipped status, and a close button. How: This draws a plain X shape.
		logEle : <><path d='M3 5h18M3 12h18M3 19h18' /></>,                                                                             // What: Log Element. Why: This marks LogChiCom's toggle and the group log panel's kicker. How: This draws 3 stacked horizontal lines.
		mooEle : <><path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z' /></>,                                                                  // What: Moon Element. Why: This marks a picker resting today under a triggered conditional. How: This draws a crescent moon shape.
		pusEle : <><path d='M12 19V5M5 12l7-7 7 7' /></>,                                                                               // What: Push Element. Why: This marks a manually pushed/rerolled status. How: This draws an upward arrow.
		rolEle : <><path d='M3 2v6h6' /><path d='M3 8a9 9 0 1 0 3-5' /></>,                                                             // What: Roll Element. Why: This marks a rolled-off status. How: This draws a counter-clockwise arrow.
		shuEle : <><path d='M16 3h5v5' /><path d='M4 20 21 3' /><path d='M21 16v5h-5' /><path d='m15 15 6 6' /><path d='m4 4 5 5' /></> // What: Shuffle Element. Why: This marks an auto-picked status. How: This draws a pair of crossing shuffle-style arrows.


	};

	const icoShaEle = isePatObj[ icoKeyStr ]; // What: Icon Shape Element. Why: This is the single shape the SVG below actually renders. How: This reads isePatObj's own entry for icoKeyStr.



	return (


		<svg
			className={ className }

			fill='none'
			stroke='currentColor'
			strokeLinecap='round'
			strokeLinejoin='round'
			strokeWidth={ stoWidNum }
			viewBox='0 0 24 24'

			aria-hidden='true'
		>{ /* What: Icon Shape SVG Element. Why: This is IcoSetCom's own single rendered element, drawn on the same 24-unit viewBox with the same fill, stroke color, and line caps for every glyph, its stroke width set by stoWidNum. How: This renders whichever shape icoShaEle resolves to. */ }


			{ icoShaEle }


		</svg>


	);


}

// #endregion IcoSetCom



type DccProTyp = { donCouNum : number, hasMouBoo : boolean }; // What: Done-Chip-Component Props Type. Why: A picker block's header counts its done items. How: This types DonChiCom's props.

// #region DonChiCom

/**
 * DonChiCom = Done Chip Component
 *
 * @summary
 * A picker block header's done count beside a check glyph. It draws only
 * while at least one item is done, fades in when that happens after the
 * block has mounted, and holds its last count through a fade out once the
 * count returns to zero.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.donCouNum - Done Count Number: How many items are done today.
 * @param props.hasMouBoo - Has Mounted Boolean: {@link useHasMouFun}
 *
 * @returns The done chip, or null while there is nothing to show.
 *
 * @example
 * ```tsx
 * DonChiCom({ donCouNum, hasMouBoo }) // => <DonChiCom />
 * ```
 *
*/

function DonChiCom ( { donCouNum, hasMouBoo } : DccProTyp ) : React.JSX.Element | null {


	const donLeaObj = useLeaMouFun< number >( donCouNum > 0 ? donCouNum : null ); // What: Done Leave Object. Why: The chip must stay mounted through its fade out, still showing its last count. How: This holds the count until the leave animation's end event, then gives null.


	if ( donLeaObj.valAny === null ) return null; // What: No Count Guard. Why: A header with nothing done shows no chip. How: This renders nothing once no count is held.



	return (


		<ArrSpaCom
			arrClaStr={ cssModObj.donChiSpaArrive }
			claNamStr={ cssModObj.donChiSpa }
			cloBoo={ donLeaObj.cloBoo }
			hasMouBoo={ hasMouBoo }
			onLeaEndFun={ donLeaObj.onLeaEndFun }
		>{ /* What: Arrival Span Component. Why: The done count reads with its own check glyph. How: This wraps the glyph and the count. */ }


			<IcoSetCom
				className={ cssModObj.donIcoSvg }

				icoKeyStr='cheEle'
				stoWidNum={ 3 }
			/>{ /* What: Icon Set Component. Why: A check glyph marks the completed count. How: This draws the check at a bolder stroke. */ }



			<span>{ donLeaObj.valAny } done</span>{ /* What: Done Count Span Element. Why: This says how many items are done today. How: This renders the held count followed by the word "done". */ }


		</ArrSpaCom>


	);


}

// #endregion DonChiCom



type KecProTyp = { icoKeyStr : string, keyLabStr : string, staClaStr : string, stoWidNum? : number }; // What: Key-Entry-Component Props Type. Why: Each legend entry names its chip's glyph, tint, stroke, and label. How: This types KeyEntCom's props, with the stroke width optional.

// #region KeyEntCom

/**
 * KeyEntCom = Key Entry Component
 *
 * @summary
 * Renders one entry of the Day Log legend: the glyph a status chip uses,
 * tinted like the real chip, beside a bold label saying what the chip means.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.icoKeyStr - Icon Key String: Which glyph the chip uses.
 * @param props.keyLabStr - Key Label String: The bold text naming the chip.
 * @param props.staClaStr - Status Class String: This module's class that
 *                          tints the glyph like the real chip.
 * @param props.stoWidNum - Stroke Width Number: The glyph's stroke width,
 *                          omitted for the icon's own default.
 *
 * @returns The legend entry.
 *
 * @example
 * ```tsx
 * KeyEntCom({ icoKeyStr, keyLabStr, staClaStr }) // => <KeyEntCom />
 * ```
 *
*/

function KeyEntCom ( { icoKeyStr, keyLabStr, staClaStr, stoWidNum } : KecProTyp ) : React.JSX.Element {


	return (


		<span className={ cssModObj.keyEntSpa }>{ /* What: Key Entry Span Element. Why: The legend needs an entry explaining one status chip. How: This renders the chip's glyph plus its own bold label. */ }


			<span className={` ${ cssModObj.staIcoSpa }   ${ staClaStr } `}>{ /* What: Status Icon Span Element. Why: The legend icon is tinted like the real chip. How: This wraps the glyph in the chip's own color class. */ }


				<IcoSetCom
					className={ cssModObj.icoGlySvg }

					icoKeyStr={ icoKeyStr }
					stoWidNum={ stoWidNum }
				/>{ /* What: Icon Set Component. Why: The legend shows the same glyph the chip uses. How: This draws the shape icoKeyStr names. */ }


			</span>



			<b className={ cssModObj.keyNamBol }>{ keyLabStr }</b>{ /* What: Key Name Bold Element. Why: The legend names what the chip means. How: This renders the bold label. */ }


		</span>


	);


}

// #endregion KeyEntCom



type LlcProTyp = { onCloLogFun : () => void }; // What: Log-Close-Component Props Type. Why: The close button dismisses its log panel. How: This types LogCloCom's props, named Llc since Lcc already belongs to LogChiCom.

// #region LogCloCom

/**
 * LogCloCom = Log Close Component
 *
 * @summary
 * Renders a log panel's own close button, an X glyph that calls the panel's
 * close handler, or nothing for a panel opened without one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.onCloLogFun - On Close Log Function: The panel's own close
 *                            handler.
 *
 * @returns The close button, or null without a close handler.
 *
 * @example
 * ```tsx
 * LogCloCom({ onCloLogFun }) // => <LogCloCom />
 * ```
 *
*/

function LogCloCom ( { onCloLogFun } : LlcProTyp ) : React.JSX.Element | null {


	if ( !onCloLogFun ) return null; // What: Close Handler Guard. Why: A panel opened without a real close handler needs no close button at all. How: This renders nothing when onCloLogFun is missing.



	return (


		<button
			className={ cssModObj.panCloBut }

			type='button'

			aria-label='Close log'

			onClick={ onCloLogFun }
		>{ /* What: Panel Close Button Element. Why: This is the panel's own dismiss control. How: This calls onCloLogFun on click. */ }


			<IcoSetCom
				className={ cssModObj.cloIcoSvg }

				icoKeyStr='croEle'
				stoWidNum={ 2 }
			/>{ /* What: Icon Set Component. Why: An X glyph marks the close control. How: This draws the X shape. */ }


		</button>


	);


}

// #endregion LogCloCom



type NmcProTyp = { modLabStr : string, neuModBoo : boolean, picNamStr : string }; // What: Name-Mode-Component Props Type. Why: A picker block's header names the picker and its mode. How: This types NamModCom's props.

// #region NamModCom

/**
 * NamModCom = Name Mode Component
 *
 * @summary
 * Renders a picker block header's name and mode pill side by side, the pill
 * neutral for weighted and random pickers and revealing its whole label
 * when it's cut short.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.modLabStr - Mode Label String: {@link modLabStr}
 * @param props.neuModBoo - Neutral Mode Boolean: {@link neuModBoo}
 * @param props.picNamStr - Picker Name String: The picker's own name.
 *
 * @returns The name and mode span.
 *
 * @example
 * ```tsx
 * NamModCom({ modLabStr, neuModBoo, picNamStr }) // => <NamModCom />
 * ```
 *
*/

function NamModCom ( { modLabStr, neuModBoo, picNamStr } : NmcProTyp ) : React.JSX.Element {


	return (


		<span className={ cssModObj.namModSpa }>{ /* What: Name Mode Span Element. Why: The picker's own name and mode pill are grouped together. How: This renders picNamStr plus its modLabStr pill. */ }


			<span className={ cssModObj.bloNamSpa }>{ picNamStr }</span>{ /* What: Block Name Span Element. Why: The picker's own name is always shown first. How: This renders picNamStr directly. */ }



			<InfTipCom
				className={ cssModObj.picModSpa }

				data-mode-neutral-active={ neuModBoo || undefined } // What: Mode Neutral Active Attribute. Why: Weighted and random pickers read neutral. How: This sets the presence-only attribute while neuModBoo is true.

				labTexStr={ modLabStr }
				trnOnlBoo
			>{ modLabStr }</InfTipCom>{ /* What: Info Tip Component. Why: A long mode label can truncate in a narrow layout. How: This renders modLabStr as a truncation-revealing InfTipCom. */ }


		</span>


	);


}

// #endregion NamModCom



type PhcProTyp = { icoKeyStr : string, kicTexStr : string, onCloLogFun : () => void }; // What: Panel-Header-Component Props Type. Why: Each log panel's header leads with one glyph and one line of text beside the close button. How: This types PanHeaCom's props.

// #region PanHeaCom

/**
 * PanHeaCom = Panel Header Component
 *
 * @summary
 * Renders a log panel's header: a kicker holding a small glyph and one line
 * of text naming what the panel covers, beside the panel's close button.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.icoKeyStr   - Icon Key String: Which shape the kicker's glyph
 *                            draws.
 * @param props.kicTexStr   - Kicker Text String: The kicker's line of text.
 * @param props.onCloLogFun - On Close Log Function: The panel's own close
 *                            handler, passed on to its close button.
 *
 * @returns The panel header.
 *
 * @example
 * ```tsx
 * PanHeaCom({ icoKeyStr, kicTexStr, onCloLogFun }) // => <PanHeaCom />
 * ```
 *
*/

function PanHeaCom ( { icoKeyStr, kicTexStr, onCloLogFun } : PhcProTyp ) : React.JSX.Element {


	return (


		<div className={ cssModObj.panHeaDiv }>{ /* What: Panel Header Div Element. Why: This groups the panel's own kicker with its optional close button. How: This renders the kicker span plus onCloLogFun's own button when provided. */ }


			<span className={ cssModObj.panKicSpa }>{ /* What: Panel Kicker Span Element. Why: The panel names what it covers beside a small recognizable glyph. How: This renders the glyph plus kicTexStr. */ }


				<IcoSetCom
					className={ cssModObj.kicIcoSvg }

					icoKeyStr={ icoKeyStr }
				/>{ /* What: Icon Set Component. Why: The kicker needs a small recognizable glyph. How: This renders the IcoSetCom shape icoKeyStr names. */ }



				<span>{ kicTexStr }</span>{ /* What: Kicker Text Span Element. Why: The kicker's own text names what the panel covers. How: This renders kicTexStr directly. */ }


			</span>



			<LogCloCom onCloLogFun={ onCloLogFun } />{ /* What: Log Close Component. Why: This is the panel's own dismiss control. How: This renders the close button, which calls onCloLogFun on click. */ }


		</div>


	);


}

// #endregion PanHeaCom



type SicProTyp = { chiKeyStr : StaKeyTyp, hasMouBoo : boolean, shoBoo : boolean }; // What: Status-Icon-Component Props Type. Why: Each status chip in a row comes and goes on its own. How: This types StaIcoCom's props.

// #region StaIcoCom

/**
 * StaIcoCom = Status Icon Component
 *
 * @summary
 * One status chip in an item's row: a tinted tile holding the status's glyph.
 * It draws only while shown, fades in when earned after the row has drawn,
 * and holds through a fade out once the status goes away.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.chiKeyStr - Chip Key String: Which status the chip stands for.
 * @param props.hasMouBoo - Has Mounted Boolean: {@link useHasMouFun}
 * @param props.shoBoo    - Show Boolean: True while the item holds the status.
 *
 * @returns The chip, or null while there is nothing to show.
 *
 * @example
 * ```tsx
 * StaIcoCom({ chiKeyStr, hasMouBoo, shoBoo }) // => <StaIcoCom />
 * ```
 *
*/

function StaIcoCom ( { chiKeyStr, hasMouBoo, shoBoo } : SicProTyp ) : React.JSX.Element | null {


	const chiLeaObj = useLeaMouFun< boolean >( shoBoo ? true : null ); // What: Chip Leave Object. Why: The chip must stay mounted through its fade out. How: This holds the chip until the leave animation's end event, then gives null.


	if ( chiLeaObj.valAny === null ) return null; // What: No Chip Guard. Why: A status the item doesn't hold shows no chip. How: This renders nothing once the chip has left.



	return (


		<ArrSpaCom
			arrClaStr={ cssModObj.staIcoSpaArrive }
			claNamStr={` ${ cssModObj.staIcoSpa }   ${ chiKeyStr === 'auto' ? cssModObj.staIcoSpaAuto : '' }   ${ chiKeyStr === 'push' ? cssModObj.staIcoSpaPush : '' }   ${ chiKeyStr === 'roll' ? cssModObj.staIcoSpaRoll : '' }   ${ chiKeyStr === 'skip' ? cssModObj.staIcoSpaSkip : '' }   ${ chiKeyStr === 'done' ? cssModObj.staIcoSpaDone : '' } `}
			cloBoo={ chiLeaObj.cloBoo }
			hasMouBoo={ hasMouBoo }
			onLeaEndFun={ chiLeaObj.onLeaEndFun }
			titStr={ STA_TAB_OBJ[ chiKeyStr ].labStr }
		>{ /* What: Arrival Span Component. Why: Each status gets its own small colored icon. How: This wraps IcoSetCom for the key's glyph and stroke width, tinted by the staIcoSpa modifier class matching chiKeyStr. */ }


			<IcoSetCom
				className={ cssModObj.icoGlySvg }

				icoKeyStr={ STA_TAB_OBJ[ chiKeyStr ].icoStr }
				stoWidNum={ STA_TAB_OBJ[ chiKeyStr ].widNum }
			/>{ /* What: Icon Set Component. Why: This is the chip's own glyph. How: This draws the key's glyph at its own stroke width. */ }


		</ArrSpaCom>


	);


}

// #endregion StaIcoCom



type ShcProTyp = { iteFlaObj : IteFlaTyp | undefined }; // What: Status-Chip-Component Props Type. Why: An item's status chips show what happened to it today. How: This types StaChiCom's props, named Shc since Scc already belongs to another component.

// #region StaChiCom

/**
 * StaChiCom = Status Chip Component
 *
 * @summary
 * Renders the small run of colored status icons for one item, derived
 * from {@link dayFlaFun}'s own per-item flags. Shows an em-dash
 * placeholder when there is nothing to show at all.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.iteFlaObj - Item Flags Object: {@link iteFlaObj}
 *
 * @returns This item's own run of status icon chips, or a placeholder span
 *          when there is nothing to show.
 *
 * @example
 * ```tsx
 * StaChiCom({ iteFlaObj }) // => <StaChiCom />
 * ```
 *
*/

function StaChiCom ( { iteFlaObj } : ShcProTyp ) : React.JSX.Element {


	const hasMouBoo = useHasMouFun(); // What: Has Mounted Boolean. Why: A status that turns up after the row first draws eases in. How: This reads whether the chips have mounted.



	if ( !iteFlaObj || !iteFlaObj.anyBoo ) { // What: No Rows Guard. Why: An item with no pick-log rows today has nothing to show but a placeholder. How: This returns the em-dash placeholder span below (a display glyph, not prose) before building any chips.


		return (


			<span
				className={ cssModObj.staNonSpa }

				data-element-name-hook='logStaSpa'
			>—</span> // What: Status None Span Element. Why: An item with no pick-log rows today still needs a placeholder in its status column. How: This renders an em-dash display glyph. Its data-element-name-hook is read by help mode.


		);


	}



	const chiKeyArr : StaKeyTyp[] = []; // What: Chip Key Array. Why: The checks below each conditionally contribute one chip key to this same array. How: This starts empty and is filled in place by the pushes below.


	if ( iteFlaObj.autBoo ) chiKeyArr.push( 'auto' ); // What: Auto Chip Push. Why: An auto-picked item needs its own chip. How: This appends a status key when autBoo is true.



	if ( iteFlaObj.pusBoo ) chiKeyArr.push( 'push' ); // What: Pushed Chip Push. Why: A pushed item needs its own chip. How: This appends a status key when pusBoo is true.



	if ( iteFlaObj.rolBoo ) chiKeyArr.push( 'roll' ); // What: Rolled Off Chip Push. Why: A rolled-off item needs its own chip. How: This appends a status key when rolBoo is true.



	if ( iteFlaObj.skiBoo ) chiKeyArr.push( 'skip' ); // What: Skipped Chip Push. Why: A skipped item needs its own chip. How: This appends a status key when skiBoo is true.



	if ( iteFlaObj.donBoo ) chiKeyArr.push( 'done' ); // What: Completed Chip Push. Why: A completed item needs its own chip. How: This appends a status key when donBoo is true.



	return (


		<span
			className={ cssModObj.rowStaSpa }

			data-element-name-hook='logStaSpa'
		>{ /* What: Row Status Span Element. Why: This is StaChiCom's own root element, holding every chip this item earned today. How: This maps each status key into a chip slot below, drawn while chiKeyArr holds the key. Its data-element-name-hook is read by help mode. */ }


			{ CHI_KEY_ARR.map( ( chiKeyStr ) => ( // What: Chip Map Callback. Why: Each status keeps its own place, so a chip that goes away can fade out there. How: This renders one StaIcoCom per key, shown while chiKeyArr holds the key.


				<StaIcoCom
					key={ chiKeyStr }

					chiKeyStr={ chiKeyStr }
					hasMouBoo={ hasMouBoo }
					shoBoo={ chiKeyArr.includes( chiKeyStr ) }
				/> // What: Status Icon Component. Why: Each status gets its own chip. How: This draws the chip while the item holds the status, and through its fade out.


			))}


		</span>


	);


}

// #endregion StaChiCom



type SpcProTyp = { hasMouBoo : boolean, icoClaStr : string, icoKeyStr : string, pilClaStr : string, pilTexStr : string, stoWidNum : number }; // What: Status-Pill-Component Props Type. Why: A reminder row's done and skipped statuses each pair a glyph with a pill, differing in glyph, weight, tint, and label. How: This types StaPilCom's props, named from the initials of its own name.

// #region StaPilCom

/**
 * StaPilCom = Status Pill Component
 *
 * @summary
 * Renders a reminder row's status as a glyph tile followed by a pill, the
 * pair a done or skipped reminder shows, with the glyph, its stroke weight,
 * both tints, and the label all passed in. The pair fades in when it appears
 * after its log has mounted.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.hasMouBoo - Has Mounted Boolean: {@link useHasMouFun}
 * @param props.icoClaStr - Icon Class String: The status tint class the
 *                          glyph tile carries beside its base class.
 * @param props.icoKeyStr - Icon Key String: Which shape the glyph draws.
 * @param props.pilClaStr - Pill Class String: The status tint class the pill
 *                          carries beside its base class.
 * @param props.pilTexStr - Pill Text String: The pill's label.
 * @param props.stoWidNum - Stroke Width Number: The glyph's stroke width.
 *
 * @returns The glyph tile and the pill, side by side.
 *
 * @example
 * ```tsx
 * StaPilCom({ icoClaStr, icoKeyStr, ... }) // => <StaPilCom />
 * ```
 *
*/

function StaPilCom ( { hasMouBoo, icoClaStr, icoKeyStr, pilClaStr, pilTexStr, stoWidNum } : SpcProTyp ) : React.JSX.Element {


	return (


		<React.Fragment>{ /* What: Status Pill Fragment. Why: The glyph tile and its own pill are true siblings with no shared wrapper of their own. How: This groups both without adding an extra DOM node. */ }


			<ArrSpaCom
				arrClaStr={ cssModObj.staIcoSpaArrive }
				claNamStr={` ${ cssModObj.staIcoSpa }   ${ icoClaStr } `}
				hasMouBoo={ hasMouBoo }
			>{ /* What: Arrival Span Component. Why: A status needs a recognizable glyph before its pill. How: This renders IcoSetCom's shape tinted by icoClaStr. */ }


				<IcoSetCom
					className={ cssModObj.icoGlySvg }

					icoKeyStr={ icoKeyStr }
					stoWidNum={ stoWidNum }
				/>{ /* What: Icon Set Component. Why: The status glyph matches the Day Log legend. How: This draws the shape icoKeyStr names. */ }


			</ArrSpaCom>



			<ArrSpaCom
				arrClaStr={ cssModObj.staPilSpaArrive }
				claNamStr={` ${ cssModObj.staPilSpa }   ${ pilClaStr } `}
				hasMouBoo={ hasMouBoo }
			>{ pilTexStr }</ArrSpaCom>{ /* What: Arrival Span Component. Why: The status needs a plain, fixed label alongside its glyph. How: This renders pilTexStr, tinted by pilClaStr. */ }


		</React.Fragment>


	);


}

// #endregion StaPilCom



type ThcProTyp = { heaLabStr? : string }; // What: Table-Head-Component Props Type. Why: A log table's header names its first column. How: This types TabHeaCom's props.

// #region TabHeaCom

/**
 * TabHeaCom = Table Head Component
 *
 * @summary
 * The shared column-header row used by both PicBloCom's own item
 * table and ConSecCom's own conditional table.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.heaLabStr - Header Label String: The first column's own label,
 *                          defaulting to "Item" (ConSecCom passes
 *                          "Conditional").
 *
 * @returns This table's own single header row.
 *
 * @example
 * ```tsx
 * TabHeaCom({ heaLabStr }) // => <TabHeaCom />
 * ```
 *
*/

function TabHeaCom ( { heaLabStr = 'Item' } : ThcProTyp ) : React.JSX.Element {


	return (


		<div className={ cssModObj.tabHeaDiv }>{ /* What: Table Header Div Element. Why: This is TabHeaCom's own root element. How: This renders the 5 shared column headers below. */ }


			<span data-element-name-hook='logIteSpa'>{ heaLabStr }</span>{ /* What: Item Header Span Element. Why: The first column's own label varies by caller. How: This renders heaLabStr directly. Its data-element-name-hook is read by help mode. */ }

			<span
				className={ cssModObj.heaGenSpa }

				data-element-name-hook='logGenSpa'
			>{ /* What: Header Generation Span Element. Why: This column needs both a compact glyph and a real, screen-reader-only label. How: This renders an open-circle glyph plus a visually-hidden "At generation" span. Its data-element-name-hook is read by help mode. */ }


				<span
					className={ cssModObj.genIcoSpa }

					aria-hidden='true'
				>○</span>{ /* What: Generation Icon Span Element. Why: A compact glyph keeps the narrow column header short. How: This renders ○ hidden from screen readers. */ }

				<span className={ cssModObj.visHidSpa }>At generation</span>{ /* What: Visually Hidden Span Element. Why: Screen readers need the column's real name. How: This renders "At generation" visually hidden. */ }


			</span>

			<span
				className={ cssModObj.heaDelSpa }

				data-element-name-hook='logDelSpa'
			>{ /* What: Header Delta Span Element. Why: This column needs both a compact glyph and a real, screen-reader-only label. How: This renders a delta glyph plus a visually-hidden "Change" span. Its data-element-name-hook is read by help mode. */ }


				<span aria-hidden='true'>Δ</span>{ /* What: Delta Glyph Span Element. Why: A compact glyph keeps the narrow column header short. How: This renders Δ hidden from screen readers. */ }

				<span className={ cssModObj.visHidSpa }>Change</span>{ /* What: Visually Hidden Span Element. Why: Screen readers need the column's real name. How: This renders "Change" visually hidden. */ }


			</span>

			<span
				className={ cssModObj.heaAftSpa }

				data-element-name-hook='logAftSpa'
			>{ /* What: Header After Span Element. Why: This column needs both a compact glyph and a real, screen-reader-only label. How: This renders a filled-circle glyph plus a visually-hidden "After" span. Its data-element-name-hook is read by help mode. */ }


				<span aria-hidden='true'>●</span>{ /* What: After Glyph Span Element. Why: A compact glyph keeps the narrow column header short. How: This renders ● hidden from screen readers. */ }

				<span className={ cssModObj.visHidSpa }>After</span>{ /* What: Visually Hidden Span Element. Why: Screen readers need the column's real name. How: This renders "After" visually hidden. */ }


			</span>

			<span
				className={ cssModObj.heaStaSpa }

				data-element-name-hook='logStaSpa'
			>Status</span>{ /* What: Header Status Span Element. Why: The last column is a plain text header, no glyph needed. How: This renders the literal text "Status". Its data-element-name-hook is read by help mode. */ }


		</div>


	);


}

// #endregion TabHeaCom



type VccProTyp = { aftValNum : number, genValNum : number | null | undefined, hasValBoo : boolean, offValNum? : number }; // What: Value-Cells-Component Props Type. Why: A value cell compares an item's value at generation with its value now. How: This types ValCelCom's props.

// #region ValCelCom

/**
 * ValCelCom = Value Cells Component
 *
 * @summary
 * Renders the 3 shared value cells (at generation, delta, after) used by both
 * an item row and a conditional row, showing "N/A" in the at-generation and
 * after cells and a flat dash placeholder in the delta cell when the mode has
 * no value at all or there is no generation snapshot yet. offValNum (dynamic
 * items only) is the item's own base weight, added to both the at-generation
 * and after cells so they read as effective pick weight (weight + boost)
 * rather than the bare boost, since that is the number that actually drove the
 * roll. It is added to both, not just after, so the columns stay
 * arithmetically honest: after minus at-generation still equals delta. Delta
 * itself is untouched, since a constant base weight cancels out of the
 * difference; it remains the change in boost alone.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.aftValNum - After Value Number: The current value, after
 *                          whatever happened today.
 * @param props.genValNum - Generation Value Number: The value at generation
 *                          time, or null or undefined when there is no
 *                          snapshot.
 * @param props.hasValBoo - Has Value Boolean: Whether this row's own mode
 *                          tracks a value at all.
 * @param props.offValNum - Offset Value Number: The base weight to add to both
 *                          cells (dynamic items only); defaults to 0.
 *
 * @returns This row's own 3 value cells (at generation, delta, after), as a
 *          React.Fragment.
 *
 * @example
 * ```tsx
 * ValCelCom({ aftValNum, genValNum, hasValBoo, ... }) // => <ValCelCom />
 * ```
 *
*/

function ValCelCom ( { aftValNum, genValNum, hasValBoo, offValNum = 0 } : VccProTyp ) : React.JSX.Element {


	if ( !hasValBoo || genValNum == null ) { // What: No Value Guard. Why: A row whose mode tracks no value or one with no generation snapshot at all has nothing real to show in any of the 3 cells. How: This renders all 3 as "N/A" or flat placeholders before computing anything below.


		return (


			<React.Fragment>{ /* What: No Value Cells Fragment. Why: This row still needs all 3 value cell slots rendered, even with nothing real to show. How: This renders 2 "N/A" cells and a flat placeholder delta between them. */ }


				<span
					className={ cssModObj.celGenSpa }

					data-element-name-hook='logGenSpa'
				><span className={ cssModObj.notAppSpa }>N/A</span>{ /* What: Not Applicable Span Element. Why: A value that doesn't apply reads faint. How: This renders the literal text "N/A". */ }</span>{ /* What: Cell Generation Span Element. Why: There is no generation-time value to show. How: This renders the shared notAppSpa "N/A" placeholder. Its data-element-name-hook is read by help mode. */ }

				<span
					className={` ${ cssModObj.celDelSpa }   ${ cssModObj.celDelSpaFlat } `}

					data-element-name-hook='logDelSpa'
				>—</span>{ /* What: Cell Delta Span Element. Why: With no real value, there is no real delta either. How: This renders the shared em-dash placeholder glyph (a display character, not prose). Its flat modifier fades it to a muted color. Its data-element-name-hook is read by help mode. */ }

				<span
					className={` ${ cssModObj.celAftSpa }   ${ cssModObj.celAftSpaEmpty } `}

					data-element-name-hook='logAftSpa'
				><span className={ cssModObj.notAppSpa }>N/A</span>{ /* What: Not Applicable Span Element. Why: A value that doesn't apply reads faint. How: This renders the literal text "N/A". */ }</span>{ /* What: Cell After Span Element. Why: There is no current value to show either. How: This renders the shared notAppSpa "N/A" placeholder. Its empty modifier keeps the placeholder at its row's own weight. Its data-element-name-hook is read by help mode. */ }


			</React.Fragment>


		);


	}



	const effGenNum = Math.round( genValNum ) + offValNum;                                              // What: Effective Generation Number. Why: This is the value shown at generation time, the effective pick weight (base weight plus boost) for a dynamic row. How: This rounds genValNum and adds offValNum (0 for a non-dynamic row).
	const effAftNum = Math.round( aftValNum ) + offValNum;                                              // What: Effective After Number. Why: This is the value shown now, the effective pick weight for a dynamic row. How: This rounds aftValNum and adds offValNum (0 for a non-dynamic row).
	const delValNum = effAftNum - effGenNum;                                                            // What: Delta Value Number. Why: The middle cell shows the actual change, not either raw value. How: This subtracts effGenNum from effAftNum; offValNum cancels out of this difference either way.
	const treClaStr = delValNum > 0 ? 'up' : delValNum < 0 ? 'down' : 'flat';                           // What: Trend Class String. Why: The delta cell's own color/direction styling depends on which way delValNum moved. How: This picks 'up'/'down'/'flat' from delValNum's own sign.
	const disTexStr = delValNum === 0 ? '—' : ( delValNum > 0 ? `+${ delValNum }` : `${ delValNum }` ); // What: Display Text String. Why: The delta cell needs its own signed text, or a flat placeholder at exactly 0. How: This renders the em-dash placeholder at 0, otherwise a "+"-prefixed or plain signed number.



	return (


		<React.Fragment>{ /* What: Value Cells Fragment. Why: This row's own 3 real value cells share no wrapping DOM element. How: This renders the at-generation, delta, and after cells in order. */ }


			<span
				className={ cssModObj.celGenSpa }

				data-element-name-hook='logGenSpa'
			>{ effGenNum }</span>{ /* What: Cell Generation Span Element. Why: This is the row's own value as it stood at generation time. How: This renders effGenNum directly. Its data-element-name-hook is read by help mode. */ }

			<span
				className={` ${ cssModObj.celDelSpa }   ${ treClaStr === 'up' ? cssModObj.celDelSpaUp : '' }   ${ treClaStr === 'down' ? cssModObj.celDelSpaDown : '' }   ${ treClaStr === 'flat' ? cssModObj.celDelSpaFlat : '' } `}

				data-element-name-hook='logDelSpa'
			>{ disTexStr }</span>{ /* What: Cell Delta Span Element. Why: This is the row's own signed change since generation. How: This renders disTexStr, tinted by its own treClaStr direction class. Its data-element-name-hook is read by help mode. */ }

			<span
				className={ cssModObj.celAftSpa }

				data-element-name-hook='logAftSpa'
			>{ effAftNum }</span>{ /* What: Cell After Span Element. Why: This is the row's own current value. How: This renders effAftNum directly. Its data-element-name-hook is read by help mode. */ }


		</React.Fragment>


	);


}

// #endregion ValCelCom



type CncProTyp = { picGroArr : PicRcdTyp[], staAppObj : StaAppTyp }; // What: Conditional-Section-Component Props Type. Why: The conditional section lists the conditionals gating one group's pickers. How: This types ConSecCom's props, named Cnc since Csc, Cec, Ccc, and Coc already belong to other components.

// #region ConSecCom

/**
 * ConSecCom = Conditional Section Component
 *
 * @summary
 * The section listing every conditional attached to a visible picker in the
 * current group, one row per conditional (name/mode subline, value cells,
 * "Triggered"/"Not triggered" pill) plus a strip naming which pickers it
 * affects. Renders nothing at all when the group has no attached conditionals.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.picGroArr - Picker Group Array: {@link sorPicArr}
 * @param props.staAppObj - State App Object: {@link useAppStaFun}
 *
 * @returns This group's own conditionals section, or null once it has none.
 *
 * @example
 * ```tsx
 * ConSecCom({ picGroArr, staAppObj }) // => <ConSecCom />
 * ```
 *
*/

function ConSecCom ( { picGroArr, staAppObj } : CncProTyp ) : React.JSX.Element | null {


	const conIdeArr = [ ...new Set( picGroArr.filter( ( picRcdObj ) => picRcdObj.conditionalId ).map( ( picRcdObj ) => picRcdObj.conditionalId ) ) ]; // What: Conditional Identifier Array. Why: This section only needs the unique conditional IDs actually attached to this group's own pickers. How: This maps picGroArr down to its own conditionalId values, deduped via a Set.
	const conRcdArr = staAppObj.conditionals.filter( ( conRcdObj ) => conIdeArr.includes( conRcdObj.id ) );                                           // What: Conditional Record Array. Why: The table below needs the real conditional records, not just their IDs. How: This filters staAppObj's own conditionals down to conIdeArr's own membership.


	if ( !conRcdArr.length ) return null; // What: No Conditionals Guard. Why: A group with no attached conditionals at all needs no section here. How: This returns null before building any of the table below.



	const genConObj = ( staAppObj.today.genLog && staAppObj.today.genLog.conds ) || {}; // What: Generation Conditional Object. Why: The value cells below need each conditional's own at-generation snapshot. How: This reads staAppObj's own today.genLog.conds, or an empty object when there is none yet.



	return (


		<div
			className={ cssModObj.logConDiv }

			data-element-name-hook='logConDiv'
		>{ /* What: Log Conditionals Div Element. Why: This is ConSecCom's own root element, divided from the block above by a hairline via its own logConDiv class. How: This renders a static header plus the conditional table below. Its data-element-name-hook is read by help mode. */ }


			<div className={ cssModObj.bloHeaDiv }>{ /* What: Block Header Div Element. Why: This mirrors PicBloCom's own static header shape. How: This renders the section's own title plus a count pill. */ }


				<span className={ cssModObj.conTitSpa }>Conditionals</span>{ /* What: Conditionals Title Span Element. Why: This section needs its own plain title. How: This renders the literal text "Conditionals". */ }

				<span className={ cssModObj.conCouSpa }>{ conRcdArr.length }</span>{ /* What: Conditional Count Span Element. Why: The header shows how many conditionals this section covers. How: This renders conRcdArr's own length. */ }


			</div>



			<div className={ cssModObj.logTabDiv }>{ /* What: Log Table Div Element. Why: This groups the shared header row with every conditional row below it. How: This renders TabHeaCom followed by one row per conRcdArr entry. */ }


				<TabHeaCom heaLabStr='Conditional' />{ /* What: Table Head Component. Why: This table's first column needs its own "Conditional" label instead of the default "Item". How: This renders with heaLabStr explicitly set. */ }



				{ conRcdArr.map( ( conRcdObj ) => { // What: Conditional Row Map Callback. Why: One row (plus its own affected-pickers strip) is needed per conRcdArr entry. How: This computes each row's own derived values before returning its JSX below.


					const attNamArr = staAppObj.pickers.filter( ( picRcdObj ) => picRcdObj.conditionalId === conRcdObj.id && !picRcdObj.hidden ).map( ( picRcdObj ) => picRcdObj.name ); // What: Attached Name Array. Why: The affected-pickers strip below needs just the visible attached pickers' own names. How: This filters staAppObj's own pickers down to this conditional's own ID, excluding a hidden one, then maps to their own name.
					const trgFlaBoo = CON_NAM_OBJ.supGatFun( conRcdObj );      // What: Triggered Flag Boolean. Why: Both the pill and the affected-pickers wording below depend on whether this conditional actually fired today. How: This calls CON_NAM_OBJ.supGatFun, the shared active-and-triggered check.
					const hasValBoo = CON_NAM_OBJ.modValFun( conRcdObj.mode ); // What: Has Value Boolean. Why: Some conditional modes track no value at all. How: This asks CON_NAM_OBJ.modValFun for conRcdObj's own mode.
					const genSnaObj = genConObj[ conRcdObj.id ];               // What: Generation Snapshot Object. Why: The value cells below need this conditional's own at-generation snapshot, if any. How: This reads genConObj's own entry for conRcdObj's own ID.
					const neuModBoo = neuModFun( conRcdObj.mode );             // What: Neutral Mode Boolean. Why: These 2 modes get a visually neutral pill instead of a tinted one. How: This asks neuModFun about conRcdObj's own mode.
					const modLabStr = SED_NAM_OBJ.modLabFun( conRcdObj.mode ); // What: Mode Label String. Why: The row's own mode pill needs the final resolved label. How: This asks SED_NAM_OBJ.modLabFun for conRcdObj's own mode.
					const attEleArr = attNamArr.map( ( curNamStr, curIndNum ) => <React.Fragment key={ curNamStr }>{ curIndNum ? ', ' : '' }<b className={ cssModObj.affNamBol }>{ curNamStr }</b></React.Fragment> ); // What: Attached Element Array. Why: Both branches of the affected-pickers strip below need this exact same comma-joined name list. How: This maps attNamArr into one comma-prefixed bold name per entry, computed once for reuse.



					return (


						<React.Fragment key={ conRcdObj.id }>{ /* What: Conditional Row Fragment. Why: The row itself and its own affected-pickers strip are siblings, not nested. How: This groups the conRowDiv row and the conAffDiv strip below without an extra wrapping element. */ }


							<div className={ cssModObj.conRowDiv }>{ /* What: Conditional Row Div Element. Why: This is one conditional's own full row, spanning name/subline, value cells, and its own triggered pill. How: This renders the name/mode span, ValCelCom, and the triggered pill below. */ }


								<span
									className={ cssModObj.rowFirSpa }

									data-element-name-hook='logIteSpa'
								>{ /* What: Row First Span Element. Why: This groups the conditional's own name, mode pill, and subline together. How: This renders conRcdObj's own name/mode row plus its computed subline below. Its data-element-name-hook is read by help mode. */ }


									<span className={ cssModObj.namRowSpa }>{ /* What: Name Row Span Element. Why: The name and mode pill sit side by side on their own row above the subline. How: This renders conRcdObj's own name plus its modLabStr pill. */ }


										<InfTipCom
											className={ cssModObj.rowNamSpa }

											labTexStr={ conRcdObj.name }
											trnOnlBoo
										>{ conRcdObj.name }</InfTipCom>{ /* What: Info Tip Component. Why: A long conditional name can truncate in a narrow layout. How: This renders conRcdObj's own name as a truncation-revealing InfTipCom. */ }



										<InfTipCom
											className={ cssModObj.conModSpa }

											data-mode-neutral-active={ neuModBoo || undefined } // What: Mode Neutral Active Attribute. Why: Weighted and random conditionals read neutral. How: This sets the presence-only attribute while neuModBoo is true, which InfTipCom forwards to its trigger.

											labTexStr={ modLabStr }
											trnOnlBoo
										>{ modLabStr }</InfTipCom>{ /* What: Info Tip Component. Why: A long mode label can truncate in a narrow layout. How: This renders modLabStr as a truncation-revealing InfTipCom. */ }


									</span>



									<span className={ cssModObj.rowSubSpa }>{ conSubFun( conRcdObj ) }</span>{ /* What: Row Subline Span Element. Why: Every conditional shows its own odds/range text beneath its name. How: This renders conSubFun's own result for conRcdObj. */ }


								</span>



								<ValCelCom
									aftValNum={ conRcdObj.value }
									genValNum={ genSnaObj ? genSnaObj.value : ( hasValBoo ? conRcdObj.value : null ) } // What: Generation Value Number. Why: A conditional added after generation has no snapshot but still has a live value to show. How: This prefers the snapshot, then the current value under a value mode, then null.
									hasValBoo={ hasValBoo }
								/>{ /* What: Value Cells Component. Why: Every conditional shows its own at-generation/delta/after cells. How: This prefers genSnaObj's own value snapshot, falling back to conRcdObj's own current value under a value-tracking mode. */ }



								<span
									className={ cssModObj.rowStaSpa }

									data-element-name-hook='logStaSpa'
								>{ /* What: Row Status Span Element. Why: The last column shows whether this conditional actually fired today. How: This renders the triggered/not-triggered pill below. Its data-element-name-hook is read by help mode. */ }


									<span className={` ${ cssModObj.staPilSpa }   ${ trgFlaBoo ? cssModObj.staPilSpaTriggered : cssModObj.staPilSpaUntriggered } `}>{ trgFlaBoo ? 'Triggered' : 'Not triggered' }</span>{ /* What: Status Pill Span Element. Why: This is the actual triggered/not-triggered indicator. How: This renders its own text/class from trgFlaBoo. */ }


								</span>


							</div>



							<div className={ cssModObj.conAffDiv }>{ /* What: Conditional Affected Div Element. Why: This strip names which pickers this conditional actually governs. How: This renders a branch glyph plus attEleArr, worded differently depending on trgFlaBoo. */ }


								<IcoSetCom
									className={ cssModObj.affIcoSvg }

									icoKeyStr='braEle'
								/>{ /* What: Icon Set Component. Why: This strip needs a small branch glyph marking it as a "this affects these" note. How: This renders IcoSetCom's own `branch` shape. */ }



								{ trgFlaBoo // What: Triggered Wording Check. Why: A triggered conditional rests its attached pickers, a not-triggered one lets them run normally. How: This renders one of 2 differently-worded spans depending on trgFlaBoo.
									? <span>Rested: { attEleArr }</span>                  // What: Rested Span Element. Why: A triggered conditional rested these pickers. How: This lists them after the word "Rested".
									: <span>Attached: { attEleArr } (ran normally)</span> // What: Attached Span Element. Why: A quiet conditional left these pickers running. How: This lists them with a ran-normally note.
								}


							</div>


						</React.Fragment>


					);


				})}


			</div>


		</div>


	);


}

// #endregion ConSecCom



type PlcProTyp = { dayKeyStr : string, isaSupBoo : boolean, picRcdObj : PicRcdTyp, staAppObj : StaAppTyp }; // What: Picker-Block-Component Props Type. Why: A picker block shows one picker's items and what happened to each today. How: This types PicBloCom's props, named Plc since Pbc already belongs to ProBarCom.

// #region PicBloCom

/**
 * PicBloCom = Picker Block Component
 *
 * @summary
 * One picker's own collapsible table within a group's log panel: a
 * header (an expand chevron, the name and mode pill, and an item/done
 * summary) plus, while expanded, one row per item showing its own subline,
 * value cells, and status chips. A picker suppressed today by a triggered
 * conditional (and with no pick-log rows of its own today) instead renders
 * as a single static "Rested" row.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.dayKeyStr - Day Key String: {@link dayKeyStr}
 * @param props.isaSupBoo - Is-A Suppressed Boolean: Whether picRcdObj is
 *                          suppressed today by a triggered conditional.
 * @param props.picRcdObj - Picker Record Object: The picker this block
 *                          renders.
 * @param props.staAppObj - State App Object: {@link useAppStaFun}
 *
 * @returns This picker's own block, either a static rested row or its full
 *          collapsible item table.
 *
 * @example
 * ```tsx
 * PicBloCom({ dayKeyStr, isaSupBoo, picRcdObj, ... }) // => <PicBloCom />
 * ```
 *
*/

function PicBloCom ( { dayKeyStr, isaSupBoo, picRcdObj, staAppObj } : PlcProTyp ) : React.JSX.Element {


	const hasMouBoo = useHasMouFun(); // What: Has Mounted Boolean. Why: A done count that turns up after the block drew eases in. How: This reads whether the block has mounted.



	const [ bloOpeBoo, setBloOpeBoo ] = React.useState( true ); // What: Block Open Boolean And Setter. Why: This picker's own item table starts expanded, but can be collapsed independently of every other picker's own block. How: This is flipped by the header button's own onClick below.

	const picIteArr = staAppObj.items.filter( ( iteRcdObj ) => iteRcdObj.pickerId === picRcdObj.id ); // What: Picker Item Array. Why: Every row below is one of this picker's own items, not the whole app's. How: This filters staAppObj's own items down to picRcdObj's own ID.
	const iteFlaMap = dayFlaFun( staAppObj.pickLog, picRcdObj.id, dayKeyStr );                        // What: Item Flags Map Call. Why: Every item row below needs its own today's-events flags. How: This calls dayFlaFun for this exact picker/day.
	const genIteObj = ( staAppObj.today.genLog && staAppObj.today.genLog.items ) || {};               // What: Generation Item Object. Why: The value cells below need each item's own at-generation snapshot. How: This reads staAppObj's own today.genLog.items, or an empty object when there is none yet.
	const hasRowBoo = iteFlaMap.size > 0;                                                             // What: Has Row Boolean. Why: A manual override on an otherwise-suppressed picker must still render its real table, not the static rested row. How: This is true once any item earned at least one flag today.
	const modLabStr = SED_NAM_OBJ.modLabFun( picRcdObj.mode );                                        // What: Mode Label String. Why: The header pill below needs the final resolved label. How: This asks SED_NAM_OBJ.modLabFun for picRcdObj's own mode.
	const neuModBoo = neuModFun( picRcdObj.mode );                                                    // What: Neutral Mode Boolean. Why: These 2 modes get a visually neutral pill instead of a tinted one. How: This asks neuModFun about picRcdObj's own mode.


	if ( !hasRowBoo && isaSupBoo ) { // What: Suppressed Rest Guard. Why: A picker suppressed today with no pick-log rows of its own today renders as a single static rested row instead of its full table. How: This checks both conditions before returning the rested-row branch below.


		const conRcdObj = staAppObj.conditionals.find( ( curConObj ) => curConObj.id === picRcdObj.conditionalId ); // What: Conditional Record Object. Why: The rested row below names which conditional actually suppressed this picker. How: This finds staAppObj's own conditional matching picRcdObj's own conditionalId.



		return (


			<div
				className={ cssModObj.logBloDiv }

				data-element-name-hook='logBloDiv'
			>{ /* What: Log Block Div Element. Why: This is the whole static-rested variant's own root element. How: This renders a single non-interactive header row, no table beneath it. Its data-element-name-hook is read by help mode and the test suites. */ }


				<div className={ cssModObj.bloHeaDiv }>{ /* What: Block Header Div Element. Why: This mirrors the interactive header's own layout without being a button. How: This renders the picker's own name/mode pill plus the rested strip. */ }


					<NamModCom
						modLabStr={ modLabStr }
						neuModBoo={ neuModBoo }
						picNamStr={ picRcdObj.name }
					/>{ /* What: Name Mode Component. Why: The picker's own name and mode pill are grouped together. How: This renders picRcdObj's own name plus its modLabStr pill. */ }



					<span className={ cssModObj.bloResSpa }>{ /* What: Block Rested Span Element. Why: This groups the rested icon/text with which conditional caused it. How: This renders the "Rested" strip plus conRcdObj's own name when found. */ }


						<span className={ cssModObj.resLinSpa }>{ /* What: Rested Line Span Element. Why: This is the actual "rested today" indicator. How: This renders a moon glyph plus the literal text "Rested". */ }


							<IcoSetCom
								className={ cssModObj.resIcoSvg }

								icoKeyStr='mooEle'
							/>{ /* What: Icon Set Component. Why: A moon glyph marks the picker as resting today. How: This draws the mooEle shape. */ }



							Rested


						</span>



						{ conRcdObj && <span className={ cssModObj.resConSpa }>{ conRcdObj.name }</span> }{ /* What: Rest Conditional Visibility Check. Why: Naming which conditional caused the rest is only possible when one was actually found. How: This renders conRcdObj's own name only while conRcdObj is truthy. */ }


					</span>


				</div>


			</div>


		);


	}



	const donCouNum = picIteArr.filter( ( iteRcdObj ) => ( iteFlaMap.get( iteRcdObj.id ) || {} ).donBoo ).length; // What: Done Count Number. Why: The header's own summary strip shows how many items are already completed today. How: This counts picIteArr entries whose own iteFlaMap flags (or an empty fallback) have donBoo set.



	return (


		<div
			className={ cssModObj.logBloDiv }

			data-element-name-hook='logBloDiv'
		>{ /* What: Log Block Div Element. Why: This is the interactive variant's own root element. How: This wraps the header button, whose aria-expanded reflects bloOpeBoo, and the collapsible table below. Its data-element-name-hook is read by help mode and the test suites. */ }


			<button
				className={ cssModObj.bloHeaBut }

				type='button'

				aria-expanded={ bloOpeBoo }

				onClick={ () => setBloOpeBoo( ( preOpeBoo ) => !preOpeBoo ) }
			>{ /* What: Block Header Button Element. Why: The whole header is the actual expand/collapse control. How: This flips bloOpeBoo on click and reflects it via aria-expanded. */ }


				<span className={ cssModObj.bloChvSpa }>{ /* What: Block Chevron Span Element. Why: A chevron glyph signals this header is expandable. How: This renders IcoSetCom's own `chevron` shape, rotated via CSS from its header's own aria-expanded. */ }


					<IcoSetCom
						className={ cssModObj.chvIcoSvg }

						icoKeyStr='chvEle'
					/>{ /* What: Icon Set Component. Why: The chevron glyph is what turns. How: This draws the chvEle shape. */ }


				</span>



				<NamModCom
					modLabStr={ modLabStr }
					neuModBoo={ neuModBoo }
					picNamStr={ picRcdObj.name }
				/>{ /* What: Name Mode Component. Why: The picker's own name and mode pill are grouped together. How: This renders picRcdObj's own name plus its modLabStr pill. */ }



				<span className={ cssModObj.bloSumSpa }>{ /* What: Block Summary Span Element. Why: The header's own right-hand side summarizes this picker's own item/done counts. How: This renders the item count, plus DonChiCom's done chip. */ }


					<span>{ picIteArr.length } item{ picIteArr.length === 1 ? '' : 's' }</span>{ /* What: Item Count Span Element. Why: The header always shows how many items this picker has. How: This renders picIteArr's own length, pluralized. */ }



					<DonChiCom
						donCouNum={ donCouNum }
						hasMouBoo={ hasMouBoo }
					/>{ /* What: Done Chip Component. Why: The done count only makes sense once at least 1 item is actually completed. How: This draws the chip while donCouNum is positive, and through its fade out. */ }


				</span>


			</button>



			<ColDisCom open={ bloOpeBoo }>{ /* What: Collapse Disclosure Component. Why: The item table below should only exist in the DOM while this block is actually expanded. How: This wraps the table, driven by bloOpeBoo. */ }


				<div className={ cssModObj.logTabDiv }>{ /* What: Log Table Div Element. Why: This groups the shared header row with every item row below it. How: This renders TabHeaCom followed by one row per picIteArr entry. */ }


					<TabHeaCom />{ /* What: Table Head Component. Why: This item table needs the shared column headers. How: This renders with its own default "Item" first-column label. */ }



					{ picIteArr.length === 0 && <div className={ cssModObj.logEmpDiv }>This picker has no items.</div> }{ /* What: Empty Picker Visibility Check. Why: A picker with no items at all needs an explanatory row instead of an empty table. How: This renders only while picIteArr's own length is 0. */ }



					{ picIteArr.map( ( iteRcdObj ) => { // What: Item Row Map Callback. Why: One row is needed per item in picIteArr. How: This builds each row's own flags, done state, and value-mode check before returning its JSX below.


						const iteFlaObj = iteFlaMap.get( iteRcdObj.id );                      // What: Item Flags Object. Why: This row's own status chips and done state both read from the same flags object. How: This reads iteFlaMap's own entry for iteRcdObj's own ID.
						const iteDonBoo = Boolean( iteFlaObj && iteFlaObj.donBoo );           // What: Item Done Boolean. Why: A completed item gets its own done row styling. How: This is true only when iteFlaObj exists and its own donBoo flag is set.
						const hasValBoo = hasValFun( picRcdObj.mode ) && !iteRcdObj.vacation; // What: Has Value Boolean. Why: An item on vacation never shows a value, even under a value-tracking mode. How: This combines hasValFun's own mode check with iteRcdObj's own vacation flag.



						return (


							<div
								key={ iteRcdObj.id }

								className={ cssModObj.tabRowDiv }

								data-row-done-active={ iteDonBoo || undefined } // What: Row Done Active Attribute. Why: A completed item's row reads green. How: This sets the presence-only attribute while iteDonBoo is true.
								data-row-vacation-active={ iteRcdObj.vacation || undefined } // What: Row Vacation Active Attribute. Why: An item on vacation reads quieter. How: This sets the presence-only attribute while the item is on vacation.
							>{ /* What: Table Row Div Element. Why: This is one item's own full row, spanning name/subline, value cells, and status. How: This marks itself with data-row-done-active/data-row-vacation-active from iteDonBoo/iteRcdObj.vacation. */ }


								<span
									className={ cssModObj.rowFirSpa }

									data-element-name-hook='logIteSpa'
								>{ /* What: Row First Span Element. Why: This groups the item's own name and subline together. How: This renders iteRcdObj's own name plus its computed subline below. Its data-element-name-hook is read by help mode. */ }


									<InfTipCom
										className={ cssModObj.rowNamSpa }

										labTexStr={ iteRcdObj.name }
										trnOnlBoo
									>{ iteRcdObj.name }</InfTipCom>{ /* What: Info Tip Component. Why: A long item name can truncate in a narrow layout. How: This renders iteRcdObj's own name as a truncation-revealing InfTipCom. */ }



									<span className={ cssModObj.rowSubSpa }>{ iteSubFun( picRcdObj, iteRcdObj, hasValBoo ? genIteObj[ iteRcdObj.id ] : null ) }</span>{ /* What: Row Subline Span Element. Why: Every item shows its own weight/range/boost text beneath its name. How: This renders iteSubFun's own result, passing the generation snapshot only while hasValBoo. */ }


								</span>



								<ValCelCom
									aftValNum={ iteRcdObj.value }
									genValNum={ genIteObj[ iteRcdObj.id ] }
									hasValBoo={ hasValBoo }
									offValNum={ picRcdObj.mode === 'dynamic' ? ( iteRcdObj.weight ?? 1 ) : 0 } // What: Offset Value Number. Why: Dynamic value cells show effective weight, which is base weight plus boost. How: This passes the item's own weight under dynamic mode and 0 otherwise.
								/>{ /* What: Value Cells Component. Why: Every item shows its own at-generation/delta/after cells. How: This passes hasValBoo plus the raw generation/current values, offset by this item's own base weight under dynamic mode. */ }



								{ iteRcdObj.vacation ? ( // What: Vacation Status Check. Why: A vacationing item shows a plain "Inactive" label instead of the normal status chips. How: This renders the inactive span for a vacationing item, StaChiCom otherwise.


									<span
										className={ cssModObj.rowStaSpa }

										data-element-name-hook='logStaSpa'
									><span className={ cssModObj.vacNotSpa }>Inactive</span>{ /* What: Vacation Note Span Element. Why: A vacationing item has no chips to show. How: This renders the literal text "Inactive". */ }</span> // What: Row Status Span Element. Why: A vacationing item has no chips to show. How: This renders the plain "Inactive" label in the status column. Its data-element-name-hook is read by help mode.


								) : ( // What: Status Chip Branch. Why: A non-vacationing item shows its own status chip. How: This renders StaChiCom with iteFlaObj.


									<StaChiCom iteFlaObj={ iteFlaObj } /> // What: Status Chip Component. Why: Every other item shows its own status chips. How: This passes the item's own flags.


								) }


							</div>


						);


					})}


				</div>


			</ColDisCom>


		</div>


	);


}

// #endregion PicBloCom



type GlcProTyp = { groNamStr : string, onCloLogFun : () => void, staAppObj : StaAppTyp }; // What: Group-Log-Component Props Type. Why: A group's log panel covers that group's pickers and can be closed. How: This types GroLogCom's props.

// #region GroLogCom

/**
 * GroLogCom = Group Log Component
 *
 * @summary
 * The whole log panel for one group (or the Reminders section calling
 * through {@link RemLogCom} instead), opened inline beneath its own
 * header. Renders the panel header, the shared key/legend, ConSecCom's own
 * conditionals section, then one PicBloCom per picker in the group, in the
 * group's own saved picker order.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.groNamStr   - Group Name String: Which group this panel covers.
 * @param props.onCloLogFun - On Close Log Function: Called when the panel's
 *                            own close button is pressed.
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns This group's own full log panel.
 *
 * @example
 * ```tsx
 * GroLogCom({ groNamStr, onCloLogFun, staAppObj }) // => <GroLogCom />
 * ```
 *
*/

function GroLogCom ( { groNamStr, onCloLogFun, staAppObj } : GlcProTyp ) : React.JSX.Element {


	const dayKeyStr = isoDayFun(); // What: Day Key String. Why: The picker blocks below scope their pick-log lookups to today's own date key. How: This calls isoDayFun with no argument, defaulting to right now.
	const groPicArr = staAppObj.pickers.filter( ( picRcdObj ) => ( picRcdObj.group || PIC_NAM_OBJ.OTH_GRO_STR ) === groNamStr && !picRcdObj.hidden ); // What: Group Picker Array. Why: This panel only ever shows the pickers actually belonging to this exact group. How: This filters staAppObj's own pickers down to a matching (or defaulted) group, excluding a hidden one.
	const picOrdArr = ( staAppObj.pickerOrder && staAppObj.pickerOrder[ groNamStr ] ) || [];                                                          // What: Picker Order Array. Why: The sort below needs this group's own saved manual order, if any. How: This reads staAppObj's own pickerOrder entry for groNamStr, or an empty array when there is none.


	const sorPicArr = groPicArr.slice().sort( ( picOneObj, picTwoObj ) => { // What: Sorted Picker Array. Why: This panel renders pickers in the group's own saved order, not whatever order staAppObj.pickers happens to hold. How: This sorts a defensive copy of groPicArr by each picker's own position in picOrdArr.


		const ordOneNum = picOrdArr.indexOf( picOneObj.id ); // What: Order One Number. Why: The comparison below needs picOneObj's own position in picOrdArr. How: This reads picOrdArr's own indexOf for picOneObj's own ID.
		const ordTwoNum = picOrdArr.indexOf( picTwoObj.id ); // What: Order Two Number. Why: The comparison below needs picTwoObj's own position in picOrdArr. How: This reads picOrdArr's own indexOf for picTwoObj's own ID.



		return ( ordOneNum === -1 ? 1e6 : ordOneNum ) - ( ordTwoNum === -1 ? 1e6 : ordTwoNum ); // What: Order Comparison Return. Why: A picker with no saved position at all must sort after every ordered one. How: This treats a -1 (not found) as a huge fallback position before subtracting.


	} );



	const cheSupFun = ( picRcdObj : PicRcdTyp ) => { // What: Check Suppressed Function. Why: PicBloCom needs to know, per picker, whether a triggered conditional suppresses it today. How: This finds picRcdObj's own conditional (if any) and checks whether it is currently active and triggered.


		if ( !picRcdObj.conditionalId ) return false; // What: No Conditional Guard. Why: A picker with no attached conditional at all can never be suppressed. How: This returns false immediately when picRcdObj's own conditionalId is missing.



		const conRcdObj = staAppObj.conditionals.find( ( curConObj ) => curConObj.id === picRcdObj.conditionalId ); // What: Conditional Record Object. Why: The return below needs the real conditional record, not just its ID. How: This finds staAppObj's own conditional matching picRcdObj's own conditionalId.



		return CON_NAM_OBJ.supGatFun( conRcdObj ); // What: Suppressed Return. Why: The caller needs one combined answer. How: This calls CON_NAM_OBJ.supGatFun, which already tolerates a nullish conRcdObj on its own.


	};



	return (


		<div className={ cssModObj.logPanDiv }>{ /* What: Log Panel Div Element. Why: This is GroLogCom's own root element. How: This renders the panel header, the shared key/legend, and the conditionals/pickers body below. */ }


			<PanHeaCom
				icoKeyStr='logEle'
				kicTexStr={ `${ groNamStr } log · generated ${ genTimFun( staAppObj.today.generatedAt ) }` } // What: Kicker Text String. Why: The kicker names which group the panel covers and when its list was generated. How: This joins groNamStr, the word "log", and genTimFun's formatted generation time.

				onCloLogFun={ onCloLogFun }
			/>{ /* What: Panel Header Component. Why: The panel opens with a log glyph, its group's name and generation time, and its close button. How: This renders the shared panel header with the log glyph. */ }



			<div
				className={ cssModObj.logKeyDiv }

				data-element-name-hook='logKeyDiv'
			>{ /* What: Log Key Div Element. Why: The panel needs a one-time legend explaining every status chip's own meaning. How: This renders 5 icon/label pairs, one per possible status. Its data-element-name-hook is read by help mode. */ }


				<span className={ cssModObj.panKicSpa }>Key</span>{ /* What: Panel Kicker Span Element. Why: The legend needs its own small title. How: This renders the literal text "Key". */ }



				<span className={ cssModObj.keyIteSpa }>{ /* What: Key Items Span Element. Why: All 5 legend entries are grouped as one inline run. How: This renders one KeyEntCom per possible status chip. */ }


					<KeyEntCom
						icoKeyStr={ STA_TAB_OBJ.auto.icoStr }
						keyLabStr={ STA_TAB_OBJ.auto.labStr }
						staClaStr={ cssModObj.staIcoSpaAuto }
						stoWidNum={ STA_TAB_OBJ.auto.widNum }
					/>{ /* What: Key Entry Component. Why: The legend needs an entry explaining the auto-picked chip. How: This renders the chip's glyph and its bold label. */ }



					<KeyEntCom
						icoKeyStr={ STA_TAB_OBJ.push.icoStr }
						keyLabStr={ STA_TAB_OBJ.push.labStr }
						staClaStr={ cssModObj.staIcoSpaPush }
						stoWidNum={ STA_TAB_OBJ.push.widNum }
					/>{ /* What: Key Entry Component. Why: The legend needs an entry explaining the pushed chip. How: This renders the chip's glyph and its bold label. */ }



					<KeyEntCom
						icoKeyStr={ STA_TAB_OBJ.roll.icoStr }
						keyLabStr={ STA_TAB_OBJ.roll.labStr }
						staClaStr={ cssModObj.staIcoSpaRoll }
						stoWidNum={ STA_TAB_OBJ.roll.widNum }
					/>{ /* What: Key Entry Component. Why: The legend needs an entry explaining the rolled off chip. How: This renders the chip's glyph and its bold label. */ }



					<KeyEntCom
						icoKeyStr={ STA_TAB_OBJ.skip.icoStr }
						keyLabStr={ STA_TAB_OBJ.skip.labStr }
						staClaStr={ cssModObj.staIcoSpaSkip }
						stoWidNum={ STA_TAB_OBJ.skip.widNum }
					/>{ /* What: Key Entry Component. Why: The legend needs an entry explaining the skipped chip. How: This renders the chip's glyph and its bold label. */ }



					<KeyEntCom
						icoKeyStr={ STA_TAB_OBJ.done.icoStr }
						keyLabStr={ STA_TAB_OBJ.done.labStr }
						staClaStr={ cssModObj.staIcoSpaDone }
						stoWidNum={ STA_TAB_OBJ.done.widNum }
					/>{ /* What: Key Entry Component. Why: The legend needs an entry explaining the completed chip. How: This renders the chip's glyph and its bold label. */ }


				</span>


			</div>



			<div className={ cssModObj.logBodDiv }>{ /* What: Log Body Div Element. Why: This groups the conditionals section with every picker block below it. How: This renders ConSecCom followed by one PicBloCom per sorPicArr entry. */ }


				<ConSecCom
					picGroArr={ sorPicArr }
					staAppObj={ staAppObj }
				/>{ /* What: Conditional Section Component. Why: This group's own attached conditionals (if any) render above its pickers. How: This passes staAppObj and the sorted picker array straight through. */ }



				{ sorPicArr.map( ( picRcdObj ) => ( // What: Picker Block Map Callback. Why: One block is needed per picker in sorPicArr. How: This renders PicBloCom for each, passing whether cheSupFun finds it suppressed today.


					<PicBloCom
						key={ picRcdObj.id }

						dayKeyStr={ dayKeyStr }
						isaSupBoo={ cheSupFun( picRcdObj ) }
						picRcdObj={ picRcdObj }
						staAppObj={ staAppObj }
					/> // What: Picker Block Component. Why: This renders one picker's own full log block for today. How: This is keyed by picRcdObj's own ID, passed staAppObj, picRcdObj, dayKeyStr, and cheSupFun's own suppressed check.


				))}


			</div>


		</div>


	);


}

// #endregion GroLogCom



type LccProTyp = { onTogLogFun : () => void, open : boolean }; // What: Log-Chip-Component Props Type. Why: The log chip opens and closes a section's log panel. How: This types LogChiCom's props.

// #region LogChiCom

/**
 * LogChiCom = Log Chip Component
 *
 * @summary
 * The small "Log" chip shown on a group header (and the Reminders
 * header) that opens/closes that section's own log panel below it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.onTogLogFun - On Toggle Log Function: Called when the chip is
 *                            clicked; the caller owns actually toggling its
 *                            own log panel open state.
 * @param props.open        - Open: Whether this section's own log panel is
 *                            currently open; drives the chip's own
 *                            aria-pressed state, which its styling keys off.
 *
 * @returns This component's own single rendered button.
 *
 * @example
 * ```tsx
 * LogChiCom({ onTogLogFun, open }) // => <LogChiCom />
 * ```
 *
*/

function LogChiCom ( { onTogLogFun, open } : LccProTyp ) : React.JSX.Element {


	return (


		<button
			className={ cssModObj.logChiBut }

			data-element-name-hook='logChiBut'

			type='button'

			aria-label={ open ? 'Hide day log' : 'Show day log' } // What: Chip Label Pick. Why: The screen reader label names the action the chip will take. How: This says "Hide" while open and "Show" otherwise.
			aria-pressed={ open }

			onClick={ ( cliEveObj ) => { // What: On Click. Why: A click on the chip must not reach any click handler on an ancestor element. How: This stops the click from bubbling, then toggles the panel.


				cliEveObj.stopPropagation(); // What: Header Click Isolation. Why: The chip's click is handled here alone. How: This stops the click from bubbling to its ancestors.

				onTogLogFun(); // What: Log Toggle Call. Why: The caller owns the panel's open state. How: This calls onTogLogFun.


			} }
		>{ /* What: Log Chip Button Element. Why: This is LogChiCom's own single rendered element. How: This shows open through its aria-pressed state, which its styling keys off, and toggles the panel without the click reaching an ancestor. Its data-element-name-hook is read by help mode and the test suites. */ }


			<IcoSetCom
				className={ cssModObj.chiIcoSvg }

				icoKeyStr='logEle'
			/>{ /* What: Icon Set Component. Why: The chip needs a small recognizable log glyph next to its own label. How: This renders IcoSetCom's own `log` shape. */ }



			{ ' Log' }{ /* What: Chip Label Text. Why: The chip needs a plain visible label alongside its own icon. How: This renders the literal text " Log". */ }


		</button>


	);


}

// #endregion LogChiCom



type RlcProTyp = { onCloLogFun : () => void, staAppObj : StaAppTyp }; // What: Reminders-Log-Component Props Type. Why: The reminders' log panel covers the non-hidden reminders and can be closed. How: This types RemLogCom's props.

// #region RemLogCom

/**
 * RemLogCom = Reminders Log Component
 *
 * @summary
 * The Reminders section's own log panel, listing every non-hidden
 * task/reminder with its own current status ("Done"/"Due today"/"Skipped"/
 * not yet due) and, for a not-yet-due one, a short relative due label.
 * Pinned to the last generation's own anchor date (parDatFun),
 * not live "now", so its statuses match that snapshot.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.onCloLogFun - On Close Log Function: Called when the panel's
 *                            own close button is pressed.
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns This panel's own full reminders log.
 *
 * @example
 * ```tsx
 * RemLogCom({ onCloLogFun, staAppObj }) // => <RemLogCom />
 * ```
 *
*/

function RemLogCom ( { onCloLogFun, staAppObj } : RlcProTyp ) : React.JSX.Element {


	const hasMouBoo = useHasMouFun(); // What: Has Mounted Boolean. Why: A done or skipped status that turns up after the log opened eases in. How: This reads whether the log has mounted.



	// #region Reminder Task Sets

	const ancDatObj = parDatFun( staAppObj.today && staAppObj.today.generatedAt );                                     // What: Anchor Date Object. Why: Every lookup below must use the anchor date frozen at the last generation, not live "now". How: This calls parDatFun with staAppObj's own today.generatedAt, if any.
	const dayKeyStr = isoDayFun( ancDatObj );                                                                          // What: Day Key String. Why: The skipped-lookup below needs a plain date key to match against, scoped to ancDatObj rather than live "now". How: This calls isoDayFun with ancDatObj.
	const tasLisArr = staAppObj.tasks.filter( ( curTasObj ) => !curTasObj.hidden );                                    // What: Task List Array. Why: A hidden task/reminder never belongs in this log at all. How: This filters staAppObj's own tasks down to the non-hidden ones.
	const visTasArr = TAS_NAM_OBJ.visTodFun( staAppObj.tasks, staAppObj.reminderOpts, staAppObj.holidays, ancDatObj ); // What: Visible Task Array. Why: The status below needs to know which tasks are actually due today. How: This calls TAS_NAM_OBJ.visTodFun with staAppObj's own tasks/reminderOpts/holidays and ancDatObj.
	const visIdeSet = new Set( visTasArr.map( ( curTasObj ) => curTasObj.id ) );                                       // What: Visible Identifier Set. Why: The status below needs a fast membership check, not a repeated array scan. How: This maps visTasArr down to just its own IDs.

	const skiIdeSet = new Set( // What: Skipped Identifier Set. Why: The status below needs to know which tasks were manually skipped specifically today. How: This filters staAppObj's own reminderSkipLog down to today's own rows, then maps to their own taskId.


		staAppObj.reminderSkipLog // What: Skip Log Source. Why: Every manual skip ever recorded is a candidate. How: This reads the skip log.
			.filter( ( logRowObj ) => isoDayFun( new Date( logRowObj.skippedAt ) ) === dayKeyStr ) // What: Today Skip Filter. Why: Only a skip made on the anchor day counts. How: This keeps rows whose own skippedAt falls on dayKeyStr.
			.map( ( logRowObj ) => logRowObj.taskId )                                              // What: Task ID Map. Why: The set only needs the skipped task IDs. How: This maps each row to its own taskId.


	);

	// #endregion Reminder Task Sets



	const remRowArr = tasLisArr.map( ( curTasObj ) => { // What: Reminder Row Array. Why: One display row is needed per task/reminder in tasLisArr. How: This computes each row's own status and (once not-yet-due) its own due label before returning its shape below.


		const tasDonBoo = TAS_NAM_OBJ.isaDonFun( curTasObj, ancDatObj ); // What: Task Done Boolean. Why: A done task always outranks every other status below. How: This calls TAS_NAM_OBJ.isaDonFun for curTasObj/ancDatObj.

		let rowStaStr = 'notdue'; // What: Row Status String And Fallthrough. Why: Every task starts as not-yet-due until one of the checks below says otherwise. How: This is overwritten by whichever of the 3 checks below matches first.


		if ( tasDonBoo ) rowStaStr = 'done'; // What: Done Status Check. Why: Done always wins over every other status. How: This sets rowStaStr to 'done' once tasDonBoo is true.

		else if ( skiIdeSet.has( curTasObj.id ) ) rowStaStr = 'skip'; // What: Skip Status Check. Why: A manually-skipped task (that wasn't also done) is its own distinct status. How: This sets rowStaStr to 'skip' once curTasObj's own ID is in skiIdeSet.

		else if ( visIdeSet.has( curTasObj.id ) ) rowStaStr = 'due'; // What: Due Status Check. Why: A currently-visible task (neither done nor skipped) is due today. How: This sets rowStaStr to 'due' once curTasObj's own ID is in visIdeSet.



		let dueLabStr = null; // What: Due Label String And Fallthrough. Why: Only a genuinely not-yet-due task ever gets a relative due label at all. How: This stays null unless the guard below overwrites it.


		if ( rowStaStr === 'notdue' ) { // What: Not Due Guard. Why: A relative due label only makes sense for a task that is neither done, skipped, nor due today. How: This computes and assigns dueLabStr only while rowStaStr is still 'notdue'.


			const nexDatObj = TAS_NAM_OBJ.nexEliFun( curTasObj, staAppObj.reminderOpts, staAppObj.holidays, ancDatObj, true ); // What: Next Date Object. Why: This is the raw next-occurrence Date forDueFun below needs, honoring an active manual skip so the label reflects when the reminder actually reappears. How: This calls TAS_NAM_OBJ.nexEliFun with resSkiBoo set true.


			dueLabStr = forDueFun( nexDatObj, dayKeyStr ); // What: Due Label String Assign. Why: The row below needs the final short relative label, not the raw Date. How: This calls forDueFun with nexDatObj and dayKeyStr.


		}



		return { // What: Reminder Row Return. Why: The render below destructures exactly these 4 fields per row. How: This bundles curTasObj with its own status, due label, and schedule summary.


			dueLabStr : dueLabStr,                         // What: Due Label String. Why: A not-yet-due row shows when it next appears. How: This is the forDueFun label, or null.
			rowStaStr : rowStaStr,                         // What: Row Status String. Why: The row's own status decides its pill and class. How: This is one of done, due, skip, or notdue.
			tasRcdObj : curTasObj,                         // What: Task Record Object. Why: The row renders the task's own name and ID. How: This is curTasObj itself.
			wheSumStr : TAS_NAM_OBJ.sumTasFun( curTasObj ) // What: When Summary String. Why: Every row shows its own schedule in words. How: This calls TAS_NAM_OBJ.sumTasFun for curTasObj.


		};


	} );



	// #region Status Sorting

	const staRanObj : Record< string, number > = { done : 0, due : 1, notdue : 3, skip : 2 }; // What: Status Rank Object. Why: The sort below needs a numeric priority per status to order the rows sensibly. How: This is indexed just below by each row's own rowStaStr.


	remRowArr.sort( ( rowOneObj, rowTwoObj ) => ( staRanObj[ rowOneObj.rowStaStr ] - staRanObj[ rowTwoObj.rowStaStr ] ) || ( rowOneObj.tasRcdObj.name < rowTwoObj.tasRcdObj.name ? -1 : 1 ) ); // What: Reminder Row Sort Call. Why: Rows should group by status first, then alphabetically within a status. How: This sorts remRowArr by staRanObj's own rank difference, falling back to a plain name comparison when ranks tie.

	// #endregion Status Sorting



	return (


		<div className={ cssModObj.logPanDiv }>{ /* What: Log Panel Div Element. Why: This is RemLogCom's own root element. How: This renders the panel header plus the reminder rows body below. */ }


			<PanHeaCom
				icoKeyStr='clcEle'
				kicTexStr={ `Reminders log · ${ ancDatObj.toLocaleDateString( 'en-US', { day : 'numeric', month : 'short', weekday : 'short' } ) }` } // What: Kicker Text String. Why: The kicker names which day this snapshot covers. How: This joins "Reminders log" with ancDatObj formatted as e.g. "Wed, Jun 12".

				onCloLogFun={ onCloLogFun }
			/>{ /* What: Panel Header Component. Why: The panel opens with a clock glyph, the day it covers, and its close button. How: This renders the shared panel header with the clock glyph. */ }



			<div className={` ${ cssModObj.logBodDiv }   ${ cssModObj.logBodDivRem } `}>{ /* What: Log Body Div Element. Why: The reminders table sits inset under the panel header. How: This renders the header row plus one row per remRowArr entry below, padded more evenly by its logBodDivRem modifier class. */ }


				<div className={ cssModObj.remHeaDiv }>{ /* What: Reminders Header Div Element. Why: This table needs its own 3-column header row. How: This renders the 3 column-header spans. */ }


					<span data-element-name-hook='remNamSpa'>Reminder</span>{ /* What: Reminder Header Span Element. Why: This labels the name column. How: This renders the literal text "Reminder". Its data-element-name-hook is read by help mode. */ }

					<span
						className={ cssModObj.heaWheSpa }

						data-element-name-hook='remWheSpa'
					>When</span>{ /* What: Header When Span Element. Why: This labels the schedule column. How: This renders the literal text "When". Its data-element-name-hook is read by help mode. */ }

					<span
						className={ cssModObj.heaStaSpa }

						data-element-name-hook='remStaSpa'
					>Status</span>{ /* What: Header Status Span Element. Why: This labels the status column. How: This renders the literal text "Status". Its data-element-name-hook is read by help mode. */ }


				</div>

				{ remRowArr.length === 0 && <div className={ cssModObj.logEmpDiv }>No reminders yet.</div> }{ /* What: Empty Reminders Visibility Check. Why: No non-hidden tasks at all needs an explanatory row instead of an empty table. How: This renders only while remRowArr's own length is 0. */ }



				{ remRowArr.map( ( { dueLabStr, rowStaStr, tasRcdObj, wheSumStr } ) => ( // What: Reminder Row Map Callback. Why: One row is needed per remRowArr entry. How: This destructures each row and renders its own name/when/status cells.


					<div
						key={ tasRcdObj.id }

						className={ cssModObj.remRowDiv }

						data-row-done-active={ rowStaStr === 'done' || undefined } // What: Row Done Active Attribute. Why: A done reminder's row reads green. How: This sets the presence-only attribute while rowStaStr is 'done'.
						data-row-due-active={ rowStaStr === 'due' || undefined } // What: Row Due Active Attribute. Why: A reminder due today reads in the accent. How: This sets the presence-only attribute while rowStaStr is 'due'.
						data-row-upcoming-active={ rowStaStr === 'notdue' || undefined } // What: Row Upcoming Active Attribute. Why: A reminder not due yet reads quieter. How: This sets the presence-only attribute while rowStaStr is 'notdue'.
					>{ /* What: Reminders Row Div Element. Why: This is one task/reminder's own full row. How: This marks itself with data-row-done-active, data-row-due-active, or data-row-upcoming-active from rowStaStr. */ }


						<InfTipCom
							className={ cssModObj.remNamSpa }

							data-element-name-hook='remNamSpa'

							labTexStr={ tasRcdObj.name }
							trnOnlBoo
						>{ tasRcdObj.name }</InfTipCom>{ /* What: Info Tip Component. Why: A long reminder name can truncate in a narrow layout. How: This renders tasRcdObj's own name as a truncation-revealing InfTipCom. Its data-element-name-hook is read by help mode. */ }



						<span
							className={ cssModObj.remWheSpa }

							data-element-name-hook='remWheSpa'
						>{ wheSumStr }</span>{ /* What: Reminder When Span Element. Why: Every row shows its own plain schedule summary. How: This renders wheSumStr directly. Its data-element-name-hook is read by help mode. */ }



						<span
							className={ cssModObj.remStaSpa }

							data-element-name-hook='remStaSpa'
						>{ /* What: Reminder Status Span Element. Why: The last column shows this row's own current status, differently per rowStaStr. How: This renders one of 4 status variants below, matched on rowStaStr. Its data-element-name-hook is read by help mode. */ }


							{ rowStaStr === 'done' && ( // What: Done Status Visibility Check. Why: A done row shows its own check icon plus a "Done" pill. How: This renders only while rowStaStr is 'done'.


								<StaPilCom
									hasMouBoo={ hasMouBoo }
									icoClaStr={ cssModObj.staIcoSpaDone }
									icoKeyStr={ STA_TAB_OBJ.done.icoStr }
									pilClaStr={ cssModObj.staPilSpaDone }
									pilTexStr='Done'
									stoWidNum={ STA_TAB_OBJ.done.widNum }
								/> // What: Status Pill Component. Why: A done row's own status pairs a check glyph with a "Done" pill. How: This renders the shared glyph and pill with the done tints.


							) }



							{ rowStaStr === 'due' && ( // What: Due Status Visibility Check. Why: A due-today row shows a plain "Due today" pill. How: This renders only while rowStaStr is 'due'.


								<ArrSpaCom
									arrClaStr={ cssModObj.staPilSpaArrive }
									claNamStr={` ${ cssModObj.staPilSpa }   ${ cssModObj.staPilSpaDue } `}
									hasMouBoo={ hasMouBoo }
								>Due today</ArrSpaCom> // What: Arrival Span Component. Why: A row unchecked with its log open should ease back to "Due today" rather than swap at once. How: This renders the pill, tinted in the soft accent by its due modifier, and fades it in when it arrives after the log opened.


							) }



							{ rowStaStr === 'skip' && ( // What: Skip Status Visibility Check. Why: A skipped row shows its own x icon plus a "Skipped" pill. How: This renders only while rowStaStr is 'skip'.


								<StaPilCom
									hasMouBoo={ hasMouBoo }
									icoClaStr={ cssModObj.staIcoSpaSkip }
									icoKeyStr={ STA_TAB_OBJ.skip.icoStr }
									pilClaStr={ cssModObj.staPilSpaSkipped }
									pilTexStr='Skipped'
									stoWidNum={ STA_TAB_OBJ.skip.widNum }
								/> // What: Status Pill Component. Why: A skipped row's own status pairs an x glyph with a "Skipped" pill. How: This renders the shared glyph and pill with the skipped tints.


							) }



							{ rowStaStr === 'notdue' && <span className={ cssModObj.notDueSpa }>{ dueLabStr }</span> }{ /* What: Not Due Status Visibility Check. Why: A not-yet-due row shows its own relative due label instead of a pill. How: This renders only while rowStaStr is 'notdue'. */ }


						</span>


					</div>


				))}


			</div>


		</div>


	);


}

// #endregion RemLogCom

// #endregion Components



// #region Exports

export { GroLogCom, LogChiCom, RemLogCom }; // What: Named Exports. Why: These three components are the Day Log's public components. How: This exports the three components by name.

// #endregion Exports


