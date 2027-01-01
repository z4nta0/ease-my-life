


// #region Imports

import { CAD_NAM_OBJ } from '../core/cadence.ts';  // What: Cadence Namespace Object. Why: The history simulation skips a picker on a weekday it isn't scheduled for. How: This reads isaDayFun from it.
import { dayAgoFun   } from '../utils/date.ts';    // What: Day Ago Function. Why: Each simulated day needs its own real date counted back from today. How: This is called with the simulated day's offset.
import { HOL_NAM_OBJ } from '../core/holidays.ts'; // What: Holidays Namespace Object. Why: The clean state needs the canonical empty holidays shape. How: This is called (defStaFun) by buiCleFun below.
import { isoDayFun   } from '../utils/date.ts';    // What: ISO Day Function. Why: Dates are stored and compared as local-calendar YYYY-MM-DD keys. How: This formats a Date (or now) as that key.
import { PIC_NAM_OBJ } from '../core/pickers.ts';  // What: Pickers Namespace Object. Why: The Ease Down history simulation starts each item at the shared full-charge ceiling when its picker has no threshold of its own. How: This calls PIC_NAM_OBJ.thrValFun, which falls back to the shared full-charge ceiling.
import { TAS_NAM_OBJ } from '../core/tasks.ts';    // What: Tasks Namespace Object. Why: The clean state needs the reminders engine's own default options shape. How: This is called (defOptFun) by buiCleFun below.


import type { IteRcdTyp } from '../core/data-model.ts'; // What: Item Record Type. Why: The history simulation draws picks from items. How: This types every item parameter.
import type { OnbStaTyp } from '../core/data-model.ts'; // What: Onboarding State Type. Why: A fresh state carries only part of onboarding. How: This types CleStaTyp's narrowed onboarding.
import type { PclOutTyp } from '../core/data-model.ts'; // What: Pick-Log Outcome Type. Why: A simulated pick can be rejected or skipped. How: This types logPicFun's outcome.
import type { PclRowTyp } from '../core/data-model.ts'; // What: Pick-Log Row Type. Why: The simulation produces pick-log rows. How: This types picLogFun's history.
import type { PclSouTyp } from '../core/data-model.ts'; // What: Pick-Log Source Type. Why: A simulated pick records how it was made. How: This types logPicFun's source.
import type { PicRcdTyp } from '../core/data-model.ts'; // What: Picker Record Type. Why: The simulation generates history for the pickers it is given. How: This types every picker parameter.
import type { StaAppTyp } from '../core/data-model.ts'; // What: State App Type. Why: buiCleFun builds the whole clean state. How: This types CleStaTyp's base.

// #endregion Imports



/**
 * seed.ts = Seed Data And Canonical Types
 *
 * @summary
 * Canonical data-model documentation, the clean state a fresh install
 * starts from (buiCleFun), the picker modes (MOD_DEF_OBJ), and the
 * pick-history simulation the onboarding stats generator script reuses
 * (picLogFun). This comment is the closest thing this app has to a schema
 * doc: read it before touching buiCleFun or MOD_DEF_OBJ.
 *
 * Data model (the main fields):
 *   item:   { id, name, pickerId, weight, value, vacation, picks,
 *             lastPicked, easeMin?, easeMax? }
 *   picker: { id, group, name, mode, easeMin, easeMax, threshold }
 *           A picker owns its items: its pool is every item whose own
 *           pickerId matches the picker's own ID. group is a label
 *           that clusters pickers on Today; name is UI display only.
 *           mode is one of 'random', 'weighted', 'dynamic', 'ease-up',
 *           or 'ease-down'.
 *   today:  { entries: [{ pickerId, itemId, done, skipped }], generatedAt }
 *
 * value is the per-item drift state used by the dynamic, ease-up, and
 * ease-down modes:
 *   - dynamic: value adds to the base weight (effective = weight +
 *     value); a picked item resets its own value back to 0.
 *   - ease-up: value grows from 0 by a random amount between easeMin
 *     and easeMax each tick it's missed. An item becomes eligible once
 *     its own value reaches threshold, then resets to 0 once picked.
 *   - ease-down: value is the currently-active item's own charge. It
 *     starts at threshold (100), and on each run the active item's
 *     own value is reduced by a random amount between easeMin and
 *     easeMax. Once it reaches 0 or below, it auto-recharges to full
 *     and releases; a new item is then chosen by a system-managed
 *     weight (a fairness counter): the picked item's own weight resets
 *     to 0 (barring it from the very next pick), while every other
 *     item's own weight goes up by 1, so long-ignored items rise and
 *     picks stay fair over time.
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

const DAY_PRE_STR = 'dayoff_';  // What: Day Prefix String. Why: A day-off card's stand-in ID must be minted and recognized the same way. How: This opens every day-off stand-in ID.
const DEF_ANI_STR = 'reel';     // What: Default Animation String. Why: The pick reveal needs one default style wherever none is saved. How: This is the pickAnim value read as that fallback.
const DEF_CEL_STR = 'confetti'; // What: Default Celebration String. Why: The completion celebration needs one default style for a new user and wherever none is saved. How: This is the completionStyle value read as that fallback.
const DEF_MOD_STR = 'auto';     // What: Default Mode String. Why: The Daily Generator's mode needs one default, automatic, wherever a mode isn't set. How: This is the mode key read as that fallback.
const DEF_PLA_STR = 'bottom';   // What: Default Placement String. Why: The tab bar needs one default placement wherever none is saved. How: This is the tabPlacement value read as that fallback.
const DEF_RUN_STR = '04:00';    // What: Default Run String. Why: The Daily Generator's auto-run time needs one default, 4:00am, wherever a run time isn't set. How: This is that time as a 24-hour "HH:MM" string.
const DEF_THE_STR = 'ink';      // What: Default Theme String. Why: The app needs one default theme wherever none is saved. How: This is the theme key read as that fallback.
const DON_RAT_NUM = 0.82;       // What: Done Rate Number. Why: Both history simulations complete a pick this often, so their streaks and charts look used. How: This is the chance a simulated pick is marked done.


// #region MOD_DEF_OBJ

/**
 * MOD_DEF_OBJ = Mode Definition Object
 *
 * @summary
 * Every mode entry below shares one shape, read wherever a picker's mode needs
 * a label or an explanation, and none of them repeat these fields' own
 * boilerplate comments on their own lines (see the "Repeated-shape object
 * literals" comment exception in CLAUDE.md):
 *
 * - `hinArr` (Array): Hint Array, the mode's user-facing copy as 2
 *   paragraphs, a ruleset paragraph followed by an explanation paragraph.
 *
 * - `labStr` (String): Label String, the mode's user-facing display name.
 *
 * The entries keep their authored order rather than an alphabetical one: the
 * picker and conditional editors render one option per mode through
 * Object.entries, so this order is the order those options appear in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const MOD_DEF_OBJ : Record< string, { hinArr : string[], labStr : string } > = { // What: Mode Definition Object. Why: A mode's display label and explanatory hint text are kept in this one shared table rather than repeated where they are shown. How: This maps each of pickers.ts's own 5 selection-algorithm keys to its own { labStr, hinArr } pair.


	'random' : { // What: Random Mode Entry. Why: This documents the random selection algorithm for the user. How: This pairs a display label with a 2-paragraph hint (ruleset, then explanation).


		labStr : 'Truly Random',

		hinArr : [


			'Ruleset: This picker’s ruleset makes it so that all of its items have an equally likely chance of being picked.',

			'Explanation: This is a good choice for being truly random, but it also has some drawbacks. For example, it can pick the exact same item multiple times in a row, or an item can go a long time without being picked.'


		]


	},

	'weighted' : { // What: Weighted Mode Entry. Why: This documents the weighted selection algorithm for the user. How: This pairs a display label with a 2-paragraph hint (ruleset, then explanation).


		labStr : 'Weighted',

		hinArr : [


			'Ruleset: This picker’s ruleset uses adjustable, weighted per-item values that can make an item more (or less) likely to be picked.',

			'Explanation: This is a good choice for mitigating some of the Truly Random drawbacks by tuning individual items’ % chance to make them more (or less) likely to be picked. For example, it can still pick the exact same item multiple times in a row, or an item can go a long time without being picked, although it is less likely to do so.'


		]


	},

	'dynamic' : { // What: Dynamic Mode Entry. Why: This documents the dynamic weighted selection algorithm for the user. How: This pairs a display label with a 2-paragraph hint (ruleset, then explanation).


		labStr : 'Dynamic Weighted',

		hinArr : [


			'Ruleset: This picker’s ruleset is exactly the same as the Weighted picker, but it also adds a second per-item value that increments the weighted value every time an item is not picked and then resets its value every time that it is.',

			'Explanation: This is a good choice for mitigating almost all of the Truly Random drawbacks by tuning individual items’ % chance to make them more (or less) likely to be picked. Furthermore, its dynamic per-item value makes an item increasingly likely to be picked each time it isn’t, and resets once it is. For example, it can still pick the exact same item multiple times in a row, or an item can go a long time without being picked, although it is much less likely to do so.'


		]


	},

	'ease-up' : { // What: Ease Up Mode Entry. Why: This documents the ease-up selection algorithm for the user. How: This pairs a display label with a 2-paragraph hint (ruleset, then explanation).


		labStr : 'Ease Up',

		hinArr : [


			'Ruleset: This picker’s ruleset makes it so that all items are ineligible to be picked until their individual values reach 100, at which point they are put into a list of eligible items to be picked. Said values will start at 0 and are incremented every cycle by a fixed amount, picked at random for each item from a user-defined range.',

			'Explanation: This is a good choice for ensuring that picker items can only be picked once every N days and can never be picked multiple times in a row. For example, an item can only be picked at most once a week and must be picked at least once every two weeks.'


		]


	},

	'ease-down' : { // What: Ease Down Mode Entry. Why: This documents the ease-down selection algorithm for the user. How: This pairs a display label with a 2-paragraph hint (ruleset, then explanation).


		labStr : 'Ease Down',

		hinArr : [


			'Ruleset: This picker’s ruleset is the opposite of the Ease Up picker. It makes it so that all items are eligible to be picked, and once an item is picked, it will stay picked until its value reaches 0, at which point a new item is picked. Said value will start at 100 and is decremented every cycle by a fixed amount, picked at random for each item from a user-defined range.',

			'Explanation: This is a good choice for ensuring that an item stays picked for at least N days and then is not picked again for at least one cycle afterwards. For example, it must remain picked for at least a week and must not remain picked for more than two weeks.'


		]


	}


};

// #endregion MOD_DEF_OBJ



const PAG_NAM_STR = 'Page Tours';  // What: Page-Tours Name String. Why: The Page Tours block shows this name until the user renames it. How: This is read wherever that default name is needed.
const PAG_SEN_STR = '__pageTours'; // What: Page-Tours Sentinel String. Why: The Page Tours block takes a slot in the saved group order under a key no real group can have. How: This is that persisted key.
const REM_SEN_STR = '__reminders'; // What: Reminders Sentinel String. Why: The Reminders block takes a slot in the saved group order under a key no real group can have. How: This is that persisted key.

// #endregion Constants



// #region Helpers

type CleStaTyp = Omit< StaAppTyp, 'groupOrder' | 'onboarding' | 'pickerOrder' | 'ui' | 'v' > & { onboarding : Pick< OnbStaTyp, 'dismissed' | 'welcomed' > }; // What: Clean State Type. Why: A fresh state still lacks the group and picker orders, the UI settings, the schema version, and the rest of onboarding, which migStaFun fills in. How: This is the full app state without those four fields, and with onboarding narrowed to the two flags a new user needs.

// #region buiCleFun

/**
 * buiCleFun = Build Clean Function
 *
 * @summary
 * Builds the canonical clean state: what a brand-new user sees, no pickers, no
 * items, no reminders, and every app setting at its own default. It leaves a
 * few fields for migStaFun to fill in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The clean app state, before migStaFun completes it.
 *
 * @example
 * ```ts
 * buiCleFun() // => full clean app state object
 * ```
 *
*/

function buiCleFun () : CleStaTyp {


	return { // What: Clean State Return. Why: This is the canonical empty app state, minus the fields migStaFun fills in. How: This builds each field the clean state carries to its own empty or default value.


		conditionalLog  : [],                                                          // What: Conditional Log. Why: A brand-new user has no conditional trigger history at all. How: This is an empty array.
		conditionals    : [],                                                          // What: Conditionals. Why: A brand-new user has no conditionals at all. How: This is an empty array.
		daily           : { mode : DEF_MOD_STR, pickerIds : [], runTime : DEF_RUN_STR }, // What: Daily. Why: The Daily Generator needs a valid, empty configuration to start from. How: This is an empty pickerIds list paired with the app's own default runTime/mode.
		holidays        : HOL_NAM_OBJ.defStaFun(),                                     // What: Holidays. Why: A brand-new user still needs a real, canonical holidays-state shape. How: This calls HOL_NAM_OBJ's own defStaFun.
		items           : [],                                                          // What: Items. Why: A brand-new user has no items at all. How: This is an empty array.
		onboarding      : { dismissed : false, welcomed : false },                     // What: Onboarding. Why: A brand-new user must actually see onboarding (the welcome modal, tour, and checklist). How: This marks onboarding as neither welcomed nor dismissed.
		pickers         : [],                                                          // What: Pickers. Why: A brand-new user has no pickers at all. How: This is an empty array.
		pickLog         : [],                                                          // What: Pick Log. Why: A brand-new user has no pick history at all. How: This is an empty array.
		reminderLog     : [],                                                          // What: Reminder Log. Why: A brand-new user has no reminder completion history at all. How: This is an empty array.
		reminderOpts    : TAS_NAM_OBJ.defOptFun(),                                     // What: Reminder Opts. Why: A brand-new user still needs a full, valid reminder-options object. How: This calls TAS_NAM_OBJ's own defOptFun.
		reminderSkipLog : [],                                                          // What: Reminder Skip Log. Why: A brand-new user has no reminder skip history at all. How: This is an empty array.
		streak          : 0,                                                           // What: Streak. Why: A brand-new user has no streak yet. How: This is a fixed literal 0.
		tasks           : [],                                                          // What: Tasks. Why: A brand-new user has no reminders at all. How: This is an empty array.
		today           : { entries : [], generatedAt : null, streakClaimed : false }, // What: Today. Why: A brand-new user still needs a valid Today, just an entirely empty one. How: This is an empty entry list with no generation yet.
		vacationLog     : [],                                                          // What: Vacation Log. Why: A brand-new user has no inactive-state history at all. How: This is an empty array.

		appearance : { autoSystem : false, completionStyle : DEF_CEL_STR, customDark : null, customLight : null, pickAnim : DEF_ANI_STR, tabPlacement : DEF_PLA_STR, theme : DEF_THE_STR } // What: Appearance. Why: A brand-new user still needs a full, valid appearance settings object. How: This is the app's own default theme/animation/placement settings.


	};


}

// #endregion buiCleFun



// #region modLabFun

/**
 * modLabFun = Mode Label Function
 *
 * @summary
 * Resolves the display label of a picker or conditional mode, the same one
 * its mode radios show. An unknown mode reads as its raw key.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param modKeyStr - Mode Key String: The mode key to label.
 *
 * @returns The mode's display label, or the raw key when it has none.
 *
 * @example
 * ```ts
 * modLabFun('ease-up') // => 'Ease Up'
 * ```
 *
*/

const modLabFun = ( modKeyStr : string ) : string => ( MOD_DEF_OBJ[ modKeyStr ] || {} ).labStr || modKeyStr; // What: Mode Label Function. Why: See the doc comment just above. How: This reads MOD_DEF_OBJ's own label for modKeyStr, falling back to the raw key for an unknown one.

// #endregion modLabFun



// #region picWeiFun

/**
 * picWeiFun = Pick Weighted Function
 *
 * @summary
 * Picks one random item from a pool, weighted by each item's own
 * weight field (falling back to 1 for an item with no weight at all).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param itePooArr - Item Pool Array: The pool of items to pick from.
 *
 * @returns The chosen item.
 *
 * @example
 * ```ts
 * picWeiFun(itePooArr) // => chosen item object
 * ```
 *
*/

function picWeiFun ( itePooArr : IteRcdTyp[] ) : IteRcdTyp {


	const totWeiNum = itePooArr.reduce( ( sumWeiNum, curIteObj ) => sumWeiNum + ( curIteObj.weight || 1 ), 0 ); // What: Total Weight Number. Why: The random draw below needs the combined weight of the whole pool to scale against. How: This sums every item's own weight, defaulting a missing weight to 1.

	let rmnWeiNum = Math.random() * totWeiNum; // What: Remaining Weight Number. Why: The loop below needs a running countdown to know which item the random draw landed on. How: This starts at a random point somewhere within the total weight.


	for ( const curIteObj of itePooArr ) { // What: Weighted Draw Loop. Why: The pool's items must be walked in order, subtracting each one's weight, until the running countdown crosses zero. How: This iterates itePooArr, returning the first item whose own weight subtraction brings rmnWeiNum to zero or below.


		rmnWeiNum -= ( curIteObj.weight || 1 ); // What: Remaining Weight Subtraction. Why: This item's own share of the total must be removed from the running countdown before checking whether it was the one drawn. How: This subtracts curIteObj's own weight (or 1, if missing) from rmnWeiNum.



		if ( rmnWeiNum <= 0 ) return curIteObj; // What: Draw Hit Guard. Why: Once the countdown crosses zero, this is the item the weighted draw landed on. How: This returns curIteObj immediately once rmnWeiNum is zero or below.


	}



	return itePooArr[ itePooArr.length - 1 ]; // What: Fallback Last Item Return. Why: Floating-point rounding could in rare cases leave the loop above without ever triggering its own return. How: This returns the pool's own last item as a safe fallback.


}

// #endregion picWeiFun



type EasStaTyp = Record< string, { activeItemId : string | null, charge : number } >; // What: Ease State Type. Why: The simulation ends with each Ease Down picker's live item and charge, which the sample data carries into the real state. How: This maps each picker ID to its active item ID (or null) and charge.

// #region picLogFun

/**
 * picLogFun = Pick Log Function
 *
 * @summary
 * Builds about 1 year of per-pick history (Stats reads this directly, not an
 * aggregate). For each past day, each scheduled picker with an eligible item
 * contributes one pick (its own weighted choice), marked done with a
 * high-but-imperfect probability. A sprinkling of fully "off" days breaks up
 * streaks so they read honestly; the most recent 10 days are forced active so
 * the headline streak (about 11) holds. Ease Down pickers are handled
 * separately below: an item, once chosen, stays picked every run and decays
 * until its own charge hits 0 (a completed depletion streak, flagged
 * depletedEnd), at which point a new item is chosen. A few streaks are
 * abandoned early (no depletedEnd) to prove Stats' own "Spent" count only
 * tallies completed cycles.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param allIteArr - All Item Array: Every seeded item to draw picks from.
 * @param allPicArr - All Picker Array: Every seeded picker to generate history
 *                    for.
 * @param isaVacFun - Is-A Vacation Function: Reports whether an item is
 *                    inactive on a given day, taking the item's ID and the
 *                    day's YYYY-MM-DD key; true drops it from that day's pool.
 * @param totDayNum - Total Day Number: How many days of history to generate,
 *                    counting back from today; defaults to 365.
 *
 * @returns The generated rows plus each Ease Down picker's own final
 *          in-progress state.
 *
 * @example
 * ```ts
 * picLogFun(allIteArr, allPicArr, isaVacFun, 365) // => { easStaObj, ... }
 * ```
 *
*/

function picLogFun ( allIteArr : IteRcdTyp[], allPicArr : PicRcdTyp[], isaVacFun : ( iteIdeStr : string, dayIsoStr : string ) => boolean, totDayNum : number = 365 ) : { easStaObj : EasStaTyp, hisRowArr : PclRowTyp[] } {


	// #region Simulation Setup

	const picRowArr : PclRowTyp[]                   = []; // What: Pick Row Array. Why: Every row built by logPicFun below needs somewhere to accumulate. How: This starts empty and is pushed into below.
	const picPooObj : Record< string, IteRcdTyp[] > = {}; // What: Picker Pool Object. Why: The simulation below repeatedly needs "every item belonging to this picker," which would otherwise mean re-filtering allIteArr on every single day simulated. How: This starts empty and is filled once by the loop directly below, then read many times.


	for ( const curIteObj of allIteArr ) ( picPooObj[ curIteObj.pickerId ] = picPooObj[ curIteObj.pickerId ] || [] ).push( curIteObj ); // What: Picker Pool Fill Loop. Why: Every item must be filed under its own picker exactly once before the simulation below can look pools up cheaply. How: This iterates allIteArr, creating each picker's own bucket on first use and pushing curIteObj into it.



	let seqCouNum = 0; // What: Sequence Count Number. Why: Every row needs its own unique ID, and nothing else in this scope tracks that count. How: This starts at 0 and is incremented once per row created below.



	const ranBetFun = ( lowBouNum : number, higBouNum : number ) => lowBouNum + Math.random() * ( higBouNum - lowBouNum ); // What: Random Between Function. Why: The Ease Down decay below needs a random value somewhere inside a given range, not just 0 to 1. How: This scales Math.random()'s own 0-1 output into the range from lowBouNum up to, but never reaching, higBouNum.



	const dayPooFun = ( curPicObj : PicRcdTyp, dayIsoStr : string ) => ( picPooObj[ curPicObj.id ] || [] ).filter( ( curIteObj ) => !isaVacFun( curIteObj.id, dayIsoStr ) ); // What: Day Pool Function. Why: Both simulation loops below need a picker's items still active on the simulated day. How: This filters the picker's pool, dropping items isaVacFun reports inactive on dayIsoStr.



	// #region logPicFun

	/**
	 * logPicFun = Log Pick Function
	 *
	 * @summary
	 * Builds one simulated pick-log row and pushes it onto picRowArr. A row
	 * whose outcome is 'rejected' is never done and has no completion time,
	 * and an outcome or depletedEnd key is added only when given.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param datValObj - Date Value Object: The simulated day the row belongs
	 *                    to.
	 * @param curPicObj - Current Picker Object: The picker the row belongs to.
	 * @param curIteObj - Current Item Object: The item that was picked.
	 * @param donValBoo - Done Value Boolean: Whether the pick was completed.
	 * @param souValStr - Source Value String: How the pick was made: 'auto',
	 *                    'manual', or 'reroll'.
	 * @param outValStr - Outcome Value String: The row's outcome ('rejected'
	 *                    or 'skipped'); omitted for an ordinary pick.
	 * @param depEndBoo - Depleted End Boolean: Whether the row ends an Ease
	 *                    Down depletion streak; omitted otherwise.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * logPicFun(datValObj, curPicObj, curIteObj, true, 'auto') // => void
	 * ```
	 *
	*/

	const logPicFun = ( datValObj : Date, curPicObj : PicRcdTyp, curIteObj : IteRcdTyp, donValBoo : boolean, souValStr : PclSouTyp, outValStr? : PclOutTyp, depEndBoo? : boolean ) => { // What: Log Pick Function. Why: Every simulated pick, toss, skip, or Ease Down tick below shares the same row-building logic. How: This builds one pickLog row shaped to state.pickLog's own contract and pushes it onto picRowArr.


		const picTimObj = new Date( datValObj ); // What: Pick Timestamp Object. Why: A completed pick needs a plausible time of day, not just a bare date. How: This constructs a fresh copy of datValObj to set a random time of day on below.


		picTimObj.setHours( 8 + Math.floor( Math.random() * 12 ), Math.floor( Math.random() * 60 ), 0, 0 ); // What: Pick Timestamp Hours Set. Why: A real completion could happen any time between 8am and 8pm, not always at the same instant. How: This sets a random hour in that range and a random minute, zeroing seconds/milliseconds.

		picRowArr.push({ // What: Pick Row Push. Why: This is one simulated row, in the exact shape state.pickLog itself expects. How: This builds the row from every argument above, spreading in outcome/depletedEnd only when actually given.


			completedAt : ( outValStr !== 'rejected' && donValBoo ) ? picTimObj.toISOString() : null, // What: Completed At. Why: Only an actually-completed, non-rejected row has a real completion timestamp. How: This uses picTimObj's own ISO string only when both conditions hold, otherwise null.
			date        : isoDayFun( datValObj ),                                                     // What: Date. Why: Stats groups and filters rows by their own calendar day. How: This converts datValObj via isoDayFun.
			done        : outValStr === 'rejected' ? false : donValBoo,                               // What: Done. Why: A rejected toss was never actually completed, regardless of what donValBoo says. How: This forces false for a rejected row, otherwise uses donValBoo as given.
			eid         : null,                                                                       // What: Entry Identifier. Why: A simulated historical row was never a live Today entry, so it has no entry to reference. How: This is always null for a row built by this simulation.
			group       : curPicObj.group,                                                            // What: Group. Why: Stats groups rows by their own picker's group. How: This is copied straight from curPicObj's own group.
			id          : 'pls_' + ( seqCouNum++ ).toString( 36 ),                                    // What: ID. Why: Every row needs its own stable, unique identifier. How: This mints one from a running counter, prefixed 'pls_'.
			itemId      : curIteObj.id,                                                               // What: Item ID. Why: Every row must record which item it belongs to. How: This is copied straight from curIteObj's own ID.
			itemName    : curIteObj.name,                                                             // What: Item Name. Why: This denormalized copy lets the row survive a later rename or deletion of the item itself. How: This is copied straight from curIteObj's own name.
			pickerId    : curPicObj.id,                                                               // What: Picker ID. Why: Every row must record which picker it belongs to. How: This is copied straight from curPicObj's own ID.
			pickerName  : curPicObj.name,                                                             // What: Picker Name. Why: This denormalized copy lets the row survive a later rename or deletion of the picker itself. How: This is copied straight from curPicObj's own name.
			source      : souValStr,                                                                  // What: Source. Why: Stats breaks rows down by how the pick was made. How: This is copied straight from souValStr.

			...( outValStr ? { outcome : outValStr } : {} ), // What: Outcome Spread. Why: Most rows have no special outcome at all, so the field should be entirely absent rather than present-but-null. How: This spreads in an outcome field only when outValStr was actually given.
			...( depEndBoo ? { depletedEnd : true } : {} )   // What: Depleted End Spread. Why: Only the row ending an Ease Down depletion streak needs this flag at all. How: This spreads in depletedEnd : true only when depEndBoo is truthy.


		});


	};

	// #endregion logPicFun



	// #region isaOffFun

	/**
	 * isaOffFun = Is-An Off Function
	 *
	 * @summary
	 * Decides whether a simulated day is skipped entirely. Day 11 is always
	 * off and every day from 0 to 10 is active; the loops start at day 1, so
	 * the most recent 10 simulated days hold the headline streak; every older
	 * day is off at a 13% chance.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param dayIndNum - Day Index Number: How many days before today the
	 *                    simulated day falls.
	 *
	 * @returns Whether the simulated day is off.
	 *
	 * @example
	 * ```ts
	 * isaOffFun(11) // => true
	 * ```
	 *
	*/

	const isaOffFun = ( dayIndNum : number ) => dayIndNum === 11 ? true : ( dayIndNum <= 10 ? false : Math.random() < 0.13 ); // What: Is-An Off Function. Why: A sprinkling of fully skipped days makes the simulated streaks below read as honest rather than mechanically perfect, while the most recent 10 simulated days are forced active so the headline streak holds. How: This forces day 11 off, forces days 0-10 active, and otherwise rolls a 13% chance of being off.

	// #endregion isaOffFun



	// #region simDayFun

	/**
	 * simDayFun = Simulated Day Function
	 *
	 * @summary
	 * Works out one simulated day's own date, weekday, and YYYY-MM-DD key
	 * from how many days before today it falls, the three values both
	 * simulation loops start each day from.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param dayIndNum - Day Index Number: How many days before today the
	 *                    simulated day falls.
	 *
	 * @returns The day's { curDatObj, curDowNum, dayIsoStr }.
	 *
	 * @example
	 * ```ts
	 * simDayFun(11) // => { curDatObj, curDowNum, dayIsoStr }
	 * ```
	 *
	*/

	const simDayFun = ( dayIndNum : number ) => { // What: Simulated Day Function. Why: Both simulation loops start every day from the same date, weekday, and day key. How: This counts the date back from today with dayAgoFun, then reads its weekday and its local-calendar day key.


		const curDatObj = dayAgoFun( dayIndNum ); // What: Current Date Object. Why: Every check and row below needs this simulated day's own real date. How: This calls dayAgoFun with dayIndNum, stepping back from today.
		const curDowNum = curDatObj.getDay();     // What: Current Day-Of-Week Number. Why: A picker's own daysOfWeek schedule must be checked against this simulated day's own weekday. How: This reads curDatObj's own weekday via Date.getDay().
		const dayIsoStr = isoDayFun( curDatObj ); // What: Day ISO String. Why: The inactive-state filter needs a plain comparable date string, not a Date instance. How: This converts curDatObj via isoDayFun.



		return { // What: Simulated Day Return. Why: The loops need all three values of the day at once. How: This carries the date, the weekday number, and the day key under their own names.


			curDatObj, // What: Current Date Object. Why: Rows and the weekday check read the day's date. How: This passes curDatObj through unchanged.
			curDowNum, // What: Current Day-Of-Week Number. Why: The schedule check reads the day's weekday. How: This passes curDowNum through unchanged.
			dayIsoStr  // What: Day ISO String. Why: The inactive-state filter reads the day's key. How: This passes dayIsoStr through unchanged.


		};


	};

	// #endregion simDayFun

	// #endregion Simulation Setup



	for ( let dayIndNum = totDayNum - 1; dayIndNum >= 1; dayIndNum-- ) { // What: Daily Simulation Loop. Why: Every past day, today excluded, needs its own simulated picks. How: This walks backward from totDayNum - 1 days ago to 1 day ago.


		const { curDatObj, curDowNum, dayIsoStr } = simDayFun( dayIndNum ); // What: Current Date Object. Why: Every check and row below needs this simulated day's own real date. How: This takes it from simDayFun, which steps back from today. // What: Current Day-Of-Week Number. Why: A picker's own daysOfWeek schedule must be checked against this simulated day's own weekday. How: This takes it from simDayFun, which reads the date's weekday. // What: Day ISO String. Why: The inactive-state filter below needs a plain comparable date string, not a Date instance. How: This takes it from simDayFun, which converts the date via isoDayFun.



		if ( isaOffFun( dayIndNum ) ) continue; // What: Off Day Guard. Why: A day rolled fully off has no picks at all, for any picker. How: This skips straight to the next day when isaOffFun reports true.



		for ( const curPicObj of allPicArr ) { // What: Per-Picker Simulation Loop. Why: Each scheduled picker that isn't Ease Down needs its own simulated pick for this simulated day. How: This iterates allPicArr, skipping any picker not due to run today.


			if ( curPicObj.mode === 'ease-down' ) continue; // What: Ease Down Skip Guard. Why: Ease Down pickers are simulated separately below, since they carry state across days rather than picking fresh each time. How: This skips an Ease Down picker entirely in this loop.



			if ( !CAD_NAM_OBJ.isaDayFun( curPicObj, curDowNum ) ) continue; // What: Schedule Skip Guard. Why: A picker not scheduled for this simulated day's own weekday must not pick at all today. How: This skips the picker when its own daysOfWeek excludes curDowNum.



			const itePooArr = dayPooFun( curPicObj, dayIsoStr ); // What: Item Pool Array And Guard. Why: An item inactive on this simulated day must not be eligible for it. How: This filters curPicObj's own pool through dayPooFun.


			if ( !itePooArr.length ) continue; // What: Empty Pool Guard. Why: A picker with nothing eligible today (e.g. every item currently inactive) cannot pick at all. How: This skips to the next picker when itePooArr is empty.



			const curIteObj = picWeiFun( itePooArr ); // What: Current Item Object. Why: This is the item this simulated day's own pick actually lands on. How: This draws one item from itePooArr, weighted by each item's own weight.


			if ( itePooArr.length > 1 && Math.random() < 0.2 ) { // What: Reroll Simulation Guard. Why: The simulation gives each pick a 20% chance that the user rerolled once or twice before settling, so that history shows too. How: This only simulates a reroll when there is more than one eligible item and a 20% roll succeeds.


				const tosCouNum = Math.random() < 0.7 ? 1 : 2; // What: Toss Count Number. Why: A rerolling user usually rerolls once, occasionally twice. How: This rolls 1 toss 70% of the time, otherwise 2.


				for ( let tosIndNum = 0; tosIndNum < tosCouNum; tosIndNum++ ) { // What: Toss Loop. Why: Every simulated reroll needs its own discarded, rejected row logged before the final pick. How: This runs tosCouNum times, each drawing and logging one discarded item.


					let tosIteObj; // What: Tossed Item Object. Why: The do/while loop directly below needs somewhere to hold its own candidate before the loop condition can check it. How: This starts undefined and is assigned inside the loop body.


					do { tosIteObj = itePooArr[ Math.floor( Math.random() * itePooArr.length ) ]; } // What: Toss Draw Attempt. Why: Every retry needs a fresh random candidate to check against curIteObj. How: This draws one random item from itePooArr into tosIteObj.

					while ( tosIteObj.id === curIteObj.id && itePooArr.length > 1 ); // What: Toss Draw Repeat Condition. Why: A discarded item must actually differ from the final pick whenever another option exists. How: This keeps redrawing while tosIteObj still matches curIteObj and more than one option remains, giving up once itePooArr has only 1 item.



					if ( tosIteObj.id !== curIteObj.id ) logPicFun( curDatObj, curPicObj, tosIteObj, false, 'auto', 'rejected' ); // What: Toss Row Guard. Why: Only a genuinely different, discarded item should be logged as rejected. How: This logs tosIteObj as a rejected row only when it differs from curIteObj.


				}


			}



			const isaDonBoo = Math.random() < DON_RAT_NUM;                                               // What: Is-A Done Boolean. Why: A real generated pick is usually, but not always, actually completed. How: This rolls an 82% chance of having been completed.
			const souRolNum = Math.random();                                                      // What: Source Roll Number. Why: The source mix below needs one shared random roll to pick from. How: This rolls once, reused by souValStr's own ternary chain directly below.
			const souValStr = souRolNum < 0.10 ? 'manual' : souRolNum < 0.16 ? 'reroll' : 'auto'; // What: Source Value String. Why: Most picks come from the Daily Generator, with a smaller mix of hand-pushed and rerolled picks. How: This resolves souRolNum into 'manual' (10%), 'reroll' (6%), or 'auto' (the remaining 84%).



			if ( Math.random() < 0.09 ) { logPicFun( curDatObj, curPicObj, curIteObj, false, souValStr, 'skipped' ); continue; } // What: Skip Simulation Guard. Why: The simulation skips about 9% of generated picks (marked, not completed) rather than acting on them. How: This logs curIteObj as a skipped row and moves on to the next picker.



			logPicFun( curDatObj, curPicObj, curIteObj, isaDonBoo, souValStr ); // What: Normal Pick Log Call. Why: Every other simulated pick is logged as an ordinary row. How: This logs curIteObj with its own rolled done state and source.


		}


	}



	// #region Ease Down Simulation

	const easStaObj : EasStaTyp = {}; // What: Ease State Object. Why: Every Ease Down picker's own final in-progress state must be reported back to the caller, since the live app needs to resume it. How: This starts empty and is filled once per Ease Down picker by the loop directly below.


	for ( const curPicObj of allPicArr ) { // What: Ease Down Simulation Loop. Why: An Ease Down picker's own item stays picked across many days and decays over time, which the per-picker loop above deliberately skips. How: This simulates every Ease Down picker's own full history independently.


		if ( curPicObj.mode !== 'ease-down' ) continue; // What: Non-Ease-Down Skip Guard. Why: Only an Ease Down picker needs this simulation at all. How: This skips straight to the next picker otherwise.



		const thrValNum = PIC_NAM_OBJ.thrValFun( curPicObj.threshold ); // What: Threshold Value Number. Why: Every charge calculation below needs this picker's own starting/eligibility value. How: This reads curPicObj's own threshold, defaulting to PIC_NAM_OBJ.THR_VAL_NUM when missing.

		let actIteObj = null; // What: Active Item Object. Why: The simulation below needs a running "currently active item" slot, starting with none picked yet. How: This starts null and is assigned/cleared throughout the loop below.
		let chrValNum = 0;    // What: Charge Value Number. Why: The simulation below needs a running charge for whichever item is active. How: This starts at 0, immediately overwritten once an item first becomes active below.


		for ( let dayIndNum = totDayNum - 1; dayIndNum >= 1; dayIndNum-- ) { // What: Ease Down Daily Loop. Why: This picker's own decay must be simulated one day at a time, in order, since each day's own charge depends on the day before it. How: This walks backward from totDayNum - 1 days ago to 1 day ago.


			const { curDatObj, curDowNum, dayIsoStr } = simDayFun( dayIndNum ); // What: Current Date Object. Why: Every check and row below needs this simulated day's own real date. How: This takes it from simDayFun, which steps back from today. // What: Current Day-Of-Week Number. Why: This picker's own daysOfWeek schedule must be checked against this simulated day's own weekday. How: This takes it from simDayFun, which reads the date's weekday. // What: Day ISO String. Why: The inactive-state filter below needs a plain comparable date string, not a Date instance. How: This takes it from simDayFun, which converts the date via isoDayFun.


			if ( !CAD_NAM_OBJ.isaDayFun( curPicObj, curDowNum ) ) continue; // What: Schedule Skip Guard. Why: This picker not being scheduled for this simulated day's own weekday means no decay tick happens at all today. How: This skips the day when curPicObj's own daysOfWeek excludes curDowNum.



			if ( isaOffFun( dayIndNum ) ) continue; // What: Off Day Guard. Why: A day rolled fully off has no decay tick either. How: This skips straight to the next day when isaOffFun reports true.



			const itePooArr = dayPooFun( curPicObj, dayIsoStr ); // What: Item Pool Array And Guard. Why: An item inactive on this simulated day must not be eligible to become (or remain) active. How: This filters curPicObj's own pool through dayPooFun.


			if ( !itePooArr.length ) { actIteObj = null; continue; } // What: Empty Pool Guard. Why: With nothing eligible today, any in-progress item must be abandoned rather than kept active. How: This clears actIteObj and skips to the next day.



			if ( actIteObj && isaVacFun( actIteObj.id, dayIsoStr ) ) actIteObj = null; // What: Active Item Inactive Guard. Why: An in-progress item that just became inactive can no longer stay the active one. How: This clears actIteObj when isaVacFun reports it inactive on this simulated day.



			if ( actIteObj && Math.random() < 0.05 ) actIteObj = null; // What: Random Abandon Guard. Why: A real user occasionally rerolls or manually abandons an in-progress Ease Down item before it fully depletes. How: This clears actIteObj on a 5% roll, simulating that abandonment.



			if ( !actIteObj ) { // What: New Active Item Guard. Why: This is the guard gating the whole block below: with no item currently active, one must be drawn and started at full charge. How: This checks actIteObj for falsiness before running the 2 statements below.


				actIteObj = picWeiFun( itePooArr ); // What: New Active Item Assignment. Why: With no item currently active, a fresh one must be drawn from this picker's own pool. How: This assigns a weighted pick from itePooArr to actIteObj.

				chrValNum = thrValNum; // What: Charge Value Full Reset. Why: A freshly-activated item must start at full charge, matching a real Ease Down pick. How: This sets chrValNum to thrValNum, resolved above.


			}



			const decValNum = ranBetFun( actIteObj.easeMin ?? curPicObj.easeMin ?? 20, actIteObj.easeMax ?? curPicObj.easeMax ?? 34 ); // What: Decay Value Number. Why: Every simulated day, the active item's own charge decays by a random amount within its own (or its picker's own) ease range. How: This resolves a random value between actIteObj's own easeMin/easeMax, falling back to curPicObj's own, then a hardcoded default.


			chrValNum = Math.max( 0, chrValNum - decValNum ); // What: Charge Value Decay. Why: The active item's own charge must never be simulated below 0. How: This subtracts decValNum from chrValNum, floored at 0.


			const depEndBoo = chrValNum <= 0; // What: Depleted End Boolean. Why: The row logged below needs to know whether this simulated day completed a full depletion cycle. How: This is true exactly when chrValNum has reached 0.


			logPicFun( curDatObj, curPicObj, actIteObj, Math.random() < DON_RAT_NUM, 'auto', undefined, depEndBoo ); // What: Ease Down Pick Log Call. Why: Every simulated day of an Ease Down streak still needs its own logged row. How: This logs actIteObj, rolling its own done state independently of the charge simulation.


			if ( depEndBoo ) actIteObj = null; // What: Depleted Release Guard. Why: A fully depleted item must release so the next day can choose a fresh one. How: This clears actIteObj once depEndBoo is true.


		}



		easStaObj[ curPicObj.id ] = actIteObj ? { activeItemId : actIteObj.id, charge : chrValNum } : { activeItemId : null, charge : 0 }; // What: Ease State Assignment. Why: The caller needs this picker's own final in-progress state, whatever it ended on. How: This records actIteObj's own ID and charge, or a fully-released empty state when nothing is active.


	}

	// #endregion Ease Down Simulation



	return { easStaObj : easStaObj, hisRowArr : picRowArr }; // What: Pick Log Return. Why: The caller needs both the generated rows and every Ease Down picker's own final state at once. How: This returns picRowArr and easStaObj under their own external contract key names.


}

// #endregion picLogFun

// #endregion Helpers



// #region Exports

const SED_NAM_OBJ = { // What: Seed Namespace Object. Why: This is the one namespace object this file exports, so its operations are imported by name from a single place. How: This maps this file's own internal function/constant names directly onto matching external property names.


	buiCleFun   : buiCleFun,   // What: Build Clean Function. Why: A brand-new install, and a hard reset, both need this fresh empty-state shape rather than any sample data. How: This exports buiCleFun under its own matching name.
	DAY_PRE_STR : DAY_PRE_STR, // What: Day Prefix String. Why: The day-off ID's maker and checker read one prefix. How: This exports DAY_PRE_STR under its own matching name.
	DEF_ANI_STR : DEF_ANI_STR, // What: Default Animation String. Why: Code that needs a reveal style when none is saved reads this one default. How: This exports DEF_ANI_STR under its own matching name.
	DEF_CEL_STR : DEF_CEL_STR, // What: Default Celebration String. Why: Code that needs a celebration style when none is saved reads this one default. How: This exports DEF_CEL_STR under its own matching name.
	DEF_MOD_STR : DEF_MOD_STR, // What: Default Mode String. Why: Code that needs a generator mode when none is set reads this one default. How: This exports DEF_MOD_STR under its own matching name.
	DEF_PLA_STR : DEF_PLA_STR, // What: Default Placement String. Why: Code that needs a tab placement when none is saved reads this one default. How: This exports DEF_PLA_STR under its own matching name.
	DEF_RUN_STR : DEF_RUN_STR, // What: Default Run String. Why: Code that needs a run time when none is set reads this one default. How: This exports DEF_RUN_STR under its own matching name.
	DEF_THE_STR : DEF_THE_STR, // What: Default Theme String. Why: Code that needs a theme when none is saved reads this one default. How: This exports DEF_THE_STR under its own matching name.
	MOD_DEF_OBJ : MOD_DEF_OBJ, // What: Mode Definition Object. Why: A mode's display label and explanatory hint text are read from this one shared table. How: This exports MOD_DEF_OBJ under its own matching name.
	modLabFun   : modLabFun,   // What: Mode Label Function. Why: A mode label lookup needs one fallback to the raw key for an unknown mode. How: This exports modLabFun under its own matching name.
	PAG_NAM_STR : PAG_NAM_STR, // What: Page-Tours Name String. Why: The Page Tours block's default name is read from one place. How: This exports PAG_NAM_STR under its own matching name.
	PAG_SEN_STR : PAG_SEN_STR, // What: Page-Tours Sentinel String. Why: The saved group order's Page Tours key is read from one place. How: This exports PAG_SEN_STR under its own matching name.
	picLogFun   : picLogFun,   // What: Pick Log Function. Why: The pick-history simulation is shared so sample history can be built outside the app's own screens. How: This exports picLogFun under its own matching name.
	REM_SEN_STR : REM_SEN_STR  // What: Reminders Sentinel String. Why: The saved group order's Reminders key is read from one place. How: This exports REM_SEN_STR under its own matching name.


};



export { SED_NAM_OBJ }; // What: Named Export. Why: The one namespace object carries this file's clean-state builder, shared values, and simulation. How: This exports SED_NAM_OBJ by name at the very end of the file.

// #endregion Exports


