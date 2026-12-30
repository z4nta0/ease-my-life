


// #region Imports

import cssModObj from './reminders-manager.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in reminders-manager.module.css to its hashed module class.
import React     from 'react';                          // What: React. Why: The components in this file are built directly on React's own APIs. How: This is used directly (React.useState, for one) instead of importing individual named hooks.


import { annStaFun    } from '../../ui/announce.ts';                // What: Announce Status Function. Why: A confirmed delete removes its row, which a screen reader user must still hear happened. How: This is called with a short confirmation once the delete is chosen.
import { ButBasCom    } from '../../ui/button.tsx';                 // What: Button Base Component. Why: The matrix's "Cancel" and "Save" need consistently-styled buttons. How: This is rendered in OptMatCom's footer.
import { canRowFun    } from './row-close.ts';                      // What: Cancel Row Function. Why: A row's cancel runs one shared set of steps. How: This is called with the row's draft, refs, and setters.
import { CatHeaCom    } from './section-parts.tsx';                 // What: Category Header Component. Why: Every Data tab section opens with the same header shape. How: This is rendered as the section's header.
import { CatTogCom    } from './section-parts.tsx';                 // What: Category Toggle Component. Why: Each nested disclosure needs its own toggle. How: This is rendered above each disclosure's body.
import { cloOpeFun    } from './row-close.ts';                      // What: Close Open Function. Why: A row closes through one shared guarded path. How: This is called with the row's ID and the open row setter.
import { ColDisCom    } from '../../ui/collapse.tsx';               // What: Collapse Disclosure Component. Why: The section body, its disclosures, and each reminder's editor need to animate open and closed instead of snapping. How: This wraps each of those bodies, driven by its own open state.
import { colMapFun    } from '../../state/store.ts';                // What: Collapsed Map Function. Why: The saved section collapse state may be missing on an old save. How: This is called with the app state to read the collapse map, empty when there is none.
import { DEF_SOR_STR  } from './list-sorting.ts';                   // What: Default Sort String. Why: A list with no saved sort choice starts in name order. How: This is the sort key every Data tab list falls back to.
import { EdiFooCom    } from '../../ui/editor-footer.tsx';          // What: Editor Footer Component. Why: Every reminder editor ends with the same "Delete"/"Cancel"/"Save" row. How: This is rendered at the bottom of each reminder editor.
import { finRowFun    } from './row-close.ts';                      // What: Finish Row Function. Why: A row's close work runs the same steps in every list. How: This is called with the work to run once the row has collapsed.
import { firTarFun    } from '../../ui/focus-handoff.ts';           // What: First Target Function. Why: A deleted row must name the next row's button, then the add button, as one lookup. How: This is called in the footer's delete handler.
import { freEdiFun    } from './list-sorting.ts';                   // What: Freeze Edited Function. Why: The Data tab's reminder list must not visibly reorder out from under an open editor as its own fields change. How: This is called once to compute disTasArr from sorTasArr.
import { IcoSvgCom    } from '../../ui/icon.tsx';                   // What: Icon SVG Component. Why: A reminder row's type icon needs a recognizable glyph. How: This is rendered inside RowIcoCom, as the pin or the calendar.
import { ONB_CHE_OBJ  } from '../../state/onboarding-checklist.ts'; // What: Onboarding Checklist Object. Why: Adding a reminder must stay disabled while any onboarding tutorial is still in progress. How: This is read via its own tutProFun helper in RemManCom.
import { RowAddCom    } from './section-parts.tsx';                 // What: Row Add Component. Why: Every list opens with the same add row. How: This is rendered above the list.
import { RowHeaCom    } from './section-parts.tsx';                 // What: Row Header Component. Why: Each list row's header swaps between a live name input and a toggle button, shared by every Data tab list. How: This is rendered once per row.
import { SchEdiCom    } from '../../ui/schedule-editor.tsx';        // What: Schedule Editor Component. Why: A reminder's own repeat and schedule fields are edited with one shared editor. How: This is rendered in each reminder row's editor, a new reminder's included.
import { SOR_SHA_OBJ  } from './list-sorting.ts';                   // What: Sort Shared Object. Why: The shared name, type, and active sort options are declared once. How: This is spread into the sort option list.
import { sorEntFun    } from './list-sorting.ts';                   // What: Sort Entries Function. Why: The Data tab's reminder list needs the exact same sort vocabulary as the rest of the Data tab. How: This is called once per comparison inside RemManCom's own sorTasArr sort.
import { SorSelCom    } from './sort-select.tsx';                   // What: Sort Select Component. Why: The Data tab's reminder Items list needs the same sort control as the other Data tab lists. How: This is rendered in RemManCom, driven by ITE_SOR_ARR.
import { TAS_NAM_OBJ  } from '../../core/tasks.ts';                 // What: Tasks Namespace Object. Why: A reminder's own summary, next date, and default shape defer to the reminders engine instead of duplicating its logic. How: This namespace object is called throughout RemManCom.
import { TogSwiCom    } from '../../ui/toggle-switch.tsx';          // What: Toggle Switch Component. Why: The setting's on and off switch is the shared sliding switch. How: This is rendered once for each switch, with this file's own module classes.
import { UnmWatCom    } from './unmount-watcher.ts';                // What: Unmount Watcher Component. Why: An open reminder row or the settings matrix that disappears without its own "Save" still keeps its edits. How: This is rendered inside each, reporting its unmount.
import { useFocHanFun } from '../../ui/focus-handoff.ts';           // What: Use Focus Handoff Function. Why: A row's collapse button must hand focus on when it closes the row. How: This is called once inside RemManCom.
import { useInsRepFun } from './row-effects.ts';                    // What: Use Insert Replay Function. Why: A reminder whose editor just closed should replay its insert entrance. How: This hook stages that reminder's own ID for the entrance.
import { useNewScrFun } from './row-effects.ts';                    // What: Use New Scroll Function. Why: A freshly-created reminder's form should scroll into view once it has opened. How: This hook scrolls the open row only when it's brand new.
import { useTasDraFun } from '../../ui/record-draft.ts';            // What: Use Task Draft Function. Why: The open reminder row edits a local draft, committed when the row closes. How: This is called once inside RemManCom with the open reminder.
import { useTrgMapFun } from '../../ui/focus-handoff.ts';           // What: Use Trigger Map Function. Why: The Controls disclosure and each row need their opening control found again when they close. How: This is called once inside RemManCom.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The component changes state through the store's actions. How: This types its actStoObj.
import type { RemClaTyp } from '../../core/data-model.ts'; // What: Reminder Class Type. Why: Each changed setting is written by its key. How: This types the setting keys read from the draft.
import type { RemOptTyp } from '../../core/data-model.ts'; // What: Reminder Options Type. Why: The matrix edits both classes' switches. How: This types OmcProTyp's options.
import type { SorRowTyp } from './list-sorting.ts';        // What: Sort Row Type. Why: The sort entry function returns a comparable row. How: This types tasEntFun's return.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The component reads the current app state. How: This types its staAppObj.
import type { TasRcdTyp } from '../../core/data-model.ts'; // What: Task Record Type. Why: The new-reminder draft and the handled-draft mark each hold a reminder. How: This types that state and ref.

// #endregion Imports



/**
 * reminders-manager.tsx = Reminders Manager
 *
 * @summary
 * The Data tab's own Reminders section: RemManCom lists the visible reminders
 * as collapsible rows, sortable through ITE_SOR_ARR's options, each with
 * the shared schedule editor as its body, and an add button above the list.
 * OptMatCom is the section's own Controls body, the participation matrix of
 * global reminder settings (one row per REM_MAT_ARR entry, whose
 * sub-explanations come from paiSubFun, bar the Stats row's, which is
 * written out directly), with its own "Cancel"/"Save".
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

// #region ITE_SOR_ARR

/**
 * ITE_SOR_ARR = Item Sort Array
 *
 * @summary
 * Item-list sort options for the Data tab's Reminders section, extrapolated
 * from the same vocabulary as the Data tab's own section/item sorts (see
 * sorEntFun in list-sorting.ts). Reminders have no per-item Active/Inactive
 * concept (no enabled/disabled toggle, only a schedule and a
 * today's-completion state, which isn't the same thing) and no Group, so only
 * Name and Type (One-time vs Recurring) apply besides Date, the reminder's own
 * next eligible occurrence (TAS_NAM_OBJ.nexEliFun). Labeled "Soonest" and
 * "Latest" rather than "Low to High"/"High to Low" like the numeric sorts
 * elsewhere, matching the app's own wording for date proximity (e.g. the ease
 * editor's "Soonest" and "Latest"). A reminder with no next occurrence at all
 * (rare, effectively stale, normally purged before it'd ever be seen here) is
 * a genuinely missing value, not an irrelevant field the way Range/Odds/Boost
 * are for a conditional whose mode doesn't use them, so it uses sorEntFun's
 * ordinary top/bottom-by-direction N/A placement rather than always-last.
 *
 * Every entry shares one shape. Each row's own comment explains its
 * `keyStr`, while `labStr` repeats no comment of its own:
 *
 * - `keyStr` (String): Key String, the sort ID the select matches
 *   against its current value and reports via onChange.
 *
 * - `labStr` (String): Label String, the option's own visible menu
 *   text.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const ITE_SOR_ARR = [ // What: Item Sort Array. Why: RemManCom's own Items list sort control needs one entry per supported sort. How: This is passed as SorSelCom's optLisArr prop from RemManCom below.


	...SOR_SHA_OBJ.namArr, // What: Name Options Spread. Why: Name is the reminder list's own default sort. How: This spreads in the shared name pair.
	...SOR_SHA_OBJ.typArr, // What: Type Options Spread. Why: Type is the only other text-like field reminders have, One-time against Recurring. How: This spreads in the shared type pair.

	{ keyStr : 'date-asc',  labStr : 'Soonest' }, // What: Date Ascending Sort Entry. Why: Date sorts by each reminder's own next eligible occurrence. How: The select marks it chosen when it equals the current sort key and reports it via onChange.
	{ keyStr : 'date-desc', labStr : 'Latest'  }  // What: Date Descending Sort Entry. Why: This is the reverse of the date sort. How: The select marks it chosen when it equals the current sort key and reports it via onChange.


];

// #endregion ITE_SOR_ARR



const REM_CON_STR = '__reminders';       // What: Reminders Controls String. Why: The Controls disclosure's collapse key is read and toggled in several places. How: This is the reserved key checked against the collapse map and passed to togColFun.
const REM_ITE_STR = '__reminders:items'; // What: Reminders Items String. Why: The Items disclosure's collapse key is read and toggled in several places. How: This is the reserved key checked against the collapse map and passed to togColFun.
const REM_MAI_STR = '__reminders_main';  // What: Reminders Main String. Why: The main section's collapse key is read and toggled in several places. How: This is the reserved key checked against the collapse map and passed to togColFun.

// #endregion Constants



// #region Helpers

// #region paiSubFun

/**
 * paiSubFun = Pair Subtitle Function
 *
 * @summary
 * Builds the dynamic sub-explanation for a paired one-time/recurring toggle
 * row, so it always reflects which of the 2 types the setting actually applies
 * to right now.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param verTexStr - Verb Text String: The trailing clause naming what the
 *                    setting does, e.g. 'trigger the day streak in the Today
 *                    page'.
 * @param neiConStr - Neither Conjunction String: The conjunction used in the
 *                    neither-selected phrasing, defaulting to 'and' ('nor'
 *                    reads better for a negatively-phrased verb).
 *
 * @returns A function of (oncEnaBoo, reuEnaBoo) that renders the correct one
 *          of the 4 mutually-exclusive sub-explanation phrases.
 *
 * @example
 * ```ts
 * paiSubFun(verTexStr, neiConStr) // => (oncEnaBoo, reuEnaBoo) => <>...</>
 * ```
 *
*/

function paiSubFun ( verTexStr : string, neiConStr : string = 'and' ) : ( oncEnaBoo : boolean, reuEnaBoo : boolean ) => React.JSX.Element {


	return ( oncEnaBoo, reuEnaBoo ) => ( // What: Pair Subtitle Return. Why: This returns the function that renders the phrase for the live once and recurring toggle states. How: This renders one of the 4 mutually-exclusive phrases below.


		oncEnaBoo && reuEnaBoo // What: Both Check. Why: The phrase depends on which of the two classes has the setting on. How: This tests both flags first.
			? <><strong>both</strong> one-time and recurring items will { verTexStr }</>              // What: Both Phrase. Why: Both classes have this setting on. How: This names both item kinds.
			: oncEnaBoo                                                                               // What: Once-Only Check. Why: Only one class may have the setting on. How: This tests the one-time flag next.
			? <><strong>only</strong> one-time items will { verTexStr }</>                            // What: Once-Only Phrase. Why: Only the one-time class has this setting on. How: This names only one-time items.
			: reuEnaBoo                                                                               // What: Recurring-Only Check. Why: The recurring class may be the only one on. How: This tests the recurring flag last.
			? <><strong>only</strong> recurring items will { verTexStr }</>                           // What: Recurring-Only Phrase. Why: Only the recurring class has this setting on. How: This names only recurring items.
			: <><strong>neither</strong> one-time { neiConStr } recurring items will { verTexStr }</> // What: Neither Phrase. Why: Neither class has this setting on. How: This names neither item kind, joined by neiConStr.


	);


}

// #endregion paiSubFun



// #region REM_MAT_ARR

/**
 * REM_MAT_ARR = Reminder Matrix Array
 *
 * @summary
 * Every entry below shares this exact shape, mapped over in OptMatCom's
 * own JSX to render one participation-matrix row per entry; none of
 * the 5 entries repeat these same fields' own boilerplate comments on
 * their own lines (see the "Repeated-shape object literals" comment
 * exception in CLAUDE.md). Each entry's own leading comment instead
 * just names which specific setting it represents.
 *
 * - `dynFun` (Function): Dynamic Function is the row's own live
 *   sub-explanation, called by OptMatCom with the once/recurring
 *   classes' own current on/off state and returning the JSX phrase to
 *   render; every entry below builds this via paiSubFun, except the
 *   last, which is written out directly for its own documented reason.
 *
 * - `keyStr` (String): Key String ties this row to its own field on
 *   draOptObj[class], read and written by OptMatCom throughout.
 *
 * - `labStr` (String): Label String is the row's own visible setting
 *   name, rendered by OptMatCom as the row's own leading text.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const REM_MAT_ARR : { dynFun : ( oncEnaBoo : boolean, reuEnaBoo : boolean ) => React.JSX.Element, keyStr : keyof RemClaTyp, labStr : string }[] = [ // What: Reminder Matrix Array. Why: OptMatCom needs one row per participation setting, each pivoted across the once/recurring classes. How: This is mapped over in OptMatCom's JSX to render one matrix row per entry.


	{ // What: Streak Row Entry. Why: Whether a class counts toward the Today page's own day streak is its own independent participation setting. How: This entry's own dynFun explains which classes currently count.


		dynFun : paiSubFun( 'trigger the day streak in the Today page', 'nor' ),
		keyStr : 'streak',
		labStr : 'Counts toward day streak'


	},

	{ // What: Ring Row Entry. Why: Whether a class counts toward the Today page's own completion ring is its own independent participation setting. How: This entry's own dynFun explains which classes currently count.


		dynFun : paiSubFun( 'trigger the completion ring in the Today page', 'nor' ),
		keyStr : 'ring',
		labStr : 'Include in completion ring'


	},

	{ // What: Exclude Weekends Row Entry. Why: Whether a class is excluded from the Today page on weekends is its own independent participation setting. How: This entry's own dynFun explains which classes are currently hidden.


		dynFun : paiSubFun( 'be hidden from the Today page on weekends', 'nor' ),
		keyStr : 'excludeWeekends',
		labStr : 'Exclude on weekends'


	},

	{ // What: Exclude Holidays Row Entry. Why: Whether a class is excluded from the Today page on holidays is its own independent participation setting. How: This entry's own dynFun explains which classes are currently hidden.


		dynFun : paiSubFun( 'be hidden from the Today page on holidays', 'nor' ),
		keyStr : 'excludeHolidays',
		labStr : 'Exclude on holidays'


	},

	{ // What: Stats Row Entry. Why: Whether a class's own statistics show in the Stats page is its own independent participation setting. How: This entry's own dynFun (written directly, not via paiSubFun) explains which classes currently show.


		keyStr : 'stats',
		labStr : 'Include in Stats',

		dynFun : ( oncEnaBoo : boolean, reuEnaBoo : boolean ) => ( // What: Dynamic Function. Why: This row's own sub-explanation needs custom wording ("statistics") rather than paiSubFun's own generic verb phrasing, so it's written out directly instead of reusing paiSubFun. How: OptMatCom calls this with the live once/recurring toggle states.


			oncEnaBoo && reuEnaBoo // What: Both Check. Why: The phrase depends on which of the two classes shows statistics. How: This tests both flags first.
				? <><strong>both</strong> one-time and recurring item statistics will be shown in the Stats page</>    // What: Both Phrase. Why: Both classes show statistics. How: This names both item kinds.
				: oncEnaBoo                                                                                            // What: Once-Only Check. Why: Only one class may show statistics. How: This tests the one-time flag next.
				? <><strong>only</strong> one-time item statistics will be shown in the Stats page</>                  // What: Once-Only Phrase. Why: Only one-time statistics show. How: This names only one-time items.
				: reuEnaBoo                                                                                            // What: Recurring-Only Check. Why: The recurring class may be the only one shown. How: This tests the recurring flag last.
				? <><strong>only</strong> recurring item statistics will be shown in the Stats page</>                 // What: Recurring-Only Phrase. Why: Only recurring statistics show. How: This names only recurring items.
				: <><strong>neither</strong> one-time nor recurring item statistics will be shown in the Stats page</> // What: Neither Phrase. Why: Neither class shows statistics. How: This names neither item kind.


		)


	}


];

// #endregion REM_MAT_ARR

// #endregion Helpers



// #region Components

type OmcProTyp = { actStoObj : ActStoTyp, onCloConFun : () => void, remOptObj : RemOptTyp }; // What: Option-Matrix-Component Props Type. Why: The participation matrix edits both reminder classes' switches and closes its Controls body. How: This types OptMatCom's props.

// #region OptMatCom

/**
 * OptMatCom = Option Matrix Component
 *
 * @summary
 * Data tab: the Reminders Controls body, the participation matrix.
 * Rendered only while the Controls disclosure is open. Every toggle
 * edits a local draft: "Cancel" drops it, while "Save", or the body closing
 * any other way, commits the changed toggles. Mirrors the picker
 * Controls' own "Cancel"/"Save" (no "Delete", since these are global
 * settings).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.onCloConFun - On Close Control Function: Collapses this
 *                            Controls body, called by both "Cancel" and
 *                            "Save".
 * @param props.remOptObj   - Reminder Option Object: {@link norOptObj}
 *
 * @returns The full participation matrix: its head row, one row per
 *          REM_MAT_ARR entry, and its own "Cancel"/"Save" foot.
 *
 * @example
 * ```tsx
 * OptMatCom({ actStoObj, onCloConFun, remOptObj }) // => <OptMatCom />
 * ```
 *
*/

function OptMatCom ( { actStoObj, onCloConFun, remOptObj } : OmcProTyp ) : React.JSX.Element {


	const [ draOptObj, setDraOptObj ] = React.useState( () => ( { // What: Draft Options Object And Setter. Why: Every toggle edits this local copy, so nothing reaches the settings until the matrix is saved or closed. How: This starts as a copy of both classes' options.


		once      : { ...remOptObj.once },     // What: Once. Why: The one-time class's toggles need their own editable copy. How: This shallow-copies remOptObj.once.
		recurring : { ...remOptObj.recurring } // What: Recurring. Why: The recurring class's toggles need their own editable copy. How: This shallow-copies remOptObj.recurring.


	} ) );



	const hanCloRef = React.useRef( false ); // What: Handled Close Reference. Why: A matrix already saved or cancelled must not commit again when it unmounts. How: This flips true on either.



	// #region cmtOptFun

	/**
	 * cmtOptFun = Commit Options Function
	 *
	 * @summary
	 * Commits the matrix's draft, once: every toggle that differs from the
	 * live settings is written through setOptFun. Does nothing for a matrix
	 * already saved or cancelled.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * cmtOptFun() // => void
	 * ```
	 *
	*/

	const cmtOptFun = () => { // What: Commit Options Function. Why: Saving or closing the matrix keeps its toggles. How: This writes every changed toggle through setOptFun, once.


		if ( hanCloRef.current ) return; // What: Handled Close Guard. Why: A saved or cancelled matrix has nothing left to commit. How: This bails out once hanCloRef is set.



		hanCloRef.current = true; // What: Handled Close Mark. Why: Any later unmount must not commit twice. How: This flips hanCloRef.


		( [ 'once', 'recurring' ] as const ).forEach( ( tasClaStr ) => ( Object.keys( draOptObj[ tasClaStr ] ) as ( keyof RemClaTyp )[] ).forEach( ( optKeyStr ) => { if ( !!draOptObj[ tasClaStr ][ optKeyStr ] !== !!remOptObj[ tasClaStr ][ optKeyStr ] ) actStoObj.setOptFun( tasClaStr, optKeyStr, draOptObj[ tasClaStr ][ optKeyStr ] ); } ) ); // What: Changed Toggles Loop. Why: Only toggles the user actually changed are written. How: This calls setOptFun for every class/setting pair whose draft differs from the live setting. // What: Type Assertion Note. Why: A plain list of names, and the keys Object.keys returns, are both typed as plain strings. How: The class names are held as a constant tuple and each setting key is read as a RemClaTyp key, since both come straight from the reminder options' own shape.


	};

	// #endregion cmtOptFun



	const canMatFun = () => { // What: Cancel Matrix Function. Why: "Cancel" drops the draft and closes the body. How: This marks the close handled, then collapses the body.


		hanCloRef.current = true; // What: Handled Close Mark. Why: The unmount must not commit a draft "Cancel" dropped. How: This flips hanCloRef.


		onCloConFun(); // What: Controls Close Call. Why: A cancelled matrix has nothing left to show. How: This collapses the Controls body.


	};



	const savMatFun = () => { // What: Save Matrix Function. Why: "Save" keeps the draft and closes the body. How: This commits the draft, then collapses the body.


		cmtOptFun(); // What: Commit Options Call. Why: "Save" keeps every toggle. How: This calls cmtOptFun.

		onCloConFun(); // What: Controls Close Call. Why: A saved matrix has nothing left to show. How: This collapses the Controls body.

		annStaFun( 'Reminders settings saved.' ); // What: Reminders Settings Saved Announce Call. Why: A screen-reader user needs to hear that the save worked, since the Controls body closes. How: This announces a fixed confirmation.


	};



	return (


		<div
			className={ cssModObj.remMatDiv }

			data-element-name-hook='remMatDiv'
		>{ /* What: Reminder Matrix Div Element. Why: This is OptMatCom's own root element. How: This renders the head row, one row per REM_MAT_ARR entry, and the foot below. Its data-element-name-hook is read by help mode and the test suites. */ }


			<div className={ cssModObj.matHeaDiv }>{ /* What: Matrix Header Div Element. Why: The 2 column labels need their own header row above the data rows. How: This renders an empty leading cell (aligning with each row's own name column) plus the 2 column-label spans. */ }


				<span></span>{ /* What: Matrix Head Spacer Span Element. Why: This aligns the head row's own 2 column labels under the data rows' own switch cells, leaving the name column's own header cell blank. How: This renders an empty span. */ }

				<span className={ cssModObj.matColSpa }>One-time</span>{ /* What: Matrix Column Span Element. Why: This labels the first switch column. How: This renders the literal text "One-time". */ }

				<span className={ cssModObj.matColSpa }>Recurring</span>{ /* What: Matrix Column Span Element. Why: This labels the second switch column. How: This renders the literal text "Recurring". */ }


			</div>



			{ REM_MAT_ARR.map( ( optDefObj ) => ( // What: Matrix Row List Render. Why: One row is needed per participation setting. How: This maps REM_MAT_ARR to one row div per entry, keyed by its own key.


				<div
					key={ optDefObj.keyStr }

					className={ cssModObj.matRowDiv }
				>{ /* What: Matrix Row Div Element. Why: One setting's own name/sub-explanation and both switch cells need to sit together as one row. How: This renders the name span, then maps the 2 classes into their own switch cells below. */ }


					<span className={ cssModObj.matNamSpa }>{ /* What: Matrix Name Span Element. Why: The plain label and its own live sub-explanation read together as one unit. How: This renders optDefObj's own label, then its dynFun's live result. */ }


						{ optDefObj.labStr }{ /* What: Matrix Name Render. Why: This is the row's own plain, static setting name. How: This renders optDefObj's own labStr directly as text. */ }

						<span
							key={ ( draOptObj.once[ optDefObj.keyStr ] ? 1 : 0 ) + '' + ( draOptObj.recurring[ optDefObj.keyStr ] ? 1 : 0 ) } // What: Toggle State Key. Why: The explanation should re-fade only when either class's toggle for this row flips. How: This joins the two toggle states into one key.

							className={ cssModObj.matSubSpa }
						>{ optDefObj.dynFun( !!draOptObj.once[ optDefObj.keyStr ], !!draOptObj.recurring[ optDefObj.keyStr ] ) }</span>{ /* What: Matrix Sub Span Element. Why: Every row needs its own live, re-fading explanation. How: This re-keys on the combined once/recurring toggle state and calls optDefObj's own dynFun. */ }


					</span>



					{ ( [ 'once', 'recurring' ] as const ).map( ( tasClaStr ) => { // What: Switch Cell List Render. Why: Every row needs exactly 2 switch cells, one per participation class. How: This maps the 2 literal class keys to one switch cell each. // What: Type Assertion Note. Why: Each class name indexes the draft options. How: The two names are read as a constant tuple so each one is a real class key.


						const swiEnaBoo = !!draOptObj[ tasClaStr ][ optDefObj.keyStr ]; // What: Switch Enabled Boolean. Why: Each cell's own switch needs to know whether this specific class/setting pair is currently on. How: This reads draOptObj indexed first by tasClaStr, then by optDefObj's own keyStr.



						return (


							<span
								key={ tasClaStr }

								className={ cssModObj.matCelSpa }
							>{ /* What: Matrix Cell Span Element. Why: Each switch needs its own cell wrapper for layout. How: This wraps the single switch button below. */ }


								<TogSwiCom
									claModObj={ cssModObj }

									ariActBoo={ swiEnaBoo }
									ariLabStr={ `${ tasClaStr === 'once' ? 'One-time' : 'Recurring' }: ${ optDefObj.labStr }` } // What: ARIA Label String. Why: Each switch's accessible name must say which class and setting it controls. How: This joins the class name with the row's own label.

									onTogSwiFun={ () => setDraOptObj( ( preOptObj ) => ( { // What: On Toggle Switch Function. Why: A toggle changes the draft, not the live settings. How: This flips this class/setting pair in draOptObj.


										...preOptObj, // What: Previous Options Spread. Why: The other class's toggles must carry over unchanged. How: This spreads preOptObj first, so only this class is overridden.

										[ tasClaStr ] : { // What: Task Class String Key. Why: Only this class's own toggles change. How: This rebuilds the class's options with the one flipped setting below.


											...preOptObj[ tasClaStr ], // What: Previous Class Options Spread. Why: This class's other settings must carry over unchanged. How: This spreads the class's current options first.

											[ optDefObj.keyStr ] : !swiEnaBoo // What: Option Definition Key String Key. Why: This is the one setting the switch controls. How: This sets it to the opposite of swiEnaBoo.


										}


									} ) ) }
								/>{ /* What: Toggle Switch Component. Why: This is the actual toggle for this class/setting pair. How: This flips this pair in the matrix's draft. Its data-element-name-hook is read by help mode and the test suites. */ }


							</span>


						);


					})}


				</div>


			))}



			<div
				className={ cssModObj.matFooDiv }

				data-element-name-hook='matFooDiv'
			>{ /* What: Matrix Footer Div Element. Why: The "Cancel"/"Save" actions need their own row below every matrix row. How: This wraps the fooRigDiv div below. Its data-element-name-hook is read by help mode and the test suites. */ }


				<div className={ cssModObj.fooRigDiv }>{ /* What: Footer Right Div Element. Why: "Cancel" and "Save" read as a pair, right-aligned. How: This wraps both ButBasCom elements below. */ }


					<ButBasCom
						kinValStr='ghost'
						sizValStr='sm'

						onClick={ canMatFun }
					>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This drops every toggle changed since this component mounted. How: This calls canMatFun. */ }



					<ButBasCom
						kinValStr='ghost'
						sizValStr='sm'

						onClick={ savMatFun }
					>Save</ButBasCom>{ /* What: Button Base Component. Why: This keeps every toggle changed since this component mounted. How: This calls savMatFun. */ }


				</div>


			</div>



			<UnmWatCom onUnmWatFun={ cmtOptFun } />{ /* What: Unmount Watcher Component. Why: A matrix closed without "Save" (collapsing Controls or the Reminders card, a tab switch) still keeps its toggles. How: This calls cmtOptFun when the matrix unmounts, which skips one already saved or cancelled. */ }


		</div>


	);


}

// #endregion OptMatCom



type RicProTyp = { isaOncBoo : boolean }; // What: Row-Icon-Component Props Type. Why: A reminder row's icon shows whether the reminder is one-time. How: This types RowIcoCom's props.

// #region RowIcoCom

/**
 * RowIcoCom = Row Icon Component
 *
 * @summary
 * Renders a reminder row's type icon in its own wrapper: a pin for a
 * one-time reminder and a calendar for a recurring one, the wrapper marked
 * as one-time so help mode can find that row by its icon.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.isaOncBoo - Is-A Once Boolean: {@link isaOncBoo}
 *
 * @returns The row's icon span.
 *
 * @example
 * ```tsx
 * RowIcoCom({ isaOncBoo }) // => <RowIcoCom />
 * ```
 *
*/

function RowIcoCom ( { isaOncBoo } : RicProTyp ) : React.JSX.Element {


	return (


		<span
			className={ cssModObj.rowIcoSpa }

			data-element-name-hook='rowIcoSpa'
			data-reminder-once-active={ isaOncBoo || undefined } // What: Reminder Once Active Attribute. Why: Help mode finds a one-time reminder's row by its icon without reading its classes. How: This is present only while isaOncBoo is true, since undefined drops the attribute entirely.
		>{ /* What: Row Icon Span Element. Why: The type icon needs its own wrapper for styling. How: This wraps the single IcoSvgCom below. Its data-element-name-hook is read by help mode. */ }


			<IcoSvgCom
				icoNamStr={ isaOncBoo ? 'pinEle' : 'calEle' } // What: Icon Name String. Why: A one-time reminder and a recurring one look different at a glance. How: This picks the pin while isaOncBoo and the calendar otherwise.
				sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
			/>{ /* What: Icon SVG Component. Why: The row's own icon needs to distinguish a one-time reminder from a recurring one at a glance. How: This renders the 'pinEle' icon while isaOncBoo and the 'calEle' icon otherwise, at the bas rhythm step. */ }


		</span>


	);


}

// #endregion RowIcoCom



type RmcProTyp = { actStoObj : ActStoTyp, staAppObj : StaAppTyp }; // What: Reminder-Manager-Component Props Type. Why: The Reminders section reads the saved reminders and changes them through the store. How: This types RemManCom's props.

// #region RemManCom

/**
 * RemManCom = Reminder Manager Component
 *
 * @summary
 * The Data tab's full reminder management: a collapsible category holding the
 * participation Controls (OptMatCom) and the sortable Items list, where each
 * row expands into the same schedule editor and footer Today uses, editing a
 * local draft that's kept when the row saves or closes and dropped on
 * "Cancel". Rendered by tab-data.tsx.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj - Action Store Object: {@link useAppStaFun}
 * @param props.staAppObj - State App Object: {@link useAppStaFun}
 *
 * @returns The Reminders category: its header, the Controls disclosure
 *          (OptMatCom), and the Items disclosure (one row per reminder,
 *          expanding into SchEdiCom plus EdiFooCom).
 *
 * @example
 * ```tsx
 * RemManCom({ actStoObj, staAppObj }) // => <RemManCom />
 * ```
 *
*/

function RemManCom ( { actStoObj, staAppObj } : RmcProTyp ) : React.JSX.Element {


	// #region Open Row Tracking

	const [ opeIdeStr, setOpeIdeStr ] = React.useState< string | null >( null );    // What: Open Identifier String And Setter. Why: This tracks which reminder's own row is currently expanded into its editor. How: This is compared against each row's own ID throughout the render below.
	const [ insIdeStr, setInsIdeStr ] = React.useState< string | null >( null );    // What: Insert Identifier String And Setter. Why: A just-inserted reminder row needs to play its own slide-in entrance exactly once. How: This is set right when a row is created or an editor closes, cleared on that row's own animation end.
	const [ newTasObj, setNewTasObj ] = React.useState< TasRcdTyp | null >( null ); // What: New Task Object And Setter. Why: A brand-new reminder stays a local draft, out of the store and storage, until it's kept. How: This holds that reminder, built with TAS_NAM_OBJ.defTasFun's defaults, or null when none is being added.

	const newAddRef = React.useRef< string | null >( null );                               // What: New Added Reference. Why: A reminder just created via "New reminder" hasn't been kept yet; "Cancel" on such an item discards the whole add rather than keeping it. How: This holds that reminder's own ID until it's kept or discarded.
	const froIndRef = React.useRef< { ideStr : string, indNum : number } | null >( null ); // What: Frozen Index Reference. Why: freEdiFun needs a place to remember whichever reminder's own render position is currently frozen. How: This is passed straight through to freEdiFun below.
	const preOpeRef = React.useRef< string | null >( null );                               // What: Previous Open Reference. Why: The insert replay hook called below needs opeIdeStr's own prior value to detect a genuine close, not just its current value. How: This is passed to useInsRepFun, which reads and overwrites it.
	const opeRowRef = React.useRef< HTMLDivElement | null >( null );                       // What: Open Row Reference. Why: A brand-new reminder's own "New reminder" click needs to scroll the resulting form into view, since it opens pinned below the sort control rather than guaranteed to already be on-screen. How: This is attached only to the currently-open row's own DOM node, via its ref prop below.
	const focInpRef = React.useRef< HTMLInputElement | null >( null );                     // What: Focused Input Reference. Why: The open row's own name input focuses itself through RowHeaCom's ref callback instead of plain autoFocus, so it can pass preventScroll and not fight the deliberate smooth scroll useNewScrFun runs once the editor has opened. How: This is passed to RowHeaCom as focInpRef, which remembers the input it last focused.
	const reqFocFun = useFocHanFun();                                                      // What: Request Focus Function. Why: The open row's collapse chevron is replaced by the closed row's button, and focus must land on it. How: This is called by the chevron's click handler, naming the control that takes its place.
	const trgMapObj = useTrgMapFun();                                                      // What: Trigger Map Object. Why: The Controls disclosure and each row hand focus back to the control that opened them when they close. How: This keeps those controls by key for the disclosures' own lookups.


	useInsRepFun( opeIdeStr, preOpeRef, setInsIdeStr ); // What: Insert Replay Hook Call. Why: Whichever reminder's own editor just closed should replay the insert entrance once it settles into its (possibly new, now-unfrozen) sorted position. How: This stages the previously-open reminder's own ID as insIdeStr through the shared row effect.



	useNewScrFun( opeIdeStr, opeRowRef, () => newAddRef.current === opeIdeStr, undefined ); // What: New Row Scroll Hook Call. Why: Only a brand-new reminder's own editor opening should auto-scroll; reopening an existing reminder's editor should not yank the viewport. How: This scrolls the open row only when newAddRef still matches opeIdeStr, reading the ref when the effect runs, through the shared row effect.



	const opeTasObj = !opeIdeStr // What: Open Task Object. Why: The open row's draft is a copy of either the local new reminder or a stored one. How: This resolves the open ID to whichever of the two it names, or null.
		? null                                                                                   // What: Nothing Open Branch. Why: With no row open there's nothing to copy. How: This is null.
		: newTasObj && newTasObj.id === opeIdeStr                                                // What: New Reminder Check. Why: The local new reminder isn't in the store yet. How: This tests whether it's the open one.
		? newTasObj                                                                              // What: New Reminder Branch. Why: The new reminder's draft starts from the local reminder. How: This is newTasObj.
		: ( staAppObj.tasks || [] ).find( ( curTasObj ) => curTasObj.id === opeIdeStr ) || null; // What: Stored Reminder Branch. Why: Any other open row is a stored reminder. How: This looks the open ID up in the store, or null.

	const { cmtDraFun, draTasObj, patDraFun } = useTasDraFun( actStoObj, opeTasObj ); // What: Commit Draft Function. Why: The open row's name input and schedule editor both edit one local draft, committed when the row closes or saves. How: This calls useTasDraFun with the open reminder and keeps its commit. // What: Draft Task Object. Why: The row's controls show the draft. How: This keeps the draft reminder. // What: Patch Draft Function. Why: Each control edits the draft. How: This keeps the hook's patcher.

	const hanDraRef = React.useRef< TasRcdTyp | null >( null ); // What: Handled Draft Reference. Why: A draft that was already saved or cancelled must not be committed again when its row unmounts afterward. How: This holds the last draft object keeTasFun committed or "Cancel" dropped.



	// #region keeTasFun

	/**
	 * keeTasFun = Keep Task Function
	 *
	 * @summary
	 * Commits the open row's draft, once. A brand-new reminder is added to the
	 * store as drafted (addTasFun de-duplicates its name, an emptied one
	 * falling back to the default), while any other reminder commits only its
	 * changed fields. Does nothing when no row is open or this exact draft was
	 * already committed or cancelled.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * keeTasFun() // => void
	 * ```
	 *
	*/

	const keeTasFun = () => { // What: Keep Task Function. Why: Saving, collapsing, or otherwise closing a reminder row keeps its edits. How: This adds a new reminder as drafted, or commits a stored one's changed fields, skipping a draft already handled.


		if ( !draTasObj || hanDraRef.current === draTasObj ) return; // What: Handled Draft Guard. Why: There's nothing to keep without a draft, or once this draft was already saved or cancelled. How: This bails out in either case.



		hanDraRef.current = draTasObj; // What: Handled Draft Mark. Why: Any later close of this same draft must not commit it twice. How: This records the draft being committed.


		if ( newTasObj && newTasObj.id === draTasObj.id ) { // What: New Reminder Guard. Why: A brand-new reminder joins the store as drafted. How: This adds the draft and clears the local new reminder.


			actStoObj.addTasFun({ // What: Add Task Call. Why: This is the moment the new reminder actually joins the app. How: This adds the draft under its own ID, keeping the default name when the drafted one is blank.


				...draTasObj, // What: Draft Task Spread. Why: Every drafted field, ID included, must join the store as drafted. How: This spreads draTasObj first, so only the name below is overridden.

				name : draTasObj.name.trim() || newTasObj.name // What: Name. Why: A newly added reminder never keeps stray spaces or a blank name. How: This trims the drafted name, falling back to the new reminder's default name.


			});


			newAddRef.current = null; // What: New-Item Flag Clear. Why: A kept reminder is no longer new. How: This clears newAddRef.


			setNewTasObj( null ); // What: New Task Object Clear. Why: The store now holds this reminder. How: This clears newTasObj.


		}

		else cmtDraFun(); // What: Commit Draft Branch. Why: A stored reminder's edits must reach it. How: This calls cmtDraFun.


	};

	// #endregion keeTasFun



	// #region cloTasFun

	/**
	 * cloTasFun = Close Task Function
	 *
	 * @summary
	 * Closes the open row the way its own collapse chevron does: its draft is
	 * kept, then the row closes. Used by the open row's UnmWatCom, so a row
	 * that disappears some other way (the Reminders card or its Items section
	 * collapsing, a tab switch) also keeps its edits.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * cloTasFun() // => void
	 * ```
	 *
	*/

	const cloTasFun = () => { // What: Close Task Function. Why: A row that disappears keeps its edits the same way its own collapse chevron does. How: This keeps the open draft, then closes the row.


		keeTasFun(); // What: Keep Task Call. Why: Closing keeps the draft. How: This calls keeTasFun.

		setOpeIdeStr( null ); // What: Open Row Clear. Why: No row stays open. How: This resets opeIdeStr to null.


	};

	// #endregion cloTasFun

	// #endregion Open Row Tracking



	// #region Items List Order

	const visTasArr = [ ...( staAppObj.tasks || [] ).filter( ( curTasObj ) => !curTasObj.hidden ), ...( newTasObj ? [ newTasObj ] : [] ) ]; // What: Visible Task Array. Why: A hidden (mini-tour-linked) task must never appear in the Data tab's own list, while a new reminder still being drafted must. How: This filters out hidden tasks, then adds the local new reminder when there is one.
	const iteSorStr = ( staAppObj.ui && staAppObj.ui.dataSort && staAppObj.ui.dataSort.reminders ) || DEF_SOR_STR;                          // What: Item Sort String. Why: The Items list's own sort needs a persisted, defaulted value to drive both the sort control and the comparator below. How: This reads staAppObj's own ui.dataSort.reminders, falling back to 'name-asc'.


	const tasDatMap = new Map( visTasArr.map( ( curTasObj ) => { // What: Task Date Map. Why: Computing every task's own next date once up front, rather than inside the comparator below, which would run TAS_NAM_OBJ.nexEliFun on every comparison, avoids doing that work redundantly. How: This maps each visible task to a [id, time] pair.


		const nexEliObj = TAS_NAM_OBJ.nexEliFun( curTasObj, staAppObj.reminderOpts, staAppObj.holidays ); // What: Next Eligible Object. Why: This is the actual date sorEntFun sorts by for the date-asc/date-desc options. How: This calls TAS_NAM_OBJ.nexEliFun against curTasObj.



		return [ curTasObj.id, nexEliObj ? nexEliObj.getTime() : null ]; // What: Task Date Pair Return. Why: A Map needs a real, comparable numeric time (or null for "no next occurrence"), not a Date instance. How: This pairs curTasObj's own ID with nexEliObj's own getTime(), or null when there's no next occurrence at all.


	} ) );



	const tasEntFun = ( tasCurObj : TasRcdTyp ) : SorRowTyp => { // What: Task Entry Function. Why: Each side of a comparison needs the same comparable shape before sorEntFun can sort it. How: This builds a { actBoo, couNum, datNum, groStr, namStr, typStr } entry from tasCurObj, with every field a reminder doesn't use left null.


		return { // What: Task Entry Return. Why: sorEntFun needs one comparable shape per reminder. How: This builds that entry from tasCurObj and its precomputed date in tasDatMap.


			actBoo : null,                                                         // What: Active Boolean. Why: A reminder has no meaningful active-state field. How: This is always null for a reminder row.
			couNum : null,                                                         // What: Count Number. Why: A reminder has no meaningful count field. How: This is always null for a reminder row.
			datNum : tasDatMap.get( tasCurObj.id ),                                // What: Date Number. Why: This is the field sorEntFun sorts by for the date-asc/date-desc options. How: This looks up tasCurObj's own precomputed next-eligible time from tasDatMap.
			groStr : null,                                                         // What: Group String. Why: A reminder has no meaningful group field. How: This is always null for a reminder row.
			namStr : tasCurObj.name,                                               // What: Name String. Why: This is the field sorEntFun sorts by for the name-asc/name-desc options, and the tie-break for every other sort. How: This reads tasCurObj's own name.
			typStr : TAS_NAM_OBJ.isaReuFun( tasCurObj ) ? 'Recurring' : 'One-time' // What: Type String. Why: This is the field sorEntFun sorts by for the type-asc/type-desc options. How: This picks the word based on TAS_NAM_OBJ.isaReuFun.


		};


	};


	const sorTasArr = [ ...visTasArr ].sort( ( tasOneObj, tasTwoObj ) => sorEntFun( tasEntFun( tasOneObj ), tasEntFun( tasTwoObj ), iteSorStr ) ); // What: Sorted Task Array. Why: This is the Items list's own actual render order. How: This sorts a copy of visTasArr via sorEntFun, fed each side's own entry and iteSorStr.
	const disTasArr = freEdiFun( sorTasArr, opeIdeStr, newAddRef.current, froIndRef );                                                             // What: Display Task Array. Why: The open editor's own row must not visibly reorder out from under it as its own fields change. How: This calls freEdiFun against sorTasArr, opeIdeStr, and newAddRef's own current value.

	// #endregion Items List Order



	// #region Category State

	const colMaiObj = colMapFun( staAppObj );             // What: Collapsed Main Object. Why: The main section and its Controls and Items sub-panels each remember their own collapse state (like the pickers), so it survives tab switches. How: This reads staAppObj's own ui.controlsCollapsed, falling back to an empty object.
	const secOpeBoo = colMaiObj[ REM_MAI_STR ] === false; // What: Section Open Boolean. Why: This reserved key defaults collapsed, so absent means collapsed and an explicit false means expanded. How: This checks colMaiObj's own '__reminders_main' entry against exactly false.


	const togMaiFun = () => actStoObj.togColFun( REM_MAI_STR, true ); // What: Toggle Main Function. Why: The header's own clickable area needs a single call to flip the main section's own collapse state. How: This calls actStoObj.togColFun against the same reserved key.



	const conColBoo = !!colMaiObj[ REM_CON_STR ];                      // What: Controls Collapsed Boolean. Why: The Controls disclosure defaults open, so absent means open. How: This checks colMaiObj's own '__reminders' entry.
	const iteColBoo = !!colMaiObj[ REM_ITE_STR ];                      // What: Items Collapsed Boolean. Why: The Items disclosure likewise defaults open. How: This checks colMaiObj's own '__reminders:items' entry.
	const norOptObj = TAS_NAM_OBJ.norOptFun( staAppObj.reminderOpts ); // What: Normalized Options Object. Why: OptMatCom needs a fully-shaped { once, recurring } object even from an older or partial saved staAppObj. How: This calls TAS_NAM_OBJ.norOptFun against staAppObj's own reminderOpts.
	const tutProBoo = ONB_CHE_OBJ.tutProFun( staAppObj );              // What: Tutorial Progress Boolean. Why: "New reminder" is a second, independent path to a real reminder, reachable from this page, and must stay disabled while the onboarding checklist's tutorials are in progress. How: This calls ONB_CHE_OBJ.tutProFun against staAppObj.

	// #endregion Category State



	// #region Row Actions

	// #region keeCloFun

	/**
	 * keeCloFun = Keep Close Function
	 *
	 * @summary
	 * Keeps the open draft, then closes the row only while it is still the
	 * one named, so the collapse chevron and "Save" leave the same state. A
	 * different row opened in the meantime stays open.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param tasIdeStr - Task Identifier String: The ID of the reminder whose
	 *                    row is closing.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * keeCloFun(tasIdeStr) // => void
	 * ```
	 *
	*/

	const keeCloFun = ( tasIdeStr : string ) => { // What: Keep Close Function. Why: The row's own collapse chevron and EdiFooCom's own "Save" mean "keep this, I'm done", and both need the exact same cleanup so the chevron can't drift out of sync with what "Save" already does. How: This keeps the open draft, then closes the row only while it's still this exact one.


		keeTasFun(); // What: Keep Task Call. Why: The collapse chevron and "Save" both keep the row's edits. How: This commits the open draft, adding a brand-new reminder to the store first.

		cloOpeFun( tasIdeStr, setOpeIdeStr ); // What: Open Row Close Call. Why: This is the actual collapse, closing the row only while it's still this exact one that was open. How: This clears opeIdeStr only while it still matches tasIdeStr.


	};

	// #endregion keeCloFun



	const addEdiFun = () => { // What: Add Edit Function. Why: "New reminder" needs to start a local draft reminder and immediately open its own editor, ensuring the main section is open too. How: This keeps any open row, builds the draft, then opens its row.


		if ( newAddRef.current ) return; // What: Rapid Click Guard. Why: A second "New reminder" click while the first add hasn't been kept yet would spawn a stray extra reminder. How: This bails out while newAddRef already holds an ID.



		keeTasFun(); // What: Keep Task Call. Why: A row left open when a new reminder starts is closing, and closing keeps its edits. How: This calls keeTasFun, which does nothing when no row is open.



		const buiTasObj = TAS_NAM_OBJ.defTasFun( { name : 'New reminder', repeat : 'once' } ); // What: Built Task Object. Why: A new reminder starts as a local draft with the same defaults the store would give it. How: This builds a one-time reminder named "New reminder" with a fresh ID.


		newAddRef.current = buiTasObj.id; // What: New-Item Flag Set. Why: The freshly-created row needs to know it's "new" for its own isaNewBoo prop. How: This sets newAddRef to its ID.


		setNewTasObj( buiTasObj ); // What: New Task Set Call. Why: The row renders from this local reminder until it's kept. How: This stores buiTasObj in newTasObj.

		setInsIdeStr( buiTasObj.id ); // What: Insert Identifier Stage Call. Why: The new row needs to play its own entrance animation exactly once. How: This sets insIdeStr to the new ID.

		setOpeIdeStr( buiTasObj.id ); // What: Open Row Stage Call. Why: The new reminder's own editor should open immediately so the user can fill it in. How: This sets opeIdeStr to the new ID.


		if ( !secOpeBoo ) actStoObj.togColFun( REM_MAI_STR, true ); // What: Main Section Expand Guard. Why: The newly-open editor must actually be visible, which requires the main section itself to be expanded. How: This expands the main section only while it was collapsed.


	};

	// #endregion Row Actions



	return (


		<section
			className={ cssModObj.datCatSec }

			data-element-name-hook='datCatSec remCatSec'
		>{ /* What: Data Category Section Element. Why: This is RemManCom's own root element, matching the other Data tab categories' outer landmark. How: This renders the header, then the ColDisCom-wrapped body below. Its data-element-name-hook is read by the tours, help mode, the removal animation code, and the test suites. */ }


			<CatHeaCom
				couOneNum={ visTasArr.length }
				couTwoNum={ visTasArr.length }
				secNamStr='Reminders'
				secOpeBoo={ secOpeBoo }

				onCatButFun={ togMaiFun }
			/>{ /* What: Category Header Component. Why: Every Data tab section opens with the same header shape (chevron, name, and count). How: This passes the section's own name, counts, open state, and toggle handler. */ }



			<ColDisCom open={ secOpeBoo }>{ /* What: Collapse Disclosure Component. Why: The entire body below only exists while the category itself is expanded. How: This animates catBodDiv open/closed based on secOpeBoo. */ }


				<div
					className={ cssModObj.catBodDiv }

					data-element-name-hook='catBodDiv'
				>{ /* What: Category Body Div Element. Why: The Controls and Items disclosures need to sit together as one body. How: This renders both disclosure toggles and their own ColDisCom-wrapped content below. Its data-element-name-hook is read by the tours and help mode. */ }


					<CatTogCom
						ref={ trgMapObj.setFun( 'controls' ) } // What: Reference. Why: The Controls disclosure's body hands focus back to this toggle when it closes. How: This files the toggle under the Controls key in the trigger map.

						colValBoo={ conColBoo }
						kicTexStr='Controls'
						sumTexStr={ `${ REM_MAT_ARR.length } settings` }

						onTogCatFun={ () => actStoObj.togColFun( REM_CON_STR ) }
					/>{ /* What: Disclosure Toggle Component. Why: Controls is a nested collapsible, open by default, remembered per section. How: This toggles conColBoo via actStoObj.togColFun, hinting at REM_MAT_ARR's own length while collapsed. */ }



					<ColDisCom
						open={ !conColBoo }
						trgEleFun={ trgMapObj.getFun( 'controls' ) } // What: Trigger Element Function. Why: A closing Controls disclosure that holds focus hands it to the toggle that opened it. How: This looks up the toggle filed under the Controls key.
					>{ /* What: Collapse Disclosure Component. Why: OptMatCom's own matrix only exists while the Controls disclosure is open. How: This animates OptMatCom open/closed based on conColBoo. */ }


						<OptMatCom
							actStoObj={ actStoObj }
							remOptObj={ norOptObj }

							onCloConFun={ () => actStoObj.togColFun( REM_CON_STR ) }
						/>{ /* What: Option Matrix Component. Why: This is the actual once/recurring participation matrix, editing the normalized reminderOpts shape. How: This closes back via onCloConFun, collapsing the Controls disclosure above. */ }


					</ColDisCom>



					<CatTogCom
						colValBoo={ iteColBoo }
						kicTexStr='Items'
						sumTexStr={ `${ visTasArr.length } ${ visTasArr.length === 1 ? 'item' : 'items' }` } // What: Summary Text String. Why: The collapsed Items toggle hints at how many reminders it holds, in singular or plural. How: This joins the count with "item" when it is 1 and "items" otherwise.

						onTogCatFun={ () => actStoObj.togColFun( REM_ITE_STR ) }
					/>{ /* What: Disclosure Toggle Component. Why: Items is a nested collapsible, open by default, remembered per section. How: This toggles iteColBoo via actStoObj.togColFun, hinting at how many reminders it holds while collapsed. */ }



					<ColDisCom open={ !iteColBoo }>{ /* What: Collapse Disclosure Component. Why: The whole Items list (full-bleed rows: type icon + name + schedule, expanding into the shared schedule editor) only exists while this disclosure is open. How: This animates the fragment below open/closed based on iteColBoo. */ }


						<React.Fragment>{ /* What: Items Fragment. Why: The add button and the list/empty-state below need to sit together with no extra DOM wrapper of their own. How: This groups both below as one returned value. */ }


							<RowAddCom
								addButRef={ trgMapObj.setFun( 'add' ) } // What: Add Button Reference. Why: A cancelled or deleted row hands focus to the "New reminder" button. How: This files the button under the add key in the trigger map.
								addIdlBoo={ !!newTasObj } // What: Add Idle Boolean. Why: A press does nothing while a brand-new reminder is still unkept. How: This is true while newTasObj holds one.
								addLabStr='New reminder'
								touDisBoo
								tutProBoo={ tutProBoo }

								onAddRowFun={ addEdiFun }
							/>{ /* What: Row Add Component. Why: The add-reminder row is the same control every Data tab list opens with. How: This passes the "New reminder" label, the tutorial flag, the button ref, and addEdiFun, and always marks its disabled stand-in with the tour attribute. */ }



							{ visTasArr.length === 0 ? ( // What: Empty List Check. Why: With no reminders at all, a plain empty-state message belongs here instead of a list. How: This renders the empty message while visTasArr is empty, the real list otherwise.


								<div className={ cssModObj.lisEmpDiv }>No reminders yet. Add one to see it on Today.</div> // What: List Empty Div Element. Why: With no reminders at all, the list area needs a plain explanation. How: This renders a fixed prompt to add one.


							) : ( // What: Reminder List Branch. Why: With at least one reminder, the real list of rows belongs here instead. How: This renders the else branch, taken while visTasArr has entries.


								<>{ /* What: Reminder List Fragment. Why: The sort control and the list rows render together as one branch. How: This groups them with no wrapper element. */ }


									{ visTasArr.length > 1 && ( // What: Sort Visibility Check. Why: Sorting only matters once there's more than 1 reminder to sort. How: This renders SorSelCom only while there are at least 2.


										<SorSelCom
											selIdeStr='remSorSel'

											labTexStr='Sort'
											optLisArr={ ITE_SOR_ARR }
											value={ iteSorStr }

											onChange={ ( sorKeyStr ) => actStoObj.setSorFun( 'reminders', sorKeyStr ) }
										/> // What: Sort Select Component. Why: The Items list needs the same sort control the other Data tab lists use. How: This is driven by ITE_SOR_ARR, committing through actStoObj.setSorFun.


									) }



									{ disTasArr.map( ( curTasObj ) => { // What: Task Row List Render. Why: One full-bleed row (plus its own expanding editor) is needed per visible reminder. How: This maps disTasArr to one row div per entry, keyed by its own ID.


										const carOpeBoo = opeIdeStr === curTasObj.id;  // What: Card Open Boolean. Why: Whether this row is the open one drives several of its parts at once. How: This compares opeIdeStr against curTasObj's own ID.
										const isaOncBoo = curTasObj.repeat === 'once'; // What: Is-A Once Boolean. Why: The row's own type icon depends on whether this is a one-time or recurring reminder. How: This checks curTasObj's own repeat.



										return (


											<div
												key={ curTasObj.id }
												ref={ carOpeBoo ? opeRowRef : undefined } // What: Open Row Reference. Why: Only the open row is scrolled into view. How: This attaches opeRowRef only while this row is open.

												className={` ${ cssModObj.lisIteDiv }   ${ insIdeStr === curTasObj.id ? cssModObj.lisIteDivInsert : '' } `}

												data-element-name-hook='lisIteDiv'
												data-row-edit-active={ carOpeBoo || undefined } // What: Row Edit Active Attribute. Why: An open row's header stops reacting like a button and its chevron turns the accent color. How: This sets the presence-only attribute while carOpeBoo is true.

												onAnimationEnd={ () => { if ( insIdeStr === curTasObj.id ) setInsIdeStr( null ); } } // What: On Animation End. Why: The entrance animation must play only once. How: This clears insIdeStr when this row's own animation ends while it still matches.
											>{ /* What: List Item Div Element. Why: This is one reminder's own full-bleed row, holding either its plain summary or its live name input, plus its own expanding editor below. How: This renders RowHeaCom, which shows the summary button or the name input, then the shared editor ColDisCom. It also carries the lisIteDivInsert modifier class while its row is newly added or its editor has just closed. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


												<RowHeaCom
													chvSvgBoo
													claModObj={ cssModObj }
													focInpRef={ focInpRef }
													inpMaxNum={ 60 }
													inpPlaStr='Take out the trash'
													inpValStr={ draTasObj && draTasObj.id === curTasObj.id ? draTasObj.name : curTasObj.name } // What: Input Value String. Why: The open row's name lives in its draft until the row is kept. How: This shows the draft's name when the draft belongs to this reminder, else the reminder's own.
													isaEdiBoo={ carOpeBoo }
													rowButRef={ trgMapObj.setFun( curTasObj.id ) } // What: Row Button Reference. Why: A closing row editor and a deleted neighbor hand focus to this row's button. How: This files the button under the reminder's ID in the trigger map.
													rowNamStr={ curTasObj.name }
													rowSumEle={ TAS_NAM_OBJ.sumTasFun( curTasObj ).split( ' · ' ).map( ( sumParStr, sumIndNum ) => <React.Fragment key={ sumIndNum }>{ sumIndNum > 0 && <>{ ' ' }<span aria-hidden='true'>·</span>{ ' ' }</> }{ sumParStr }</React.Fragment> ) } // What: Row Summary Element. Why: This is the row's own secondary, schedule-summary text, whose middle dots would otherwise be read aloud in the row button's name. How: This splits TAS_NAM_OBJ.sumTasFun's summary at its dots and renders each part with a hidden dot between them.
													selNewFun={ () => newAddRef.current === curTasObj.id } // What: Select New Function. Why: A brand-new reminder opens with a default name that typing should replace outright, while an existing one's name is edited in place. How: This is true only for the new reminder, read when the input first takes focus.
													typIcoEle={ <RowIcoCom isaOncBoo={ isaOncBoo } /> } // What: Type Icon Element. Why: A reminder row shows its type icon in both header states. How: This renders RowIcoCom, a pin while isaOncBoo is true and a calendar otherwise.

													ariExpBoo={ carOpeBoo }
													ariLabStr='Reminder name'

													onChvCliFun={ () => { // What: On Chevron Click Function. Why: The chevron button is replaced by the closed row's button, so focus must move there instead of falling to the page. How: This asks for focus on that row button, then keeps and closes the row.


														reqFocFun( trgMapObj.getFun( curTasObj.id ) ); // What: Focus Request Call. Why: The chevron button is replaced by the closed row's button, so focus must move there. How: This asks for focus on that row button.

														keeCloFun( curTasObj.id ); // What: Keep Close Call. Why: The row must close after the chevron press. How: This keeps and closes the row.


													} }
													onNamChaFun={ ( namValStr ) => patDraFun( { name : namValStr } ) }
													onRowCliFun={ () => { // What: On Row Click Function. Why: Opening this row closes whichever row was open, and closing keeps its edits. How: This keeps the open draft, then opens this row.


														keeTasFun(); // What: Keep Task Call. Why: The row giving way keeps its edits. How: This calls keeTasFun, which does nothing when no row is open.

														setOpeIdeStr( curTasObj.id ); // What: Open Row Set Call. Why: This row's own editor opens. How: This sets opeIdeStr to this reminder's ID.


													} }
												/>{ /* What: Row Header Component. Why: Every reminder needs its own header that swaps between a live name input and a plain toggle button. How: This renders the shared RowHeaCom with this list's own classes, hooks, and handlers, so this list's header is built from the same shared component as the other Data tab lists. */ }



												<ColDisCom
													open={ carOpeBoo }
													trgEleFun={ trgMapObj.getFun( curTasObj.id ) } // What: Trigger Element Function. Why: A closing row editor that holds focus hands it to the button that opened it. How: This looks up the row's button filed under the reminder's ID.
												>{ /* What: Collapse Disclosure Component. Why: The schedule editor and its own footer only exist while this exact row is open. How: This animates the editor div below open/closed based on carOpeBoo. */ }


													<div className={ cssModObj.remEdiDiv }>{ /* What: Reminder Editor Div Element. Why: The editor needs its own padding/framing distinct from the plain row above it. How: This wraps the shared inlEdiDiv div below. */ }


														<div
															className={ cssModObj.inlEdiDiv }

															data-element-name-hook='inlEdiDiv'
														>{ /* What: Inline Editor Div Element. Why: The schedule editor and its own footer need to sit together, matching InlEdiCom's own root layout. How: This renders SchEdiCom against the row's draft, then EdiFooCom below it. Its data-element-name-hook is read by help mode and the test suites. */ }


															<SchEdiCom
																layVarStr='rows' // What: Layout Variant String. Why: The Data tab lays each field out as its own full-bleed row, matching the picker item editor. How: SchEdiCom's own module applies its rows layout class.
																staAppObj={ staAppObj }
																tasRcdObj={ draTasObj && draTasObj.id === curTasObj.id ? draTasObj : curTasObj } // What: Task Record Object. Why: The open row's editor shows its draft, while one still collapsing after a close shows the reminder itself. How: This picks the draft only when it belongs to this row's own reminder.

																onPatTasFun={ patDraFun }
															/>{ /* What: Schedule Editor Component. Why: This is the row's own schedule editor, editing its draft like Today's InlEdiCom does. How: This is passed the draft and patDraFun, so nothing reaches the store until the row is kept. */ }



															<EdiFooCom
																isaNewBoo={ newAddRef.current === curTasObj.id }

																onCanTasFun={ () => { // What: On Cancel Task Function. Why: Cancelling drops the row's draft, and a brand-new reminder goes away entirely. How: This marks the draft handled and closes the row, then drops a new reminder once the row's collapse animation finishes.


																	canRowFun( draTasObj, hanDraRef, newAddRef, () => setNewTasObj( null ), () => reqFocFun( trgMapObj.getFun( 'add' ) ), curTasObj.id, setOpeIdeStr ); // What: Cancel Row Call. Why: Cancelling drops the row's draft, closes it, and drops a brand-new reminder once the row's collapse has played. How: This hands canRowFun the draft, the handled and new-reminder refs, a drop that clears newTasObj, a focus request for the "New reminder" button, the reminder's ID, and the open row setter.


																} }
																onDelTasFun={ () => { // What: On Delete Task Function. Why: Deleting this row needs to drop its draft, close the row, and stage the same collapse-then-remove sequence the card-level "Delete" uses. How: This marks the draft handled, closes the row, then removes the reminder once the row has collapsed.


																	hanDraRef.current = draTasObj; // What: Handled Draft Mark. Why: A deleted reminder's draft must not be kept by the row's unmount. How: This records the dropped draft.


																	const tasIdeStr = curTasObj.id;                                                                            // What: Task Identifier String. Why: The deferred delTasFun call below must not close over curTasObj itself, in case it's captured after a later re-render. How: This copies the ID once.
																	const nexIdeStr = disTasArr[ disTasArr.findIndex( ( tasCurObj ) => tasCurObj.id === tasIdeStr ) + 1 ]?.id; // What: Next Identifier String. Why: Focus should land on the row that takes this one's place. How: This reads the ID of the displayed row after this one, undefined for the last row.
																	const preIdeStr = disTasArr[ disTasArr.findIndex( ( tasCurObj ) => tasCurObj.id === tasIdeStr ) - 1 ]?.id; // What: Previous Identifier String. Why: A deleted last row has no next one to take its focus. How: This reads the ID of the displayed row before this one, undefined for the first row.


																	reqFocFun( firTarFun( trgMapObj.getFun( nexIdeStr ?? '' ), trgMapObj.getFun( 'add' ), trgMapObj.getFun( preIdeStr ?? '' ), () => document.querySelector< HTMLElement >( '[data-element-name-hook~="remCatSec"] [data-element-name-hook~="catHeaBut"]' ) ) ); // What: Focus Request Call. Why: The deleted row's own "Delete" goes with the row, and the add button is missing while the tutorials run. How: This asks for the next row's button, else the add button, else the previous row's button, else the section's header toggle.

																	annStaFun( 'Reminder deleted.' ); // What: Reminder Deleted Announce Call. Why: A screen-reader user needs to hear that the delete worked, since the row goes away. How: This announces a fixed confirmation.

																	cloOpeFun( curTasObj.id, setOpeIdeStr ); // What: Open Row Close Call. Why: The row must collapse right away rather than wait for the deferred remove below. How: This clears opeIdeStr only when it currently equals this reminder's ID.

																	finRowFun( () => actStoObj.delTasFun( tasIdeStr ) ); // What: Row Finish Call. Why: The row's own collapse animation must finish before the reminder is removed. How: This calls finRowFun with a function that calls delTasFun.


																} }
																onDonTasFun={ () => { // What: On Done Task Function. Why: "Save" keeps the row's edits, closes it, and has to tell screen reader users the save worked. How: This keeps and closes the row, then announces a fixed confirmation.


																	keeCloFun( curTasObj.id ); // What: Keep Close Call. Why: "Save" commits the open draft and closes the row. How: This calls keeCloFun with this reminder's ID.

																	annStaFun( 'Reminder saved.' ); // What: Reminder Saved Announce Call. Why: A screen-reader user needs to hear that the save worked, since the row closes. How: This announces a fixed confirmation.


																} }
															/>{ /* What: Editor Footer Component. Why: This is the shared "Cancel"/"Save"/"Delete" footer, same component InlEdiCom uses on Today. How: "Cancel" drops the draft (a new reminder after its collapse), "Delete" removes the reminder after its collapse, and "Save" keeps the draft through keeCloFun. */ }



															<UnmWatCom onUnmWatFun={ () => { if ( opeIdeStr === curTasObj.id ) cloTasFun(); } } />{ /* What: Unmount Watcher Component. Why: A row that disappears without its own chevron or "Save" (the Reminders card or its Items section collapsing, a tab switch) still keeps its edits. How: This keeps and closes the row when the watcher unmounts while this row is still the open one. */ }


														</div>


													</div>


												</ColDisCom>


											</div>


										);


									})}


								</>


							) }


						</React.Fragment>


					</ColDisCom>


				</div>


			</ColDisCom>


		</section>


	);


}

// #endregion RemManCom

// #endregion Components



// #region Exports

export { RemManCom }; // What: Named Export. Why: The Reminders section is this file's one public binding. How: This exports RemManCom by name; everything else in this file stays private.

// #endregion Exports


