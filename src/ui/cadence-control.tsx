


// #region Imports

import cssModObj from './cadence-control.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in cadence-control.module.css to its hashed module class.
import React     from 'react';                        // What: React. Why: CadConCom remembers its last non-daily cadence through React's own ref. How: This is used directly (React.useRef) instead of importing individual named hooks.


import { ancClaFun    } from '../utils/date.ts';        // What: Anchor Clamp Function. Why: A stored anchor day can outlast a month change. How: This caps the day shown in the summary and the select.
import { ancDimFun    } from '../utils/date.ts';        // What: Anchor Days-In-Month Function. Why: The yearly anchor day select needs the anchor month's length. How: This is called with a 1-based month, so February offers day 29.
import { CAD_NAM_OBJ  } from '../core/cadence.ts';      // What: Cadence Namespace Object. Why: The cadence normalizing and tip copy come from this one domain namespace instead of being duplicated locally. How: This is called below for its own norCadFun and tipMesFun entries.
import { ColDisCom    } from './collapse.tsx';          // What: Collapse Disclosure Component. Why: The anchor subsection needs to animate open and closed as the selected cadence changes, instead of snapping. How: This wraps the whole non-daily anchor block below, gated on the current cadence.
import { DatModCom    } from './date-mode.tsx';         // What: Date Mode Component. Why: The monthly and yearly subsections offer the shared Date-vs-Weekday toggle. How: This is rendered once inside each of those subsections.
import { DAY_FUL_ARR  } from '../utils/date.ts';        // What: Day Full Array. Why: The live summaries name each weekday in full. How: This is indexed by anchorDow or nthWeekday.
import { DomSelCom    } from './date-selects.tsx';      // What: Day-Of-Month Select Component. Why: The monthly and yearly anchor days offer the shared day-of-month select. How: This is rendered once in each of those subsections, with this editor's select class and ordinal labels.
import { DowSelCom    } from './date-selects.tsx';      // What: Day-Of-Week Select Component. Why: The weekly anchor day offers the shared weekday select. How: This is rendered once for the weekly anchor, with this editor's select class.
import { HinFadCom    } from './fade-hint.tsx';         // What: Hint Fade Component. Why: The monthly and yearly clamp hints fade in and out. How: This is rendered once in each of those subsections.
import { InfTipCom    } from './info-tip.tsx';          // What: Info Tip Component. Why: The anchor labels and the daily explanation each carry a "?" control that needs an explanatory tooltip beside its label. How: This is rendered inside AncLabCom and beside the daily "How often?" label, fed by CAD_NAM_OBJ's own tipMesFun copy.
import { MON_FIF_STR  } from './date-selects.tsx';      // What: Month Fifth String. Why: A monthly 5th occurrence names its fallback. How: This is the hint shown while that rule is chosen.
import { MON_FUL_ARR  } from '../utils/date.ts';        // What: Month Full Array. Why: The yearly month selects and live summary name each month in full. How: This is passed to MonSelCom as its labels and indexed by anchorMonth minus 1.
import { MON_SHO_STR  } from './date-selects.tsx';      // What: Month Short String. Why: A monthly day past 28 names its clamp. How: This is the hint shown for such a day.
import { MonSelCom    } from './date-selects.tsx';      // What: Month Select Component. Why: Both yearly date modes offer the shared month select. How: This is rendered once in each, with this editor's select class and full month names.
import { NthSelCom    } from './date-selects.tsx';      // What: Nth Select Component. Why: The monthly and yearly nth-weekday rules offer the shared occurrence and weekday selects. How: This is rendered once in each of those modes, with this editor's select class.
import { ordSufFun    } from '../utils/date.ts';        // What: Ordinal Suffix Function. Why: Day-of-month and week-ordinal options and summaries need the correct English ordinal. How: This is called with the day number.
import { SegConCom    } from './segmented-control.tsx'; // What: Segment Control Component. Why: The top-level cadence picker uses the shared animated segmented control. How: This is rendered once for the cadence choice.
import { useLeaMouFun } from './leave-mount.ts';        // What: Use Leave Mount Function. Why: The daily help bubble stays mounted through its fade out. How: This holds it until its leave ends.
import { YEA_FIF_STR  } from './date-selects.tsx';      // What: Year Fifth String. Why: A yearly 5th occurrence names its fallback. How: This is the hint shown while that rule is chosen.


import type { CadFieTyp } from '../core/cadence.ts';    // What: Cadence Field Type. Why: The editor reads and patches a picker's cadence fields. How: This types CccProTyp's value and patches.
import type { CadNamTyp } from '../core/data-model.ts'; // What: Cadence Name Type. Why: Each cadence option's key is one of the fixed cadences. How: This types CAD_OPT_ARR's keys, so the cadence picker hands back a real cadence.

// #endregion Imports



/**
 * cadence-control.tsx = Cadence Control
 *
 * @summary
 * CadConCom is the shared editor for a single picker's own surfacing
 * cadence (daily, weekly, monthly, or yearly) plus whichever anchor fields
 * that cadence needs: an anchor weekday for weekly, an anchor day of month
 * for monthly, or an anchor month and day for yearly, either one further
 * switchable to an nth-weekday rule (e.g. "the 2nd Tuesday") for monthly
 * and yearly. Every change is committed through a single onChange(patch)
 * callback; the caller owns the actual persisted value and decides how a
 * patch gets merged into it. It reuses the SegConCom control.
 *
 * Sections:
 *  - Constants
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

// #region CAD_OPT_ARR

/**
 * CAD_OPT_ARR = Cadence Options Array
 *
 * @summary
 * Every cadence option below shares one shape, the same option shape
 * SegConCom expects, and none of them repeat these fields' own
 * boilerplate comments on their own lines (see the "Repeated-shape object
 * literals" comment exception in CLAUDE.md):
 *
 * - `keyStr` (String): Key String, the cadence value the picker compares
 *   against the current cadence and writes back on selection.
 *
 * - `labStr` (String): Label String, the picker button's own visible
 *   text.
 *
 * - `subEle` (Element): Subtitle Element, the live sub-explanation shown under
 *   the field's label, above the picker, while that cadence is selected,
 *   looked up by CadConCom as curSubEle.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const CAD_OPT_ARR : { keyStr : CadNamTyp, labStr : string, subEle : React.JSX.Element }[] = [ // What: Cadence Options Array. Why: The top-level cadence picker below needs one option per cadence, each carrying its own live sub-explanation. How: This is passed as the top SegConCom's own optIteArr prop below.


	{ // What: Daily Cadence Option. Why: A picker that surfaces every day it runs, the default, needs its own option. How: This pairs the 'daily' key with its label and live explanation.


		keyStr : 'daily',
		labStr : 'Daily',

		subEle : <>surfaces <strong>every day</strong> it runs (the standard behavior)</>


	},

	{ // What: Weekly Cadence Option. Why: A picker that surfaces once a week on a chosen weekday needs its own option. How: This pairs the 'weekly' key with its label and live explanation.


		keyStr : 'weekly',
		labStr : 'Weekly',

		subEle : <>surfaces <strong>once a week</strong>, on the weekday you choose below, after which the pick will persist until marked as completed</>


	},

	{ // What: Monthly Cadence Option. Why: A picker that surfaces once a month on a chosen day needs its own option. How: This pairs the 'monthly' key with its label and live explanation.


		keyStr : 'monthly',
		labStr : 'Monthly',

		subEle : <>surfaces <strong>once a month</strong>, on the day you choose below, after which the pick will persist until marked as completed</>


	},

	{ // What: Yearly Cadence Option. Why: A picker that surfaces once a year on a chosen date needs its own option. How: This pairs the 'yearly' key with its label and live explanation.


		keyStr : 'yearly',
		labStr : 'Yearly',

		subEle : <>surfaces <strong>once a year</strong>, on the date you choose below, after which the pick will persist until marked as completed</>


	}


];

// #endregion CAD_OPT_ARR

// #endregion Constants



// #region Components

type AlcProTyp = { cadNamStr : CadNamTyp, labTexStr : string }; // What: Anchor-Label-Component Props Type. Why: Each anchor subsection's label names its own question and its own cadence's tip. How: This types AncLabCom's props.

// #region AncLabCom

/**
 * AncLabCom = Anchor Label Component
 *
 * @summary
 * Draws one anchor subsection's plain label, the question it asks followed
 * by an inline "?" help bubble whose copy explains how that cadence's
 * anchor day interacts with a picker's own Days control.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.cadNamStr - Cadence Name String: The cadence whose tip copy
 *                          the bubble shows.
 * @param props.labTexStr - Label Text String: The label's own question.
 *
 * @returns The label span with its help bubble.
 *
 * @example
 * ```tsx
 * AncLabCom({ cadNamStr, labTexStr }) // => <AncLabCom />
 * ```
 *
*/

function AncLabCom ( { cadNamStr, labTexStr } : AlcProTyp ) : React.JSX.Element {


	return (


		<span className={ cssModObj.fieLabSpa }>{ /* What: Field Label Span Element. Why: This is an anchor subsection's own plain label, with an inline "?" help bubble. How: This renders labTexStr followed by the InfTipCom below. */ }


			{ labTexStr }



			<InfTipCom
				className={ cssModObj.helBubSpa }

				labTexStr={ CAD_NAM_OBJ.tipMesFun( cadNamStr, 'Which days?' ) } // What: Label Text String. Why: The tip names the picker's own days control, whose visible label in the picker form is "Which days?". How: This passes that label as tipMesFun's own second argument, alongside the subsection's cadence.
			>?</InfTipCom>{ /* What: Info Tip Component. Why: The cadence's own anchor day interacts with a picker's own Days control, which needs explaining. How: This renders the shared "?" bubble, fed by CAD_NAM_OBJ's own tipMesFun copy. */ }


		</span>


	);


}

// #endregion AncLabCom



type FecProTyp = { children : React.ReactNode, fadSumBoo : boolean, fieLabEle : React.JSX.Element, sumKeyStr? : string }; // What: Field-Label-Component Props Type. Why: Each cadence field shows its own label with a live summary under it that may fade when it changes. How: This types the summary children, the fade flag, the label element, and the optional summary key FieLabCom takes, named Fec since Flc already belongs to schedule-editor's FieLabCom.

// #region FieLabCom

/**
 * FieLabCom = Field Label Component
 *
 * @summary
 * Draws a cadence field's label with its live summary under it. The summary
 * sits in a span keyed on sumKeyStr, so a new key remounts it, and with
 * fadSumBoo set it plays its fade each time it mounts.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.children  - Children: The summary's content.
 * @param props.fadSumBoo - Fade Summary Boolean: Whether the summary fades in
 *                          each time it mounts.
 * @param props.fieLabEle - Field Label Element: The field's own label.
 * @param props.sumKeyStr - Summary Key String: The key that remounts the
 *                          summary when it changes, none when it never
 *                          remounts.
 *
 * @returns The label and its live summary.
 *
 * @example
 * ```tsx
 * FieLabCom({ children, fadSumBoo, fieLabEle, ... }) // => <FieLabCom />
 * ```
 *
*/

function FieLabCom ( { children, fadSumBoo, fieLabEle, sumKeyStr } : FecProTyp ) : React.JSX.Element {


	return (


		<div className={ cssModObj.fieLabDiv }>{ /* What: Field Label Div Element. Why: The field's own label and live summary need to sit together as one visual unit. How: This wraps the label element and the summary span below. */ }


			{ fieLabEle }



			<span
				key={ sumKeyStr } // What: Summary Key. Why: A summary that fades must replay its fade when its meaning changes. How: This keys the span on sumKeyStr, so a new key remounts it.

				className={` ${ cssModObj.fieSubSpa }   ${ fadSumBoo ? cssModObj.fieSubSpaFading : '' } `}
			>{ children }</span>{ /* What: Field Subtitle Span Element. Why: This is the live summary of the field's own setting. How: This renders the children, and its fieSubSpaFading class plays the fade when fadSumBoo is set. */ }


		</div>


	);


}

// #endregion FieLabCom



type CccProTyp = { onChange : ( patValObj : CadFieTyp ) => void, value : CadFieTyp | null | undefined }; // What: Cadence-Control-Component Props Type. Why: The editor shows a picker's cadence fields and hands each change back as a patch. How: This types CadConCom's props.

// #region CadConCom

/**
 * CadConCom = Cadence Control Component
 *
 * @summary
 * See this file's own header comment above for the full picture of
 * what this component renders. In short: a
 * cadence picker ("Daily"/"Weekly"/"Monthly"/"Yearly") plus, for every mode
 * but daily, whichever anchor subsection matches the selected mode,
 * animated open and closed via ColDisCom as the mode itself changes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.onChange - On Change: Called with a patch object whenever any
 *                         cadence field changes; the caller owns how the patch
 *                         gets merged into its own storage.
 * @param props.value    - Value: The cadence fields being edited.
 *
 * @returns The full cadence editor: the cadence picker plus, for every mode
 *          but daily, the matching anchor subsection inside an animated
 *          ColDisCom.
 *
 * @example
 * ```tsx
 * CadConCom({ onChange, value }) // => <CadConCom />
 * ```
 *
*/

function CadConCom ( { onChange, value } : CccProTyp ) : React.JSX.Element {


	// #region Cadence Patching

	const norCadObj = CAD_NAM_OBJ.norCadFun( value || {} );                                                         // What: Normalized Cadence Object. Why: Every field read throughout this component needs a fully-defaulted cadence value, not a possibly-partial draft. How: This calls CAD_NAM_OBJ.norCadFun against the caller's own value, falling back to an empty object for a brand-new draft.
	const curSubEle = ( CAD_OPT_ARR.find( ( optConObj ) => optConObj.keyStr === norCadObj.cadence ) || {} ).subEle; // What: Current Subtitle Element. Why: The cadence picker's own live sub-explanation needs whichever CAD_OPT_ARR entry matches the currently-selected cadence. How: This looks up norCadObj's own cadence in CAD_OPT_ARR and reads that entry's own subEle field.



	const lasCadRef = React.useRef( norCadObj.cadence ); // What: Last Cadence Reference. Why: While collapsing back to 'daily', the anchor block needs its last non-daily cadence to keep showing instead of emptying at once. How: This starts at the cadence being edited.


	if ( norCadObj.cadence !== 'daily' ) lasCadRef.current = norCadObj.cadence; // What: Last Cadence Update. Why: The reference must follow the anchor block being shown. How: This records each non-daily cadence.



	const hasLefRef = React.useRef( false ); // What: Has Left Reference. Why: The daily help bubble fades in only on a return to daily. How: This is set once a non-daily cadence has shown.


	if ( norCadObj.cadence !== 'daily' ) hasLefRef.current = true; // What: Has Left Update. Why: A later return to daily is a return. How: This records each non-daily cadence.


	const dayLeaObj = useLeaMouFun( norCadObj.cadence === 'daily' || null ); // What: Daily Leave Object. Why: The daily help bubble stays mounted through its fade out. How: This holds true until the leave animation's end event, then gives null.


	const shoCadStr = norCadObj.cadence === 'daily' ? lasCadRef.current : norCadObj.cadence; // What: Shown Cadence String. Why: The anchor block shows the current cadence, or the last one while it closes. How: This picks the remembered cadence on 'daily'.



	const setPatFun = ( patValObj : CadFieTyp ) => onChange( patValObj ); // What: Set Patch Function. Why: Every field editor below needs one shared way to forward a partial change up to the caller. How: This calls onChange directly with whatever patch object it is given.

	// #endregion Cadence Patching



	// #region Clamp Hint Texts

	const monHinStr : string | null = norCadObj.dateMode === 'nthWeekday' // What: Month Hint String. Why: Each monthly date mode has its own clamp edge case to warn about. How: This picks the nth-weekday hint or the plain-date one, null when neither edge case applies.
		? ( norCadObj.nthOrdinal === 5 ? MON_FIF_STR : null ) // What: Nth-Weekday Hint Branch. Why: A requested 5th occurrence silently falls back to the 4th. How: This gives the hint only for an ordinal of 5.
		: ( norCadObj.anchorDom > 28 ? MON_SHO_STR : null );           // What: Plain Date Hint Branch. Why: A day past 28 can silently clamp in a shorter month. How: This gives the hint only for a day past 28.
	const yeaHinStr : string | null = norCadObj.dateMode === 'nthWeekday' // What: Year Hint String. Why: Each yearly date mode has its own clamp edge case to warn about. How: This picks the nth-weekday hint or the leap-day one, null when neither edge case applies.
		? ( norCadObj.nthOrdinal === 5 ? YEA_FIF_STR : null )             // What: Nth-Weekday Hint Branch. Why: A requested 5th occurrence silently falls back to the 4th. How: This gives the hint only for an ordinal of 5.
		: ( norCadObj.anchorMonth === 2 && norCadObj.anchorDay === 29 ? 'In common (non-leap) years, this falls on Feb 28.' : null ); // What: Plain Date Hint Branch. Why: Feb 29 silently clamps to Feb 28 in a common year. How: This gives the hint only for Feb 29.

	// #endregion Clamp Hint Texts



	// #region Anchor Field Elements

	const cadLabEle = ( // What: Cadence Label Element. Why: The top field's label asks how often and, on the daily cadence, explains it with an inline "?" help bubble, so it's built once here. How: This renders the plain label span holding the literal text "How often?" and, while norCadObj.cadence is 'daily', the help bubble.


		<span className={ cssModObj.fieLabSpa }>{ /* What: Field Label Span Element. Why: This is the cadence field's own plain label, with an inline "?" help bubble on the daily mode. How: This renders the literal text "How often?" followed by the conditional InfTipCom below. */ }


			How often?



			{ dayLeaObj.valAny && ( // What: Daily Help Check. Why: The daily cadence has no anchor label of its own, so its explanation of how it interacts with a picker's own Days control sits beside this label. How: This renders the help wrapper while norCadObj.cadence is 'daily', and through its leave afterward.


				<span
					className={ cssModObj.dayHelSpa }

					data-help-leave-active={ dayLeaObj.cloBoo || undefined }                           // What: Help Leave Active Attribute. Why: The bubble eases away once the cadence leaves daily. How: This sets the presence-only attribute while the leave plays.
					data-help-return-active={ ( !dayLeaObj.cloBoo && hasLefRef.current ) || undefined } // What: Help Return Active Attribute. Why: The bubble fades in only when it comes back, not when the editor first opens. How: This sets the presence-only attribute on daily once another cadence has shown.

					onAnimationEnd={ dayLeaObj.onLeaEndFun } // What: On Animation End. Why: The bubble unmounts once its own leave has ended. How: This hands the end event to the leave, which acts only on the wrapper's own.
				>{ /* What: Daily Help Span Element. Why: The bubble needs a wrapper that fades and reports its leave's end. How: This holds the InfTipCom below. */ }


					<InfTipCom
						className={ cssModObj.helBubSpa }

						labTexStr={ CAD_NAM_OBJ.tipMesFun( 'daily', 'Which days?' ) } // What: Label Text String. Why: The tip names the picker's own days control, whose visible label in the picker form is "Which days?". How: This passes that label as tipMesFun's own second argument, alongside the daily cadence.
					>?</InfTipCom>{ /* What: Info Tip Component. Why: The daily cadence has no anchor label of its own, so its explanation of how it interacts with a picker's own Days control sits beside this label. How: This renders the shared "?" bubble, fed by CAD_NAM_OBJ's own tipMesFun copy. */ }


				</span>


			) }


		</span>


	);



	const datModEle = ( // What: Date Mode Element. Why: The monthly and yearly subsections show the same Date-vs-Weekday picker, so it's built once here. How: This renders DatModCom, committing the clicked date-mode key straight through setPatFun.


		<DatModCom
			value={ norCadObj.dateMode }

			onChange={ ( modKeyStr ) => setPatFun( { dateMode : modKeyStr } ) }
		/> // What: Date Mode Component. Why: This is the Date-vs-Weekday picker shared by the monthly and yearly subsections. How: This commits the clicked date-mode key straight through setPatFun.


	);



	const monLabEle = ( // What: Monthly Label Element. Why: The monthly subsection's label asks which day and carries its cadence's help bubble, so it's built once here. How: This renders AncLabCom for the monthly cadence.


		<AncLabCom
			cadNamStr='monthly'
			labTexStr='On which day?'
		/> // What: Anchor Label Component. Why: This is the monthly subsection's own plain label, with an inline "?" help bubble. How: This asks "On which day?" and feeds the bubble the monthly cadence's tip.


	);



	const monSelEle = ( // What: Month Select Element. Why: The yearly subsection's date and weekday modes show the same anchor month select, so it's built once here. How: This renders MonSelCom with this editor's select class and full month names, committing the chosen month straight through setPatFun.


		<MonSelCom
			className={ cssModObj.ancPicSel }

			monNamArr={ MON_FUL_ARR }
			value={ norCadObj.anchorMonth }

			ariLabStr='Anchor month'

			onChange={ ( monValNum ) => setPatFun( { anchorMonth : monValNum } ) }
		/> // What: Month Select Component. Why: This is the actual control for choosing the yearly anchor month. How: This commits the chosen month's own 1-indexed number straight through setPatFun.


	);



	const nthSelEle = ( // What: Nth Select Element. Why: The monthly and yearly subsections show the same occurrence and weekday selects, so they're built once here. How: This renders NthSelCom with this editor's select class, committing each change straight through setPatFun.


		<NthSelCom
			className={ cssModObj.ancPicSel }

			dowValNum={ norCadObj.nthWeekday }
			ordValNum={ norCadObj.nthOrdinal }

			onPatChaFun={ setPatFun }
		/> // What: Nth Select Component. Why: These are the actual controls for choosing which occurrence of which weekday to target. How: This renders the ordinal and weekday selects, committing each change straight through setPatFun.


	);



	const weeLabEle = ( // What: Weekly Label Element. Why: The weekly subsection's label asks which day and carries its cadence's help bubble, so it's built once here. How: This renders AncLabCom for the weekly cadence.


		<AncLabCom
			cadNamStr='weekly'
			labTexStr='On which day?'
		/> // What: Anchor Label Component. Why: This is the weekly subsection's own plain label, with an inline "?" help bubble. How: This asks "On which day?" and feeds the bubble the weekly cadence's tip.


	);



	const yeaLabEle = ( // What: Yearly Label Element. Why: The yearly subsection's label asks which date and carries its cadence's help bubble, so it's built once here. How: This renders AncLabCom for the yearly cadence.


		<AncLabCom
			cadNamStr='yearly'
			labTexStr='On which date?'
		/> // What: Anchor Label Component. Why: This is the yearly subsection's own plain label, with an inline "?" help bubble. How: This asks "On which date?" and feeds the bubble the yearly cadence's tip.


	);

	// #endregion Anchor Field Elements



	return (


		<div
			className={ cssModObj.cadConDiv }

			data-element-name-hook='cadConDiv'
		>{ /* What: Cadence Control Div Element. Why: This is CadConCom's own root element, holding the cadence picker and, for a non-daily cadence, the matching anchor subsection. How: This renders as a plain div; every field below commits through setPatFun. Its data-element-name-hook is read by help mode. */ }


			<div className={ cssModObj.forFieDiv }>{ /* What: Form Field Div Element. Why: This groups the cadence picker's own label and its own SegConCom control as one field. How: This wraps the label block and the top SegConCom below. */ }


				<FieLabCom
					fadSumBoo={ true }
					fieLabEle={ cadLabEle }
					sumKeyStr={ norCadObj.cadence }
				>{ curSubEle }</FieLabCom>{ /* What: Field Label Component. Why: This is the cadence field's own label and live human-readable summary of the currently-selected cadence. How: This re-keys, and so re-fades, the summary whenever norCadObj.cadence changes, rendering curSubEle. */ }



				<SegConCom
					optIteArr={ CAD_OPT_ARR }
					value={ norCadObj.cadence }

					ariLabStr='Cadence'

					onChange={ ( cadKeyStr ) => setPatFun( { cadence : cadKeyStr } ) }
				/>{ /* What: Segment Control Component. Why: This is the actual top-level cadence picker. How: This commits the clicked cadence key straight through setPatFun. */ }


			</div>



			<ColDisCom open={ norCadObj.cadence !== 'daily' }>{ /* What: Collapse Disclosure Component. Why: Only a non-daily cadence has any anchor subsection at all to show. How: This animates the whole anchor block below open only while norCadObj.cadence isn't 'daily'. */ }


				<div
					key={ shoCadStr }

					className={ cssModObj.ancFadDiv }
				>{ /* What: Anchor Fade Div Element. Why: The anchor subsection should fade in as a unit whenever the selected cadence itself changes. How: This re-keys, and so re-fades, whenever shoCadStr changes, wrapping whichever of the 3 subsections below actually matches it. */ }


					{ shoCadStr === 'weekly' && ( // What: Weekly Visibility Check. Why: Only the weekly cadence's own anchor-weekday subsection belongs here. How: This renders it only while shoCadStr is 'weekly'.


						<div className={ cssModObj.forFieDiv }>{ /* What: Form Field Div Element. Why: This groups the weekly anchor subsection's controls as one field. How: This renders the field label/summary and the anchor-weekday select below. */ }


							<FieLabCom
								fadSumBoo={ false }
								fieLabEle={ weeLabEle }
							>surfaces <strong>every { DAY_FUL_ARR[ norCadObj.anchorDow ] }</strong></FieLabCom>{ /* What: Field Label Component. Why: This is the weekly subsection's own label and plain summary of which weekday the picker surfaces on. How: This names norCadObj's own anchorDow, looked up in DAY_FUL_ARR. */ }



							<div className={ cssModObj.fieRowDiv }>{ /* What: Field Row Div Element. Why: The anchor-weekday select reads best inline with its own leading word. How: This wraps the "Every" span and the weekday select below. */ }


								<span>Every</span>{ /* What: Every Span Element. Why: This is the inline control's own leading word. How: This renders the literal text "Every". */ }



								<DowSelCom
									className={ cssModObj.ancPicSel }

									value={ norCadObj.anchorDow }

									ariLabStr='Anchor weekday'

									onChange={ ( dowValNum ) => setPatFun( { anchorDow : dowValNum } ) }
								/>{ /* What: Day-Of-Week Select Component. Why: This is the actual control for choosing the weekly anchor day. How: This commits the chosen weekday's own index straight through setPatFun. */ }


							</div>


						</div>


					) }



					{ shoCadStr === 'monthly' && ( // What: Monthly Visibility Check. Why: Only the monthly cadence's own anchor subsection belongs here. How: This renders it only while shoCadStr is 'monthly'.


						<div className={ cssModObj.forFieDiv }>{ /* What: Form Field Div Element. Why: This groups the monthly anchor subsection's controls as one field. How: This renders the field label/summary, the "Date"/"Weekday" DatModCom, whichever detail row matches it, and a clamp hint. */ }


							<FieLabCom
								fadSumBoo={ true }
								fieLabEle={ monLabEle }
								sumKeyStr={ norCadObj.dateMode }
							>{ norCadObj.dateMode === 'nthWeekday' ? <>surfaces the <strong>{ ordSufFun( norCadObj.nthOrdinal ) } { DAY_FUL_ARR[ norCadObj.nthWeekday ] }</strong> of every month</> : <>surfaces the <strong>{ ordSufFun( norCadObj.anchorDom ) } of every month</strong></> }</FieLabCom>{ /* What: Field Label Component. Why: This is the monthly subsection's own label and live summary of which day (or nth weekday) the picker surfaces on. How: This re-keys, and so re-fades, the summary whenever norCadObj.dateMode changes, rendering one of the 2 branches. */ }



							{ datModEle }



							{ norCadObj.dateMode === 'nthWeekday' ? ( // What: Nth-Weekday Mode Check. Why: The monthly detail row's own shape depends on which date-targeting mode is selected. How: This renders the ordinal-plus-weekday selects while norCadObj.dateMode is 'nthWeekday', the plain day-of-month select otherwise.


								<div
									key={ norCadObj.dateMode } // What: Date Mode Key. Why: The row for a newly picked date mode should fade in. How: This remounts the row when the date mode changes.

									className={` ${ cssModObj.fieRowDiv }   ${ cssModObj.fieRowDivSwap } `}
								>{ /* What: Field Row Div Element. Why: The ordinal and weekday selects read best inline with their own leading word. How: This wraps the "On the" span and the 2 selects below. */ }


									<span>On the</span>{ /* What: On The Span Element. Why: This is the inline control's own leading words. How: This renders the literal text "On the". */ }



									{ nthSelEle }


								</div>


							) : ( // What: Plain Date Mode Branch. Why: The default mode just needs the plain day-of-month select instead. How: This renders the else branch, taken while norCadObj.dateMode isn't 'nthWeekday'.


								<div
									key={ norCadObj.dateMode } // What: Date Mode Key. Why: The row for a newly picked date mode should fade in. How: This remounts the row when the date mode changes.

									className={` ${ cssModObj.fieRowDiv }   ${ cssModObj.fieRowDivSwap } `}
								>{ /* What: Field Row Div Element. Why: The anchor-day-of-month select reads best inline with its own leading word. How: This wraps the "On the" span and the day-of-month select below. */ }


									<span>On the</span>{ /* What: On The Span Element. Why: This is the inline control's own leading words. How: This renders the literal text "On the". */ }



									<DomSelCom
										className={ cssModObj.ancPicSel }

										dayCouNum={ 31 }
										ordLabBoo={ true }
										value={ norCadObj.anchorDom }

										ariLabStr='Anchor day of month'

										onChange={ ( dayValNum ) => setPatFun( { anchorDom : dayValNum } ) }
									/>{ /* What: Day-Of-Month Select Component. Why: This is the actual control for choosing the monthly anchor day. How: This offers the 1st through the 31st and commits the chosen day straight through setPatFun. */ }


								</div>


							) }



							<HinFadCom
								className={ cssModObj.fieHinPar }

								hinTexStr={ monHinStr }
							/>{ /* What: Hint Fade Component. Why: A monthly date some months don't have needs its fallback named. How: This fades the monthly clamp hint in while one applies and out once it stops. */ }


						</div>


					) }



					{ shoCadStr === 'yearly' && ( // What: Yearly Visibility Check. Why: Only the yearly cadence's own anchor subsection belongs here. How: This renders it only while shoCadStr is 'yearly'.


						<div className={ cssModObj.forFieDiv }>{ /* What: Form Field Div Element. Why: This groups the yearly anchor subsection's controls as one field. How: This renders the field label/summary, the "Date"/"Weekday" DatModCom, whichever detail row matches it, and a clamp hint. */ }


							<FieLabCom
								fadSumBoo={ true }
								fieLabEle={ yeaLabEle }
								sumKeyStr={ norCadObj.dateMode }
							>{ norCadObj.dateMode === 'nthWeekday' ? <>surfaces the <strong>{ ordSufFun( norCadObj.nthOrdinal ) } { DAY_FUL_ARR[ norCadObj.nthWeekday ] }</strong> of <strong>{ MON_FUL_ARR[ norCadObj.anchorMonth - 1 ] }</strong>, every year</> : <>surfaces <strong>every { MON_FUL_ARR[ norCadObj.anchorMonth - 1 ] } { ordSufFun( ancClaFun( norCadObj.anchorDay, norCadObj.anchorMonth ) ) }</strong></> }</FieLabCom>{ /* What: Field Label Component. Why: This is the yearly subsection's own label and live summary of which date (or nth weekday of month) the picker surfaces on. How: This re-keys, and so re-fades, the summary whenever norCadObj.dateMode changes, rendering one of the 2 branches. */ }



							{ datModEle }



							{ norCadObj.dateMode === 'nthWeekday' ? ( // What: Nth-Weekday Mode Check. Why: The yearly detail row's own shape depends on which date-targeting mode is selected. How: This renders the ordinal-plus-weekday-plus-month selects while norCadObj.dateMode is 'nthWeekday', the plain month-plus-day selects otherwise.


								<div
									key={ norCadObj.dateMode } // What: Date Mode Key. Why: The row for a newly picked date mode should fade in. How: This remounts the row when the date mode changes.

									className={` ${ cssModObj.fieRowDiv }   ${ cssModObj.fieRowDivSwap } `}
								>{ /* What: Field Row Div Element. Why: The ordinal, weekday, and month selects read best inline together. How: This wraps all 3 selects below. */ }


									{ nthSelEle }



									<span>of</span>{ /* What: Of Span Element. Why: This is the inline control's own connecting word between the weekday and month selects. How: This renders the literal text "of". */ }



									{ monSelEle }


								</div>


							) : ( // What: Plain Date Mode Branch. Why: The default mode just needs the plain month-and-day selects instead. How: This renders the else branch, taken while norCadObj.dateMode isn't 'nthWeekday'.


								<div
									key={ norCadObj.dateMode } // What: Date Mode Key. Why: The row for a newly picked date mode should fade in. How: This remounts the row when the date mode changes.

									className={` ${ cssModObj.fieRowDiv }   ${ cssModObj.fieRowDivSwap } `}
								>{ /* What: Field Row Div Element. Why: The anchor-month and anchor-day selects read best inline with their own leading word. How: This wraps the "Every" span and the 2 selects below. */ }


									<span>Every</span>{ /* What: Every Span Element. Why: This is the inline control's own leading word. How: This renders the literal text "Every". */ }



									{ monSelEle }



									<DomSelCom
										className={ cssModObj.ancPicSel }

										dayCouNum={ ancDimFun( norCadObj.anchorMonth ) } // What: Day Count Number. Why: The yearly anchor day can't run past the anchor month's own real length. How: This offers as many days as ancDimFun gives the anchor month.
										ordLabBoo={ true }
										value={ ancClaFun( norCadObj.anchorDay, norCadObj.anchorMonth ) } // What: Value. Why: A stored anchor day can outlast a month change (e.g. the 31st after switching to April), which would leave the select with no matching option. How: This shows the anchor day capped by ancClaFun at the anchor month's own day count.

										ariLabStr='Anchor day'

										onChange={ ( dayValNum ) => setPatFun( { anchorDay : dayValNum } ) }
									/>{ /* What: Day-Of-Month Select Component. Why: This is the actual control for choosing the yearly anchor day, clamped to whatever the anchor month's own real length allows. How: This commits the chosen day straight through setPatFun. */ }


								</div>


							) }



							<HinFadCom
								className={ cssModObj.fieHinPar }

								hinTexStr={ yeaHinStr }
							/>{ /* What: Hint Fade Component. Why: A yearly date some years don't have needs its fallback named. How: This fades the yearly clamp hint in while one applies and out once it stops. */ }


						</div>


					) }


				</div>


			</ColDisCom>


		</div>


	);


}

// #endregion CadConCom

// #endregion Components



// #region Exports

export { CAD_OPT_ARR, CadConCom }; // What: Named Exports. Why: The editor component and its option list are shared by name. How: This exports the component and the option array by name.

// #endregion Exports


