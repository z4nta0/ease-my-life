


// #region Imports

import cssModObj from './conditional-controls.module.css'; // What: CSS Module Object. Why: CodConCom's own styles live in its module. How: Each className reads its hashed class from here.
import React     from 'react';                             // What: React. Why: This file's components use React's own APIs and types. How: This is used directly (React.useId, for one).


import { BooResCom    } from './boost-reset.tsx';       // What: Boost Reset Component. Why: The dynamic mode's own accrued miss-boost needs a display plus a manual reset control. How: This is rendered in the dynamic-mode Boost row below.
import { ChrRowCom    } from './ease-rows.tsx';         // What: Charge Row Component. Why: The ease modes' full-charge row, "Fill" or "Refill", is shared with the item editor. How: This is rendered once in the ease-mode settings below, with its words picked by direction.
import { ColDisCom    } from './collapse.tsx';          // What: Collapse Disclosure Component. Why: The mode hints and the per-mode settings blocks need to animate open and closed as the selected mode changes. How: This wraps each mode's hint text and each per-mode settings block in this file.
import { CON_NAM_OBJ  } from '../core/conditionals.ts'; // What: Conditionals Namespace Object. Why: The odds stepper and a brand-new draft fall back to the shared default odds. How: This reads CON_NAM_OBJ.DEF_ODD_NUM and calls its staTrgFun.
import { EasRowCom    } from './ease-rows.tsx';         // What: Ease Row Component. Why: The ease modes' Soonest/Latest bound rows are shared with the item editor. How: This is rendered once per bound in the ease-mode settings below.
import { LAT_LAB_OBJ  } from './ease-rows.tsx';         // What: Latest Label Object. Why: An ease conditional's later bound row is named by its direction. How: This is read for that row's heading.
import { NonRowCom    } from './ease-rows.tsx';         // What: None Row Component. Why: Random mode's "No weight" row is shared with the item editor. How: This is rendered inside the random mode's row wrapper.
import { norConFun    } from '../core/pickers.ts';      // What: Normalize Conditional Function. Why: A typed conditional name needs the same tidy-casing rule pickers themselves already use. How: This is called by the name field's own tidy step and inside conDraFun below.
import { PIC_NAM_OBJ  } from '../core/pickers.ts';      // What: Pickers Namespace Object. Why: The ease steppers show a drift range as days and write typed days back as drift values, against the shared full-charge ceiling. How: This is called for its drift and day conversions, and read for its shared defaults, such as THR_VAL_NUM. It also checks which kind a mode is.
import { SED_NAM_OBJ  } from '../state/seed.ts';        // What: Seed Namespace Object. Why: The mode radio below offers the modes and labels defined in the seed data. How: This is walked (MOD_DEF_OBJ) via Object.entries to render one radio option per mode.
import { SOO_LAB_OBJ  } from './ease-rows.tsx';         // What: Soonest Label Object. Why: An ease conditional's sooner bound row is named by its direction. How: This is read for that row's heading.
import { TogSwiCom    } from './toggle-switch.tsx';     // What: Toggle Switch Component. Why: The Active row's switch is shared with the item editor. How: This is rendered in the Active row below.
import { useLeaMouFun } from './leave-mount.ts';        // What: Use Leave Mount Function. Why: The form's name error keeps its last message mounted while it fades out. How: This is called once in CodConCom to hold namErrStr through the leave.
import { WeiSteCom    } from './weight-stepper.tsx';    // What: Weight Stepper Component. Why: The odds row's minus, value, and plus control is shared with the item editor's weight row. How: This is rendered in the weighted and dynamic modes' Odds row below.


import type { ConRcdTyp } from '../core/data-model.ts'; // What: Conditional Record Type. Why: The editor builds and edits a conditional draft. How: This types conDraFun's draft and CocProTyp's draft and patches.
import type { ModNamTyp } from '../core/data-model.ts'; // What: Mode Name Type. Why: A conditional's mode is one of the fixed mode names. How: This asserts the mode option's key as one.

// #endregion Imports



/**
 * conditional-controls.tsx = Conditional Controls
 *
 * @summary
 * CodConCom is the reusable "type + settings" editor for a single conditional,
 * bound to a plain draft object via onChange. It is shared by the screens
 * that edit a conditional, such as the Data tab's conditional editor. It
 * mirrors the per-item picker controls: a mode radio (sharing its options with
 * the picker editor's mode radio, though its hint copy is its own), then
 * whichever per-mode settings block matches the selected mode (an Odds stepper
 * for weighted/dynamic, a Boost readout for dynamic, Soonest/Latest steppers
 * plus a "Fill"/"Refill" button for the ease modes), plus a name field, the
 * day-off replacement card text, and an "Active" toggle.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const CON_HIN_OBJ : Record< string, string[] > = { // What: Conditional Hint Object. Why: Conditional mode explanations differ from the picker editor's own SED_NAM_OBJ.MOD_DEF_OBJ hints, since a conditional's own effect (suppressing a picker) needs its own framing. How: This is looked up by mode key inside the mode radio's own ColDisCom below, which holds an entry for every mode.


	dynamic     : [ 'Ruleset: This conditional’s ruleset is exactly the same as the Weighted conditional, but it also adds a second value that increments the weighted value every time it does not trigger and then resets its value every time that it does.', 'Explanation: This is a good choice for mitigating almost all of the Truly Random drawbacks by tuning the % chance to make it more (or less) likely to trigger. Furthermore, by adding a dynamic value, it makes it increasingly likely to trigger when it doesn’t and less likely when it does. For example, it can still be triggered multiple times in a row, or it can go a long time without being triggered, although it is much less likely to do so.' ], // What: Dynamic Hint. Why: The dynamic mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	'ease-down' : [ 'Ruleset: This conditional’s ruleset is the opposite of the Ease Up conditional. It makes it so that it is guaranteed to be triggered until its value reaches 0, at which point it will be ineligible for exactly one cycle. Said value will start at 100 and is decremented every cycle by a fixed amount, picked at random from a user-defined range each time it starts over.', 'Explanation: This is a good choice for ensuring that the conditional stays triggered for at least N days and then is not triggered for exactly one day. For example, it must remain triggered for at least a week and must not remain triggered for more than two weeks.' ],                                                                                     // What: Ease-Down Hint. Why: The ease-down mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	'ease-up'   : [ 'Ruleset: This conditional’s ruleset makes it so that it is ineligible to be triggered until its value reaches 100, at which point it is guaranteed to trigger. Said value will start at 0 and is incremented every cycle by a fixed amount, picked at random from a user-defined range each time it starts over.', 'Explanation: This is a good choice for ensuring that the conditional can only be triggered once every N days and can never be triggered multiple times in a row. For example, it can only be triggered at most once a week and must be triggered at least once every two weeks.' ], // What: Ease-Up Hint. Why: The ease-up mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	random      : [ 'Ruleset: This conditional’s ruleset uses a non-adjustable, static value of 50% for triggering the conditional.', 'Explanation: This is a good choice for being truly random, but it also has some drawbacks. For example, it can be triggered multiple times in a row, or it can go a long time without being triggered.' ], // What: Random Hint. Why: The random mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	weighted    : [ 'Ruleset: This conditional’s ruleset uses an adjustable, weighted value that ranges from 10% to 90%, with a default of 50%, for triggering the conditional.', 'Explanation: This is a good choice for mitigating some of the Truly Random drawbacks by tuning the % chance to make it more (or less) likely to trigger. For example, it can still be triggered multiple times in a row, or it can go a long time without being triggered, although it is less likely to do so.' ] // What: Weighted Hint. Why: The weighted mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.


};



const DAY_MAX_NUM = 100; // What: Day Maximum Number. Why: Both ease bounds stop at one longest day count. How: The bound steppers and their commit clamps read this.
const ODD_MAX_NUM = 90;  // What: Odds Maximum Number. Why: A weighted conditional's odds stop short of certainty. How: The raise button stops here.
const ODD_MIN_NUM = 10;  // What: Odds Minimum Number. Why: A weighted conditional's odds stop short of never. How: The lower button stops here.
const ODD_STE_NUM = 10;  // What: Odds Step Number. Why: The odds move in even steps. How: Each press of a stepper button moves this many points.



const RAN_NOT_STR = 'Truly Random conditionals have no options and function like a coin flip. For example, it is 50/50 whether it gets triggered or not.'; // What: Random Note String. Why: The random mode's own settings block has no adjustable control at all, just this fixed explanation. How: This is rendered as the sub-line text of the random-mode Weight row in the ColDisCom below.

// #endregion Constants



// #region Helpers

// #region conDraFun

/**
 * conDraFun = Conditional Draft Function
 *
 * @summary
 * Builds the default draft for a brand-new conditional, named
 * "{Picker} Conditional N" where N increments past any existing
 * conditional already sharing that base name (compared
 * case-insensitively), so a picker can accumulate several conditionals
 * without a name collision.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picNamStr - Picker Name String: The picker's own name this
 *                    conditional's default name is prefixed with; normalized
 *                    the same way a typed conditional name is.
 * @param exiNamArr - Existing Name Array: Every existing conditional name
 *                    already in use, checked case-insensitively to pick a free
 *                    N; defaults to an empty array for a picker with none yet.
 *
 * @returns The new conditional's own default draft object.
 *
 * @example
 * ```ts
 * conDraFun(picNamStr, exiNamArr) // => default draft object
 * ```
 *
*/

const conDraFun = ( picNamStr : string, exiNamArr : string[] = [] ) : Partial< ConRcdTyp > => { // What: Conditional Draft Function. Why: A brand-new conditional needs a sensible starting draft rather than a blank one. How: This resolves a free "{Picker} Conditional N" name, then returns it alongside each other editable field's default value.


	// #region Base Name

	const norPicStr = ( norConFun( picNamStr ) || '' ).trim();                                               // What: Normalize Picker String. Why: The default name's own picker-name prefix should be tidied the same way a typed name is. How: This calls norConFun against picNamStr, falling back to an empty string when it returns nothing.
	const basNamStr = ( norPicStr ? norPicStr + ' ' : '' ) + 'Conditional';                                  // What: Base Name String. Why: Every candidate name below is built from this same "{Picker} Conditional" prefix. How: This prepends norPicStr (plus a trailing space) when one exists, otherwise starts from "Conditional" alone.
	const takNamSet = new Set( exiNamArr.map( ( exiOneStr ) => ( exiOneStr || '' ).trim().toLowerCase() ) ); // What: Taken Name Set. Why: Finding a free N below needs a case-insensitive lookup of every name already in use. How: This lowercases and trims every entry of exiNamArr into a Set.

	// #endregion Base Name



	// #region Free Suffix Search

	let namCouNum = 1; // What: Name Count Number. Why: The candidate suffix N starts at 1 and climbs only as far as an actual collision requires. How: This is incremented by the while loop below until basNamStr plus this number is free.


	while ( takNamSet.has( `${ basNamStr } ${ namCouNum }`.toLowerCase() ) ) namCouNum++; // What: Free Suffix Search Loop. Why: The chosen name must not collide with any existing conditional's own name. How: This keeps incrementing namCouNum while the case-insensitive candidate is already present in takNamSet.

	// #endregion Free Suffix Search



	return { // What: Conditional Draft Default Return. Why: The caller needs a full, ready-to-edit conditional draft with each editable field defaulted, not just the resolved name. How: This builds that draft from basNamStr/namCouNum plus each field's own fixed starting value.


		active    : true,                            // What: Active. Why: A brand-new conditional should take effect immediately rather than starting disabled. How: This is a fixed starting value of true.
		cardText  : 'Picker suppressed for today',   // What: Card Text. Why: A brand-new conditional needs a sensible default day-off card message. How: This is a fixed starting sentence the user can freely edit afterward.
		easeMax   : PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax, // What: Ease Maximum. Why: This matches the same fallback easMaxNum resolves to in CodConCom. How: This starts at the pickers' default band, DEF_EAS_OBJ.
		easeMin   : PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin, // What: Ease Minimum. Why: This matches the same fallback easMinNum resolves to in CodConCom. How: This starts at the pickers' default band, DEF_EAS_OBJ.
		mode      : 'random',                        // What: Mode. Why: A brand-new conditional defaults to the simplest, no-configuration mode. How: This matches the same 'random' fallback curModStr resolves to in CodConCom.
		name      : `${ basNamStr } ${ namCouNum }`, // What: Name. Why: This is the new conditional's own resolved, collision-free default name. How: This joins basNamStr and namCouNum with a space.
		oddsPct   : CON_NAM_OBJ.DEF_ODD_NUM,         // What: Odds Percentage. Why: A brand-new weighted/dynamic-mode conditional should default to an even coin-flip odds value. How: This starts at the shared default odds, DEF_ODD_NUM.
		threshold : PIC_NAM_OBJ.THR_VAL_NUM,         // What: Threshold. Why: This matches the same fallback thrValNum resolves to in CodConCom. How: This starts at the shared full-charge value, THR_VAL_NUM.
		triggered : false,                           // What: Triggered. Why: A brand-new conditional has not yet resolved a triggered state for any day. How: This is a fixed starting value of false.
		value     : 0,                               // What: Value. Why: A brand-new value-family-mode conditional starts fully uncharged. How: This is a fixed starting value of 0.
		weight    : PIC_NAM_OBJ.DEF_WEI_NUM          // What: Weight. Why: This mirrors the picker item default weight, kept for parity even though conditionals do not currently expose their own weight control. How: This starts at PIC_NAM_OBJ.DEF_WEI_NUM.


	};


};

// #endregion conDraFun



// #region errIdeFun

/**
 * errIdeFun = Error Identifier Function
 *
 * @summary
 * Gives the element ID of a conditional's name error, so the name field that
 * describes itself by it and the message that carries it always agree.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conIdeStr - Conditional Identifier String: An ID unique to the editor
 *                    or row, such as the conditional's.
 *
 * @returns The error element's ID.
 *
 * @example
 * ```ts
 * errIdeFun('abc') // => 'conNamErr--abc'
 * ```
 *
*/

const errIdeFun = ( conIdeStr : string ) : string => `conNamErr--${ conIdeStr }`; // What: Error Identifier Function. Why: Each name error needs an ID of its own. How: This appends the given ID to conNamErr.

// #endregion errIdeFun

// #endregion Helpers



// #region Components

type CocProTyp = { conDraObj : Partial< ConRcdTyp >, hidNamBoo? : boolean, layVarStr? : string, namErrStr? : string | null, onChange : ( nexDraObj : Partial< ConRcdTyp > ) => void }; // What: Conditional-Control-Component Props Type. Why: The editor shows a conditional draft in one of two layouts, optionally without its name field or with a name error, and hands back the whole next draft. How: This types CodConCom's props.

// #region CodConCom

/**
 * CodConCom = Conditional Control Component
 *
 * @summary
 * See this file's own header comment above for the full picture of
 * what this component renders and where it is reused. In short: a mode
 * radio plus whichever settings block matches the selected mode, plus
 * a name field, the replacement card text, and an "Active" toggle.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.conDraObj - Conditional Draft Object: The plain conditional
 *                          draft object this editor renders and patches;
 *                          owned by the caller, never mutated directly.
 * @param props.hidNamBoo - Hide Name Boolean: Whether to omit the name field
 *                          entirely; defaults to false.
 * @param props.layVarStr - Layout Variant String: 'card' (a boxed layout) or
 *                          'inline' (a tighter, full-bleed row layout),
 *                          defaulting to 'card'.
 * @param props.namErrStr - Name Error String: An optional validation message
 *                          shown under the name field, such as a name
 *                          collision.
 * @param props.onChange  - On Change: Called with the whole next draft object
 *                          whenever any field changes.
 *
 * @returns The full editor: the name/card-text fields (name optional), the
 *          mode radio, whichever mode-specific settings block matches the
 *          current mode, and the "Active" toggle.
 *
 * @example
 * ```tsx
 * CodConCom({ conDraObj, hidNamBoo, layVarStr, ... }) // => <CodConCom />
 * ```
 *
*/

function CodConCom ( { conDraObj, hidNamBoo = false, layVarStr = 'card', namErrStr, onChange } : CocProTyp ) : React.JSX.Element {


	const lowButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Lower Button Reference. Why: The odds stepper's raise button disables itself at the ceiling, so focus needs this other button to move to. How: This is attached to the "Lower odds" button below.
	const raiButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Raise Button Reference. Why: The odds stepper's lower button disables itself at the floor, so focus needs this other button to move to. How: This is attached to the "Raise odds" button below.
	const namLeaObj = useLeaMouFun( namErrStr ?? null );                // What: Name Leave Object. Why: The name error must stay mounted through its fade out after the error clears. How: This keeps the last namErrStr in the paragraph until the leave animation ends, or null when none was shown.
	const insIdeStr = React.useId();                                    // What: Instance Identifier String. Why: This component is reused in more than one place at once (see the file header comment), so its own field IDs and the mode radio's own name must never collide across instances. How: This calls React.useId() once per mount, appended to every ID/name below.



	const patSetFun = ( patValObj : Partial< ConRcdTyp > ) => onChange( { ...conDraObj, ...patValObj } ); // What: Patch Set Function. Why: Every field editor below needs one shared way to merge a partial change into the caller-owned conDraObj. How: This spreads conDraObj and then patValObj on top of it, passing the merged result to onChange.



	const tidNamFun = ( rawNamStr : string ) => { // What: Tidy Name Function. Why: Leaving the name field and pressing Enter in it tidy the typed name the same way. How: This normalizes the value via norConFun and patches it back when non-empty.


		const norNamStr = norConFun( rawNamStr ); // What: Normalize Name String. Why: A typed name should be tidied to the same casing rule pickers use. How: This calls norConFun against the raw value.


		if ( norNamStr ) patSetFun( { name : norNamStr } ); // What: Tidy Name Patch Guard. Why: An empty or whitespace-only typed name has nothing worth tidying into place. How: This only patches conDraObj.name when norConFun actually returned something.


	};



	// #region Mode Flags

	const curModStr = conDraObj.mode || 'random';                           // What: Current Mode String. Why: The mode flags and the per-mode settings blocks below read the conditional's own currently-selected mode. How: This falls back to 'random' for a brand-new conDraObj with no mode set yet.
	const isaEasBoo = PIC_NAM_OBJ.isaEasFun( curModStr ); // What: Is-An Ease Boolean. Why: The ease-up and ease-down modes share one settings block, distinct from the probability-family modes. How: This is true only for those 2 mode keys.
	const isaDowBoo = curModStr === 'ease-down';                            // What: Is-A Down Boolean. Why: Ease-up and ease-down share most of their own settings block but differ in a few labels and directions. How: This is true only for the 'ease-down' mode key.
	const useWeiBoo = PIC_NAM_OBJ.isaWeiFun( curModStr );  // What: Use Weight Boolean. Why: The weighted and dynamic modes share one Odds settings block, distinct from random and the ease modes. How: This is true only for those 2 mode keys.
	const isaDynBoo = curModStr === 'dynamic';                              // What: Is-A Dynamic Boolean. Why: Only the dynamic mode also shows its own Boost row inside the shared Odds block. How: This is true only for the 'dynamic' mode key.
	const isaInlBoo = layVarStr === 'inline';                               // What: Is-An Inline Boolean. Why: The inline variant needs a tighter layout than the card variant. How: This is true only when the caller passed layVarStr='inline'.

	// #endregion Mode Flags



	// #region Ease Range Controls

	const easMinNum = conDraObj.easeMin ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin; // What: Ease Minimum Number. Why: The ease-mode settings block needs a resolved lower bound of the drift range, defaulting a brand-new conDraObj to the pickers' default band. How: This reads conDraObj.easeMin, falling back to DEF_EAS_OBJ's when it is nullish.
	const easMaxNum = conDraObj.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax; // What: Ease Maximum Number. Why: The ease-mode settings block needs a resolved upper bound of the drift range, defaulting a brand-new conDraObj to the pickers' default band. How: This reads conDraObj.easeMax, falling back to DEF_EAS_OBJ's when it is nullish.
	const sooDayNum = PIC_NAM_OBJ.driDayFun( easMaxNum );                   // What: Soonest Day Number. Why: The Soonest/Shortest stepper below needs a plain day count, not the raw drift amount it is derived from. How: This calls PIC_NAM_OBJ.driDayFun against easMaxNum.
	const latDayNum = PIC_NAM_OBJ.driDayFun( easMinNum );                   // What: Latest Day Number. Why: The Latest/Longest stepper below needs a plain day count, not the raw drift amount it is derived from. How: This calls PIC_NAM_OBJ.driDayFun against easMinNum.


	const appSooFun = ( dayCouNum : number ) => { // What: Apply Soonest Function. Why: Editing the Soonest/Shortest stepper must convert its own day count back into a drift amount and commit it. How: This clamps dayCouNum to [1, 100], converts it to a drift amount through PIC_NAM_OBJ.claDriFun, and patches easeMax, lowering easeMin to match if it would otherwise sit above it.


		const newAmoNum = PIC_NAM_OBJ.claDriFun( dayCouNum, DAY_MAX_NUM ); // What: New Amount Number. Why: The clamped day count must be converted back into the drift amount easeMax actually stores. How: This calls PIC_NAM_OBJ.claDriFun on dayCouNum with a ceiling of 100 days.


		patSetFun({ // What: Ease Maximum Patch Call. Why: Raising the soonest bound past the latest bound would invert the range, so easeMin is pulled down to match when needed. How: This commits the new easeMax alongside whichever of easMinNum/newAmoNum is smaller.


			easeMax : newAmoNum,                       // What: Ease Maximum. Why: This is the new soonest bound, as a drift amount. How: This is newAmoNum.
			easeMin : Math.min( easMinNum, newAmoNum ) // What: Ease Minimum. Why: The latest bound's drift amount must never sit above the soonest bound's drift amount. How: This keeps easMinNum unless newAmoNum is smaller.


		});


	};



	const appLatFun = ( dayCouNum : number ) => { // What: Apply Latest Function. Why: Editing the Latest/Longest stepper must convert its own day count back into a drift amount and commit it. How: This clamps dayCouNum to [1, 100], converts it to a drift amount through PIC_NAM_OBJ.claDriFun, and patches easeMin, raising easeMax to match if it would otherwise fall below it.


		const newAmoNum = PIC_NAM_OBJ.claDriFun( dayCouNum, DAY_MAX_NUM ); // What: New Amount Number. Why: The clamped day count must be converted back into the drift amount easeMin actually stores. How: This calls PIC_NAM_OBJ.claDriFun on dayCouNum with a ceiling of 100 days.


		patSetFun({ // What: Ease Minimum Patch Call. Why: Lowering the latest bound past the soonest bound would invert the range, so easeMax is pulled up to match when needed. How: This commits the new easeMin alongside whichever of easMaxNum/newAmoNum is larger.


			easeMax : Math.max( easMaxNum, newAmoNum ), // What: Ease Maximum. Why: The soonest bound's drift amount must never sit below the latest bound's drift amount. How: This keeps easMaxNum unless newAmoNum is larger.
			easeMin : newAmoNum                         // What: Ease Minimum. Why: This is the new latest bound, as a drift amount. How: This is newAmoNum.


		});


	};



	const sooLabStr = isaDowBoo ? SOO_LAB_OBJ[ 'ease-down' ] : SOO_LAB_OBJ[ 'ease-up' ]; // What: Soonest Label String. Why: Ease-down phrases this bound as "Shortest" instead of "Soonest". How: This picks the label based on isaDowBoo.
	const latLabStr = isaDowBoo ? LAT_LAB_OBJ[ 'ease-down' ] : LAT_LAB_OBJ[ 'ease-up' ];   // What: Latest Label String. Why: Ease-down phrases this bound as "Longest" instead of "Latest". How: This picks the label based on isaDowBoo.

	const sooSubStr = isaDowBoo // What: Soonest Subtitle String. Why: The Soonest/Shortest row's own summary phrase reads differently for each direction. How: This picks the ease-down or ease-up phrase below based on isaDowBoo.
		? `stays triggered ${ sooDayNum } ${ sooDayNum === 1 ? 'day' : 'days' } minimum` // What: Ease-Down Soonest Phrase. Why: For ease-down this bound is a floor on how long the conditional stays triggered, not a wait before it can trigger. How: This names sooDayNum, pluralizing "day" to match it.
		: `${ sooDayNum } ${ sooDayNum === 1 ? 'day' : 'days' } until it can trigger`;   // What: Ease-Up Soonest Phrase. Why: For ease-up this bound is a wait before the conditional can first trigger. How: This names sooDayNum, pluralizing "day" to match it.

	const latSubStr = isaDowBoo // What: Latest Subtitle String. Why: The Latest/Longest row's own summary phrase reads differently for each direction. How: This picks the ease-down or ease-up phrase below based on isaDowBoo.
		? `stays triggered ${ latDayNum } ${ latDayNum === 1 ? 'day' : 'days' } maximum` // What: Ease-Down Latest Phrase. Why: For ease-down this bound is a ceiling on how long the conditional stays triggered. How: This names latDayNum, pluralizing "day" to match it.
		: `${ latDayNum } ${ latDayNum === 1 ? 'day' : 'days' } until it must trigger`;  // What: Ease-Up Latest Phrase. Why: For ease-up this bound is a deadline before the conditional must trigger. How: This names latDayNum, pluralizing "day" to match it.

	// #endregion Ease Range Controls



	// #region Row Values

	const chrValNum = conDraObj.value ?? 0;                         // What: Charge Value Number. Why: The Fill/Refill row below shows the conditional's own current charge. How: This reads conDraObj.value, treating a missing one as 0.
	const thrValNum = PIC_NAM_OBJ.thrValFun( conDraObj.threshold ); // What: Threshold Value Number. Why: The Fill/Refill row below needs the conditional's own resolved charge ceiling to know when it is already full. How: This reads conDraObj.threshold, falling back to THR_VAL_NUM when it is nullish.
	const booCurNum = conDraObj.value || 0;                         // What: Boost Current Number. Why: The boost summary, its key, and its reset control all show the draft's miss-boost. How: This reads conDraObj.value, treating a missing or zero value as 0.
	const isaActBoo = conDraObj.active !== false;                   // What: Is-An Active Boolean. Why: The title, summary, and switch all follow whether the conditional is on. How: This is true unless conDraObj.active is exactly false, so a missing value counts as active.
	const oddPerNum = conDraObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM; // What: Odds Percentage Number. Why: The odds summary, stepper, and step handlers all read the resolved odds. How: This reads conDraObj.oddsPct, falling back to the shared default odds when it is missing.

	const isaFulBoo = chrValNum >= thrValNum; // What: Is-A Full Boolean. Why: The Fill/Refill row's summary and button both depend on whether the charge has reached its ceiling. How: This is true once chrValNum is at or past thrValNum.

	const chrSubEle = isaFulBoo // What: Charge Subtitle Element. Why: The Fill/Refill row's live summary reads differently once the charge is full. How: This renders the full phrasing at the ceiling, and otherwise the rounded charge.
		? <>conditional is <strong>fully charged</strong></>                       // What: Full Charge Branch. Why: At the ceiling the summary only needs to say it is full. How: This phrases it as "conditional is fully charged".
		: <>conditional at <strong>{ Math.round( chrValNum ) } charge</strong></>; // What: Partial Charge Branch. Why: Below the ceiling the summary gives the charge. How: This phrases it as "conditional at N charge".

	// #endregion Row Values



	return (


		<div
			className={` ${ cssModObj.conConDiv }   ${ isaInlBoo ? cssModObj.conConDivInline : '' } `}

			data-element-name-hook='conConDiv'
		>{ /* What: Conditional Controls Div Element. Why: This is CodConCom's own root element, holding every field and settings block below. How: This renders as a plain div, switching to the tighter inline layout via a modifier class when isaInlBoo is true. Its data-element-name-hook is read by help mode. */ }


			{ !hidNamBoo && ( // What: Name Field Visibility Check. Why: The caller can opt out of the whole name field via hidNamBoo. How: This renders the name field only while hidNamBoo is false.


				<div
					className={ cssModObj.forFieDiv }

					data-element-name-hook='forFieDiv'
				>{ /* What: Form Field Div Element. Why: This groups the conditional-name label, input, and its own validation error as one field. How: This is omitted entirely whenever the caller passed hidNamBoo. Its data-element-name-hook is read by the tours and help mode. */ }


					<label
						className={ cssModObj.forLabLab }

						htmlFor={ `conNamInp--${ insIdeStr }` }
					>Conditional name</label>{ /* What: Form Label Label Element. Why: This is the name field's own visible label, tied to the input below via htmlFor. How: This renders the literal text "Conditional name". */ }

					<input
						id={ `conNamInp--${ insIdeStr }` }

						className={ cssModObj.forTexInp }

						maxLength={ 40 }
						placeholder='Skip on rainy days'
						type='text'
						value={ conDraObj.name }

						aria-describedby={ errIdeFun( insIdeStr ) }
						aria-invalid={ !!namErrStr }

						onBlur={ ( bluEveObj ) => tidNamFun( bluEveObj.target.value ) } // What: On Blur. Why: A typed name should be tidied once the user leaves the field, not on every keystroke. How: This hands the field's value to tidNamFun.
						onChange={ ( chaEveObj ) => patSetFun( { name : chaEveObj.target.value } ) }
						onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) tidNamFun( keyEveObj.currentTarget.value ); } } // What: On Key Down. Why: Enter should tidy the name while the field keeps focus. How: This hands the field's value to tidNamFun on Enter.
					/>{ /* What: Form Text Input Element. Why: This is the actual editable conditional-name field. How: This commits every keystroke to conDraObj.name directly, and tidies the value on blur or Enter. */ }

					<p
						id={ errIdeFun( insIdeStr ) }

						className={ cssModObj.forErrPar }

						data-error-leave-active={ namLeaObj.cloBoo || undefined }

						role='alert'

						onAnimationEnd={ namLeaObj.onLeaEndFun }
					>{ namLeaObj.valAny }</p>{ /* What: Form Error Paragraph Element. Why: A colliding or otherwise invalid typed name needs a visible reason why, and an alert region has to be in the page, empty, from the first render to be announced when its message arrives. How: This renders the message from namLeaObj, which holds the last caller-supplied namErrStr through its fade out, and sits out of the layout while empty. The name input describes itself through it. */ }


				</div>


			) }


			<div
				className={` ${ cssModObj.forFieDiv }   ${ cssModObj.forFieDivCardtext } `}

				data-element-name-hook='forFieDiv'
			>{ /* What: Form Field Div Element. Why: This groups the day-off replacement card text's own label, help text, and input as one field. How: This is always shown, unlike the name field, since a conditional's day-off card shows this text, and its forFieDivCardtext modifier class lets the inline layout lay it out as a row. Its data-element-name-hook is read by the tours and help mode. */ }


				<div
					className={ cssModObj.carTexDiv }

					data-element-name-hook='carTexDiv'
				>{ /* What: Card Text Div Element. Why: The label and its own help paragraph read best grouped together, apart from the input itself. How: This wraps the label and help paragraph below. Its data-element-name-hook is read by help mode. */ }


					<label
						className={ cssModObj.forLabLab }

						htmlFor={ `carTexInp--${ insIdeStr }` }
					>Replacement card text</label>{ /* What: Form Label Label Element. Why: This is the card-text field's own visible label. How: This renders the literal text "Replacement card text". */ }

					<p className={ cssModObj.forHelPar }>This is the text that is shown on the card that appears on your todo list when this conditional suppresses its picker.</p>{ /* What: Form Help Paragraph Element. Why: A user configuring this field for the first time needs to know where and when this text appears. How: This renders a fixed explanatory sentence beneath the label. */ }


				</div>

				<input
					id={ `carTexInp--${ insIdeStr }` }

					className={ cssModObj.forTexInp }

					maxLength={ 60 }
					placeholder='Picker suppressed for today'
					type='text'
					value={ conDraObj.cardText }

					onChange={ ( chaEveObj ) => patSetFun( { cardText : chaEveObj.target.value } ) }
				/>{ /* What: Form Text Input Element. Why: This is the actual editable replacement card text field. How: This commits every keystroke straight to conDraObj.cardText. */ }


			</div>



			<div className={ cssModObj.typGroDiv }>{ /* What: Type Group Div Element. Why: The mode radio and every per-mode settings block below need one shared wrapping element for layout. How: This wraps, in order, the mode fieldset, the random mode's 50/50 note, the Odds block, and the ease-mode settings block, each of those three in its own ColDisCom, then the Active row. */ }


				<fieldset
					className={ cssModObj.forFieFie }

					data-element-name-hook='forFieFie'
				>{ /* What: Form Field Fieldset Element. Why: The mode radio's own options are a single logical group of controls. How: This wraps the legend and the mode radio list below. Its data-element-name-hook is read by the tours and help mode. */ }


					<legend className={ cssModObj.forLabLeg }>Conditional type</legend>{ /* What: Form Label Legend Element. Why: A fieldset needs its own legend to label the group for assistive tech. How: This renders the literal text "Conditional type". */ }



					<div className={ isaInlBoo ? '' : cssModObj.modCarDiv }>{ /* What: Mode Card Div Element. Why: The card variant wraps the radio list in its own bordered card, while the inline variant needs no extra wrapper styling. How: This applies the card class only when isaInlBoo is false. */ }


						<div
							className={ cssModObj.conModDiv }

							data-element-name-hook='conModDiv'
						>{ /* What: Conditional Mode Div Element. Why: This is the actual list of mode options the user picks from. How: This maps SED_NAM_OBJ.MOD_DEF_OBJ below into one option label per mode. Its data-element-name-hook is read by help mode. */ }


							{ Object.entries( SED_NAM_OBJ.MOD_DEF_OBJ ).map( ( [ modKeyStr, modConObj ] ) => { // What: Mode Option List Render. Why: One radio option is needed per configured mode, and the set of modes is data shared with the picker editor, not hardcoded markup. How: This maps SED_NAM_OBJ.MOD_DEF_OBJ to one label per entry, keyed by its own mode key.


								const modSelBoo = curModStr === modKeyStr; // What: Mode Selected Boolean. Why: Both the label's own selected styling and the nested ColDisCom below need to know whether this specific option is the currently-selected one. How: This compares modKeyStr against curModStr.



								return (


									<label
										key={ modKeyStr }

										className={ cssModObj.modOptLab }

										data-option-select-active={ modSelBoo || undefined } // What: Option Select Active Attribute. Why: The option's styling keys off this attribute. How: This is present only while modSelBoo is true, since undefined drops the attribute entirely.
									>{ /* What: Mode Option Label Element. Why: This is one clickable mode option, marking itself with data-option-select-active when it is the current selection. How: This wraps the radio input, the dot, and the name/hint text below. */ }


										<input
											className={ cssModObj.modOptInp }

											name={ `conModRad--${ insIdeStr }` }

											checked={ modSelBoo }
											type='radio'

											onChange={ () => patSetFun({ // What: On Change. Why: Switching mode must also reset the fields whose meaning depends on the mode. How: This patches the new mode plus a matching triggered/value starting point.


												mode      : modKeyStr as ModNamTyp,                       // What: Mode. Why: This is the newly selected mode. How: This is modKeyStr. // What: Type Assertion Note. Why: Object.entries types its keys as plain strings. How: modKeyStr is read as a mode name, since it comes from the mode table's own keys.
												triggered : CON_NAM_OBJ.staTrgFun( modKeyStr ),           // What: Triggered. Why: Ease-down starts charged and so triggered, every other mode starts untriggered. How: This reads CON_NAM_OBJ.staTrgFun.
												value     : PIC_NAM_OBJ.staValFun( modKeyStr, thrValNum ) // What: Value. Why: Ease-down starts fully charged at its threshold, every other mode starts empty. How: This calls PIC_NAM_OBJ.staValFun with thrValNum.


											}) }
										/>{ /* What: Mode Option Input Element. Why: This is the actual selectable control for this mode option. How: This checks itself against modSelBoo and, on selection, patches mode plus the value/triggered reset every mode switch needs. */ }

										<span
											className={ cssModObj.modDotSpa }

											aria-hidden='true'
										/>{ /* What: Mode Dot Span Element. Why: This is the small decorative marker showing the option's own on/off state via CSS. How: This renders empty, its ring color and fill keying off its parent label's own data-option-select-active. */ }



										<span className={ cssModObj.modTexSpa }>{ /* What: Mode Text Span Element. Why: The option's own name and its expandable hint text need to sit together as one unit. How: This wraps the name span and the ColDisCom below. */ }


											<span className={ cssModObj.modNamSpa }>{ modConObj.labStr }</span>{ /* What: Mode Name Span Element. Why: This is the option's own visible mode name. How: This renders modConObj's own label. */ }



											<ColDisCom open={ modSelBoo }>{ /* What: Collapse Disclosure Component. Why: The longer explanation of a mode should only take up space while that mode is actually selected. How: This animates the hint text below open only while modSelBoo is true. */ }


												{ CON_HIN_OBJ[ modKeyStr ].map( ( parTexStr, parIndNum ) => ( // What: Hint Paragraph Map. Why: A conditional-specific hint is 2 paragraphs, each needing its own span, and CON_HIN_OBJ holds an array for every mode. How: This maps each paragraph string to one keyed span.


													<span
														key={ parIndNum }

														className={ cssModObj.modHinSpa }
													>{ parTexStr }</span> // What: Mode Hint Span Element. Why: This is one paragraph of the selected mode's own explanation. How: This renders parTexStr, keyed by its own index.


												))}


											</ColDisCom>


										</span>


									</label>


								);


							})}


						</div>


					</div>


				</fieldset>



				<ColDisCom open={ curModStr === 'random' }>{ /* What: Collapse Disclosure Component. Why: The random mode has no adjustable settings at all, just a note explaining why. How: This animates the fixed 50/50 explanation open only while curModStr is 'random'. */ }


					<div
						className={ cssModObj.conTypDiv }

						data-element-name-hook='conTypDiv'
					>{ /* What: Conditional Type Div Element. Why: This groups the random mode's own single explanatory row using the shared editor row layout every other mode's settings reuse. How: This wraps the one editor row below. Its data-element-name-hook is read by help mode. */ }


						<NonRowCom
							claModObj={ cssModObj }
							subTexStr={ RAN_NOT_STR }
							weiHooStr='weiNonSpa'
						/>{ /* What: None Row Component. Why: Random mode has no odds to set, so the shared Weight row stands in for a control. How: This shows the RAN_NOT_STR explanation and a "No weight" note. Its data-element-name-hook values are read by help mode and the tours. */ }


					</div>


				</ColDisCom>



				<ColDisCom open={ useWeiBoo }>{ /* What: Collapse Disclosure Component. Why: Only the weighted and dynamic modes have an adjustable odds percentage. How: This animates the Odds row, and for dynamic the nested Boost row, open only while useWeiBoo is true. */ }


					<div
						className={ cssModObj.conTypDiv }

						data-element-name-hook='conTypDiv'
					>{ /* What: Conditional Type Div Element. Why: This groups the weighted and dynamic modes' Odds row and the dynamic-only Boost row using the shared editor row layout. How: This wraps the Odds editor row and the nested Boost ColDisCom below. Its data-element-name-hook is read by help mode. */ }


						<div
							className={ cssModObj.ediRowDiv }

							data-element-name-hook='ediRowDiv'
						>{ /* What: Editor Row Div Element. Why: This is the shared row layout for the odds percentage control. How: This wraps the label block and the plus/minus stepper below. Its data-element-name-hook is read by the tours and help mode. */ }


							<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and live percentage summary need to sit together. How: This wraps the "Odds" title span and the live sub span below. */ }


								<span className={ cssModObj.ediNamSpa }>Odds</span>{ /* What: Editor Name Span Element. Why: This names the row's own control. How: This renders the literal text "Odds". */ }

								<span className={ cssModObj.ediSubSpa }><strong>{ oddPerNum }%</strong>{ ` chance to trigger${ isaDynBoo ? ' (before boost)' : '' }` }</span>{ /* What: Editor Sub Span Element. Why: The user needs to see the current odds value plainly, with a dynamic-mode caveat that boost adds on top of it. How: This bolds the resolved oddsPct and appends the caveat only while isaDynBoo is true. */ }


							</div>



							<WeiSteCom
								claModObj={ cssModObj }
								isaLowBoo={ oddPerNum <= ODD_MIN_NUM } // What: Is-A Low Boolean. Why: The lower button disables at the floor. How: This is true once oddPerNum is ODD_MIN_NUM or less.
								isaRaiBoo={ oddPerNum >= ODD_MAX_NUM } // What: Is-A Raise Boolean. Why: The raise button disables at the ceiling. How: This is true once oddPerNum is ODD_MAX_NUM or more.
								lowButRef={ lowButRef }
								raiButRef={ raiButRef }
								valTexStr={ `${ oddPerNum }%` }

								lowAriStr='Lower odds'
								raiAriStr='Raise odds'

								onLowWeiFun={ () => { // What: On Lower Weight Function. Why: The press that reaches the 10% floor disables this button, so focus must move to the raise button before it goes. How: This focuses the raise button when the new value is the floor, then lowers the odds.


									const nexOddNum = Math.max( ODD_MIN_NUM, oddPerNum - ODD_STE_NUM ); // What: Next Odds Number. Why: Whether this press reaches the floor decides where focus goes. How: This lowers the resolved oddsPct by ODD_STE_NUM, clamped at ODD_MIN_NUM.


									if ( nexOddNum <= ODD_MIN_NUM ) raiButRef.current?.focus( { preventScroll : true } ); // What: Floor Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This focuses the raise button, which stays usable at the floor.



									patSetFun( { oddsPct : nexOddNum } ); // What: Odds Step Down. Why: Odds move in 10-point steps and never drop below 10%. How: This writes the lowered odds.


								} }

								onRaiWeiFun={ () => { // What: On Raise Weight Function. Why: The press that reaches the 90% ceiling disables this button, so focus must move to the lower button before it goes. How: This focuses the lower button when the new value is the ceiling, then raises the odds.


									const nexOddNum = Math.min( ODD_MAX_NUM, oddPerNum + ODD_STE_NUM ); // What: Next Odds Number. Why: Whether this press reaches the ceiling decides where focus goes. How: This raises the resolved oddsPct by ODD_STE_NUM, clamped at ODD_MAX_NUM.


									if ( nexOddNum >= ODD_MAX_NUM ) lowButRef.current?.focus( { preventScroll : true } ); // What: Ceiling Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This focuses the lower button, which stays usable at the ceiling.



									patSetFun( { oddsPct : nexOddNum } ); // What: Odds Step Up. Why: Odds move in 10-point steps and never rise above 90%. How: This writes the raised odds.


								} }
							/>{ /* What: Weight Stepper Component. Why: The odds percentage needs a plain plus/minus control in 10-point steps. How: This shows the resolved oddsPct between the lower and raise buttons, each disabled at its limit. Its stepper div carries a data-element-name-hook that help mode reads. */ }


						</div>



						<ColDisCom open={ isaDynBoo }>{ /* What: Collapse Disclosure Component. Why: Only the dynamic mode has an accrued miss-boost to show and reset. How: This animates the Boost row open only while isaDynBoo is true. */ }


							<div
								className={ cssModObj.ediRowDiv }

								data-element-name-hook='ediRowDiv'
							>{ /* What: Editor Row Div Element. Why: This is the shared row layout for the dynamic mode's own boost display and reset control. How: This wraps the label block and the BooResCom control below. Its data-element-name-hook is read by the tours and help mode. */ }


								<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and live boost summary need to sit together. How: This wraps the "Boost" title span and the fading summary span below. */ }


									<span className={ cssModObj.ediNamSpa }>Boost</span>{ /* What: Editor Name Span Element. Why: This names the row's own control. How: This renders the literal text "Boost". */ }

									<span
										key={ booCurNum === 0 ? 'none' : 'boost' } // What: Boost State Key. Why: The summary should re-fade only when the boost starts or clears, not on every value change. How: This keys on whether any boost has accrued.

										className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
									>{ booCurNum === 0 ? <><strong>no bonus</strong> to odds, increases when not triggered</> : <><strong>+{ conDraObj.value }%</strong> to odds, resets when triggered</> }</span>{ /* What: Editor Sub Span Element. Why: The user needs to see whether a miss-boost has accrued yet, and what it is worth. How: This re-keys, and so re-fades, whenever the boost goes from zero to nonzero or back, its ediSubSpaFade class playing the fade on each remount. */ }


								</div>



								<div className={ cssModObj.ediConDiv }>{ /* What: Editor Control Div Element. Why: The control itself sits apart from the row's own label block. How: This wraps the BooResCom control below. */ }


									<BooResCom
										booValNum={ booCurNum } // What: Boost Value Number. Why: The boost control needs a number to show before the draft has one. How: This passes conDraObj.value, or 0 when it's missing.
										sufTexStr='%'

										onResBooFun={ () => patSetFun( { value : 0 } ) }
									/>{ /* What: Boost Reset Component. Why: A user who wants to discard an accrued miss-boost needs a direct way to zero it out. How: This shows the current boost value and zeroes conDraObj.value when reset. */ }


								</div>


							</div>


						</ColDisCom>


					</div>


				</ColDisCom>



				<ColDisCom open={ isaEasBoo }>{ /* What: Collapse Disclosure Component. Why: Only the ease-up and ease-down modes have a "Soonest"/"Latest" drift range and a "Fill"/"Refill" control. How: This animates the whole ease-mode settings block open only while isaEasBoo is true. */ }


					<div
						className={ cssModObj.conTypDiv }

						data-element-name-hook='conTypDiv'
					>{ /* What: Conditional Type Div Element. Why: The ease-mode settings need one wrapper for their bound rows and the Fill or Refill row. How: This groups the Soonest/Shortest row, the Latest/Longest row, and the direction-specific Fill/Refill row below. Its data-element-name-hook is read by help mode. */ }


						<EasRowCom
							claModObj={ cssModObj }
							dayValNum={ sooDayNum }
							isaDowBoo={ isaDowBoo }
							labTexStr={ sooLabStr }
							maxValNum={ DAY_MAX_NUM }
							subKeyStr={ String( sooDayNum ) }
							subTexEle={ sooSubStr }
							uniWorStr={ sooDayNum === 1 ? 'day' : 'days' } // What: Unit Word String. Why: The unit word must agree with the day count. How: This picks "day" for 1, else "days".

							ariLabStr={ sooLabStr }

							onSetValFun={ appSooFun }
						/>{ /* What: Ease Row Component. Why: This is the row for the "Soonest" bound ("Shortest" for ease-down), shown in days. How: This renders the row's own label, subtitle, and day count stepper, committing its changes through appSooFun. */ }



						<EasRowCom
							claModObj={ cssModObj }
							dayValNum={ latDayNum }
							isaDowBoo={ isaDowBoo }
							labTexStr={ latLabStr }
							maxValNum={ DAY_MAX_NUM }
							subKeyStr={ String( latDayNum ) }
							subTexEle={ latSubStr }
							uniWorStr={ latDayNum === 1 ? 'day' : 'days' } // What: Unit Word String. Why: The unit word must agree with the day count. How: This picks "day" for 1, else "days".

							ariLabStr={ latLabStr }

							onSetValFun={ appLatFun }
						/>{ /* What: Ease Row Component. Why: This is the row for the "Latest" bound ("Longest" for ease-down), shown in days. How: This renders the row's own label, subtitle, and day count stepper, committing its changes through appLatFun. */ }



						<ChrRowCom
							key={ isaDowBoo ? 'down' : 'up' } // What: Charge Row Key. Why: A mode switch between ease-up and ease-down must remount the row. How: This is 'down' while isaDowBoo is true, and 'up' otherwise.

							claModObj={ cssModObj }
							isaDisBoo={ isaFulBoo }
							isaDowBoo={ isaDowBoo } // What: Is-A Down Boolean. Why: The row belongs to ease-down or ease-up by direction. How: This marks the row as an ease-down row while true, and as an ease-up row otherwise, for help mode.
							isaFulBoo={ isaFulBoo }
							labTexStr={ isaDowBoo ? 'Refill' : 'Fill' } // What: Label Text String. Why: Ease-down reads "Refill" and ease-up reads "Fill". How: This picks the label by isaDowBoo.
							subTexEle={ chrSubEle }

							onFilActFun={ () => patSetFun( { triggered : true, value : thrValNum } ) } // What: On Fill Action Function. Why: A fully charged conditional is triggered in both ease directions, so filling must set both fields together. How: This sets value to thrValNum and triggered to true.
						/>{ /* What: Charge Row Component. Why: Either ease direction's own charge can be jumped straight to full instead of waiting out the drift or a fresh streak. How: This renders the Fill row under ease-up and the Refill row under ease-down. */ }


					</div>


				</ColDisCom>



				<div
					className={ cssModObj.conTypDiv }

					data-element-name-hook='conTypDiv'
				>{ /* What: Conditional Type Div Element. Why: The "Active" toggle applies regardless of mode, so it sits outside every mode-gated ColDisCom above. How: This wraps the one Active editor row below. Its data-element-name-hook is read by help mode. */ }


					<div
						className={ cssModObj.ediRowDiv }

						data-element-name-hook='ediRowDiv'
					>{ /* What: Editor Row Div Element. Why: This is the shared row layout for the enabled/disabled toggle. How: This wraps the label block and the switch button below. Its data-element-name-hook is read by the tours and help mode. */ }


						<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own state title and live explanation need to sit together. How: This wraps the fading state span and the fading explanation span below. */ }


							<span
								key={ isaActBoo ? 'active' : 'inactive' } // What: Active State Key. Why: The title should re-fade only when the toggle flips. How: This keys on active, treating a missing value as active.

								className={` ${ cssModObj.ediNamSpa }   ${ cssModObj.ediNamSpaFade } `}
							>{ isaActBoo ? 'Active' : 'Inactive' }</span>{ /* What: Editor Name Span Element. Why: The row's own title should read "Active" or "Inactive" to match the current toggle state. How: This re-keys, and so re-fades, whenever conDraObj.active flips, its ediNamSpaFade class playing the fade on each remount. */ }

							<span
								key={ isaActBoo ? ( isaDowBoo ? 'on-down' : 'on' ) : 'off' } // What: Active Summary Key. Why: The summary text changes with both the toggle and the ease-down direction, so either change should re-fade it. How: This keys on active, splitting the active case by isaDowBoo.

								className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
							>{ isaActBoo ? ( isaDowBoo ? <>conditional <strong>is active</strong>; the picker will not run until the conditional fully discharges</> : <>conditional <strong>is active</strong>; if triggered, the picker will not run for one cycle</> ) : <>conditional is <strong>inactive</strong>; the picker will always run</> }</span>{ /* What: Editor Sub Span Element. Why: The user needs a plain-English read of what the current toggle state actually does, which differs for ease-down. How: This re-keys, and so re-fades, whenever the active/direction combination changes, its ediSubSpaFade class playing the fade on each remount. */ }


						</div>



						<TogSwiCom
							butTypStr='button'
							claModObj={ cssModObj }

							ariCheBoo={ isaActBoo }
							ariLabStr='Active'
							swiRolStr='switch'

							onTogSwiFun={ () => patSetFun( { active : conDraObj.active === false } ) } // What: On Toggle Switch Function. Why: A conditional with no active field counts as active, so a plain negation would misread it. How: This sets active to true only when it is currently exactly false.
						/>{ /* What: Toggle Switch Component. Why: This is the actual enabled/disabled toggle control. How: This flips conDraObj.active and marks itself checked via aria-checked, which its own styling also keys off. Its button carries a data-element-name-hook that help mode and the test suites read. */ }


					</div>


				</div>


			</div>


		</div>


	);


}

// #endregion CodConCom

// #endregion Components



// #region Exports

export { CodConCom, conDraFun, errIdeFun }; // What: Named Exports. Why: This file offers the conditional editor, the draft builder that starts a brand-new conditional, and the name error's ID. How: This exports CodConCom (the editor component), conDraFun (the default-draft builder), and errIdeFun by name.

// #endregion Exports


