


// #region Imports

import cssModObj from './conditional-controls.module.css'; // What: CSS Module Object. Why: CodConCom's own styles live in its module. How: Each className reads its hashed class from here.
import React     from 'react';                             // What: React. Why: This file's components use React's own APIs and types. How: This is used directly (React.useId, for one).


import { BooResCom    } from './boost-reset.tsx';       // What: Boost Reset Component. Why: The dynamic mode's own accrued miss-boost needs a display plus a manual reset control. How: This is rendered in the dynamic-mode Boost row below.
import { ColDisCom    } from './collapse.tsx';          // What: Collapse Disclosure Component. Why: The mode hints and the per-mode settings blocks need to animate open and closed as the selected mode changes. How: This wraps each mode's hint text and each per-mode settings block in this file.
import { CON_NAM_OBJ  } from '../core/conditionals.ts'; // What: Conditionals Namespace Object. Why: The odds stepper and a brand-new draft fall back to the shared default odds. How: This reads CON_NAM_OBJ.DEF_ODD_NUM.
import { FilButCom    } from './fill-button.tsx';       // What: Fill Button Component. Why: The ease-up and ease-down modes both need a manual full-charge control. How: This is rendered in FilRowCom below, once per direction.
import { norConFun    } from '../core/pickers.ts';      // What: Normalize Conditional Function. Why: A typed conditional name needs the same tidy-casing rule pickers themselves already use. How: This is called on the name field's own blur and inside conDraFun below.
import { NumSteCom    } from './number-stepper.tsx';    // What: Number Stepper Component. Why: The ease-up and ease-down modes both need a plain increment/decrement control for their own "Soonest"/"Latest" day counts. How: This is rendered in BouRowCom below, once per bound.
import { PIC_NAM_OBJ  } from '../core/pickers.ts';      // What: Pickers Namespace Object. Why: The ease steppers show a drift range as days and write typed days back as drift values, against the shared full-charge ceiling. How: This is called for its drift and day conversions, and read for its shared defaults, such as THR_VAL_NUM.
import { SED_NAM_OBJ  } from '../state/seed.ts';        // What: Seed Namespace Object. Why: The mode radio below offers the modes and labels defined in the seed data. How: This is walked (MOD_DEF_OBJ) via Object.entries to render one radio option per mode.
import { useLeaMouFun } from './leave-mount.ts';        // What: Use Leave Mount Function. Why: The form's name error keeps its last message mounted while it fades out. How: This is called once in CodConCom to hold namErrStr through the leave.


import type { ConRcdTyp } from '../core/data-model.ts'; // What: Conditional Record Type. Why: The editor builds and edits a conditional draft. How: This types conDraFun's draft and CocProTyp's draft and patches.
import type { ModNamTyp } from '../core/data-model.ts'; // What: Mode Name Type. Why: A conditional's mode is one of the fixed mode names. How: This asserts the mode option's key as one.

// #endregion Imports



/**
 * conditional-controls.tsx = Conditional Controls
 *
 * @summary
 * CodConCom is the reusable "type + settings" editor for a single conditional,
 * bound to a plain draft object via onChange. It is shared by the Pickers
 * create-flow and the Data tab's conditional editor. It mirrors the per-item
 * picker controls: a mode radio (sharing its options with the picker editor's
 * mode radio, though its hint copy is its own), then whichever per-mode
 * settings block matches the selected mode (an Odds stepper for
 * weighted/dynamic, a Boost readout for dynamic, Soonest/Latest steppers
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

const CON_HIN_OBJ : Record< string, string[] > = { // What: Conditional Hint Object. Why: Conditional mode explanations differ from the picker editor's own SED_NAM_OBJ.MOD_DEF_OBJ hints, since a conditional's own effect (suppressing a picker) needs its own framing. How: This is looked up by mode key inside the mode radio's own ColDisCom below, falling back to SED_NAM_OBJ.MOD_DEF_OBJ's own hint when a mode has no override here.


	dynamic     : [ 'Ruleset: This conditional’s ruleset is exactly the same as the Weighted conditional, but it also adds a second value that increments the weighted value every time it does not trigger and then resets its value every time that it does.', 'Explanation: This is a good choice for mitigating almost all of the Truly Random drawbacks by tuning the % chance to make it more (or less) likely to trigger. Furthermore, by adding a dynamic value it makes it increasingly likely to trigger when it doesn’t and less likely when it does. For example, it can still be triggered multiple times in a row, or it can go a long time without being triggered, although it is much less likely to do so.' ], // What: Dynamic Hint. Why: The dynamic mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	'ease-down' : [ 'Ruleset: This conditional’s ruleset is the opposite of the Ease Up conditional. It makes it so that it is guaranteed to be triggered until its value reaches 0, at which point it will be ineligible for exactly one cycle. Said value will start at 100 and is decremented every cycle by a random amount within a user-defined range.', 'Explanation: This is a good choice for ensuring that the conditional stays triggered for at least N days and then is not triggered for exactly one day. For example, it must remain triggered for at least a week and must not remain triggered for more than two weeks.' ],                                                                                    // What: Ease-Down Hint. Why: The ease-down mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	'ease-up'   : [ 'Ruleset: This conditional’s ruleset makes it so that it is ineligible to be triggered until its value reaches 100, at which point it is guaranteed to trigger. Said value will start at 0 and is incremented every cycle by a random amount within a user-defined range.', 'Explanation: This is a good choice for ensuring that the conditional can only be triggered once every N days and can never be triggered multiple times in a row. For example, it can only be triggered at most once a week and must be triggered at least once every two weeks.' ], // What: Ease-Up Hint. Why: The ease-up mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	random      : [ 'Ruleset: This conditional’s ruleset uses a non-adjustable, static value of 50% for triggering the conditional.', 'Explanation: This is a good choice for being truly random, but it also has some drawbacks. For example, it can be triggered multiple times in a row, or it can go a long time without being triggered.' ], // What: Random Hint. Why: The random mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.
	weighted    : [ 'Ruleset: This conditional’s ruleset uses an adjustable, weighted value that ranges from 10% to 90%, with a default of 50%, for triggering the conditional.', 'Explanation: This is a good choice for mitigating some of the Truly Random drawbacks by tuning the % chance to make it more (or less) likely to trigger. For example, it can still be triggered multiple times in a row, or it can go a long time without being triggered, although it is less likely to do so.' ] // What: Weighted Hint. Why: The weighted mode needs its own conditional-specific ruleset and explanation paragraphs. How: This is a 2-paragraph array rendered one span per paragraph.


};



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
 * conditional already sharing that base name (compared case-
 * insensitively), so a picker can accumulate several conditionals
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
		weight    : 1                                // What: Weight. Why: This mirrors the picker item default weight, kept for parity even though conditionals do not currently expose their own weight control. How: This is a fixed starting value of 1.


	};


};

// #endregion conDraFun

// #endregion Helpers



// #region Components

type BocProTyp = { dayValNum : number, isaDowBoo : boolean, labTexStr : string, onSetValFun : ( dayCouNum : number ) => void, subTexStr : string }; // What: Bound-Row-Component Props Type. Why: Each drift bound row names its own bound and day count, with its own subtitle and setter. How: This types BouRowCom's props.

// #region BouRowCom

/**
 * BouRowCom = Bound Row Component
 *
 * @summary
 * Renders one drift bound row of the ease-mode settings, the
 * "Soonest"/"Shortest" or "Latest"/"Longest" bound: its label, a live
 * subtitle that fades whenever the day count changes, and a day count
 * stepper with its unit word. The row is marked with its ease direction
 * so help mode can tell the two apart.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.dayValNum   - Day Value Number: The bound's day count.
 * @param props.isaDowBoo   - Is-A Down Boolean: {@link isaDowBoo}
 * @param props.labTexStr   - Label Text String: The row's own label, also
 *                            the stepper's accessible name.
 * @param props.onSetValFun - On Set Value Function: Called with the new day
 *                            count.
 * @param props.subTexStr   - Sub Text String: The row's own subtitle.
 *
 * @returns The drift bound row.
 *
 * @example
 * ```tsx
 * BouRowCom({ dayValNum, isaDowBoo, labTexStr, ... }) // => <BouRowCom />
 * ```
 *
*/

function BouRowCom ( { dayValNum, isaDowBoo, labTexStr, onSetValFun, subTexStr } : BocProTyp ) : React.JSX.Element {


	return (


		<div
			className={ cssModObj.ediRowDiv }

			data-ease-down-active={ isaDowBoo || undefined } // What: Ease Down Active Attribute. Why: Help mode finds this row as an ease-down row without reading its classes. How: This is present only while isaDowBoo is true, since undefined drops the attribute entirely.
			data-ease-up-active={ !isaDowBoo || undefined } // What: Ease Up Active Attribute. Why: Help mode finds this row as an ease-up row without reading its classes. How: This is present only while isaDowBoo is false, since undefined drops the attribute entirely.
			data-element-name-hook='ediRowDiv'
		>{ /* What: Editor Row Div Element. Why: This is the shared row layout for one drift bound. How: This wraps the label block and the NumSteCom control below. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and live day-count summary need to sit together. How: This wraps the title span and the fading summary span below. */ }


				<span className={ cssModObj.namRowSpa }><span className={ cssModObj.ediNamSpa }>{ labTexStr }</span>{ /* What: Editor Name Span Element. Why: This is the label text itself, styled apart from its own row wrapper. How: This renders labTexStr. */ }</span>{ /* What: Name Row Span Element. Why: This names the row's own control. How: This wraps the label text span in an inline row. */ }

				<span
					key={ dayValNum }

					className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
				>{ subTexStr }</span>{ /* What: Editor Sub Span Element. Why: The user needs a plain-English read of what this day count actually means for the current direction. How: This re-keys, and so re-fades, whenever dayValNum changes, its ediSubSpaFade class playing the fade on each remount. */ }


			</div>



			<div className={ cssModObj.ediConDiv }>{ /* What: Editor Control Div Element. Why: The stepper control itself sits apart from the row's own label block. How: This wraps the NumSteCom and its own unit label below. */ }


				<NumSteCom
					maxValNum={ 100 }
					minValNum={ 1 }
					value={ dayValNum }

					ariLabStr={ labTexStr }

					onSetValFun={ onSetValFun }
				/>{ /* What: Number Stepper Component. Why: This is the actual increment/decrement control for the drift bound. How: This passes each new day count to onSetValFun, limited to 1 through 100. */ }



				<span
					className={ cssModObj.easUniSpa }

					data-element-name-hook='easUniSpa'
				>{ dayValNum === 1 ? 'day' : 'days' }</span>{ /* What: Ease Unit Span Element. Why: The stepper's own raw number needs a "day"/"days" unit alongside it. How: This pluralizes based on dayValNum. Its data-element-name-hook is read by help mode. */ }


			</div>


		</div>


	);


}

// #endregion BouRowCom



type FrcProTyp = { chrValNum : number, isaDowBoo : boolean, labTexStr : string, onFilActFun : () => void, thrValNum : number }; // What: Fill-Row-Component Props Type. Why: Each full-charge row names its own action and direction and shows the charge against its ceiling. How: This types FilRowCom's props.

// #region FilRowCom

/**
 * FilRowCom = Fill Row Component
 *
 * @summary
 * Renders the ease-mode settings' full-charge row, "Fill" for ease-up and
 * "Refill" for ease-down: its label, a live summary of the current charge
 * that fades whenever the charge reaches or leaves full, and a button that
 * jumps the charge straight to full, disabled once it's already full. The
 * row is marked with its ease direction so help mode can tell the two
 * apart.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.chrValNum   - Charge Value Number: The conditional's current
 *                            charge.
 * @param props.isaDowBoo   - Is-A Down Boolean: Whether the row is ease-down's
 *                            Refill row rather than ease-up's Fill row.
 * @param props.labTexStr   - Label Text String: The row's own label, also
 *                            the button's text.
 * @param props.onFilActFun - On Fill Action Function: Called when the button
 *                            is pressed.
 * @param props.thrValNum   - Threshold Value Number: {@link thrValNum}
 *
 * @returns The full-charge row.
 *
 * @example
 * ```tsx
 * FilRowCom({ chrValNum, isaDowBoo, labTexStr, ... }) // => <FilRowCom />
 * ```
 *
*/

function FilRowCom ( { chrValNum, isaDowBoo, labTexStr, onFilActFun, thrValNum } : FrcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ cssModObj.ediRowDiv }

			data-ease-down-active={ isaDowBoo || undefined } // What: Ease Down Active Attribute. Why: Help mode finds the Refill row as an ease-down row without reading its classes. How: This is present only while isaDowBoo is true, since undefined drops the attribute entirely.
			data-ease-up-active={ !isaDowBoo || undefined } // What: Ease Up Active Attribute. Why: Help mode finds the Fill row as an ease-up row without reading its classes. How: This is present only while isaDowBoo is false, since undefined drops the attribute entirely.
			data-element-name-hook='ediRowDiv'
		>{ /* What: Editor Row Div Element. Why: The conditional's own charge can be jumped straight to full instead of waiting out the drift or a fresh streak. How: This wraps the label block and the FilButCom button below. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and live charge summary need to sit together. How: This wraps the title span and the fading charge summary span below. */ }


				<span className={ cssModObj.ediNamSpa }>{ labTexStr }</span>{ /* What: Editor Name Span Element. Why: This names the row's own control. How: This renders labTexStr. */ }

				<span
					key={ chrValNum >= thrValNum ? 'full' : 'part' } // What: Charge State Key. Why: The summary should re-fade only when the charge reaches or leaves full, not on every value change. How: This keys on whether chrValNum has reached thrValNum.

					className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
				>{ chrValNum >= thrValNum ? <>conditional is <strong>fully charged</strong></> : <>conditional at <strong>{ Math.round( chrValNum ) } charge</strong></> }</span>{ /* What: Editor Sub Span Element. Why: The user needs to see the current charge, or know it is already full, before deciding to fill it. How: This re-keys, and so re-fades, whenever the full/part state flips, its ediSubSpaFade class playing the fade on each remount. */ }


			</div>



			<FilButCom
				isaDisBoo={ chrValNum >= thrValNum }
				labTexStr={ labTexStr }

				onFilActFun={ onFilActFun }
			/>{ /* What: Fill Button Component. Why: This is the actual jump-to-full control. How: This calls onFilActFun, disabling itself once already full. */ }


		</div>


	);


}

// #endregion FilRowCom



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

	const namLeaObj = useLeaMouFun( namErrStr ?? null ); // What: Name Leave Object. Why: The name error must stay mounted through its fade out after the error clears. How: This keeps the last namErrStr in the paragraph until the leave animation ends, or null when none was shown.

	const insIdeStr = React.useId(); // What: Instance Identifier String. Why: This component is reused in more than one place at once (see the file header comment), so its own field IDs and the mode radio's own name must never collide across instances. How: This calls React.useId() once per mount, appended to every ID/name below.



	const patSetFun = ( patValObj : Partial< ConRcdTyp > ) => onChange( { ...conDraObj, ...patValObj } ); // What: Patch Set Function. Why: Every field editor below needs one shared way to merge a partial change into the caller-owned conDraObj. How: This spreads conDraObj and then patValObj on top of it, passing the merged result to onChange.



	// #region Mode Flags

	const curModStr = conDraObj.mode || 'random';                           // What: Current Mode String. Why: The mode flags and the per-mode settings blocks below read the conditional's own currently-selected mode. How: This falls back to 'random' for a brand-new conDraObj with no mode set yet.
	const isaEasBoo = curModStr === 'ease-up' || curModStr === 'ease-down'; // What: Is-An Ease Boolean. Why: The ease-up and ease-down modes share one settings block, distinct from the probability-family modes. How: This is true only for those 2 mode keys.
	const isaDowBoo = curModStr === 'ease-down';                            // What: Is-A Down Boolean. Why: Ease-up and ease-down share most of their own settings block but differ in a few labels and directions. How: This is true only for the 'ease-down' mode key.
	const useWeiBoo = curModStr === 'weighted' || curModStr === 'dynamic';  // What: Use Weight Boolean. Why: The weighted and dynamic modes share one Odds settings block, distinct from random and the ease modes. How: This is true only for those 2 mode keys.
	const isaDynBoo = curModStr === 'dynamic';                              // What: Is-A Dynamic Boolean. Why: Only the dynamic mode also shows its own Boost row inside the shared Odds block. How: This is true only for the 'dynamic' mode key.
	const isaInlBoo = layVarStr === 'inline';                               // What: Is-An Inline Boolean. Why: The inline variant needs a tighter layout than the card variant. How: This is true only when the caller passed layVarStr='inline'.

	// #endregion Mode Flags



	// #region Ease Range Controls

	const easMinNum = conDraObj.easeMin ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin; // What: Ease Minimum Number. Why: The ease-mode settings block needs a resolved lower bound of the drift range, defaulting a brand-new conDraObj to the pickers' default band. How: This reads conDraObj.easeMin, falling back to DEF_EAS_OBJ's when it is nullish.
	const easMaxNum = conDraObj.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax; // What: Ease Maximum Number. Why: The ease-mode settings block needs a resolved upper bound of the drift range, defaulting a brand-new conDraObj to the pickers' default band. How: This reads conDraObj.easeMax, falling back to DEF_EAS_OBJ's when it is nullish.
	const sooDayNum = PIC_NAM_OBJ.driDayFun( easMaxNum );                   // What: Soonest Day Number. Why: The Soonest/Shortest stepper below needs a plain day count, not the raw drift amount it is derived from. How: This calls PIC_NAM_OBJ.driDayFun against easMaxNum.
	const latDayNum = PIC_NAM_OBJ.driDayFun( easMinNum );                   // What: Latest Day Number. Why: The Latest/Longest stepper below needs a plain day count, not the raw drift amount it is derived from. How: This calls PIC_NAM_OBJ.driDayFun against easMinNum.


	const appSooFun = ( dayCouNum : number ) => { // What: Apply Soonest Function. Why: Editing the Soonest/Shortest stepper must convert its own day count back into a drift amount and commit it. How: This clamps dayCouNum to [1, 100], converts it via PIC_NAM_OBJ.dayDriFun, and patches easeMax, lowering easeMin to match if it would otherwise sit above it.


		const newAmoNum = PIC_NAM_OBJ.dayDriFun( Math.max( 1, Math.min( 100, dayCouNum ) ) ); // What: New Amount Number. Why: The clamped day count must be converted back into the drift amount easeMax actually stores. How: This calls PIC_NAM_OBJ.dayDriFun against dayCouNum, clamped to [1, 100] first.


		patSetFun({ // What: Ease Maximum Patch Call. Why: Raising the soonest bound past the latest bound would invert the range, so easeMin is pulled down to match when needed. How: This commits the new easeMax alongside whichever of easMinNum/newAmoNum is smaller.


			easeMax : newAmoNum,                       // What: Ease Maximum. Why: This is the new soonest bound, as a drift amount. How: This is newAmoNum.
			easeMin : Math.min( easMinNum, newAmoNum ) // What: Ease Minimum. Why: The latest bound's drift amount must never sit above the soonest bound's drift amount. How: This keeps easMinNum unless newAmoNum is smaller.


		});


	};



	const appLatFun = ( dayCouNum : number ) => { // What: Apply Latest Function. Why: Editing the Latest/Longest stepper must convert its own day count back into a drift amount and commit it. How: This clamps dayCouNum to [1, 100], converts it via PIC_NAM_OBJ.dayDriFun, and patches easeMin, raising easeMax to match if it would otherwise fall below it.


		const newAmoNum = PIC_NAM_OBJ.dayDriFun( Math.max( 1, Math.min( 100, dayCouNum ) ) ); // What: New Amount Number. Why: The clamped day count must be converted back into the drift amount easeMin actually stores. How: This calls PIC_NAM_OBJ.dayDriFun against dayCouNum, clamped to [1, 100] first.


		patSetFun({ // What: Ease Minimum Patch Call. Why: Lowering the latest bound past the soonest bound would invert the range, so easeMax is pulled up to match when needed. How: This commits the new easeMin alongside whichever of easMaxNum/newAmoNum is larger.


			easeMax : Math.max( easMaxNum, newAmoNum ), // What: Ease Maximum. Why: The soonest bound's drift amount must never sit below the latest bound's drift amount. How: This keeps easMaxNum unless newAmoNum is larger.
			easeMin : newAmoNum                         // What: Ease Minimum. Why: This is the new latest bound, as a drift amount. How: This is newAmoNum.


		});


	};



	const sooLabStr = isaDowBoo ? 'Shortest' : 'Soonest'; // What: Soonest Label String. Why: Ease-down phrases this bound as "Shortest" instead of "Soonest". How: This picks the label based on isaDowBoo.
	const latLabStr = isaDowBoo ? 'Longest' : 'Latest';   // What: Latest Label String. Why: Ease-down phrases this bound as "Longest" instead of "Latest". How: This picks the label based on isaDowBoo.

	const sooSubStr = isaDowBoo // What: Soonest Sub String. Why: The Soonest/Shortest row's own summary phrase reads differently for each direction. How: This picks the ease-down or ease-up phrase below based on isaDowBoo.
		? `stays triggered ${ sooDayNum } ${ sooDayNum === 1 ? 'day' : 'days' } minimum` // What: Ease-Down Soonest Phrase. Why: For ease-down this bound is a floor on how long the conditional stays triggered, not a wait before it can trigger. How: This names sooDayNum, pluralizing "day" to match it.
		: `${ sooDayNum } ${ sooDayNum === 1 ? 'day' : 'days' } until it can trigger`;   // What: Ease-Up Soonest Phrase. Why: For ease-up this bound is a wait before the conditional can first trigger. How: This names sooDayNum, pluralizing "day" to match it.

	const latSubStr = isaDowBoo // What: Latest Sub String. Why: The Latest/Longest row's own summary phrase reads differently for each direction. How: This picks the ease-down or ease-up phrase below based on isaDowBoo.
		? `stays triggered ${ latDayNum } ${ latDayNum === 1 ? 'day' : 'days' } maximum` // What: Ease-Down Latest Phrase. Why: For ease-down this bound is a ceiling on how long the conditional stays triggered. How: This names latDayNum, pluralizing "day" to match it.
		: `${ latDayNum } ${ latDayNum === 1 ? 'day' : 'days' } until it must trigger`;  // What: Ease-Up Latest Phrase. Why: For ease-up this bound is a deadline before the conditional must trigger. How: This names latDayNum, pluralizing "day" to match it.

	// #endregion Ease Range Controls



	const thrValNum = conDraObj.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM; // What: Threshold Value Number. Why: The Fill/Refill row below needs the conditional's own resolved charge ceiling to know when it is already full. How: This reads conDraObj.threshold, falling back to THR_VAL_NUM when it is nullish.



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

						aria-describedby={ `conNamErr--${ insIdeStr }` }
						aria-invalid={ !!namErrStr }

						onBlur={ ( bluEveObj ) => { // What: Name Blur Handler. Why: A typed name should be tidied once the user leaves the field, not on every keystroke. How: This normalizes the value via norConFun and patches it back when non-empty.


							const norNamStr = norConFun( bluEveObj.target.value ); // What: Normalize Name String. Why: A typed name should be tidied to the same casing rule pickers use, once the field loses focus. How: This calls norConFun against the input's own current value.


							if ( norNamStr ) patSetFun( { name : norNamStr } ); // What: Tidy Name Patch Guard. Why: An empty or whitespace-only typed name has nothing worth tidying into place. How: This only patches conDraObj.name when norConFun actually returned something.


						} }
						onChange={ ( chaEveObj ) => patSetFun( { name : chaEveObj.target.value } ) }
						onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) keyEveObj.currentTarget.blur(); } } // What: Enter Blur Shortcut. Why: Pressing Enter should finish the name the same way leaving the field does. How: This blurs the input on Enter, which runs onBlur's own tidy step.
					/>{ /* What: Form Text Input Element. Why: This is the actual editable conditional-name field. How: This commits every keystroke to conDraObj.name directly, tidies the value on blur, and treats Enter as a blur shortcut. */ }

					<p
						id={ `conNamErr--${ insIdeStr }` }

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

											onChange={ () => patSetFun({ // What: Mode Change Handler. Why: Switching mode must also reset the fields whose meaning depends on the mode. How: This patches the new mode plus a matching triggered/value starting point.


												mode      : modKeyStr as ModNamTyp,                   // What: Mode. Why: This is the newly selected mode. How: This is modKeyStr. // What: Type Assertion Note. Why: Object.entries types its keys as plain strings. How: modKeyStr is read as a mode name, since it comes from the mode table's own keys.
												triggered : modKeyStr === 'ease-down',                // What: Triggered. Why: Ease-down starts charged and so triggered, every other mode starts untriggered. How: This is true only for 'ease-down'.
												value     : modKeyStr === 'ease-down' ? thrValNum : 0 // What: Value. Why: Ease-down starts fully charged at its threshold, every other mode starts empty. How: This is thrValNum for 'ease-down', else 0.


											}) }
										/>{ /* What: Mode Option Input Element. Why: This is the actual selectable control for this mode option. How: This checks itself against modSelBoo and, on selection, patches mode plus the value/triggered reset every mode switch needs. */ }

										<span
											className={ cssModObj.modDotSpa }

											aria-hidden='true'
										/>{ /* What: Mode Dot Span Element. Why: This is the small decorative marker showing the option's own on/off state via CSS. How: This renders empty, its ring color and fill keying off its parent label's own data-option-select-active. */ }



										<span className={ cssModObj.modTexSpa }>{ /* What: Mode Text Span Element. Why: The option's own name and its expandable hint text need to sit together as one unit. How: This wraps the name span and the ColDisCom below. */ }


											<span className={ cssModObj.modNamSpa }>{ modConObj.labStr }</span>{ /* What: Mode Name Span Element. Why: This is the option's own visible mode name. How: This renders modConObj's own label. */ }



											<ColDisCom open={ modSelBoo }>{ /* What: Collapse Disclosure Component. Why: The longer explanation of a mode should only take up space while that mode is actually selected. How: This animates the hint text below open only while modSelBoo is true. */ }


												{ Array.isArray( CON_HIN_OBJ[ modKeyStr ] ) ? ( // What: Hint Array Check. Why: The conditional-specific hints above are each a 2-paragraph array, while a mode with no override here falls back to the shared SED_NAM_OBJ.MOD_DEF_OBJ hint array, rendered in one span. How: This picks between rendering one span per paragraph or a single fallback span.


													CON_HIN_OBJ[ modKeyStr ].map( ( parTexStr, parIndNum ) => ( // What: Hint Paragraph Map. Why: A conditional-specific hint is 2 paragraphs, each needing its own span. How: This maps each paragraph string to one keyed span.


														<span
															key={ parIndNum }

															className={ cssModObj.modHinSpa }
														>{ parTexStr }</span> // What: Mode Hint Span Element. Why: This is one paragraph of the selected mode's own explanation. How: This renders parTexStr, keyed by its own index.


													) )


												) : ( // What: Fallback Hint Branch. Why: A mode with no conditional-specific override still needs its own hint text. How: This renders a single span of modConObj's own hint from SED_NAM_OBJ.MOD_DEF_OBJ, since this branch runs only when CON_HIN_OBJ holds no array for the mode.


													<span className={ cssModObj.modHinSpa }>{ CON_HIN_OBJ[ modKeyStr ] || modConObj.hinArr }</span> // What: Mode Hint Span Element. Why: This is the selected mode's own fallback hint, shown when CON_HIN_OBJ holds no array for the mode. How: This renders modConObj's own hint, which the || fallback reaches since CON_HIN_OBJ holds no value for the mode here.


												) }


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


						<div
							className={ cssModObj.ediRowDiv }

							data-element-name-hook='ediRowDiv'
						>{ /* What: Editor Row Div Element. Why: This is the shared row layout (a label plus a control) reused across every mode's settings. How: This wraps the label block and the "No weight" text in place of an actual control. Its data-element-name-hook is read by the tours and help mode. */ }


							<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and explanatory sub-text need to sit together. How: This wraps the "Weight" title span and the RAN_NOT_STR sub span below. */ }


								<span className={ cssModObj.ediNamSpa }>Weight</span>{ /* What: Editor Name Span Element. Why: This names what the row would otherwise control. How: This renders the literal text "Weight". */ }

								<span className={ cssModObj.ediSubSpa }>{ RAN_NOT_STR }</span>{ /* What: Editor Sub Span Element. Why: The user needs to understand why there is no weight control at all for this mode. How: This renders the fixed RAN_NOT_STR explanation. */ }


							</div>

							<span
								className={ cssModObj.weiNonSpa }

								data-element-name-hook='weiNonSpa'
							>No weight</span>{ /* What: Weight None Span Element. Why: This fills the control slot the other modes use for an actual adjustable value. How: This renders the fixed literal text "No weight". Its data-element-name-hook is read by help mode. */ }


						</div>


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

								<span className={ cssModObj.ediSubSpa }><strong>{ conDraObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM }%</strong>{ ` chance to trigger${ isaDynBoo ? ' (before boost)' : '' }` }</span>{ /* What: Editor Sub Span Element. Why: The user needs to see the current odds value plainly, with a dynamic-mode caveat that boost adds on top of it. How: This bolds the resolved oddsPct and appends the caveat only while isaDynBoo is true. */ }


							</div>

							<div
								className={ cssModObj.weiSteDiv }

								data-element-name-hook='weiSteDiv'
							>{ /* What: Weight Stepper Div Element. Why: The odds percentage needs a plain plus/minus control in 10-point steps. How: This wraps the lower button, the live value, and the raise button below. Its data-element-name-hook is read by help mode. */ }


								<button
									ref={ lowButRef }

									className={ cssModObj.weiSteBut }

									disabled={ ( conDraObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM ) <= 10 }

									aria-label='Lower odds'

									onClick={ () => { // What: Odds Step Down Click. Why: The press that reaches the 10% floor disables this button, so focus must move to the raise button before it goes. How: This focuses the raise button when the new value is the floor, then lowers the odds.


										const nexOddNum = Math.max( 10, ( conDraObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM ) - 10 ); // What: Next Odds Number. Why: Whether this press reaches the floor decides where focus goes. How: This lowers the resolved oddsPct by 10, clamped at 10.


										if ( nexOddNum <= 10 ) raiButRef.current?.focus( { preventScroll : true } ); // What: Floor Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This focuses the raise button, which stays usable at the floor.



										patSetFun( { oddsPct : nexOddNum } ); // What: Odds Step Down. Why: Odds move in 10-point steps and never drop below 10%. How: This writes the lowered odds.


									} }
								>−</button>{ /* What: Weight Step Button Element. Why: This is the actual control for decreasing the odds percentage. How: This steps oddsPct down by 10, disabling itself at the 10 floor. */ }

								<span className={ cssModObj.weiValSpa }>{ conDraObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM }%</span>{ /* What: Weight Value Span Element. Why: The stepper needs its own plain numeric readout between the two buttons. How: This renders the resolved oddsPct directly. */ }

								<button
									ref={ raiButRef }

									className={ cssModObj.weiSteBut }

									disabled={ ( conDraObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM ) >= 90 }

									aria-label='Raise odds'

									onClick={ () => { // What: Odds Step Up Click. Why: The press that reaches the 90% ceiling disables this button, so focus must move to the lower button before it goes. How: This focuses the lower button when the new value is the ceiling, then raises the odds.


										const nexOddNum = Math.min( 90, ( conDraObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM ) + 10 ); // What: Next Odds Number. Why: Whether this press reaches the ceiling decides where focus goes. How: This raises the resolved oddsPct by 10, clamped at 90.


										if ( nexOddNum >= 90 ) lowButRef.current?.focus( { preventScroll : true } ); // What: Ceiling Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This focuses the lower button, which stays usable at the ceiling.



										patSetFun( { oddsPct : nexOddNum } ); // What: Odds Step Up. Why: Odds move in 10-point steps and never rise above 90%. How: This writes the raised odds.


									} }
								>+</button>{ /* What: Weight Step Button Element. Why: This is the actual control for increasing the odds percentage. How: This steps oddsPct up by 10, disabling itself at the 90 ceiling. */ }


							</div>


						</div>



						<ColDisCom open={ isaDynBoo }>{ /* What: Collapse Disclosure Component. Why: Only the dynamic mode has an accrued miss-boost to show and reset. How: This animates the Boost row open only while isaDynBoo is true. */ }


							<div
								className={ cssModObj.ediRowDiv }

								data-element-name-hook='ediRowDiv'
							>{ /* What: Editor Row Div Element. Why: This is the shared row layout for the dynamic mode's own boost display and reset control. How: This wraps the label block and the BooResCom control below. Its data-element-name-hook is read by the tours and help mode. */ }


								<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and live boost summary need to sit together. How: This wraps the "Boost" title span and the fading summary span below. */ }


									<span className={ cssModObj.ediNamSpa }>Boost</span>{ /* What: Editor Name Span Element. Why: This names the row's own control. How: This renders the literal text "Boost". */ }

									<span
										key={ ( conDraObj.value || 0 ) === 0 ? 'none' : 'boost' } // What: Boost State Key. Why: The summary should re-fade only when the boost starts or clears, not on every value change. How: This keys on whether any boost has accrued.

										className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
									>{ ( conDraObj.value || 0 ) === 0 ? <><strong>no bonus</strong> to odds, increases when not triggered</> : <><strong>+{ conDraObj.value }%</strong> to odds, resets when triggered</> }</span>{ /* What: Editor Sub Span Element. Why: The user needs to see whether a miss-boost has accrued yet, and what it is worth. How: This re-keys, and so re-fades, whenever the boost goes from zero to nonzero or back, its ediSubSpaFade class playing the fade on each remount. */ }


								</div>



								<div className={ cssModObj.ediConDiv }>{ /* What: Editor Control Div Element. Why: The control itself sits apart from the row's own label block. How: This wraps the BooResCom control below. */ }


									<BooResCom
										booValNum={ conDraObj.value || 0 } // What: Boost Value Fallback. Why: The boost control needs a number to show before the draft has one. How: This passes conDraObj.value, or 0 when it's missing.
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


						<BouRowCom
							dayValNum={ sooDayNum }
							isaDowBoo={ isaDowBoo }
							labTexStr={ sooLabStr }
							subTexStr={ sooSubStr }

							onSetValFun={ appSooFun }
						/>{ /* What: Bound Row Component. Why: This is the row for the "Soonest" bound ("Shortest" for ease-down), shown in days. How: This renders the row's own label, subtitle, and day count stepper, committing its changes through appSooFun. */ }



						<BouRowCom
							dayValNum={ latDayNum }
							isaDowBoo={ isaDowBoo }
							labTexStr={ latLabStr }
							subTexStr={ latSubStr }

							onSetValFun={ appLatFun }
						/>{ /* What: Bound Row Component. Why: This is the row for the "Latest" bound ("Longest" for ease-down), shown in days. How: This renders the row's own label, subtitle, and day count stepper, committing its changes through appLatFun. */ }



						{ !isaDowBoo && ( // What: Fill Row Visibility Check. Why: Only ease-up's own charge can be jumped straight to full via this shortcut. How: This renders the Fill row only while isaDowBoo is false.


							<FilRowCom
								chrValNum={ conDraObj.value ?? 0 }
								isaDowBoo={ false } // What: Is-A Down Boolean. Why: The Fill row belongs to ease-up. How: This is false, marking the row as an ease-up row for help mode.
								labTexStr='Fill'
								thrValNum={ thrValNum }

								onFilActFun={ () => patSetFun( { triggered : true, value : thrValNum } ) } // What: On Fill Action Function. Why: A fully charged conditional is triggered in both ease directions, so filling must set both fields together. How: This sets value to thrValNum and triggered to true.
							/> // What: Fill Row Component. Why: Ease-up's own charge can be jumped straight to full instead of waiting out the drift. How: This renders the Fill row, marked as an ease-up row.


						) }



						{ isaDowBoo && ( // What: Refill Row Visibility Check. Why: Only ease-down's own charge can be jumped straight back to full via this shortcut. How: This renders the Refill row only while isaDowBoo is true.


							<FilRowCom
								chrValNum={ conDraObj.value ?? 0 }
								isaDowBoo={ true } // What: Is-A Down Boolean. Why: The Refill row belongs to ease-down. How: This is true, marking the row as an ease-down row for help mode.
								labTexStr='Refill'
								thrValNum={ thrValNum }

								onFilActFun={ () => patSetFun( { triggered : true, value : thrValNum } ) } // What: On Fill Action Function. Why: A fully charged conditional is triggered in both ease directions, so filling must set both fields together. How: This sets value to thrValNum and triggered to true.
							/> // What: Fill Row Component. Why: Ease-down's own charge can be jumped straight back to full instead of waiting out a fresh streak. How: This renders the Refill row, marked as an ease-down row.


						) }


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
								key={ conDraObj.active !== false ? 'active' : 'inactive' } // What: Active State Key. Why: The title should re-fade only when the toggle flips. How: This keys on active, treating a missing value as active.

								className={` ${ cssModObj.ediNamSpa }   ${ cssModObj.ediNamSpaFade } `}
							>{ conDraObj.active !== false ? 'Active' : 'Inactive' }</span>{ /* What: Editor Name Span Element. Why: The row's own title should read "Active" or "Inactive" to match the current toggle state. How: This re-keys, and so re-fades, whenever conDraObj.active flips, its ediNamSpaFade class playing the fade on each remount. */ }

							<span
								key={ conDraObj.active !== false ? ( isaDowBoo ? 'on-down' : 'on' ) : 'off' } // What: Active Summary Key. Why: The summary text changes with both the toggle and the ease-down direction, so either change should re-fade it. How: This keys on active, splitting the active case by isaDowBoo.

								className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
							>{ conDraObj.active !== false ? ( isaDowBoo ? <>conditional <strong>is active</strong>; the picker will not run until the conditional fully discharges</> : <>conditional <strong>is active</strong>; if triggered, the picker will not run for one cycle</> ) : <>conditional is <strong>inactive</strong>; the picker will always run</> }</span>{ /* What: Editor Sub Span Element. Why: The user needs a plain-English read of what the current toggle state actually does, which differs for ease-down. How: This re-keys, and so re-fades, whenever the active/direction combination changes, its ediSubSpaFade class playing the fade on each remount. */ }


						</div>

						<button
							className={ cssModObj.togSwiBut }

							data-element-name-hook='togSwiBut'

							type='button'

							aria-checked={ conDraObj.active !== false }
							aria-label='Active'
							role='switch'

							onClick={ () => patSetFun( { active : conDraObj.active === false } ) } // What: Active Toggle Patch. Why: A conditional with no active field counts as active, so a plain negation would misread it. How: This sets active to true only when it is currently exactly false.
						>{ /* What: Toggle Switch Button Element. Why: This is the actual enabled/disabled toggle control. How: This flips conDraObj.active and marks itself checked via aria-checked, which its own styling also keys off. Its data-element-name-hook is read by help mode and the test suites. */ }


							<i className={ cssModObj.swiKnoIta } />{ /* What: Switch Knob Italic Element. Why: This is the switch's own purely decorative sliding knob. How: This renders empty, its slide across the track keying off its parent button's own aria-checked. */ }


						</button>


					</div>


				</div>


			</div>


		</div>


	);


}

// #endregion CodConCom

// #endregion Components



// #region Exports

export { CodConCom, conDraFun }; // What: Named Exports. Why: This file offers the conditional editor and the draft builder that starts a brand-new conditional. How: This exports CodConCom (the editor component) and conDraFun (the default-draft builder) by name.

// #endregion Exports


