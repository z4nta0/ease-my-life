


// #region Imports

import cssModObj from './tab-data.module.css'; // What: CSS Module Object. Why: The Data tab's own styles live in its module. How: Each className reads its hashed class from here.
import React     from 'react';                 // What: React. Why: TabDatCom is built directly on React's own APIs. How: This is used directly (React.useState, for one) instead of importing individual named hooks.


import { annStaFun    } from '../../ui/announce.ts';                // What: Announce Status Function. Why: A created picker needs to tell screen reader users the draft's result. How: This is called once the draft saves.
import { BRA_MAR_STR  } from '../../ui/brand-mark.ts';              // What: Brand Mark String. Why: The logo mark draws the brand glyph from this one path. How: This is the path data the glyph element's d attribute takes.
import { buiIteFun    } from '../../state/new-item.ts';             // What: Build Item Function. Why: A new item's local draft starts from the same defaults the store would give it. How: This is called when a row adds a new item.
import { CAD_NAM_OBJ  } from '../../core/cadence.ts';               // What: Cadence Namespace Object. Why: A draft picker's cadence defaults and an ease item's unit word come from the shared cadence helpers. How: This is called when a draft picker starts and when an ease item's summary is built.
import { clePicFun    } from '../../help/sample-data.ts';           // What: Clear Pickers Function. Why: Help mode's disposable sample pickers must not survive past the help session or this tab unmounting. How: This is called whenever helOpeBoo turns off and on TabDatCom's own unmount cleanup.
import { cleTasFun    } from '../../help/sample-data.ts';           // What: Clear Tasks Function. Why: Help mode's disposable sample reminders must not survive past the help session or this tab unmounting. How: This is called whenever helOpeBoo turns off and on TabDatCom's own unmount cleanup.
import { ColDisCom    } from '../../ui/collapse.tsx';               // What: Collapse Disclosure Component. Why: Picker cards, their Controls and Items disclosures, and item rows share the same collapse-height animation. How: This wraps each of those bodies, driven by the matching open boolean.
import { colMapFun    } from '../../state/store.ts';                // What: Collapsed Map Function. Why: The saved section collapse state may be missing on an old save. How: This is called with the app state to read the collapse map, empty when there is none.
import { ConManCom    } from './conditionals-manager.tsx';          // What: Conditionals Manager Component. Why: The Data tab lists every conditional in its own section among the picker cards. How: This is rendered once in TabDatCom whenever the Conditionals scope is shown.
import { DAT_HEL_ARR  } from '../../help/data-catalog.tsx';         // What: Data Help Array. Why: Help mode needs this tab's own catalog of labeled elements to badge. How: This is passed straight through to HelOveCom's own helIteArr prop.
import { durMilFun    } from '../../utils/rhythm.ts';               // What: Duration Millisecond Function. Why: Timers that wait on a CSS animation must end with it. How: This returns a duration step's length in milliseconds, matching the stylesheet's own --dur-* tokens.
import { EntEdiCom    } from '../../ui/entry-editor.tsx';           // What: Entry Editor Component. Why: A picker's own item editor must stay an exact copy of Today's, so this file reuses it rather than a second implementation. How: This is aliased to IteEdiCom and rendered once per open item row.
import { FilRaiCom    } from '../../ui/filter-rail.tsx';            // What: Filter Rail Component. Why: The Group, Type, and Conditionals filter rows share one labeled pill rail. How: This is rendered once for each of those rows, fed its own entries and actions.
import { firTarFun    } from '../../ui/focus-handoff.ts';           // What: First Target Function. Why: A deleted item row, and a closed picker draft, must name their first choice and its fallbacks as one lookup. How: This is called in the item editor's delete handler and the draft closed focus effect.
import { freEdiFun    } from './list-sorting.ts';                   // What: Freeze Edited Function. Why: An item mid-edit must not visually jump position if its own sort key changes underneath it. How: This is called once per picker's item list, given the sorted list and the currently-open item ID.
import { HelButCom    } from '../../help/button.tsx';               // What: Help Button Component. Why: This tab needs the same help-mode toggle every other tab exposes. How: This is rendered in the header, toggling helOpeBoo.
import { HelOveCom    } from '../../help/mode.tsx';                 // What: Help Overlay Component. Why: This tab needs the same help-mode badge overlay every other tab exposes. How: This is rendered once, driven by helOpeBoo and DAT_HEL_ARR.
import { IcoSvgCom    } from '../../ui/icon.tsx';                   // What: Icon SVG Component. Why: Nearly every button and row in this tab needs a recognizable glyph. How: This is rendered throughout TabDatCom.
import { InfTipCom    } from '../../ui/info-tip.tsx';               // What: Info Tip Component. Why: A disabled control or a truncated pill still needs to explain itself on demand. How: This wraps disabled add buttons and truncatable type/group labels throughout TabDatCom.
import { isaTruFun    } from '../../utils/guard.ts';                // What: Is-A Truthy Function. Why: The scroll-fade rows drop any that aren't mounted. How: This filters them so the rest read as real elements.
import { modDefFun    } from '../../state/new-item.ts';             // What: Mode Defaults Function. Why: A draft picker's type change resets its items the same way a saved picker's does. How: This is called by patNewFun.
import { neaUsaFun    } from '../../ui/focus-handoff.ts';           // What: Nearest Usable Function. Why: A closing draft's focused button needs a last-resort neighbor to hand focus to. How: This is called by the draft's cancel and save handlers before the draft goes.
import { ONB_CHE_OBJ  } from '../../state/onboarding-checklist.ts'; // What: Onboarding Checklist Object. Why: Several add/edit controls in this tab must stay disabled while the Welcome Tour's own checklist is still in progress. How: This is called once, as tutProFun, to compute tutProBoo.
import { PIC_NAM_OBJ  } from '../../core/pickers.ts';               // What: Pickers Namespace Object. Why: An ease-mode picker's item list needs the same fallback ease-band math and defaults the picking engine itself uses. How: This is called for the ease band fallback and day conversions, and read for the engine's own default values.
import { PicConCom    } from './picker-controls.tsx';               // What: Picker Controls Component. Why: Each picker card's Controls disclosure needs its own how-it-picks/when-it-runs/item-controls body. How: This is rendered inside TabDatCom's picker card whenever that card's Controls disclosure is open.
import { ranIdeFun    } from '../../utils/random-id.ts';            // What: Random Identifier Function. Why: A new draft picker needs a stable ID before it's created. How: This mints a 'pkr_' ID.
import { redMotFun    } from '../../utils/motion.ts';               // What: Reduced Motion Function. Why: A user who prefers reduced motion should see this tab's script-driven scrolls and removals happen instantly. How: This is checked before the tab's script-driven animated steps.
import { RemManCom    } from './reminders-manager.tsx';             // What: Reminder Manager Component. Why: The Reminders section of this tab is a full, separately-maintained editor. How: This is rendered once, in place of a picker card, whenever the Reminders scope is shown.
import { scrBehFun    } from '../../utils/motion.ts';               // What: Scroll Behavior Function. Why: Script-driven scrolls here should jump instead of glide for a user who prefers reduced motion. How: This is called for each scroll's behavior.
import { SED_NAM_OBJ  } from '../../state/seed.ts';                 // What: Seed Namespace Object. Why: Every picker mode's own label and hint text comes from this shared catalog. How: This is read (MOD_DEF_OBJ) in TabDatCom for mode labels and to check that a filter value names a real picker mode.
import { sedPicFun    } from '../../help/sample-data.ts';           // What: Seed Pickers Function. Why: Help mode needs a real picker of every mode to show a representative "view and edit" section. How: This is called whenever helOpeBoo turns on.
import { sedTasFun    } from '../../help/sample-data.ts';           // What: Seed Tasks Function. Why: Help mode needs real reminders of every recurrence kind to show a representative "view and edit" section. How: This is called whenever helOpeBoo turns on.
import { sorEntFun    } from './list-sorting.ts';                   // What: Sort Entries Function. Why: Sections and picker items share the app's own sort-key vocabulary. How: This is called once per comparison inside each list's own sort.
import { SorSelCom    } from './sort-select.tsx';                   // What: Sort Select Component. Why: Every sortable list in this tab needs the same sort control. How: This is rendered for sections and each picker's own item list.
import { togFadFun    } from '../../ui/edge-fade.ts';               // What: Toggle Fade Function. Why: Every scrolling rail in this file hides each edge fade once that edge is reached. How: This is called by each rail's own scroll and resize handlers.
import { UnmWatCom    } from './unmount-watcher.ts';                // What: Unmount Watcher Component. Why: An open row that disappears some other way than its own chevron or "Save" still keeps its edits. How: This is rendered inside the open row's editor.
import { useEmlTouFun } from '../../state/tour-bus.ts';             // What: Use Ease-My-Life Tour Function. Why: Several controls in this file must disable themselves or highlight during specific onboarding tour steps. How: This is called once to read the shared tour event bus's fields, such as touPhaStr.
import { useFocHanFun } from '../../ui/focus-handoff.ts';           // What: Use Focus Handoff Function. Why: A row's own collapse button must hand focus on when it closes the row. How: This is called once inside the Data tab's component.
import { useIteDraFun } from '../../ui/record-draft.ts';            // What: Use Item Draft Function. Why: The open item row edits a local draft, committed when the row closes. How: This is called once with whichever item's row is open.
import { useTrgMapFun } from '../../ui/focus-handoff.ts';           // What: Use Trigger Map Function. Why: Each picker's Controls and each item's row need their opening control found again when they close. How: This is called once inside the Data tab's component.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The component changes state through the store's actions. How: This types its actStoObj.
import type { IteRcdTyp } from '../../core/data-model.ts'; // What: Item Record Type. Why: The item lists and the sort entries read items. How: This types iteEntFun's item.
import type { ModNamTyp } from '../../core/data-model.ts'; // What: Mode Name Type. Why: A draft picker starts in the filtered mode when it's a real one. How: This types that mode.
import type { PicForTyp } from '../../core/data-model.ts'; // What: Picker Form Type. Why: The draft picker always has a name, group, and mode, and is created as a complete picker. How: This types the draft state, patNewFun's patch, and savNewFun's argument.
import type { PicRcdTyp } from '../../core/data-model.ts'; // What: Picker Record Type. Why: A picker section's sort entry carries the live picker it renders. How: This types SecEntTyp's picker field.
import type { SorRowTyp } from './list-sorting.ts';        // What: Sort Row Type. Why: Sections and items are sorted as comparable rows. How: This types each item's entry and is the base SecEntTyp extends for the section entries.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The component reads the current app state. How: This types its staAppObj.

// #endregion Imports



/**
 * tab-data.tsx = Tab Data
 *
 * @summary
 * The Data tab: every picker, conditional, and reminder in one place, grouped
 * by picker with its weights, active/inactive status, and per-picker
 * Daily Generator scheduling (weekday + skip-holiday gates). A picker's own
 * "how it picks / when it runs / item controls" settings (PicConCom, in
 * picker-controls.tsx) open inside its card rather than in a separate Settings
 * screen, so everything about one picker sits behind one card. Conditionals
 * (ConManCom, in conditionals-manager.tsx) and Reminders (RemManCom, a
 * separately maintained module) render as sibling sections sorted in among
 * the picker cards. The global "days off" holiday list itself still lives in
 * Settings.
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

// #region SEC_SOR_ARR

/**
 * SEC_SOR_ARR = Section Sort Array
 *
 * @summary
 * Every entry below shares this exact shape, passed as SorSelCom's own
 * options prop from TabDatCom's own sorBarDiv; none of the 10
 * entries repeat these same fields' own boilerplate comments (see the
 * "Repeated-shape object literals" comment exception in CLAUDE.md).
 * Each entry's own trailing comment instead just names which specific
 * sort option it represents.
 *
 * - `keyStr` (String): Key String is the sort key TabDatCom compares
 *   against its own persisted secSorStr and writes back on selection;
 *   SorSelCom reads this against its own value prop and passes it to
 *   onChange, and sorEntFun reads its field/direction halves to order
 *   the list.
 *
 * - `labStr` (String): Label String is the option's own visible menu
 *   text, rendered by SorSelCom as the option's own text content.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const SEC_SOR_ARR = [ // What: Section Sort Array. Why: The top-level Conditionals/Reminders/picker-card list needs one sort entry per supported key. How: This is passed as SorSelCom's own options prop in TabDatCom's own sorBarDiv.


	{ keyStr : 'name-asc',    labStr : 'Name (A–Z)'               }, // What: Name Ascending Option. Why: This is the section list's own default sort. How: This orders sections by name, A to Z.
	{ keyStr : 'name-desc',   labStr : 'Name (Z–A)'               }, // What: Name Descending Option. Why: This is the reverse of the default sort. How: This orders sections by name, Z to A.
	{ keyStr : 'type-asc',    labStr : 'Type (A–Z)'               }, // What: Type Ascending Option. Why: Type is each section's own mode or kind label. How: This orders sections by that label, A to Z.
	{ keyStr : 'type-desc',   labStr : 'Type (Z–A)'               }, // What: Type Descending Option. Why: This is the reverse of the type sort. How: This orders sections by type label, Z to A.
	{ keyStr : 'group-asc',   labStr : 'Group (A–Z)'              }, // What: Group Ascending Option. Why: Group only applies to a picker card, not to Conditionals or Reminders as a whole. How: This orders picker cards by group, A to Z, with the group-less sections first.
	{ keyStr : 'group-desc',  labStr : 'Group (Z–A)'              }, // What: Group Descending Option. Why: This is the reverse of the group sort. How: This orders picker cards by group, Z to A, with the group-less sections last.
	{ keyStr : 'count-asc',   labStr : 'Item Count (Low to High)' }, // What: Count Ascending Option. Why: Every section (Conditionals, Reminders, or a picker) holds some number of entries. How: This orders sections from fewest entries to most.
	{ keyStr : 'count-desc',  labStr : 'Item Count (High to Low)' }, // What: Count Descending Option. Why: This is the reverse of the item-count sort. How: This orders sections from most entries to fewest.
	{ keyStr : 'active-asc',  labStr : 'Active to Inactive'       }, // What: Active Ascending Option. Why: Only a picker card has a meaningful active/inactive state. How: This lists active picker cards before inactive ones.
	{ keyStr : 'active-desc', labStr : 'Inactive to Active'       }  // What: Active Descending Option. Why: This is the reverse of the active sort. How: This lists inactive picker cards before active ones.


];

// #endregion SEC_SOR_ARR

// #endregion Constants



// #region Helpers

// #region pisOptFun

/**
 * pisOptFun = Picker-Item-Sort Options Function
 *
 * @summary
 * Builds the sort options for one picker's own item list, which vary by
 * mode: a picker's items have no per-item Type (every item in one
 * picker's pool is the same kind), so ease/weighted/dynamic modes get a
 * mode-specific numeric field (reusing the generic "count" comparator
 * field) in its place instead: charge for ease-up/ease-down, weight for
 * weighted/dynamic. Ease modes also get Range, the item's own
 * soonest-to-latest day band collapsed to its near end, labeled
 * "Soonest" for ease-up and "Shortest" for ease-down to match the
 * wording already used for that same value elsewhere. Dynamic also gets
 * Boost, the same `value` field ease modes reuse for charge, here
 * meaning the item's current weight bonus instead. Truly Random has
 * none of these, only Name/Active.
 *
 * Every option it builds shares this exact shape; none of them repeat
 * these same fields' own boilerplate comments (see the "Repeated-shape
 * object literals" comment exception in CLAUDE.md). Each row's or push
 * call's own comment instead just names which specific options it adds.
 *
 * - `keyStr` (String): Key String is the sort key TabDatCom compares
 *   against the picker's own persisted iteSorStr and writes back on
 *   selection; SorSelCom reads this against its own value prop and
 *   passes it to onChange, and sorEntFun reads its field/direction
 *   halves to order the list.
 *
 * - `labStr` (String): Label String is the option's own visible menu
 *   text, rendered by SorSelCom as the option's own text content.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picModStr - Picker Mode String: The picker's own current mode key.
 *
 * @returns An array of { keyStr, labStr } sort options for that mode.
 * @see {@link sorOptArr}
 *
 * @example
 * ```ts
 * pisOptFun(picModStr) // => array of { keyStr, labStr } sort options
 * ```
 *
*/

function pisOptFun ( picModStr : string ) : { keyStr : string, labStr : string }[] {


	const sorOptArr = [ // What: Sort Options Array. Why: Every mode shares at least the Name sort. How: This starts with the 2 Name entries every mode gets, then more are pushed below depending on picModStr.


		{ keyStr : 'name-asc',  labStr : 'Name (A–Z)' }, // What: Name Ascending Option. Why: This is every mode's own default sort. How: This orders items by name, A to Z.
		{ keyStr : 'name-desc', labStr : 'Name (Z–A)' }  // What: Name Descending Option. Why: This is the reverse of the default sort. How: This orders items by name, Z to A.


	];


	if ( picModStr === 'ease-up' || picModStr === 'ease-down' ) { // What: Ease Modes Branch. Why: Ease modes sort by charge and by their own soonest/shortest band. How: This pushes the Charge and Range options.


		const ranLabStr = picModStr === 'ease-down' ? 'Shortest' : 'Soonest'; // What: Range Label String. Why: The Range sort's own label reads differently for ease-up vs ease-down, matching the item editor's own "Soonest"/"Shortest" wording. How: This picks 'Shortest' for ease-down, 'Soonest' otherwise.


		sorOptArr.push( { keyStr : 'count-asc', labStr : 'Charge (Low to High)' }, { keyStr : 'count-desc', labStr : 'Charge (High to Low)' } ); // What: Charge Options Push. Why: Ease modes reuse the generic count field to mean charge. How: This appends both charge sort directions.

		sorOptArr.push( { // What: Range Options Push. Why: Ease modes also expose their own soonest/latest band as a sortable Range value. How: This appends both range sort directions, labeled per ranLabStr.


			keyStr : 'range-asc',                   // What: Ascending Range Key. Why: The sort needs its own key. How: This names the low-to-high range sort.
			labStr : `${ ranLabStr } (Low to High)` // What: Ascending Range Label. Why: The list shows the sort by its label. How: This builds it from the range label.


		}, { // What: Descending Range Option. Why: The sort also runs high to low. How: This adds the second option object.


			keyStr : 'range-desc',                  // What: Descending Range Key. Why: The sort needs its own key. How: This names the high-to-low range sort.
			labStr : `${ ranLabStr } (High to Low)` // What: Descending Range Label. Why: The list shows the sort by its label. How: This builds it from the range label.


		} );


	}

	else if ( picModStr === 'weighted' || picModStr === 'dynamic' ) { // What: Weighted Modes Branch. Why: Weighted and dynamic modes sort by weight, and dynamic also by boost. How: This pushes the Weight options, plus Boost for dynamic.


		sorOptArr.push( { keyStr : 'count-asc', labStr : 'Weight (Low to High)' }, { keyStr : 'count-desc', labStr : 'Weight (High to Low)' } ); // What: Weight Options Push. Why: Weighted/dynamic modes reuse the generic count field to mean weight. How: This appends both weight sort directions.


		if ( picModStr === 'dynamic' ) sorOptArr.push( { keyStr : 'boost-asc', labStr : 'Boost (Low to High)' }, { keyStr : 'boost-desc', labStr : 'Boost (High to Low)' } ); // What: Boost Options Guard. Why: Only dynamic (not plain weighted) has a meaningful boost value. How: This appends both boost sort directions only when picModStr is 'dynamic'.


	}



	sorOptArr.push( { keyStr : 'active-asc', labStr : 'Active to Inactive' }, { keyStr : 'active-desc', labStr : 'Inactive to Active' } ); // What: Active Options Push. Why: Every mode has a meaningful active/inactive state. How: This appends both active sort directions, common to every mode.



	return sorOptArr; // What: Options Array Return. Why: The caller needs the full, mode-specific option list. How: This returns the same array built and pushed to above.


}

// #endregion pisOptFun

// #endregion Helpers



// #region Components

type CtcProTyp = { colValBoo : boolean, disValBoo : boolean, kicTexStr : string, onClick : () => void, ref? : React.Ref< HTMLButtonElement >, sumTexStr : string, touValBoo : boolean }; // What: Category-Toggle-Component Props Type. Why: Each nested disclosure names itself, shows whether it's collapsed, hints at what it hides, and can hand its button to the disclosure's focus handoff. How: This types CatTogCom's props.

// #region CatTogCom

/**
 * CatTogCom = Category Toggle Component
 *
 * @summary
 * Renders a nested disclosure's toggle: a chevron that points down while
 * the disclosure is open, its kicker, and, while it's collapsed, a short
 * summary of what it hides. A tour pointing at the toggle gives it its own
 * modifier, and it can be disabled.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.colValBoo - Collapsed Value Boolean: Whether the disclosure
 *                          is collapsed.
 * @param props.disValBoo - Disabled Value Boolean: Whether the toggle is
 *                          disabled.
 * @param props.kicTexStr - Kicker Text String: The disclosure's own label.
 * @param props.onClick   - On Click: Called when the toggle is pressed.
 * @param props.ref       - Reference: The caller's own ref, attached to the
 *                          toggle button so the disclosure can hand focus
 *                          back to it.
 * @param props.sumTexStr - Summary Text String: The hint shown while
 *                          collapsed.
 * @param props.touValBoo - Tour Value Boolean: Whether a tour is pointing
 *                          at the toggle.
 *
 * @returns The disclosure toggle button.
 *
 * @example
 * ```tsx
 * CatTogCom({ colValBoo, kicTexStr, onClick, ... }) // => <CatTogCom />
 * ```
 *
*/

function CatTogCom ( { colValBoo, disValBoo, kicTexStr, onClick, ref, sumTexStr, touValBoo } : CtcProTyp ) : React.JSX.Element {


	return (


		<button
			ref={ ref }

			className={` ${ cssModObj.catTogBut }   ${ touValBoo ? cssModObj.catTogButTour : '' } `}

			data-element-name-hook='catTogBut'

			disabled={ disValBoo }
			type='button'

			aria-expanded={ !colValBoo }

			onClick={ onClick }
		>{ /* What: Category Toggle Button Element. Why: A nested disclosure needs its own toggle. How: This calls onClick when pressed and is disabled while disValBoo is true. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<span className={ cssModObj.togLabSpa }>{ /* What: Toggle Label Span Element. Why: The chevron and the kicker read together as one unit. How: This wraps both spans below. */ }


				<span
					className={ cssModObj.chvDisSpa }

					data-chevron-open-active={ !colValBoo || undefined } // What: Chevron Open Active Attribute. Why: An open disclosure points its chevron down. How: This sets the presence-only attribute while colValBoo is false.
				>{ /* What: Chevron Disclosure Span Element. Why: The chevron's own rotation communicates whether the disclosure is currently open. How: This rotates via data-chevron-open-active while colValBoo is false. */ }


					<IcoSvgCom
						className={ cssModObj.chvDisSvg }

						icoNamStr='chvEle'
						sizSteStr='m01' // Vertical Rhythm Base Minus 1 = 11px
					/>{ /* What: Icon SVG Component. Why: A chevron glyph gives the disclosure a recognizable, rotating open/closed affordance. How: This renders the 'chvEle' icon at the m01 rhythm step. */ }


				</span>



				<span className={ cssModObj.togKicSpa }>{ kicTexStr }</span>{ /* What: Toggle Kicker Span Element. Why: This is the disclosure's own plain label. How: This renders kicTexStr. */ }


			</span>



			{ colValBoo && <span className={ cssModObj.togSumSpa }>{ sumTexStr }</span> }{ /* What: Toggle Summary Span Element. Why: A collapsed disclosure still needs a hint of how much content it's hiding. How: This renders sumTexStr only while colValBoo is true. */ }


		</button>


	);


}

// #endregion CatTogCom



type DatScoTyp = { cliFun : () => void, ideStr? : string, keyStr : string, labStr : string, namStr : string, selBoo : boolean };                           // What: Data Scope Type. Why: The Show row mixes the "Conditionals" and "Reminders" boxes with one box per picker, and only a picker box carries a picker ID. How: This describes one scope box entry.
type SecEntTyp = SorRowTyp & { draBoo? : boolean, kinStr : 'conditionals' | 'picker' | 'reminders', picObj? : PicRcdTyp & { includeInDaily? : boolean } }; // What: Section Entry Type. Why: The Data tab sorts its Conditionals, Reminders, and picker sections together, then renders each by kind, with the draft picker appended last. How: This adds the kind, the picker record, and the draft flag to a sortable row.
type TdcProTyp = { actStoObj : ActStoTyp, onNavHomFun? : () => void, onNavTabFun? : ( tabIdeStr : string ) => void, staAppObj : StaAppTyp };               // What: Tab-Data-Component Props Type. Why: The Data tab reads and edits the whole app state and can navigate to other tabs. How: This types TabDatCom's props.

// #region TabDatCom

/**
 * TabDatCom = Tab Data Component
 *
 * @summary
 * The Data tab's own top-level component: filters (Group/Type/
 * Conditionals/Show), the section sort control, and the rendered list
 * itself (Conditionals, Reminders, and every picker card, sorted together,
 * plus the in-progress "Create Picker" draft appended last). Also owns help
 * mode's own disposable sample-data lifecycle and every onboarding-tour
 * disable/highlight gate this page's own controls need.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.onNavHomFun - On Navigate Home Function: Navigates back to the
 *                            Today tab.
 * @param props.onNavTabFun - On Navigate Tab Function: {@link selTabFun}
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns The Data tab's entire rendered content: its header, its filters,
 *          the section sort bar, and the list of sections.
 *
 * @example
 * ```tsx
 * TabDatCom({ actStoObj, onNavHomFun, onNavTabFun, ... }) // => <TabDatCom />
 * ```
 *
*/

function TabDatCom ( { actStoObj, onNavHomFun, onNavTabFun, staAppObj } : TdcProTyp ) : React.JSX.Element {


	// #region Tour Gating

	const touBusObj = useEmlTouFun();                                                   // What: Tour Bus Object. Why: Several controls below must disable themselves or highlight during specific onboarding tour steps. How: This reads the shared tour event bus's own touPhaStr/touIdeStr/touSteNum fields.
	const touActBoo = touBusObj.touPhaStr === 'tour';                                   // What: Tour Active Boolean. Why: Every tour-driven flag below only applies while a tour is actually running. How: This checks touBusObj.touPhaStr.
	const expTouBoo = touActBoo && touBusObj.touIdeStr === 'page-explore_data';         // What: Explore Tour Boolean. Why: The disable flags just below belong to the Data page tour. How: This checks the running tour's ID.
	const ediTouBoo = touActBoo && touBusObj.touIdeStr === 'appfeature-feat_edit_item'; // What: Edit Tour Boolean. Why: The detXxx and hetXxx flags below belong to the Edit Items feature tour. How: This checks the running tour's ID.
	const disGroBoo = expTouBoo && touBusObj.touSteNum === 1;                           // What: Disable Group Boolean. Why: Narrating what the Group filter does is the point of this tour step; letting it actually change would strand a later step's own target. How: This is true only during page-explore_data's own Step 2 (touSteNum index 1).
	const disShoBoo = expTouBoo && touBusObj.touSteNum === 3;                           // What: Disable Show Boolean. Why: Same reasoning as disGroBoo, for the Show filter row. How: This is true only during page-explore_data's own Step 4 (touSteNum index 3).
	const disCreBoo = expTouBoo && touBusObj.touSteNum === 6;                           // What: Disable Create Boolean. Why: Step 7 only points at the "Create Picker" button; actually clicking it would open a whole new draft form the tour knows nothing about and never cleans up. How: This is true only during page-explore_data's own Step 7 (touSteNum index 6).
	const detPicBoo = ediTouBoo && [ 3, 5, 6 ].includes( touBusObj.touSteNum! );        // What: Disable-Edit-Tour Picker Boolean. Why: Steps 4/6/7 of the "edit your first item" tour all depend on this exact picker staying expanded as their own target. How: This guards the picker header's own collapse toggle during those 3 steps (touSteNum indexes 3, 5, and 6). // What: Non-Null Note. Why: The tour runner publishes its step before its ID, so a matched tour ID means the step is set. How: The ! tells TypeScript touSteNum is a number here.
	const detConBoo = ediTouBoo && [ 5, 6 ].includes( touBusObj.touSteNum! );           // What: Disable-Edit-Tour Control Boolean. Why: Steps 6/7 would let the highlighted box balloon to include Controls, which those steps were never about. How: This guards the Controls header's own toggle during those 2 steps (touSteNum indexes 5 and 6). // What: Non-Null Note. Why: The tour runner publishes its step before its ID, so a matched tour ID means the step is set. How: The ! tells TypeScript touSteNum is a number here.
	const detIteBoo = ediTouBoo && [ 3, 5, 6 ].includes( touBusObj.touSteNum! );        // What: Disable-Edit-Tour Items Boolean. Why: Collapsing Items during the last 2 of its 3 guarded steps would hide the item rows/Add button those 2 steps depend on. How: This guards the Items header's own toggle during all 3 steps (touSteNum indexes 3, 5, and 6). // What: Non-Null Note. Why: The tour runner publishes its step before its ID, so a matched tour ID means the step is set. How: The ! tells TypeScript touSteNum is a number here.
	const detAddBoo = ediTouBoo && [ 5, 6 ].includes( touBusObj.touSteNum! );           // What: Disable-Edit-Tour Add Boolean. Why: Step 6's own body text says this button is disabled for the tutorial, and a brand-new item would shift every row's position out from under its "click any of these" framing. How: This guards the "Add to X" button during those 2 steps (touSteNum indexes 5 and 6). // What: Non-Null Note. Why: The tour runner publishes its step before its ID, so a matched tour ID means the step is set. How: The ! tells TypeScript touSteNum is a number here.
	const tutProBoo = ONB_CHE_OBJ.tutProFun( staAppObj );                               // What: Tutorial Progress Boolean. Why: Several add/edit controls must stay disabled until the Welcome Tour's own checklist finishes. How: This calls the shared ONB_CHE_OBJ helper against the whole app state.
	const hetPicBoo = ediTouBoo && touBusObj.touSteNum === 1;                           // What: Highlight-Edit-Tour Picker Boolean. Why: Step 2 targets every picker's own datCatSec card; a per-element fade (rather than the tour engine's default single-box pulse) is needed to show "any of these" rather than "this one group". How: This is true only during Step 2 (touSteNum index 1), the step that asks for the click it's preparing for.
	const hetConBoo = ediTouBoo && touBusObj.touSteNum === 2;                           // What: Highlight-Edit-Tour Control Boolean. Why: Step 3 targets a single Controls header. How: This is true only during Step 3 (touSteNum index 2).
	const hetIteBoo = ediTouBoo && touBusObj.touSteNum === 4;                           // What: Highlight-Edit-Tour Items Boolean. Why: Step 5 targets a single Items header. How: This is true only during Step 5 (touSteNum index 4).
	const hetRowBoo = ediTouBoo && touBusObj.touSteNum === 5;                           // What: Highlight-Edit-Tour Row Boolean. Why: Step 6 targets each item row's own lisIteDiv wrapper, using per-side borders rather than a shared outline. How: This is true only during Step 6 (touSteNum index 5).

	// #endregion Tour Gating



	// #region Help Mode

	const [ helOpeBoo, setHelOpeBoo ] = React.useState( false ); // What: Help Open Boolean And Setter. Why: Help mode needs its own on/off state, matching every other tab's own help toggle. How: This is flipped by HelButCom and read by HelOveCom/the seed effect below.

	const helExiFun = React.useCallback( () => setHelOpeBoo( false ), [] ); // What: Help Exit Function. Why: HelOveCom needs a stable close handler that doesn't change identity on every render. How: This just sets helOpeBoo false.



	React.useEffect( () => { // What: Help Seed Effect. Why: Help mode needs real pickers of every mode and reminders of every recurrence kind to show a representative "view and edit" section, but only while it's actually on. How: This seeds both disposable sample sets on, and clears both off.


		if ( helOpeBoo ) { // What: Seed Guard. Why: Turning help mode on should populate both sample sets together. How: This calls both seed helpers when helOpeBoo is true.


			sedPicFun( staAppObj, actStoObj ); // What: Seed Pickers Call. Why: Help mode needs sample pickers of every mode. How: This adds the hidden sample pickers.

			sedTasFun( staAppObj, actStoObj ); // What: Seed Tasks Call. Why: Help mode needs sample reminders of every recurrence kind. How: This adds the hidden sample reminders.


		}

		else { // What: Clear Guard. Why: Turning help mode off must remove both sample sets so they never leak into the user's real data view. How: This calls both clear helpers otherwise.


			clePicFun( actStoObj ); // What: Clear Pickers Call. Why: The sample pickers must not leak into the real data view. How: This removes them.

			cleTasFun( actStoObj ); // What: Clear Tasks Call. Why: The sample reminders must not leak either. How: This removes them.


		}


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: With help mode off, every state change would re-run the clear helpers, whose deletes change the state again, in a loop, and with it on, a sample the user deleted would come back. How: staAppObj is read from the render where help mode toggled.
	}, [ actStoObj, helOpeBoo ] ); // What: Effect Dependency Array. Why: This only ever needs to reconsider itself when help mode's own on/off state changes. How: helOpeBoo is the value this effect's own guard is built around, and actStoObj never changes identity.



	React.useEffect( () => () => { // What: Unmount Cleanup Effect. Why: Navigating away from this tab entirely must not leave help mode's own sample data behind. How: This returns a cleanup that clears both sample sets, run once on unmount.


		clePicFun( actStoObj ); // What: Clear Pickers Call. Why: Leaving the tab must not strand sample pickers. How: This removes them on unmount.

		cleTasFun( actStoObj ); // What: Clear Tasks Call. Why: Leaving the tab must not strand sample reminders. How: This removes them on unmount.


	}, [ actStoObj ] ); // What: Effect Dependency Array. Why: This cleanup only needs to run once, on unmount. How: actStoObj never changes identity, so the returned cleanup still runs only when the tab goes away.

	// #endregion Help Mode



	// #region Draft Picker State

	const [ newPicObj, setNewPicObj ] = React.useState< ( PicForTyp & { id : string } ) | null >( null ); // What: New Picker Object And Setter. Why: The "Create Picker" trigger starts a local draft picker, out of the store and storage, until its own "Save" creates it. How: This holds that draft, built from the active filters, or null when none is in progress.
	const [ draIteArr, setDraIteArr ] = React.useState< IteRcdTyp[] >( [] );                              // What: Draft Item Array And Setter. Why: The draft picker's items stay local along with it until its "Save" creates them together. How: This holds every item already kept in the draft.
	const [ draIteBoo, setDraIteBoo ] = React.useState( false );                                          // What: Draft Items Boolean And Setter. Why: The draft's own Items section starts closed, unlike a real picker's default-open one, since there's nothing to add to yet. How: This is toggled by the footer's "Add Items" button or the Items section's own header.
	const [ penAutBoo, setPenAutBoo ] = React.useState( false );                                          // What: Pending Auto Boolean And Setter. Why: The footer's first "Add Items" click should also land straight in a ready-to-type new-item form, but the Items ColDisCom below only starts mounting children one render after draIteBoo flips, so this defers the auto-add by one effect tick. How: This is flagged true by onOpeSecFun and consumed by the effect below.

	const newDraStr = newPicObj ? newPicObj.id : null; // What: New Draft String. Why: Most draft checks only need to know which picker ID is the draft. How: This reads the draft picker's own ID, or null when there's no draft.

	// #endregion Draft Picker State



	// #region Item Editor State

	const [ opeIteStr, setOpeIteStr ] = React.useState< string | null >( null );    // What: Open Item String And Setter. Why: Only one picker item across the whole page can be expanded for editing at a time, mirroring the Reminders list. How: This holds whichever item's own ID is currently open, or null.
	const [ insIteStr, setInsIteStr ] = React.useState< string | null >( null );    // What: Insert Item String And Setter. Why: A just-inserted row needs to play its own slide-in entrance exactly once. How: This holds whichever item's own ID should currently play that entrance.
	const [ newIteObj, setNewIteObj ] = React.useState< IteRcdTyp | null >( null ); // What: New Item Object And Setter. Why: A brand-new item stays a local draft, out of the store and storage, until it's kept. How: This holds that item, built with buiIteFun's defaults, or null when none is being added.

	const newIteRef = React.useRef< string | null >( null );                               // What: New Item Reference. Why: A brand-new, not-yet-kept item needs to be tracked so "Cancel" can discard the whole add instead of keeping it. How: This holds whichever new item's own ID was just created, cleared once it's kept or discarded.
	const froIndRef = React.useRef< { ideStr : string, indNum : number } | null >( null ); // What: Frozen Index Reference. Why: freEdiFun needs one shared ref across every picker's own item list (only one item can be open at a time). How: This is passed straight through to freEdiFun below.
	const preOpeRef = React.useRef< string | null >( null );                               // What: Previous Open Reference. Why: The insert-entrance replay effect below needs to compare against whichever item was open on the previous render. How: This starts null and is updated by the effect below on every change.


	React.useEffect( () => { // What: Insert Replay Effect. Why: Whenever an item's editor closes ("Save", "Cancel", delete, or the row's own collapse chevron), it should replay the same insert-entrance treatment a freshly-created row gets, instead of silently snapping into its new sorted position. How: This detects the transition and flags the previously-open item's own ID for insIteStr.


		const preIteStr = preOpeRef.current; // What: Previous Item String. Why: Detecting an actual close requires comparing against what was open before this render. How: This reads preOpeRef.current once.


		if ( preIteStr != null && preIteStr !== opeIteStr ) setInsIteStr( preIteStr ); // What: Replay Guard. Why: Only an item that was open and no longer is should replay its own entrance. How: This flags preIteStr for insIteStr only when both conditions hold.



		preOpeRef.current = opeIteStr; // What: Previous Open Update. Why: The next run of this effect needs to compare against whatever is open now. How: This overwrites preOpeRef with opeIteStr.


	}, [ opeIteStr ] ); // What: Effect Dependency Array. Why: This only ever needs to reconsider itself when which item is open actually changes. How: opeIteStr is the single value this effect's own guard is built around.



	const opeRowRef = React.useRef< HTMLDivElement | null >( null ); // What: Open Row Reference. Why: A brand-new item's own "Add to X" click needs a handle on the resulting row so it can be scrolled into view. How: This is attached to whichever row is currently open.


	React.useEffect( () => { // What: Scroll Into View Effect. Why: A freshly-created item's own form should scroll into view once its ColDisCom has actually finished opening. How: This waits one p02 duration step, the ColDisCom open animation's own length, before a smooth scroll, or scrolls instantly under reduced motion.


		const notNewBoo = newIteRef.current !== opeIteStr; // What: Not New Boolean. Why: Only a brand-new item needs this scroll. How: This checks the open item isn't the one newIteRef marks.
		const notOpeBoo = !opeIteStr;                      // What: Not Open Boolean. Why: No item is open, so there is nothing to scroll to. How: This negates opeIteStr.
		const notRowBoo = !opeRowRef.current;              // What: Not Row Boolean. Why: The row's node must be mounted before it can scroll. How: This negates opeRowRef.current.

		const skiScrBoo = notOpeBoo || notNewBoo || notRowBoo; // What: Skip Scroll Boolean. Why: Any one missing piece means this effect has nothing to do. How: This ORs the 3 checks above.


		if ( skiScrBoo ) return; // What: Not Applicable Guard. Why: Only a brand-new, currently-open item with a mounted ref needs this scroll. How: This bails out whenever any of the 3 conditions isn't met.



		const rowCurEle = opeRowRef.current!; // What: Row Current Element. Why: The scroll call below needs a stable local reference to the live row node. How: This reads opeRowRef.current once and reuses it. // What: Non-Null Note. Why: The skip guard above already returned when the row wasn't mounted. How: The ! tells TypeScript the row is set here.



		if ( redMotFun() ) { rowCurEle.scrollIntoView( { behavior : 'auto', block : 'nearest' } ); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this scroll happen instantly. How: This scrolls immediately and returns early.



		const scrTimNum = setTimeout( () => rowCurEle.scrollIntoView( { behavior : 'smooth', block : 'nearest' } ), durMilFun( 'p02' ) ); // What: Scroll Timeout Number. Why: The ColDisCom open animation needs to finish growing the editor before the scroll starts. How: This schedules the smooth scroll after that animation's own p02 duration step. // Duration Base Plus 2 ~= 277.0ms



		return () => clearTimeout( scrTimNum ); // What: Effect Cleanup Return. Why: A stale scroll must not fire after this effect re-runs or the component unmounts. How: This cancels scrTimNum.


	}, [ opeIteStr ] ); // What: Effect Dependency Array. Why: This scroll only ever needs to reconsider itself when which item is open actually changes. How: opeIteStr is the single value this effect's own guard is built around.



	const focInpRef = React.useRef< HTMLInputElement | null >( null ); // What: Focused Input Reference. Why: The name input focuses itself via a ref callback (inline, below) instead of the plain autoFocus attribute, so it can pass preventScroll and avoid fighting the deliberate smooth scroll above. How: This is guarded by node identity so a later re-render of the same input doesn't refocus it repeatedly.



	const opeIteObj = !opeIteStr // What: Open Item Object. Why: The open row's draft is a copy of the local new item, a stored item, or a draft picker's kept item. How: This resolves the open ID to whichever item it names, or null.
		? null                                                                                              // What: Nothing Open Branch. Why: With no row open there's nothing to copy. How: This is null.
		: newIteObj && newIteObj.id === opeIteStr                                                           // What: New Item Check. Why: The local new item isn't in the store yet. How: This tests whether it's the open one.
		? newIteObj                                                                                         // What: New Item Branch. Why: The new item's draft starts from the local item. How: This is newIteObj.
		: [ ...staAppObj.items, ...draIteArr ].find( ( iteCurObj ) => iteCurObj.id === opeIteStr ) || null; // What: Kept Item Branch. Why: Any other open row is a kept item, in the store or in the draft picker's own items. How: This looks the open ID up in both, or null.



	const draActObj : Pick< ActStoTyp, 'delIteFun' | 'renIteFun' | 'setWeiFun' | 'togVacFun' | 'updIteFun' > = { // What: Draft Actions Object. Why: A draft picker's items live in draIteArr rather than the store, so committing or deleting one of them needs store-shaped actions over that array. How: Every method below mirrors the real store action's own name and signature, writing into draIteArr instead.


		delIteFun : ( tarIdeStr ) => setDraIteArr( ( preIteArr ) => preIteArr.filter( ( curIteObj ) => curIteObj.id !== tarIdeStr ) ),                                                             // What: Delete Item Function. Why: Deleting a draft picker's item just drops it. How: This filters it out of draIteArr.
		renIteFun : ( tarIdeStr, newNamStr ) => setDraIteArr( ( preIteArr ) => preIteArr.map( ( curIteObj ) => curIteObj.id === tarIdeStr ? { ...curIteObj, name : newNamStr } : curIteObj ) ),    // What: Rename Item Function. Why: A committed rename lands on the draft item. How: This sets its name.
		setWeiFun : ( tarIdeStr, weiValNum ) => setDraIteArr( ( preIteArr ) => preIteArr.map( ( curIteObj ) => curIteObj.id === tarIdeStr ? { ...curIteObj, weight : weiValNum } : curIteObj ) ),  // What: Set Weight Function. Why: A committed weight lands on the draft item. How: This sets its weight.
		togVacFun : ( tarIdeStr ) => setDraIteArr( ( preIteArr ) => preIteArr.map( ( curIteObj ) => curIteObj.id === tarIdeStr ? { ...curIteObj, vacation : !curIteObj.vacation } : curIteObj ) ), // What: Toggle Vacation Function. Why: A committed "Active" toggle lands on the draft item. How: This flips its vacation flag.
		updIteFun : ( tarIdeStr, patIteObj ) => setDraIteArr( ( preIteArr ) => preIteArr.map( ( curIteObj ) => curIteObj.id === tarIdeStr ? { ...curIteObj, ...patIteObj } : curIteObj ) )         // What: Update Item Function. Why: Committed value and ease changes land on the draft item. How: This merges patIteObj into it.


	};



	const draPicBoo = !!opeIteObj && opeIteObj.pickerId === newDraStr; // What: Draft Picker Boolean. Why: An open row inside the draft picker commits into draIteArr, never the store. How: This checks whether the open item belongs to the draft picker.

	const { cmtDraFun, draIteObj, patDraFun } = useIteDraFun( draPicBoo ? draActObj : actStoObj, opeIteObj ); // What: Commit Draft Function. Why: The open row's name input and editor both edit one local draft, committed when the row closes or saves. How: This calls useIteDraFun with the open item, committing through draActObj for a draft picker's item, and keeps its commit. // What: Draft Item Object. Why: The row's controls show the draft. How: This keeps the draft item. // What: Patch Draft Function. Why: Each control edits the draft. How: This keeps the hook's patcher.

	const hanDraRef = React.useRef< IteRcdTyp | null >( null ); // What: Handled Draft Reference. Why: A draft that was already saved or cancelled must not be committed again when its row unmounts afterward. How: This holds the last draft object already committed, dropped, or deleted.



	// #region keeIteFun

	/**
	 * keeIteFun = Keep Item Function
	 *
	 * @summary
	 * Commits the open row's draft, once. A brand-new item is first added to
	 * its picker (the store, or a draft picker's own local items) with the
	 * same ID and defaults its draft started from, so the draft's changes then
	 * apply to it like any other item's. Does nothing when no row is open or
	 * this exact draft was already committed or cancelled.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * keeIteFun() // => void
	 * ```
	 *
	*/

	const keeIteFun = () => { // What: Keep Item Function. Why: Saving, collapsing, or otherwise closing a Data tab row keeps its edits. How: This adds a new item to its picker (the store, or the draft picker's local items) first, then commits the draft, skipping a draft already handled.


		if ( !draIteObj || hanDraRef.current === draIteObj ) return; // What: Handled Draft Guard. Why: There's nothing to keep without a draft, or once this draft was already saved or cancelled. How: This bails out in either case.



		hanDraRef.current = draIteObj; // What: Handled Draft Mark. Why: Any later close of this same draft must not commit it twice. How: This records the draft being committed.


		if ( newIteObj && newIteObj.id === draIteObj.id ) { // What: New Item Guard. Why: A brand-new item has to exist in the store before its edits can apply. How: This adds it under its own ID and clears the local new item.


			if ( draPicBoo ) setDraIteArr( ( preIteArr ) => [ ...preIteArr, newIteObj ] ); // What: Draft Picker Add Branch. Why: A draft picker's new item joins its local items, not the store. How: This appends the new item to draIteArr.

			else actStoObj.addIteFun( newIteObj.pickerId, newIteObj.name, newIteObj.id ); // What: Store Add Branch. Why: Any other new item joins its picker in the store. How: This adds it with the name and ID its draft started from.



			newIteRef.current = null; // What: New Item Clear. Why: A kept item is no longer brand new. How: This clears newIteRef.


			setNewIteObj( null ); // What: New Item Object Clear. Why: The item now lives with its picker. How: This clears newIteObj.


		}



		cmtDraFun(); // What: Commit Draft Call. Why: The draft's edits must reach the item. How: This calls cmtDraFun.


	};

	// #endregion keeIteFun



	// #region cloIteFun

	/**
	 * cloIteFun = Close Item Function
	 *
	 * @summary
	 * Closes the open row the way its own collapse chevron does: its draft is
	 * kept, then the row closes.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * cloIteFun() // => void
	 * ```
	 *
	*/

	const cloIteFun = () => { // What: Close Item Function. Why: A row that disappears, or gives way to another row, keeps its edits the same way its own collapse chevron does. How: This keeps the open draft, then closes the row.


		keeIteFun(); // What: Keep Item Call. Why: Closing keeps the draft. How: This calls keeIteFun.

		setOpeIteStr( null ); // What: Open Item Clear. Why: No row stays open. How: This resets opeIteStr to null.


	};

	// #endregion cloIteFun

	// #endregion Item Editor State



	// #region Focus Handoff

	const reqFocFun = useFocHanFun(); // What: Request Focus Function. Why: A row's own collapse button disappears when it closes the row, and focus must land on the row's new control. How: This is called by the collapse button's click handler, naming the control that takes its place.
	const trgMapObj = useTrgMapFun(); // What: Trigger Map Object. Why: Each picker's Controls and each item's row hand focus back to the control that opened them when they close. How: This keeps those controls by key for the disclosures' own lookups.

	// #endregion Focus Handoff



	// #region Filter State

	const [ filGroStr, setFilGroStr ] = React.useState( 'all' ); // What: Filter Group String And Setter. Why: The Group filter row narrows which pickers appear below, mirroring the Pickers + Stats tabs; both default to "All". How: This is committed by the Group pill row and read throughout this component.
	const [ filTypStr, setFilTypStr ] = React.useState( 'all' ); // What: Filter Type String And Setter. Why: The Type filter row narrows by picker mode, and also carries the Conditionals/Reminders sentinel scope values. How: This is committed by the Type pill row and read throughout this component.
	const [ curScoStr, setCurScoStr ] = React.useState( 'all' ); // What: Current Scope String And Setter. Why: The Show row's own active box needs its own selection state, independent of (but reconciled with) the Group, Type, and Conditionals filters. How: This is committed by selScoFun below and read throughout this component.
	const [ filConStr, setFilConStr ] = React.useState( 'all' ); // What: Filter Conditional String And Setter. Why: The Conditionals filter row narrows pickers to those gated by one chosen conditional. How: This is committed by the Conditionals pill row and read throughout this component.

	const allPicArr = staAppObj.pickers; // What: All Picker Array. Why: Nearly every filter/list computation below needs the full picker list to start from. How: This reads staAppObj.pickers, which every state carries, so it stays the same array until a picker changes.

	// #endregion Filter State



	// #region Picker Removal

	const [ rmvHeiNum, setRmvHeiNum ] = React.useState( 0 );                     // What: Removing Height Number And Setter. Why: A deleted picker's open card can be any height, so its collapse needs its real height as the starting ceiling. How: delPicFun measures the card just before flagging it, and the card passes this to its keyframes as --cat-rmv-hei.
	const [ rmvPicStr, setRmvPicStr ] = React.useState< string | null >( null ); // What: Removing Picker String And Setter. Why: A deleted picker's own card needs to finish its collapse+fade-out animation before actually being removed. How: This holds whichever picker's own ID is currently mid-removal-animation.



	// #region delPicFun

	/**
	 * delPicFun = Delete Picker Function
	 *
	 * @summary
	 * Deletes a picker from the Data list. Under reduced motion it removes the
	 * picker from the store immediately; otherwise it only flags the card as
	 * removing, and the card's own onAnimationEnd does the actual removal once
	 * its exit animation has played.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param picIdeStr - Picker Identifier String: The ID of the picker to
	 *                    delete.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * delPicFun(picIdeStr) // => void
	 * ```
	 *
	*/

	const delPicFun = ( picIdeStr : string ) => { // What: Delete Picker Function. Why: A user who prefers reduced motion should see the removal happen instantly instead of animating, and the card's focused "Delete" goes with it. How: This moves focus to the next card, announces the delete, then removes the picker directly under reduced motion, otherwise just flags it for the animated removal (finished by the card's own onAnimationEnd below).


		const secEleArr = [ ...document.querySelectorAll< HTMLElement >( '[data-element-name-hook~="datCatSec"]' ) ];                   // What: Section Element Array. Why: The next card is the one after the deleted picker's own card in the list. How: This lists every picker card in page order.
		const nexSecEle = secEleArr[ secEleArr.findIndex( ( secCurEle ) => secCurEle.dataset.pickerRowIdentifier === picIdeStr ) + 1 ]; // What: Next Section Element. Why: Focus should land on the card that takes the deleted one's place. How: This reads the card after the deleted picker's own, undefined for the last card.


		( nexSecEle?.querySelector< HTMLElement >( '[data-element-name-hook~="catHeaBut"]' ) ?? document.querySelector< HTMLElement >( '[data-element-name-hook~="datCreBut"]' ) )?.focus( { preventScroll : true } ); // What: Next Card Focus Call. Why: The "Delete" that holds focus goes with its card, so focus would fall to the page. How: This focuses the next card's header button, else "Create Picker" when it shows.

		annStaFun( 'Picker deleted.' ); // What: Picker Deleted Announce Call. Why: A screen-reader user needs to hear that the delete worked, since the card goes away. How: This announces a fixed confirmation.



		if ( redMotFun() ) { actStoObj.delPicFun( picIdeStr ); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see the picker disappear instantly. How: This removes it right away and returns.



		const catCurEle = document.querySelector( `[data-element-name-hook~="datCatSec"][data-picker-row-identifier="${ picIdeStr }"]` ); // What: Category Current Element. Why: The card's real height has to be read before its removal animation starts. How: This finds the picker's card by its hook and picker ID.


		setRmvHeiNum( catCurEle ? catCurEle.getBoundingClientRect().height : 0 ); // What: Removing Height Set Call. Why: The collapse should start from the card's real height, open or closed. How: This stores the card's measured height, or 0 when it can't be found, which leaves the keyframes on their fallback.

		setRmvPicStr( picIdeStr ); // What: Removing Set Call. Why: The card plays its removal animation before the store drops it. How: This flags picIdeStr, and the card's onAnimationEnd does the actual removal.


	};

	// #endregion delPicFun

	// #endregion Picker Removal



	// #region Picker Draft

	const canFocRef = React.useRef( false );                 // What: Cancel Focus Reference. Why: Focus should return to "Create Picker" only after a cancel, not whenever the draft goes away. How: This is set true by canNewFun and cleared by the focus effect below.
	const falFocRef = React.useRef< HTMLElement | null >( null ); // What: Fallback Focus Reference. Why: When none of the named controls is drawn after a draft closes, focus needs the control nearest the one that closed it. How: This is set by canNewFun and savNewFun before the draft goes, and read by the focus effect below.
	const savFocRef = React.useRef< string | null >( null ); // What: Save Focus Reference. Why: Focus should land on the new card's header button only after a save, and the effect needs to know which card. How: This holds the saved picker's ID, set by savNewFun and cleared by the focus effect below.



	React.useEffect( () => { // What: Pending Auto Add Effect. Why: Deferring the auto-add by one render lets both the reveal and the new item's own open state land in the same next render, instead of racing the ColDisCom's own child-mount delay. How: This creates a brand-new item and opens it, exactly once per penAutBoo flip.


		if ( !penAutBoo ) return; // What: Not Pending Guard. Why: This effect should do nothing until specifically flagged. How: This bails out early while penAutBoo is false.



		setPenAutBoo( false ); // What: Pending Clear Call. Why: This is a strictly one-shot flag. How: This resets penAutBoo to false immediately.



		if ( !newDraStr || newIteRef.current ) return; // What: Not Applicable Guard. Why: There must be an actual draft picker, and no other brand-new item already in progress. How: This bails out when either condition fails.



		const buiIteObj = buiIteFun( newPicObj!, draIteArr, 'New item' ); // What: Built Item Object. Why: The draft's first item starts as a local draft with the same defaults the store would give it. How: This builds an item named 'New item' for the draft picker. // What: Non-Null Note. Why: newDraStr is only set while a draft picker exists, and the guard above returned without one. How: The ! tells TypeScript newPicObj is set here.


		newIteRef.current = buiIteObj.id; // What: New Item Mark. Why: "Cancel" must discard this exact item rather than keep it. How: This flags its ID as the brand-new, not-yet-kept item.


		setNewIteObj( buiIteObj ); // What: New Item Set Call. Why: The row renders from this local item until it's kept. How: This stores buiIteObj in newIteObj.

		setInsIteStr( buiIteObj.id ); // What: Insert Item Set Call. Why: The freshly-created row should play the slide-in entrance. How: This sets insIteStr to the new ID.

		setOpeIteStr( buiIteObj.id ); // What: Open Item Set Call. Why: The freshly-created item's own editor should open immediately. How: This sets opeIteStr to the new ID.


	}, [ draIteArr, newDraStr, newPicObj, penAutBoo ] ); // What: Effect Dependency Array. Why: This needs to act only once the one-shot flag is set, from the draft as it stands then. How: penAutBoo is the flag this effect's own guard is built around, while draIteArr, newDraStr, and newPicObj are the draft the new item is built from, so a re-run they cause returns at that guard unless the auto-add is pending.



	// #region patNewFun

	/**
	 * patNewFun = Patch New Function
	 *
	 * @summary
	 * Mirrors a change from the draft picker's Controls onto newPicObj, so the
	 * draft card's header and the defaults of its new items follow what's
	 * being typed. When the change switches the draft's type, every draft item
	 * resets to that type's defaults (see modDefFun), the same reset an
	 * existing picker's type change gets.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param patPicObj - Patch Picker Object: The draft fields that changed.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * patNewFun({ mode : 'ease-up' }) // => void
	 * ```
	 *
	*/

	const patNewFun = ( patPicObj : Partial< PicForTyp > ) => { // What: Patch New Function. Why: The draft card follows its Controls draft, and a type change resets its items. How: This merges patPicObj into newPicObj, resetting draIteArr on a type change.


		setNewPicObj( ( prePicObj ) => prePicObj ? { ...prePicObj, ...patPicObj } : prePicObj ); // What: Draft Merge Call. Why: The draft card shows the picker as it's being edited. How: This merges patPicObj into newPicObj while a draft exists.


		if ( newPicObj && patPicObj.mode && patPicObj.mode !== newPicObj.mode ) setDraIteArr( ( preIteArr ) => preIteArr.map( ( curIteObj ) => ( { ...curIteObj, ...modDefFun( patPicObj.mode!, newPicObj.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM ) } ) ) ); // What: Type Change Guard. Why: A type change resets the draft's items, as it does for a saved picker. How: This merges modDefFun's defaults for the new type into every draft item. // What: Non-Null Note. Why: The guard on this same line already checked patPicObj.mode, which the map callback can't see. How: The ! tells TypeScript the mode is set inside it.


	};

	// #endregion patNewFun



	// #region staNewFun

	/**
	 * staNewFun = Start New Function
	 *
	 * @summary
	 * Starts a new picker draft from the "Create Picker" button. The draft is
	 * a local picker, kept out of the store until its own "Save" creates it,
	 * pre-filled from whichever Group, Type, and Conditionals filters are
	 * active (a Type filter only counts when it names a real picker mode),
	 * with no items yet and its Items section closed.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * staNewFun() // => void
	 * ```
	 *
	*/

	const staNewFun = () => { // What: Start New Function. Why: The "Create Picker" button starts a local draft picker, pre-filled from whichever Group/Type/Conditional filter is currently active. How: This builds the draft picker and clears its items and Items section.


		const isaReaBoo = !!SED_NAM_OBJ.MOD_DEF_OBJ[ filTypStr ]; // What: Is-A Real Boolean. Why: filTypStr can hold a Conditionals/Reminders sentinel value that isn't an actual picker mode. How: This checks whether filTypStr is a genuine key in SED_NAM_OBJ.MOD_DEF_OBJ.


		setNewPicObj({ // What: New Picker Set Call. Why: The draft picker starts locally, pre-filled from the active filters, with the same fields a created picker has. How: This stores a fresh draft picker in newPicObj.


			avoidDuplicates : false,                                         // What: Avoid Duplicates. Why: A new picker allows duplicates until told otherwise. How: This is false.
			conditionalId   : filConStr !== 'all' ? filConStr : null,        // What: Conditional ID. Why: An active Conditionals filter pre-attaches that conditional. How: This uses filConStr unless it's 'all'.
			daysOfWeek      : [ 0, 1, 2, 3, 4, 5, 6 ],                       // What: Days Of Week. Why: A new picker runs every day until narrowed. How: This lists all 7 weekdays.
			easeMax         : 20,                                            // What: Ease Maximum. Why: The picker-level drift band is only its items' fallback span. How: This is addPicFun's own default, 20.
			easeMin         : 10,                                            // What: Ease Minimum. Why: The picker-level drift band is only its items' fallback span. How: This is addPicFun's own default, 10.
			group           : filGroStr !== 'all' ? filGroStr : '',          // What: Group. Why: An active Group filter pre-fills the group. How: This uses filGroStr unless it's 'all'.
			id              : ranIdeFun( 'pkr_' ),                           // What: ID. Why: The draft's card and its items need a stable ID, kept when the picker is created. How: This mints a random 'pkr_' ID.
			includeInDaily  : true,                                          // What: Include In Daily. Why: A new picker joins the Daily Generator unless told otherwise. How: This is true.
			mode            : isaReaBoo ? filTypStr as ModNamTyp : 'random', // What: Mode. Why: An active Type filter pre-fills the mode when it's a real picker mode. How: This uses filTypStr when isaReaBoo, otherwise 'random'. // What: Type Assertion Note. Why: filTypStr is a plain filter string. How: It's read as a mode name only once isaReaBoo has confirmed it is one.
			name            : '',                                            // What: Name. Why: The draft's name is typed in its own card. How: This starts empty.
			skipHolidays    : false,                                         // What: Skip Holidays. Why: A new picker runs on holidays until told otherwise. How: This is false.
			threshold       : PIC_NAM_OBJ.THR_VAL_NUM,                       // What: Threshold. Why: Ease items charge toward this full value. How: This is the shared full-charge value, THR_VAL_NUM.

			...CAD_NAM_OBJ.norCadFun( {} ) // What: Cadence Defaults Spread. Why: The draft needs every cadence field a created picker has. How: This spreads norCadFun's own daily defaults.


		});

		setDraIteArr( [] ); // What: Draft Items Clear Call. Why: A brand-new draft starts with no items. How: This resets draIteArr to an empty array.

		setDraIteBoo( false ); // What: Draft Items Reset Call. Why: A brand-new draft always starts with its own Items section closed. How: This resets draIteBoo to false.


	};

	// #endregion staNewFun



	// #region canNewFun

	/**
	 * canNewFun = Cancel New Function
	 *
	 * @summary
	 * Discards the in-progress picker draft. Since the draft and its items
	 * only ever lived locally, it just drops them, along with any item row
	 * still open inside the draft, so the draft card disappears.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * canNewFun() // => void
	 * ```
	 *
	*/

	const canNewFun = () => { // What: Cancel New Function. Why: "Cancel" discards the whole draft, which never reached the store. How: This drops any open draft row, then clears the draft picker and its items.


		if ( opeIteObj && opeIteObj.pickerId === newDraStr ) { // What: Draft Row Discard Guard. Why: An item row still open inside the cancelled draft must be dropped, not kept when its row unmounts. How: This marks its draft handled, drops a local new item, and closes the row.


			hanDraRef.current = draIteObj; // What: Handled Draft Mark. Why: The row's unmount must not keep this draft. How: This records it as handled.

			newIteRef.current = null; // What: New Item Clear. Why: No new item is being added once the draft is gone. How: This clears newIteRef.


			setNewIteObj( null ); // What: New Item Object Clear. Why: The local new item goes away with its draft picker. How: This clears newIteObj.

			setOpeIteStr( null ); // What: Open Item Clear. Why: No row stays open. How: This resets opeIteStr to null.


		}



		falFocRef.current = document.activeElement instanceof HTMLElement ? neaUsaFun( document.activeElement ) : null; // What: Fallback Focus Set. Why: "Create Picker" can be hidden by the Type filter, so focus needs a last choice found while "Cancel" still holds it. How: This finds the usable control nearest the focused element.

		canFocRef.current = true; // What: Cancel Flag Set. Why: The focus effect should move focus back to "Create Picker" only after a cancel. How: This sets the flag the effect reads once the draft has gone.

		setNewPicObj( null ); // What: New Picker Clear Call. Why: The draft card must disappear once cancelled. How: This resets newPicObj to null.

		setDraIteArr( [] ); // What: Draft Items Clear Call. Why: The draft's items go with it. How: This resets draIteArr to an empty array.

		setDraIteBoo( false ); // What: Draft Items Reset Call. Why: A future new draft should start fresh, not carry over this one's Items-open state. How: This resets draIteBoo to false.


	};

	// #endregion canNewFun



	// #region savNewFun

	/**
	 * savNewFun = Save New Function
	 *
	 * @summary
	 * Creates the in-progress draft picker, together with its items, in one
	 * addPicFun call. An item row still open inside the draft is kept with it,
	 * and a pending "Fill all" charges every item to the picker's threshold
	 * first. The picker keeps the ID its draft and items already use, then the
	 * draft state is cleared.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param picArgObj - Picker Argument Object: The Controls draft of the new
	 *                    picker's fields.
	 * @param filAllBoo - Fill All Boolean: Whether a "Fill all" or
	 *                    "Refill all" is pending in that draft.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * savNewFun(picArgObj, filAllBoo) // => void
	 * ```
	 *
	*/

	const savNewFun = ( picArgObj : PicForTyp, filAllBoo : boolean ) => { // What: Save New Function. Why: "Save" creates the draft picker and its items for real, in one step. How: This folds in any open draft row, applies a pending "Fill all", then calls addPicFun.


		// #region Final Item Build

		const draExiBoo = !!draIteObj;                       // What: Draft Existing Boolean. Why: Only an open row has a draft that could still need keeping. How: This is true whenever an item row is open.
		const draInsBoo = draIteObj?.pickerId === newDraStr; // What: Draft Inside Boolean. Why: Only a row inside the draft picker belongs to this save. How: This compares the open draft's pickerId with the draft picker's ID, safely false with no open row.
		const draUnhBoo = hanDraRef.current !== draIteObj;   // What: Draft Unhandled Boolean. Why: A draft already folded in by the row's own close must not be kept twice. How: This checks the open draft isn't the one hanDraRef already handled.

		const opeDraBoo = draExiBoo && draInsBoo && draUnhBoo; // What: Open Draft Boolean. Why: An item row still open inside the draft keeps its edits along with the picker. How: This is true when the open row's unhandled draft belongs to the draft picker.


		const keeIteArr = opeDraBoo ? [ ...draIteArr.filter( ( curIteObj ) => curIteObj.id !== draIteObj.id ), draIteObj ] : draIteArr; // What: Keep Item Array. Why: The open row's draft replaces (or joins) its item. How: This swaps the open draft into draIteArr when opeDraBoo, else keeps draIteArr.
		const thrValNum = picArgObj.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM;                                                               // What: Threshold Value Number. Why: A pending "Fill all" charges each item up to this. How: This reads the draft's threshold, defaulting to THR_VAL_NUM.


		const finIteArr = keeIteArr.map( ( curIteObj ) => ( { // What: Final Item Array. Why: Every item is created with its trimmed name, and charged when a "Fill all" is pending. How: This maps keeIteArr to its final shape.


			...curIteObj, // What: Current Item Spread. Why: Every other field carries over as drafted. How: This spreads curIteObj.

			name  : curIteObj.name.trim() || 'New item',                                      // What: Name. Why: A created item never keeps stray spaces or a blank name. How: This trims the name, falling back to 'New item'.
			value : filAllBoo ? Math.max( curIteObj.value ?? 0, thrValNum ) : curIteObj.value // What: Value. Why: A pending "Fill all" charges every item. How: This raises the value to thrValNum when filAllBoo, else keeps it.


		} ) );

		// #endregion Final Item Build



		// #region Picker Creation

		if ( opeDraBoo ) hanDraRef.current = draIteObj; // What: Handled Draft Mark. Why: The open row's unmount must not keep a draft already folded in here. How: This records it as handled.



		actStoObj.addPicFun({ // What: Add Picker Call. Why: This is the moment the draft picker and its items actually join the app. How: This creates them with the draft's own fields, IDs included.


			...picArgObj, // What: Picker Argument Spread. Why: Every field the Controls draft holds carries over, its ID included. How: This spreads picArgObj.

			items : finIteArr,            // What: Items. Why: The picker is created together with its items. How: This passes finIteArr.
			name  : picArgObj.name.trim() // What: Name. Why: A created picker never keeps stray spaces around its name. How: This trims the draft's name.


		});

		// #endregion Picker Creation



		// #region Draft Reset

		newIteRef.current = null; // What: New Item Clear. Why: No new item is in progress once the draft is saved. How: This clears newIteRef.


		setNewIteObj( null ); // What: New Item Object Clear. Why: Any local new item went with the draft. How: This clears newIteObj.

		setNewPicObj( null ); // What: New Picker Clear Call. Why: This is no longer a draft once saved; it's just a normal picker now. How: This resets newPicObj to null.

		setDraIteArr( [] ); // What: Draft Items Clear Call. Why: The draft's items now live in the store. How: This resets draIteArr to an empty array.

		setDraIteBoo( false ); // What: Draft Items Reset Call. Why: A future new draft should start fresh. How: This resets draIteBoo to false.

		setOpeIteStr( null ); // What: Open Item Clear. Why: No draft row stays open. How: This resets opeIteStr to null.


		falFocRef.current = document.activeElement instanceof HTMLElement ? neaUsaFun( document.activeElement ) : null; // What: Fallback Focus Set. Why: The new card or "Create Picker" can be hidden by a filter, so focus needs a last choice found while "Save" still holds it. How: This finds the usable control nearest the focused element.

		savFocRef.current = newDraStr; // What: Save Flag Set. Why: The focus effect should move focus to the new card only after a save. How: This records the saved picker's ID for the effect to read once the draft has gone.


		annStaFun( 'Picker created.' ); // What: Picker Created Announce Call. Why: A screen-reader user needs to hear that the create worked, since the draft's controls disappear. How: This announces a fixed confirmation.

		// #endregion Draft Reset


	};

	// #endregion savNewFun



	const draCarRef = React.useRef< HTMLElement | null >( null ); // What: Draft Card Reference. Why: The freshly-created draft's own card needs to scroll all the way to the viewport's own top, since its form is tall enough that "nearest" would still leave most of it below the fold. How: This is attached to the draft card's own ref prop.


	React.useEffect( () => { // What: Draft Scroll Effect. Why: The draft's own final layout height is already correct by the time this runs (its own body and Controls collapses are forced instant), so there's no animation to wait for first, unlike the item row scroll above. How: This scrolls draCarRef into view at the viewport's own top.


		if ( !newDraStr || !draCarRef.current ) return; // What: Not Applicable Guard. Why: Only an actual, mounted draft card needs this scroll. How: This bails out when either condition fails.



		draCarRef.current.scrollIntoView({ // What: Draft Scroll Call. Why: This is the actual scroll-to-top-of-viewport action. How: This scrolls instantly under reduced motion, smoothly otherwise.


			behavior : scrBehFun(), // What: Behavior. Why: A user who prefers reduced motion gets an instant jump instead of a glide. How: This picks 'auto' under reduced motion, otherwise 'smooth'.
			block    : 'start'      // What: Block. Why: The draft's tall form should start at the viewport's top. How: This aligns the card's top edge with the viewport's top.


		});



		draCarRef.current.querySelector< HTMLElement >( '[data-element-name-hook~="basNamInp"]' )?.focus( { preventScroll : true } ); // What: Draft Name Focus Call. Why: The "Create Picker" button disappears as the draft opens, so focus must land on the draft's name field, where typing starts. How: This focuses the draft card's name input, found by its hook, leaving the scroll above to place the card.


	}, [ newDraStr ] ); // What: Effect Dependency Array. Why: This only ever needs to run when a brand-new draft actually appears. How: newDraStr is the single value this effect's own guard is built around.



	React.useEffect( () => { // What: Draft Closed Focus Effect. Why: The draft's controls disappear on cancel or save, so focus must land on what replaces them instead of falling to the page. How: This focuses the new card's header button after a save, else "Create Picker", else the chosen Show tab, the chosen Type pill, or the control nearest the closed one, once the draft has gone.


		if ( newDraStr ) return; // What: Draft Open Guard. Why: Focus only moves once the draft has gone. How: This returns while a draft is still showing.



		if ( !canFocRef.current && !savFocRef.current ) return; // What: No Close Guard. Why: Focus only moves after a cancel or a save, not whenever the draft is absent. How: This returns when neither flag is set.



		const savIdeStr = savFocRef.current; // What: Saved Identifier String. Why: The lookups below read the saved picker's ID after the flags are cleared. How: This copies savFocRef's value, null after a cancel.


		canFocRef.current = false; // What: Cancel Flag Clear. Why: The focus move happens once per close. How: This resets the flag.

		savFocRef.current = null; // What: Save Flag Clear. Why: The focus move happens once per close. How: This clears the saved picker's ID.


		firTarFun( // What: Close Focus Lookup. Why: Each control that could replace the draft may be hidden by a filter, so the lookup walks them in order. How: This tries the new card's header button (after a save only), "Create Picker", the chosen Show tab, the chosen Type pill, then the nearest control found earlier, and the first drawn one takes focus below.


			() => savIdeStr ? document.querySelector< HTMLElement >( `[data-picker-row-identifier="${ savIdeStr }"] [data-element-name-hook~="catHeaBut"]` ) : null, // What: New Card Lookup. Why: After a save, the keyboard user lands on the card that was just created. How: This finds its header button by the picker's ID and its hook, or nothing after a cancel.
			() => document.querySelector< HTMLElement >( '[data-element-name-hook~="datCreBut"]' ),                                                                       // What: Create Button Lookup. Why: The keyboard user keeps their place at the control that started the draft. How: This finds the button, absent while the Type filter hides it.
			() => document.querySelector< HTMLElement >( '[data-element-name-hook~="scoTabBut"][data-tab-select-active]' ),                                              // What: Chosen Show Tab Lookup. Why: The Show row's chosen tab is a stable place on this tab. How: This finds the tab marked as chosen.
			() => document.querySelector< HTMLElement >( '[data-element-name-hook~="typFilDiv"] [aria-selected="true"]' ),                                                 // What: Chosen Type Pill Lookup. Why: The Type rail's chosen pill is another stable place on this tab. How: This finds the pill marked as selected.
			() => falFocRef.current?.isConnected ? falFocRef.current : null                                                                                                // What: Nearest Control Lookup. Why: Focus must never fall to the page, so the control nearest the closed one is the last choice. How: This returns the control found before the draft closed, while it is still on the page.


		)()?.focus(); // What: Close Focus Call. Why: This is the handoff itself. How: This focuses the first drawn control the lookup found.


	}, [ newDraStr ] ); // What: Effect Dependency Array. Why: This effect must check again whenever the draft appears or goes away. How: newDraStr changing is the only moment the draft can have just closed.


	// #endregion Picker Draft



	const IteEdiCom = EntEdiCom; // What: Item Editor Component. Why: This scopes EntEdiCom under a name matching this file's own component-naming convention, without renaming the actual import. How: This is reused so Today and Data stay exact copies, same pattern as the Reminders editor.



	const colMapObj = colMapFun( staAppObj ); // What: Collapsed Map Object. Why: Every picker card's own open/closed state, plus its nested Controls/Items disclosures, are all persisted through this one map. How: This reads staAppObj.ui.controlsCollapsed, falling back to an empty object.



	// #region Filter Rows

	const exiGroArr = React.useMemo( () => { // What: Existing Group Array. Why: The Group filter row needs every distinct, non-hidden group name, alphabetical. How: This walks allPicArr once, collecting each group name the first time it's seen.


		const seeGroArr : string[] = []; // What: Seen Group Array. Why: The walk below needs to track which group names have already been collected, preserving nothing about order (the final sort handles that). How: This starts empty and is pushed to below.


		for ( const picCurObj of allPicArr ) { // What: Group Collect Loop. Why: Every non-hidden picker's own group needs collecting exactly once. How: This pushes picCurObj.group whenever it's set, the picker isn't hidden, and it isn't already collected.


			const hasGroBoo = Boolean( picCurObj.group );             // What: Has Group Boolean. Why: A picker with no group adds nothing to the row. How: This coerces picCurObj.group to a boolean.
			const notHidBoo = !picCurObj.hidden;                      // What: Not Hidden Boolean. Why: A hidden picker's group shouldn't surface as a filter. How: This negates picCurObj.hidden.
			const unsGroBoo = !seeGroArr.includes( picCurObj.group ); // What: Unseen Group Boolean. Why: Each group name is collected once. How: This checks seeGroArr doesn't hold it yet.

			const addGroBoo = hasGroBoo && notHidBoo && unsGroBoo; // What: Add Group Boolean. Why: Only a real, visible, not-yet-collected group is added. How: This ANDs the 3 checks above.


			if ( addGroBoo ) seeGroArr.push( picCurObj.group ); // What: Group Push Guard. Why: This is the actual collection step. How: This pushes the group name when addGroBoo is true.


		}



		return seeGroArr.sort( ( groOneStr, groTwoStr ) => groOneStr.localeCompare( groTwoStr ) ); // What: Seen Array Return. Why: The filter row needs these alphabetized. How: This sorts seeGroArr via localeCompare.


	}, [ allPicArr ] ); // What: Memo Dependency Array. Why: This only ever needs recomputing when the picker list itself changes. How: allPicArr is the single value this memo's own recompute is built around.



	const exiModArr = React.useMemo( () => { // What: Existing Mode Array. Why: The Type filter row needs every distinct mode actually in use, alphabetical by its own display label. How: This walks allPicArr once, collecting each mode the first time it's seen.


		const seeModSet = new Set< string >(); // What: Seen Mode Set. Why: A Set naturally de-duplicates modes without a manual includes() check. How: This starts empty and is added to below.


		for ( const picCurObj of allPicArr ) if ( !picCurObj.hidden ) seeModSet.add( picCurObj.mode ); // What: Mode Collect Loop. Why: Every non-hidden picker's own mode needs collecting. How: This adds picCurObj.mode to seeModSet whenever the picker isn't hidden.



		return [ ...seeModSet ].sort( ( modOneStr, modTwoStr ) => SED_NAM_OBJ.MOD_DEF_OBJ[ modOneStr ].labStr.localeCompare( SED_NAM_OBJ.MOD_DEF_OBJ[ modTwoStr ].labStr ) ); // What: Seen Set Return. Why: The filter row needs these alphabetized by their own display label, not their raw key. How: This spreads seeModSet into an array and sorts by each mode's own SED_NAM_OBJ.MOD_DEF_OBJ label.


	}, [ allPicArr ] ); // What: Memo Dependency Array. Why: This only ever needs recomputing when the picker list itself changes. How: allPicArr is the single value this memo's own recompute is built around.



	const visPicArr = React.useMemo( () => allPicArr.filter( ( picCurObj ) => { // What: Visible Picker Array. Why: The Show row and every section below need pickers already narrowed by every active filter. How: This filters allPicArr by hidden state and the Group, Conditionals, and Type filters together.


		const conMatBoo = filConStr === 'all' || picCurObj.conditionalId === filConStr; // What: Conditional Match Boolean. Why: The Conditionals filter narrows by attached conditional. How: This passes every picker while it's 'all', otherwise only a matching conditionalId.
		const groMatBoo = filGroStr === 'all' || picCurObj.group === filGroStr;         // What: Group Match Boolean. Why: The Group filter narrows by group. How: This passes every picker while it's 'all', otherwise only a matching group.
		const notHidBoo = !picCurObj.hidden;                                            // What: Not Hidden Boolean. Why: A hidden picker (a help or onboarding sample) never lists here. How: This negates picCurObj.hidden.
		const typMatBoo = filTypStr === 'all' || picCurObj.mode === filTypStr;          // What: Type Match Boolean. Why: The Type filter narrows by mode. How: This passes every picker while it's 'all', otherwise only a matching mode.

		const incPicBoo = notHidBoo && groMatBoo && conMatBoo && typMatBoo; // What: Include Picker Boolean. Why: A picker lists only when every filter passes it. How: This ANDs the 4 checks above.



		return incPicBoo; // What: Include Picker Return. Why: filter() needs a yes/no per picker. How: This returns incPicBoo.


	} ), [ allPicArr, filGroStr, filConStr, filTypStr ] ); // What: Memo Dependency Array. Why: This only ever needs recomputing when the picker list or any one of the 3 active filters changes. How: Each of these 4 values independently affects which pickers pass the filter above.



	const conIteArr = staAppObj.conditionals || []; // What: Conditional Item Array. Why: Several filter rows and section counts below need the full conditional list. How: This reads staAppObj.conditionals, falling back to an empty array.



	const conCouFun = ( conIdeStr : string ) => allPicArr.filter( ( picCurObj ) => picCurObj.conditionalId === conIdeStr && !picCurObj.hidden ).length; // What: Conditional Count Function. Why: The Conditionals filter row's own per-pill count needs how many (non-hidden) pickers use each one. How: This counts the non-hidden pickers whose own conditionalId matches conIdeStr.



	const shoEntArr = React.useMemo( () => { // What: Show Entry Array. Why: The Show row's own actual rendered order (and "jump to the first card" logic below) both need one shared source of truth. How: This builds Conditionals/Reminders/every visible picker, sorted together, then optionally pins an "All" entry first.


		const resEntArr = [ // What: Rest Entry Array. Why: Conditionals/Reminders/every visible picker all sort together alphabetically, after any pinned "All" entry. How: This spreads in a Conditionals entry, a Reminders entry, and every visPicArr entry, each only when applicable, then sorts the combined list.


			...( ( filTypStr === 'all' || filTypStr === 'conditionals' ) && conIteArr.length > 0 ? [ { namStr : 'Conditionals', scoStr : 'conditionals' } ] : [] ), // What: Conditionals Entry Spread. Why: The "Conditionals" box shows when the Type filter allows it and at least one conditional exists. How: This spreads in one entry or nothing.
			...( filTypStr === 'all' || filTypStr === 'reminders' ? [ { namStr : 'Reminders', scoStr : 'reminders' } ] : [] ),                                      // What: Reminders Entry Spread. Why: The "Reminders" box shows whenever the Type filter allows it. How: This spreads in one entry or nothing.
			...visPicArr.map( ( picCurObj ) => ( { namStr : picCurObj.name, scoStr : picCurObj.id } ) )                                                             // What: Picker Entries Spread. Why: Every visible picker gets its own box. How: This maps visPicArr to one name/scope entry each.


		].sort( ( entOneObj, entTwoObj ) => entOneObj.namStr.localeCompare( entTwoObj.namStr ) ); // What: Entry Sort Call. Why: The boxes list alphabetically by name. How: This sorts the combined entries with localeCompare.



		const defFilBoo = filGroStr === 'all' && filTypStr === 'all'; // What: Default Filter Boolean. Why: "All" is pinned first whenever the Group and Type filters are both at their defaults, or (see below) when the entries left still number 2 or more. How: This checks both filGroStr and filTypStr are 'all'.



		return ( defFilBoo || resEntArr.length >= 2 ) ? [ { namStr : 'All', scoStr : 'all' }, ...resEntArr ] : resEntArr; // What: Show Entry Return. Why: A lone remaining entry would make "All" a redundant duplicate of that one card. How: This pins "All" first whenever defFilBoo holds or resEntArr still has 2+ entries, otherwise returns resEntArr as-is.


	}, [ filGroStr, filTypStr, conIteArr.length, visPicArr ] ); // What: Memo Dependency Array. Why: This only ever needs recomputing when the Group or Type filter, the conditionals count, or the visible pickers change. How: filGroStr and filTypStr decide whether "All" is pinned, filTypStr and conIteArr.length decide the Conditionals and Reminders entries, and visPicArr supplies the picker entries.


	const shoAllBoo = shoEntArr.some( ( entCurObj ) => entCurObj.scoStr === 'all' ); // What: Show All Boolean. Why: The Show row's own render needs to know whether an "All" card is actually present this render. How: This checks shoEntArr for an 'all' scope entry.



	const preFilRef = React.useRef( { conStr : filConStr, groStr : filGroStr, typStr : filTypStr } ); // What: Previous Filter Reference. Why: Landing on the Show row's own first card needs to detect an actual filter change, not just any render. How: This starts at the initial filter values and is updated by the effect below.


	React.useEffect( () => { // What: Scope Coherence Effect. Why: The active scope must always land on the Show row's own first card whenever any filter changes, not only once the old scope happens to fall out of view entirely. How: This detects a filter change (or the current scope no longer being a valid entry) and resets curScoStr to shoEntArr's own first entry.


		const conChaBoo = preFilRef.current.conStr !== filConStr; // What: Conditional Changed Boolean. Why: A new Conditionals filter counts as a filter change. How: This compares the stored conStr to filConStr.
		const groChaBoo = preFilRef.current.groStr !== filGroStr; // What: Group Changed Boolean. Why: A new Group filter counts as a filter change. How: This compares the stored groStr to filGroStr.
		const typChaBoo = preFilRef.current.typStr !== filTypStr; // What: Type Changed Boolean. Why: A new Type filter counts as a filter change. How: This compares the stored typStr to filTypStr.

		const filChaBoo = conChaBoo || groChaBoo || typChaBoo; // What: Filter Changed Boolean. Why: This is the actual "did a filter change since last render" check. How: This compares every one of the 3 tracked filters against their own previous values.


		preFilRef.current = { conStr : filConStr, groStr : filGroStr, typStr : filTypStr }; // What: Previous Filter Update. Why: The next run of this effect needs to compare against the filters that are current now. How: This overwrites preFilRef with the freshly-read values.


		if ( filChaBoo || !shoEntArr.some( ( entCurObj ) => entCurObj.scoStr === curScoStr ) ) setCurScoStr( shoEntArr[ 0 ] ? shoEntArr[ 0 ].scoStr : 'all' ); // What: Reset Scope Guard. Why: Either an actual filter change, or the current scope simply no longer existing in the row, both call for landing on the first card. How: This sets curScoStr to shoEntArr's own first entry (or 'all' if the row is somehow empty).


	}, [ filGroStr, filConStr, filTypStr, shoEntArr, curScoStr ] ); // What: Effect Dependency Array. Why: This must re-run whenever any filter changes, the entry list itself changes, or the current scope changes (so its own no-longer-valid check stays accurate). How: Every one of these 5 values can affect whether curScoStr needs resetting.



	const selScoFun = ( nexScoStr : string ) => setCurScoStr( nexScoStr ); // What: Select Scope Function. Why: The Show boxes and the "Conditionals" and "Reminders" Type pills all select the scope through this one setter. How: This just commits nexScoStr as the new curScoStr.



	const groRowRef = React.useRef< HTMLDivElement | null >( null ); // What: Group Row Reference. Why: The scroll-edge-fade effect below needs a handle on the Group filter row's own scrollable element. How: This is attached to that row's own ref prop.
	const typRowRef = React.useRef< HTMLDivElement | null >( null ); // What: Type Row Reference. Why: Same reasoning as groRowRef, for the Type filter row. How: This is attached to that row's own ref prop.
	const scoRowRef = React.useRef< HTMLDivElement | null >( null ); // What: Scope Row Reference. Why: Same reasoning as groRowRef, for the Show row. How: This is attached to that row's own ref prop.
	const conRowRef = React.useRef< HTMLDivElement | null >( null ); // What: Conditional Row Reference. Why: Same reasoning as groRowRef, for the Conditionals filter row. How: This is attached to that row's own ref prop.


	React.useEffect( () => { // What: Filter Rows Fade Effect. Why: Every filter row shares the same scroll-edge-fade affordance as the Stats tab. How: This wires up scroll-edge tracking for whichever of the 4 rows are currently mounted, and tears every one down on cleanup.


		const rowEleArr = [ groRowRef.current, typRowRef.current, scoRowRef.current, conRowRef.current ].filter( isaTruFun ); // What: Row Element Array. Why: Not every row is always mounted (e.g. a single-group app has no Group row at all). How: This collects only the currently-mounted refs.


		const cleFunArr = rowEleArr.map( ( rowCurEle ) => { // What: Cleanup Function Array. Why: Every row needs its own independent wiring and its own independent teardown. How: This maps each row element to its own cleanup function, collected for the effect's own return below.


			const updFadFun = () => togFadFun( rowCurEle ); // What: Update Fade Function. Why: Each row's own fade attributes need recomputing on every relevant change. How: This calls togFadFun on rowCurEle.


			updFadFun(); // What: Initial Fade Call. Why: The fade attributes need to reflect this row's own real layout immediately. How: This invokes updFadFun once, synchronously.

			rowCurEle.addEventListener( 'scroll', updFadFun, { passive : true } ); // What: Row Scroll Listener. Why: Scrolling the row itself is the most common way its own edges change. How: This re-runs updFadFun on every scroll event, passively so it never blocks the scroll itself.


			const resObsObj = new ResizeObserver( updFadFun ); // What: Resize Observer Object. Why: A row's own fade state also depends on its measured width, which can change independent of scrolling. How: This re-runs updFadFun whenever the row's own box size changes.


			resObsObj.observe( rowCurEle ); // What: Resize Observer Start. Why: The observer above does nothing until it's told what to watch. How: This begins watching rowCurEle for size changes.



			return () => { // What: Row Cleanup Return. Why: Both the listener and the observer must not outlive this effect run. How: This removes updFadFun from rowCurEle and disconnects resObsObj.


				rowCurEle.removeEventListener( 'scroll', updFadFun ); // What: Scroll Unsubscribe Call. Why: The listener must not outlive this effect run. How: This removes updFadFun from rowCurEle.

				resObsObj.disconnect(); // What: Observer Disconnect Call. Why: The observer must not outlive this effect run either. How: This disconnects resObsObj.


			};


		} );



		return () => cleFunArr.forEach( ( cleCurFun ) => cleCurFun() ); // What: Effect Cleanup Return. Why: Every row's own individual cleanup must actually run. How: This calls every function collected in cleFunArr.


	}, [ allPicArr.length, filGroStr, filTypStr, exiModArr.length, visPicArr.length, curScoStr, conIteArr.length, filConStr ] ); // What: Effect Dependency Array. Why: Any of these changing can add, remove, or resize a row, which can change whether it overflows at all. How: allPicArr.length changes how many groups the Group row holds, filGroStr and filTypStr change which pickers the Show row lists, exiModArr.length decides whether the Type row exists and how many pills it holds, visPicArr.length changes the Show row's pill count, curScoStr moves the Show row's selection, conIteArr.length mounts or unmounts the Conditionals row and its Type pill, and filConStr moves the Conditionals row's selection.

	// #endregion Filter Rows



	const togSecFun = ( secIdeStr : string ) => actStoObj.togColFun( secIdeStr, true ); // What: Toggle Section Function. Why: Every picker card defaults collapsed, so its own toggle needs that default baked in. How: This calls togColFun with defColBoo true.



	// #region Section List

	const allConBoo = filConStr === 'all';                              // What: All Conditionals Boolean. Why: Reminders and the Conditionals manager both hide while a single conditional is filtered. How: This checks the Conditionals filter is at its default.
	const remScoBoo = curScoStr === 'all' || curScoStr === 'reminders'; // What: Reminders Scope Boolean. Why: The Show row's scope must include reminders. How: This passes 'all' and 'reminders'.
	const remTypBoo = filTypStr === 'all' || filTypStr === 'reminders'; // What: Reminders Type Boolean. Why: The Type filter must allow reminders. How: This passes 'all' and 'reminders'.

	const shoRemBoo = remTypBoo && allConBoo && remScoBoo; // What: Show Reminders Boolean. Why: Reminders is its own scope and isn't part of any picker group/mode, so it only appears when the type filter is "All" (or itself), unfiltered by conditional, at the matching scope. How: This combines all 3 conditions with &&.


	const conScoBoo = curScoStr === 'all' || curScoStr === 'conditionals'; // What: Conditionals Scope Boolean. Why: The Show row's scope must include conditionals. How: This passes 'all' and 'conditionals'.
	const conTypBoo = filTypStr === 'all' || filTypStr === 'conditionals'; // What: Conditionals Type Boolean. Why: The Type filter must allow conditionals. How: This passes 'all' and 'conditionals'.

	const shoConBoo = conTypBoo && allConBoo && conScoBoo; // What: Show Conditionals Boolean. Why: The Conditionals manager is shown even with none created, since it's the only place to create one; gating on existence would make it unreachable from a clean state. How: This combines the same 3-condition shape as shoRemBoo.


	const shoPicArr = React.useMemo( () => ( // What: Shown Picker Array. Why: The rendered picker cards are visPicArr narrowed once more by the active scope. How: This is empty at the Reminders/Conditionals scopes, every visPicArr entry at 'all', or just the one matching picker otherwise, memoized so the hooks that read it see one array until the scope or the pickers change.


		( curScoStr === 'reminders' || curScoStr === 'conditionals' ) // What: Special Scope Check. Why: The Reminders and Conditionals scopes show no picker cards. How: This checks curScoStr against both.
			? []                                                                                                    // What: Special Scope Branch. Why: The Reminders or Conditionals scope shows no picker cards. How: This returns an empty array.
			: ( curScoStr === 'all' ? visPicArr : visPicArr.filter( ( picCurObj ) => picCurObj.id === curScoStr ) ) // What: Picker Scope Branch. Why: The "All" scope shows every visible picker, a picker scope shows just that one. How: This returns visPicArr or its single matching picker.


	), [ curScoStr, visPicArr ] ); // What: Memo Dependency Array. Why: The shown cards only change when the scope or the visible pickers do. How: Memoizing on both keeps one array identity for every hook that reads shoPicArr until one of them changes.



	const remCouNum = ( staAppObj.tasks || [] ).filter( ( tasCurObj ) => !tasCurObj.hidden ).length; // What: Reminders Count Number. Why: The Reminders section entry below needs its own live count, the same as every picker card's own item count. How: This counts every non-hidden task.



	const picSecMap = React.useMemo( () => { // What: Picker Section Map. Why: The section sort needs each shown picker's own item count and active state, computed once rather than per sort comparison. How: This builds an ID-keyed map of { actBoo, couNum } for every entry in shoPicArr.


		const picMetMap = new Map(); // What: Picker Meta Map. Why: The loop below needs somewhere to collect each picker's own computed metadata. How: This starts empty and is set on below.


		for ( const picCurObj of shoPicArr ) { // What: Picker Meta Loop. Why: Every shown picker needs its own count/active metadata computed once. How: This filters staAppObj.items per picker and derives both fields from that filtered list.


			const ownIteArr = staAppObj.items.filter( ( iteCurObj ) => iteCurObj.pickerId === picCurObj.id ); // What: Owned Item Array. Why: Both fields below depend on this exact picker's own items. How: This filters the whole app's items down to just this picker's own.


			picMetMap.set( picCurObj.id, { // What: Map Set Call. Why: This picker's own computed metadata needs to be recorded under its own ID. How: This sets couNum to the item count, and actBoo false only when every item (and there's at least one) is on vacation.


				actBoo : !( ownIteArr.length > 0 && ownIteArr.every( ( iteCurObj ) => iteCurObj.vacation ) ), // What: Active Boolean. Why: The Active sort treats a picker whose every item is on vacation as inactive. How: This is false only when there are items and all of them are on vacation.
				couNum : ownIteArr.length                                                                     // What: Count Number. Why: The Count sort needs this picker's item total. How: This is ownIteArr's length.


			} );


		}



		return picMetMap; // What: Map Object Return. Why: The section sort below needs this whole map back. How: This returns the same picMetMap built and set on above.


	}, [ shoPicArr, staAppObj.items ] ); // What: Memo Dependency Array. Why: This only ever needs recomputing when the shown pickers or the app's own items change. How: Both values independently affect the computed metadata.



	const secSorStr = staAppObj.ui?.dataSort?.sections || 'name-asc'; // What: Section Sort String. Why: The top-level section list needs its own persisted sort choice. How: This reads staAppObj.ui.dataSort.sections, falling back to 'name-asc'.


	const secEntArr = React.useMemo( () => { // What: Section Entry Array. Why: Conditionals/Reminders/every shown picker all need a common comparable shape before they can be sorted together. How: This builds one entry per visible section, then sorts the combined list via sorEntFun.


		const colEntArr : SecEntTyp[] = []; // What: Collected Entry Array. Why: The pushes below need somewhere to collect one entry per visible section. How: This starts empty and is conditionally pushed to just below.


		if ( shoConBoo ) { // What: Conditionals Entry Push. Why: Group/Active have no meaning for Conditionals as a whole section. How: This pushes a null groStr/actBoo entry, with couNum as the total conditional count.


			colEntArr.push({ // What: Conditionals Entry Push. Why: The Conditionals section joins the sort as one entry. How: This pushes its comparable shape.


				actBoo : null,             // What: Active Boolean. Why: The Active sort needs this section's on/off state. How: This is always null.
				couNum : conIteArr.length, // What: Count Number. Why: The Count sort needs this section's size. How: This is the conditional count.
				groStr : null,             // What: Group String. Why: The Group sort needs this section's group. How: This is always null.
				kinStr : 'conditionals',   // What: Kind String. Why: The render below picks a component by kind. How: This is 'conditionals'.
				namStr : 'Conditionals',   // What: Name String. Why: The Name sort and the section heading need this name. How: This is the literal "Conditionals".
				typStr : 'Conditionals'    // What: Type String. Why: The Type sort needs this section's type label. How: This is the literal "Conditionals".


			});


		}



		if ( shoRemBoo ) { // What: Reminders Entry Push. Why: Same reasoning as the Conditionals entry above, for Reminders. How: This pushes a null groStr/actBoo entry, with couNum as remCouNum.


			colEntArr.push({ // What: Reminders Entry Push. Why: The Reminders section joins the sort as one entry. How: This pushes its comparable shape.


				actBoo : null,        // What: Active Boolean. Why: The Active sort needs this section's on/off state. How: This is always null.
				couNum : remCouNum,   // What: Count Number. Why: The Count sort needs this section's size. How: This is the visible reminder count.
				groStr : null,        // What: Group String. Why: The Group sort needs this section's group. How: This is always null.
				kinStr : 'reminders', // What: Kind String. Why: The render below picks a component by kind. How: This is 'reminders'.
				namStr : 'Reminders', // What: Name String. Why: The Name sort and the section heading need this name. How: This is the literal "Reminders".
				typStr : 'Reminders'  // What: Type String. Why: The Type sort needs this section's type label. How: This is the literal "Reminders".


			});


		}



		for ( const picCurObj of shoPicArr ) { // What: Picker Entry Loop. Why: Every shown picker needs its own entry in the same comparable shape. How: This looks up each picker's own precomputed metadata from picSecMap.


			const picMetObj = picSecMap.get( picCurObj.id ) || { actBoo : true, couNum : 0 }; // What: Picker Meta Object. Why: This picker's own count/active fields were already computed above. How: This reads picSecMap, falling back to a safe default if somehow missing.


			colEntArr.push({ // What: Picker Entry Push. Why: A picker's own entry needs its own name/type/group alongside the precomputed count/active fields. How: This pushes one entry per picCurObj.


				actBoo : picMetObj.actBoo,                                // What: Active Boolean. Why: The Active sort needs this section's on/off state. How: This is picMetObj's precomputed state.
				couNum : picMetObj.couNum,                                // What: Count Number. Why: The Count sort needs this section's size. How: This is picMetObj's precomputed count.
				groStr : picCurObj.group || null,                         // What: Group String. Why: The Group sort needs this section's group. How: This is the picker's group, or null.
				kinStr : 'picker',                                        // What: Kind String. Why: The render below picks a component by kind. How: This is 'picker'.
				namStr : picCurObj.name,                                  // What: Name String. Why: The Name sort and the section heading need this name. How: This is the picker's name.
				picObj : picCurObj,                                       // What: Picker Object. Why: A picker card renders straight from its live record. How: This is picCurObj itself.
				typStr : SED_NAM_OBJ.MOD_DEF_OBJ[ picCurObj.mode ].labStr // What: Type String. Why: The Type sort needs this section's type label. How: This is the mode's label.


			});


		}



		return colEntArr.sort( ( entOneObj, entTwoObj ) => sorEntFun( entOneObj, entTwoObj, secSorStr ) ); // What: Entry Array Return. Why: The rendered list needs to actually be in secSorStr's own order. How: This sorts colEntArr via sorEntFun.


	}, [ shoConBoo, shoRemBoo, shoPicArr, picSecMap, conIteArr.length, remCouNum, secSorStr ] ); // What: Memo Dependency Array. Why: Any of these changing can add, remove, or reorder a section. How: shoConBoo and shoRemBoo add or drop the Conditionals and Reminders sections, shoPicArr changes which picker sections exist, picSecMap changes each picker section's count and active state, conIteArr.length and remCouNum change the other two sections' counts, and secSorStr changes the sort order itself.



	const draEntObj : SecEntTyp | null = newPicObj ? { draBoo : true, kinStr : 'picker', namStr : newPicObj.name, picObj : newPicObj as PicRcdTyp } : null; // What: Draft Entry Object. Why: The draft card is deliberately not part of secEntArr/its sort, so it always renders last regardless of sort order and never shows up filtered out by an unrelated group/type/conditional filter. How: This is null unless a real draft picker exists. // What: Type Assertion Note. Why: staNewFun builds the draft with every field a picker card reads, so it renders through the same code as a stored picker. How: The as tells TypeScript to treat the draft as a picker record.

	const shoSecArr = draEntObj ? [ ...secEntArr, draEntObj ] : secEntArr; // What: Shown Section Array. Why: The list below needs the sorted sections plus, when present, the draft appended after them. How: This appends draEntObj only when it exists.



	const notConBoo = !shoConBoo;             // What: Not Conditionals Boolean. Why: The empty state only applies while the Conditionals section is hidden. How: This negates shoConBoo.
	const notRemBoo = !shoRemBoo;             // What: Not Reminders Boolean. Why: The empty state only applies while the Reminders section is hidden too. How: This negates shoRemBoo.
	const zerPicBoo = shoPicArr.length === 0; // What: Zero Picker Boolean. Why: The empty state only applies while no picker card shows either. How: This checks shoPicArr is empty.

	const shoEmpBoo = notConBoo && notRemBoo && zerPicBoo; // What: Show Empty Boolean. Why: Every filter combined leaving nothing at all needs its own explanatory message. How: This ANDs the 3 checks above.


	const nonConBoo = filTypStr !== 'conditionals'; // What: Non Conditionals Boolean. Why: A picker draft has nothing to belong to while Type is filtered to Conditionals. How: This compares filTypStr against 'conditionals'.
	const nonRemBoo = filTypStr !== 'reminders';    // What: Non Reminders Boolean. Why: A picker draft has nothing to belong to while Type is filtered to Reminders either. How: This compares filTypStr against 'reminders'.
	const notDraBoo = !newDraStr;                   // What: Not Draft Boolean. Why: Only one picker draft can be in progress at a time. How: This negates newDraStr.

	const shoCreBoo = notDraBoo && nonConBoo && nonRemBoo; // What: Show Create Boolean. Why: The "Create Picker" button only shows when a new draft makes sense. How: This ANDs the 3 checks above.

	// #endregion Section List



	return (


		<div className={ cssModObj.tabPagDiv }>{ /* What: Tab Page Div Element. Why: This is TabDatCom's own root element. How: This wraps the help overlay, header, filters, sort bar, and list below. */ }


			<HelOveCom
				actModBoo={ helOpeBoo }
				helIteArr={ DAT_HEL_ARR }

				onCloAllFun={ helExiFun }
			/>{ /* What: Help Overlay Component. Why: This tab needs the same help-mode badge overlay every other tab exposes. How: This is driven by helOpeBoo and this tab's own DAT_HEL_ARR catalog. */ }



			<header className={ cssModObj.pagHeaHed }>{ /* What: Page Header Header Element. Why: This tab's own kicker, brand link, title, and sub paragraphs all belong in one landmark. How: This wraps the kicker row, the header lead div, and the two sub paragraphs below. */ }


				<div className={ cssModObj.kicRowDiv }>{ /* What: Kicker Row Div Element. Why: The kicker label and the help toggle belong on the same line. How: This wraps the kicker div and HelButCom below. */ }


					<div className={ cssModObj.pagKicDiv }>Data</div>{ /* What: Page Kicker Div Element. Why: Every tab needs its own small kicker label above the title. How: This renders the literal text "Data". */ }



					<HelButCom
						actModBoo={ helOpeBoo }

						onTogModFun={ () => setHelOpeBoo( ( preOpeBoo ) => !preOpeBoo ) }
					/>{ /* What: Help Button Component. Why: This tab needs the same help-mode toggle every other tab exposes. How: This flips helOpeBoo on click. */ }


				</div>



				<div
					className={ cssModObj.heaLeaDiv }

					data-element-name-hook='heaLeaDiv'
				>{ /* What: Header Lead Div Element. Why: The brand link and the page title belong together at the top of the header. How: This wraps the brand button and the heaTitDiv div below. Its data-element-name-hook is read by help mode. */ }


					<button
						className={ cssModObj.braMarBut }

						data-element-name-hook='braMarBut'

						type='button'

						aria-label='Ease My Life, go to the Today page'

						onClick={ onNavHomFun }
					>{ /* What: Brand Mark Button Element. Why: The logo/wordmark also works as a shortcut back to the Today tab. How: This wraps the theme-wired logo SVG below and jumps to Today on click. Its data-element-name-hook is read by help mode. */ }


						<svg
							className={ cssModObj.braMarSvg }

							fill='none'
							viewBox='8 8 528 528'

							aria-hidden='true'
						>{ /* What: Brand Mark SVG Element. Why: This draws the small square "Ease My Life" logo mark, matching the Today/Stats headers (currentColor to accent, grid lines to the accent tint) so every tab reads as one product. How: This is a fixed-viewBox icon composed of a grid, a rounded-square badge outline, and a clipped glyph path. */ }


							<defs>{ /* What: Clip Defs Element. Why: An SVG clipPath can only be applied via a defined, referenced ID, not inline. How: This holds the one clipPath definition the glyph path below references. */ }


								<clipPath
									id='braMarCli--dat'

									clipPathUnits='userSpaceOnUse'
								>{ /* What: Badge Clippath Element. Why: The glyph path's own curves slightly overshoot the rounded-square badge and need to be masked to it. How: This defines a rounded-square clip region, given a unique ID so it can be referenced via url(#...). */ }


									<rect
										height='512'
										rx='75'
										ry='75'
										width='512'
										x='16'
										y='16'
									/>{ /* What: Clip Rect Element. Why: The clip region itself needs a concrete shape to clip to. How: This draws the rounded-square shape that the clipPath above exposes for reference. */ }


								</clipPath>


							</defs>


							<g
								style={{
									stroke      : 'var(--acc-tin-col)', // Accent Tint Color = oklch( 0.95 0.025 250 )
									strokeWidth : 16
								}}
							>{ /* What: Grid Group Element. Why: Groups the 8 decorative background lines so they can share one stroke style instead of repeating it 8 times. How: This sets the shared stroke/strokeWidth once, applied to every child path below. */ }


								<path d='M 528 112 L 16 112' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings below draw the rest of the grid. */ }

								<path d='M 216 528 L 216 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

								<path d='M 320 528 L 320 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

								<path d='M 424 528 L 424 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

								<path d='M 112 528 L 112 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

								<path d='M 528 216 L 16 216' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

								<path d='M 528 320 L 16 320' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

								<path d='M 528 424 L 16 424' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment, completing the grid. */ }


							</g>

							<rect
								style={{
									stroke         : 'currentColor',
									strokeLinecap  : 'round',
									strokeLinejoin : 'round',
									strokeWidth    : 16
								}}

								height='512'
								rx='75'
								ry='75'
								width='512'
								x='16'
								y='16'
							/>{ /* What: Badge Rect Element. Why: The logo needs a visible rounded-square border/badge behind the glyph. How: This draws the same rounded-square shape as the clip rect above, but stroked and visible instead of hidden in defs. */ }

							<path
								style={{
									fill   : 'currentColor',
									stroke : 'currentColor'
								}}

								clipPath='url(#braMarCli--dat)'
								d={ BRA_MAR_STR }
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth='8'
							/>{ /* What: Glyph Path Element. Why: This is the actual squiggly "Ease My Life" brand glyph drawn inside the badge. How: This path is clipped to the rounded-square badge so its curves never spill outside it. */ }


						</svg>


					</button>



					<div className={ cssModObj.heaTitDiv }>{ /* What: Header Title Div Element. Why: The page's own title needs its own wrapper. How: This wraps the h1 below. */ }


						<h1 className={ cssModObj.pagTitHea }>The knobs and levers that <span className={ cssModObj.titAccSpa }>ease</span> your life.</h1>{ /* What: Page Title Heading Element. Why: Every tab needs its own page title. How: This renders the literal title text, with "ease" set off in its own accent span. */ }


					</div>


				</div>



				<p className={ cssModObj.pagSubPar }>All your created items can be edited here, including conditionals, reminders, pickers, and all of their items. You can use the <button className={ cssModObj.subLinBut } type='button' onClick={ () => onNavTabFun && onNavTabFun( 'stats' ) }>Stats page</button> to view how they are performing and then adjust their numbers here to get them exactly where you want them.</p>{ /* What: Page Sub Paragraph Element. Why: This is the first of the header's two sub paragraphs: a short explanation of what this tab is for, plus a shortcut to Stats. How: This renders the lead text with an inline link that switches to the Stats tab when onNavTabFun is available. */ }

				<p className={ cssModObj.pagSubPar }><strong>Warning:</strong> Manually changing any of these values will affect the Stats page’s accuracy. Minor or infrequent changes will have an almost negligible effect, but major or frequent changes will definitely skew the Stats page’s accuracy.</p>{ /* What: Page Sub Paragraph Element. Why: This is the second of the header's two sub paragraphs: manually editing these values has a real, disclosed side effect on Stats. How: This renders the literal warning text. */ }


			</header>



			<div className={ cssModObj.pagFilDiv }>{ /* What: Page Filters Div Element. Why: The Group/Type/Conditionals/Show filter rows all belong in one wrapper. How: This renders the Group, Type, and Conditionals rows only while each has something to filter by, and the Show row always. */ }


				{ exiGroArr.length > 1 && ( // What: Group Row Check. Why: A single-group app has nothing to filter by group. How: This renders the Group row only while exiGroArr has 2 or more entries.


					<FilRaiCom
						ref={ groRowRef }

						data-element-name-hook='groFilDiv'

						allCouNum={ allPicArr.filter( ( picCurObj ) => !picCurObj.hidden ).length } // What: All Count Number. Why: The "All" pill needs its own live total. How: This counts every non-hidden picker.
						allSelBoo={ filGroStr === 'all' }
						entIteArr={ exiGroArr.map( ( groCurStr ) => ( { // What: Group Entry Map. Why: One pill is needed per existing group. How: This maps exiGroArr to one entry each, keyed by its own name.


							cliFun : () => setFilGroStr( groCurStr ),                                                                // What: Click Function. Why: Clicking a pill narrows the list to just that group. How: This sets filGroStr to groCurStr.
							couNum : allPicArr.filter( ( picCurObj ) => picCurObj.group === groCurStr && !picCurObj.hidden ).length, // What: Count Number. Why: Every group pill needs its own live count. How: This counts every non-hidden picker whose own group matches groCurStr.
							keyStr : groCurStr,                                                                                      // What: Key String. Why: React needs a stable key per pill. How: This is the group name.
							namStr : groCurStr,                                                                                      // What: Name String. Why: Every group pill needs its own visible label. How: This is the group name.
							selBoo : filGroStr === groCurStr                                                                         // What: Selected Boolean. Why: The active pill is highlighted. How: This checks filGroStr against the group.


						} ) ) }
						isaDisBoo={ disGroBoo }
						labTexStr='Group'
						stiSelBoo // What: Still Selected Boolean. Why: This rail's chosen pill takes no hover look, per the user's decision of 2026-12-07. How: This passes the true flag, which marks the rail still.

						ariLabStr='Filter pickers by group'

						onAllPilFun={ () => setFilGroStr( 'all' ) }
					/> // What: Filter Rail Component. Why: The "Group" label and its own pill rail narrow the list by group. How: This renders the shared rail with an "All" pill and one pill per entry in exiGroArr, disabled during the matching tour step. Its data-element-name-hook is read by the tours and help mode.


				) }



				{ ( exiModArr.length > 1 || conIteArr.length > 0 ) && ( // What: Type Row Check. Why: A single-mode app with no conditionals has nothing meaningful to filter by type. How: This renders the Type row only while there's more than one mode or at least one conditional.


					<FilRaiCom
						ref={ typRowRef }

						data-element-name-hook='typFilDiv'

						allCouNum={ allPicArr.filter( ( picCurObj ) => !picCurObj.hidden ).length } // What: All Count Number. Why: The "All" pill needs its own live total. How: This counts every non-hidden picker.
						allSelBoo={ filTypStr === 'all' }
						entIteArr={ [ // What: Type Entry Build. Why: "Conditionals"/"Reminders" sort in alphabetically alongside the real modes instead of being pinned, matching the Show row's own vocabulary. How: This builds one entry per mode plus (when applicable) "Conditionals" and "Reminders", then sorts them below.


							...exiModArr.map( ( modCurStr ) => ( { // What: Mode Entries Spread. Why: Every mode in use gets its own pill. How: This maps exiModArr to one entry each.


								cliFun : () => setFilTypStr( modCurStr ),                                                               // What: Click Function. Why: Clicking the pill applies this type filter. How: This sets filTypStr to modCurStr.
								couNum : allPicArr.filter( ( picCurObj ) => picCurObj.mode === modCurStr && !picCurObj.hidden ).length, // What: Count Number. Why: The pill shows how many visible pickers use this mode. How: This counts non-hidden pickers with a matching mode.
								keyStr : modCurStr,                                                                                     // What: Key String. Why: React needs a stable key per pill. How: This is the mode ID.
								namStr : SED_NAM_OBJ.MOD_DEF_OBJ[ modCurStr ].labStr,                                                   // What: Name String. Why: The pill shows the mode's display name. How: This reads the mode's label.
								selBoo : filTypStr === modCurStr                                                                        // What: Selected Boolean. Why: The active pill is highlighted. How: This checks filTypStr against the mode.


							} ) ),

							...( conIteArr.length > 0 ? [ { // What: Conditionals Entry Spread. Why: The "Conditionals" pill only shows once a conditional exists. How: This spreads in one entry or nothing.


								couNum : conIteArr.length,             // What: Count Number. Why: The pill shows how many conditionals exist. How: This is conIteArr's length.
								keyStr : 'conditionals',               // What: Key String. Why: React needs a stable key per pill. How: This is the literal 'conditionals'.
								livBoo : true,                         // What: Live Boolean. Why: This pill's click also jumps the Show row, so a chosen one still changes something and keeps its hover look. How: This is true, which marks the pill live on its rail.
								namStr : 'Conditionals',               // What: Name String. Why: The pill needs its own label. How: This is the literal "Conditionals".
								selBoo : filTypStr === 'conditionals', // What: Selected Boolean. Why: The active pill is highlighted. How: This checks filTypStr against 'conditionals'.

								cliFun : () => { // What: Click Function. Why: The "Conditionals" pill applies its type filter and jumps the Show row to the "Conditionals" box. How: This sets both in one click.


									setFilTypStr( 'conditionals' ); // What: Type Filter Set Call. Why: The pill filters to conditionals. How: This sets filTypStr to 'conditionals'.

									selScoFun( 'conditionals' ); // What: Scope Select Call. Why: The Show row should land on the "Conditionals" box too. How: This selects the 'conditionals' scope.


								}


							} ] : [] ),

							{ // What: Reminders Entry Object. Why: The "Reminders" pill always shows. How: This is one entry for the Reminders section.


								couNum : ( staAppObj.tasks || [] ).filter( ( tasCurObj ) => !tasCurObj.hidden ).length, // What: Count Number. Why: The pill shows how many visible reminders exist. How: This counts non-hidden tasks.
								keyStr : 'reminders',                                                                   // What: Key String. Why: React needs a stable key per pill. How: This is the literal 'reminders'.
								livBoo : true,                                                                          // What: Live Boolean. Why: This pill's click also jumps the Show row, so a chosen one still changes something and keeps its hover look. How: This is true, which marks the pill live on its rail.
								namStr : 'Reminders',                                                                   // What: Name String. Why: The pill needs its own label. How: This is the literal "Reminders".
								selBoo : filTypStr === 'reminders',                                                     // What: Selected Boolean. Why: The active pill is highlighted. How: This checks filTypStr against 'reminders'.

								cliFun : () => { // What: Click Function. Why: The "Reminders" pill applies its type filter and jumps the Show row to the "Reminders" box. How: This sets both in one click.


									setFilTypStr( 'reminders' ); // What: Type Filter Set Call. Why: The pill filters to reminders. How: This sets filTypStr to 'reminders'.

									selScoFun( 'reminders' ); // What: Scope Select Call. Why: The Show row should land on the "Reminders" box too. How: This selects the 'reminders' scope.


								}


							}


						]
							.sort( ( entOneObj, entTwoObj ) => entOneObj.namStr.localeCompare( entTwoObj.namStr ) ) } // What: Entry Sort Call. Why: The pills list alphabetically by name. How: This sorts the entries with localeCompare.
						isaDisBoo={ disGroBoo }
						labTexStr='Type'
						stiSelBoo // What: Still Selected Boolean. Why: This rail's chosen pill takes no hover look, per the user's decision of 2026-12-07. How: This passes the true flag, which marks the rail still.

						ariLabStr='Filter pickers by type'

						onAllPilFun={ () => setFilTypStr( 'all' ) }
					/> // What: Filter Rail Component. Why: The "Type" label and its own pill rail narrow the list by type. How: This renders the shared rail with an "All" pill, then every mode, Conditionals, and Reminders entry sorted together by name, disabled during the tour's Group filter step, which disGroBoo marks. Its data-element-name-hook is read by the tours and help mode.


				) }



				{ conIteArr.length > 0 && ( // What: Conditional Row Check. Why: A conditional-free app has nothing to filter by conditional. How: This renders the Conditionals row only while conIteArr has at least one entry.


					<FilRaiCom
						ref={ conRowRef }

						data-element-name-hook='conFilDiv'

						allCouNum={ allPicArr.length }
						allSelBoo={ filConStr === 'all' }
						entIteArr={ [ ...conIteArr ].sort( ( conOneObj, conTwoObj ) => conOneObj.name.localeCompare( conTwoObj.name ) ).map( ( conCurObj ) => ( { // What: Conditional Entry Map. Why: One pill is needed per existing conditional, alphabetical. How: This maps the sorted list to one entry each, keyed by its own ID.


							couNum : conCouFun( conCurObj.id ),  // What: Count Number. Why: Every conditional pill needs its own live usage count. How: This calls conCouFun for conCurObj.id.
							keyStr : conCurObj.id,               // What: Key String. Why: React needs a stable key per pill. How: This is the conditional's ID.
							namStr : conCurObj.name,             // What: Name String. Why: Every conditional pill needs its own visible label. How: This is the conditional's name.
							selBoo : filConStr === conCurObj.id, // What: Selected Boolean. Why: The active pill is highlighted. How: This checks filConStr against the conditional's ID.

							cliFun : () => { // What: Click Function. Why: Picking a conditional pill switches the list to that conditional alone. How: This sets the conditional filter and resets the group and type filters.


								setFilConStr( conCurObj.id ); // What: Conditional Filter Set Call. Why: The pill narrows the list to pickers using this conditional. How: This sets filConStr to conCurObj.id.

								setFilGroStr( 'all' ); // What: Group Filter Reset Call. Why: A conditional filter shouldn't stack on an old group filter. How: This resets filGroStr to 'all'.

								setFilTypStr( 'all' ); // What: Type Filter Reset Call. Why: A conditional filter shouldn't stack on an old type filter either. How: This resets filTypStr to 'all'.


							}


						} ) ) }
						isaDisBoo={ disGroBoo }
						labTexStr='Conditionals'

						ariLabStr='Filter pickers by conditional'

						onAllPilFun={ () => setFilConStr( 'all' ) }
					/> // What: Filter Rail Component. Why: The "Conditionals" label and its own pill rail narrow the list to pickers gated by one conditional. How: This renders the shared rail with an "All" pill and one pill per conditional, disabled during the tour's Group filter step, which disGroBoo marks. Its data-element-name-hook is read by help mode.


				) }



				<div className={ cssModObj.filRowDiv }>{ /* What: Filter Row Div Element. Why: The "Show" label and its own box rail belong together. How: This wraps the label span and the box rail below. */ }


					<span className={ cssModObj.filLabSpa }>Show</span>{ /* What: Filter Label Span Element. Why: The row needs its own literal name. How: This renders the literal text "Show". */ }


					<div
						key={ filGroStr + '|' + filTypStr }
						ref={ scoRowRef }

						className={ cssModObj.scoTabDiv }

						data-element-name-hook='scoTabDiv'
						data-rail-wheel-scroll // What: Rail Wheel Scroll Attribute. Why: A rail that scrolls sideways needs the shared wheel and focus scrolling to reach it. How: This presence-only attribute marks the scroller for the handlers that find it by the attribute.
					>{ /* What: Scope Tab Div Element. Why: This is the actual box rail, re-keyed when the Group or Type filter changes so its own entrance animation replays. How: This renders the "All" box (when present), then one box per Conditionals, Reminders, and visible picker entry built inline below. Its data-element-name-hook is read by the tours and help mode. */ }


						{ shoAllBoo && ( // What: All Box Check. Why: "All" only renders when shoEntArr itself decided to include it. How: This renders the "All" box only while shoAllBoo is true.


							<button
								className={ cssModObj.scoTabBut }

								style={{ animationDelay : '0ms' }}

								data-element-name-hook='scoTabBut'
								data-tab-select-active={ curScoStr === 'all' || undefined } // What: Tab Select Active Attribute. Why: The showing scope's tab should stand out in the strip. How: This sets the presence-only attribute while curScoStr === 'all' is true.

								disabled={ disShoBoo }
								type='button'

								onClick={ () => selScoFun( 'all' ) }
							>{ /* What: Scope Tab Button Element. Why: This is the "All" box: selecting it shows every visible section at once. How: This calls selScoFun('all') on click, disabled during the matching tour step. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


								<span className={ cssModObj.scoNamSpa }>All</span>{ /* What: Scope Name Span Element. Why: Every box needs its own visible name. How: This renders the literal text "All". */ }

								<span className={ cssModObj.scoKinSpa }>Everything</span>{ /* What: Scope Kind Span Element. Why: Every box also shows its own kind. How: This renders the literal text "Everything". */ }


							</button>


						) }

						{ [ // What: Show Entry Build. Why: Everything after "All" sorts together alphabetically by its own displayed name, rather than Conditionals/Reminders being pinned. How: This builds one entry per applicable Conditionals/Reminders/picker, then sorts and maps them below.


							...( ( filTypStr === 'all' || filTypStr === 'conditionals' ) && conIteArr.length > 0 ? [ { // What: Conditionals Box Spread. Why: The "Conditionals" box shows when the Type filter allows it and at least one conditional exists. How: This spreads in one entry or nothing.


								cliFun : () => selScoFun( 'conditionals' ), // What: Click Function. Why: Clicking the box selects the Conditionals scope. How: This calls selScoFun with 'conditionals'.
								keyStr : 'conditionals',                    // What: Key String. Why: React needs a stable key per box. How: This is the literal 'conditionals'.
								labStr : 'Gates',                           // What: Label String. Why: The box's second line names what kind of section it is. How: This is the literal "Gates".
								namStr : 'Conditionals',                    // What: Name String. Why: The box needs its own name. How: This is the literal "Conditionals".
								selBoo : curScoStr === 'conditionals'       // What: Selected Boolean. Why: The active box is highlighted. How: This checks curScoStr against 'conditionals'.


							} ] : [] ),

							...( filTypStr === 'all' || filTypStr === 'reminders' ? [ { // What: Reminders Box Spread. Why: The "Reminders" box shows whenever the Type filter allows it. How: This spreads in one entry or nothing.


								cliFun : () => selScoFun( 'reminders' ), // What: Click Function. Why: Clicking the box selects the Reminders scope. How: This calls selScoFun with 'reminders'.
								keyStr : 'reminders',                    // What: Key String. Why: React needs a stable key per box. How: This is the literal 'reminders'.
								labStr : 'Tasks',                        // What: Label String. Why: The box's second line names what kind of section it is. How: This is the literal "Tasks".
								namStr : 'Reminders',                    // What: Name String. Why: The box needs its own name. How: This is the literal "Reminders".
								selBoo : curScoStr === 'reminders'       // What: Selected Boolean. Why: The active box is highlighted. How: This checks curScoStr against 'reminders'.


							} ] : [] ),

							...visPicArr.map( ( picCurObj ) => ( { // What: Picker Boxes Spread. Why: Every visible picker gets its own box. How: This maps visPicArr to one entry each.


								cliFun : () => selScoFun( picCurObj.id ),                  // What: Click Function. Why: Clicking the box selects this picker's scope. How: This calls selScoFun with the picker's ID.
								ideStr : picCurObj.id,                                     // What: Identifier String. Why: The tour finds a picker's box by its data-picker-row-identifier. How: This is the picker's ID.
								keyStr : picCurObj.id,                                     // What: Key String. Why: React needs a stable key per box. How: This is the picker's ID.
								labStr : SED_NAM_OBJ.MOD_DEF_OBJ[ picCurObj.mode ].labStr, // What: Label String. Why: The box's second line names the picker's mode. How: This reads the mode's label.
								namStr : picCurObj.name,                                   // What: Name String. Why: The box shows the picker's name. How: This reads picCurObj.name.
								selBoo : curScoStr === picCurObj.id                        // What: Selected Boolean. Why: The active box is highlighted. How: This checks curScoStr against the picker's ID.


							} ) )


						]
							.sort( ( entOneObj, entTwoObj ) => entOneObj.namStr.localeCompare( entTwoObj.namStr ) ) // What: Entry Sort Call. Why: The boxes list alphabetically by name. How: This sorts the entries with localeCompare.
							.map( ( filEntObj : DatScoTyp, filIndNum ) => ( // What: Show Box Map. Why: Every entry renders as one box, staggered by its index. How: This maps each sorted entry and its index to a button.


								<button
									key={ filEntObj.keyStr }

									className={ cssModObj.scoTabBut }

									style={{ animationDelay : ( filIndNum + 1 ) * 40 + 'ms' }}

									data-element-name-hook='scoTabBut'
									data-picker-row-identifier={ filEntObj.ideStr }
									data-tab-select-active={ filEntObj.selBoo || undefined } // What: Tab Select Active Attribute. Why: The showing scope's tab should stand out in the strip. How: This sets the presence-only attribute while filEntObj.selBoo is true.

									disabled={ disShoBoo }
									type='button'

									onClick={ filEntObj.cliFun }
								>{ /* What: Scope Tab Button Element. Why: Each box narrows the list to one scope: "Conditionals", "Reminders", or one picker. How: This marks itself selected when filEntObj.selBoo and runs filEntObj.cliFun. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


									<span className={ cssModObj.scoNamSpa }>{ filEntObj.namStr }</span>{ /* What: Scope Name Span Element. Why: Every box needs its own visible name. How: This renders filEntObj.namStr. */ }

									<span className={ cssModObj.scoKinSpa }>{ filEntObj.labStr }</span>{ /* What: Scope Kind Span Element. Why: Every box also names its own kind: a picker's mode, "Gates", or "Tasks". How: This renders filEntObj.labStr. */ }


								</button>


							))}


					</div>


				</div>


			</div>



			<div
				className={ cssModObj.sorBarDiv }

				data-element-name-hook='sorBarDiv'
			>{ /* What: Sort Bar Div Element. Why: The section sort control needs its own row, separate from the filter rows above. How: This wraps SorSelCom below. Its data-element-name-hook is read by help mode and the test suites. */ }


				<SorSelCom
					labTexStr='Sort'
					optLisArr={ SEC_SOR_ARR }
					selIdeStr='secSorSel'
					value={ secSorStr }

					onChange={ ( keyValStr ) => actStoObj.setSorFun( 'sections', keyValStr ) }
				/>{ /* What: Sort Select Component. Why: This is the actual control for reordering Conditionals/Reminders/every picker card below. How: This commits the chosen key as this page's own persisted sections sort. */ }


			</div>



			<div
				key={ filGroStr + '::' + curScoStr + '::' + filConStr }

				className={ cssModObj.datLisDiv }

				data-element-name-hook='datLisDiv'
			>{ /* What: Data List Div Element. Why: This is the actual rendered list, re-keyed when the Group filter, the scope, or the Conditionals filter changes so section entrance animations replay. How: This renders an empty-state message when no section or picker card matches, then every entry in shoSecArr (the draft card included) plus the "Create Picker" trigger when it shows. Its data-element-name-hook is read by the tours and help mode. */ }


				{ shoEmpBoo && ( // What: Empty State Check. Why: Every filter combined leaving nothing at all needs its own explanatory message. How: This renders only while all 3 sections are absent.


					<div className={ cssModObj.datEmpDiv }>{ /* What: Data Empty Div Element. Why: The empty-state title and its own explanation belong together. How: This wraps both paragraphs below. */ }


						<p className={ cssModObj.empTitPar }>Nothing matches these filters</p>{ /* What: Empty Title Paragraph Element. Why: The empty state needs its own short headline. How: This renders the literal text. */ }

						<p className={ cssModObj.empSubPar }>No items match the current Group, Type, Conditionals, and Show selections. Try widening a filter to “All”.</p>{ /* What: Empty Sub Paragraph Element. Why: The empty state also needs a suggested next action. How: This renders the literal text. */ }


					</div>


				) }



				{ shoSecArr.map( ( entCurObj, entIndNum ) => { // What: Shown Section Map. Why: One card is needed per section entry, plus (last) the in-progress draft. How: This branches on entCurObj.kinStr, rendering ConManCom/RemManCom directly or a full picker card otherwise.


					if ( entCurObj.kinStr === 'conditionals' ) { // What: Conditionals Branch Guard. Why: The Conditionals section is its own separately-maintained manager, not a picker card. How: This renders ConManCom directly, keyed statically since only one can ever exist.


						return (


							<ConManCom
								key='cnd-shown'

								actStoObj={ actStoObj }
								staAppObj={ staAppObj }
							/> // What: Conditionals Manager Component. Why: The Conditionals section renders as its own manager card. How: This is passed the app state and actions.


						);


					}



					if ( entCurObj.kinStr === 'reminders' ) { // What: Reminders Branch Guard. Why: The Reminders section is its own separately-maintained manager, not a picker card. How: This renders RemManCom directly, keyed statically since only one can ever exist.


						return (


							<RemManCom
								key='rem-shown'

								actStoObj={ actStoObj }
								staAppObj={ staAppObj }
							/> // What: Reminder Manager Component. Why: The Reminders section renders as its own manager card. How: This is passed the app state and actions.


						);


					}



					// #region Card Values

					const picCurObj = entCurObj.picObj!;                                                                                      // What: Picker Current Object. Why: Every remaining branch below is a real picker card and needs its own record. How: This reads entCurObj.picObj. // What: Non-Null Note. Why: The Conditionals and Reminders entries already returned above, and every picker entry carries its record. How: The ! tells TypeScript picObj is set here.
					const isaDraBoo = !!entCurObj.draBoo;                                                                                     // What: Is-A Draft Boolean. Why: The draft's own card renders slightly differently (always expanded with its header toggle disabled, Items starts closed). How: This checks entCurObj.draBoo.
					const stoIteArr = isaDraBoo ? draIteArr : staAppObj.items.filter( ( iteCurObj ) => iteCurObj.pickerId === picCurObj.id ); // What: Stored Item Array. Why: This picker's own kept items are the base of its list. How: This is the draft's own local items for the draft card, else the whole app's items filtered down to this picker's own.
					const picIteArr = newIteObj && newIteObj.pickerId === picCurObj.id ? [ ...stoIteArr, newIteObj ] : stoIteArr;             // What: Picker Item Array. Why: This card's own header count and Items section both need this picker's own items, including a new item still being drafted. How: This adds the local new item to stoIteArr when it belongs to this picker.
					const eliCouNum = picIteArr.filter( ( iteCurObj ) => !iteCurObj.vacation ).length;                                        // What: Eligible Count Number. Why: The header's own count reads as "N of M", N being how many are actually eligible. How: This counts every item that isn't on vacation.
					const allVacBoo = picIteArr.length > 0 && picIteArr.every( ( iteCurObj ) => iteCurObj.vacation );                         // What: All Vacation Boolean. Why: A card whose every item is on vacation gets its own visual "inactive" treatment. How: This is true only when there's at least one item and every one of them is on vacation.
					const secOpeBoo = isaDraBoo || colMapObj[ picCurObj.id ] === false;                                                       // What: Section Open Boolean. Why: A draft is always expanded (its header toggle is disabled, see the header button's disabled prop below); an existing picker reads its own persisted state. How: This is true for a draft, or when the persisted entry is explicitly false.
					const isaEasBoo = picCurObj.mode === 'ease-up' || picCurObj.mode === 'ease-down';                                         // What: Is-An Ease Boolean. Why: The item sort options and the meta text per item both depend on this. How: This is true whenever picCurObj.mode is 'ease-up' or 'ease-down'.
					const useWeiBoo = picCurObj.mode === 'weighted' || picCurObj.mode === 'dynamic';                                          // What: Use Weight Boolean. Why: Same reasoning as isaEasBoo, for the weighted/dynamic modes. How: This is true whenever picCurObj.mode is 'weighted' or 'dynamic'.
					const incDaiBoo = isaDraBoo ? picCurObj.includeInDaily! : staAppObj.daily.pickerIds.includes( picCurObj.id );             // What: Included Daily Boolean. Why: PicConCom needs to know this picker's own current Daily Generator membership. How: This reads the draft's own includeInDaily for the draft card, else checks staAppObj.daily.pickerIds for picCurObj.id. // What: Non-Null Note. Why: staNewFun always sets the draft's includeInDaily, and its edits only ever replace it with another boolean. How: The ! tells TypeScript it's set on a draft.
					const conColBoo = !!colMapObj[ picCurObj.id + ':controls' ];                                                              // What: Controls Collapsed Boolean. Why: The Controls disclosure's own persisted state is keyed separately from the card's own open/closed state. How: This reads colMapObj at the ':controls' suffix key.
					const iteColBoo = isaDraBoo ? !draIteBoo : !!colMapObj[ picCurObj.id + ':items' ];                                        // What: Items Collapsed Boolean. Why: A draft's own Items section tracks draIteBoo instead of the normal persisted map. How: This reads draIteBoo for a draft, otherwise the persisted entry at the ':items' suffix key.

					// #endregion Card Values



					// #region New Item Open Check

					const newOpeBoo = newIteRef.current === opeIteStr;                               // What: New Open Boolean. Why: The open item must be the brand-new one. How: This compares newIteRef to opeIteStr.
					const opeSetBoo = opeIteStr != null;                                             // What: Open Set Boolean. Why: Some item has to be open for a new one to be in progress. How: This checks opeIteStr isn't null.
					const ownOpeBoo = picIteArr.some( ( iteCurObj ) => iteCurObj.id === opeIteStr ); // What: Own Open Boolean. Why: The new item must belong to this picker. How: This checks picIteArr for the open ID.

					const ownNewBoo = opeSetBoo && newOpeBoo && ownOpeBoo; // What: Own New Boolean. Why: PicConCom's footer must know when this picker has an unsaved new item open. How: This ANDs the 3 checks above.

					// #endregion New Item Open Check



					// #region Item Sorting

					const iteSorStr = staAppObj.ui?.dataSort?.[ picCurObj.id ] || 'name-asc';              // What: Item Sort String. Why: Every picker's own item list needs its own persisted sort choice. How: This reads staAppObj.ui.dataSort at this picker's own ID, falling back to 'name-asc'.
					const falEasObj = isaEasBoo ? PIC_NAM_OBJ.aveEasFun( picIteArr, picCurObj.id ) : null; // What: Fallback Ease Object. Why: An item with no ease band of its own falls back to the same average the picking engine itself uses. How: This is computed once per card, shared by both the sort entries and every item row below.


					const iteEntFun = ( iteCurObj : IteRcdTyp ) : SorRowTyp => { // What: Item Entry Function. Why: Every item needs the same comparable shape before sorEntFun can sort them. How: This builds an { actBoo, booNum, couNum, groStr, namStr, ranNum, typStr } entry per item, mode-dependent per pisOptFun.


						const easMaxNum = iteCurObj.easeMax ?? falEasObj?.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax; // What: Ease Maximum Number. Why: The Range field below needs this item's own (or the fallback) ease-max value. How: This reads iteCurObj.easeMax, falling back to falEasObj's own easeMax, then PIC_NAM_OBJ.DEF_EAS_OBJ's easeMax, the engine's own default band.



						return { // What: Item Entry Return. Why: sorEntFun needs one comparable shape per item, mode-dependent fields included. How: This builds that entry from iteCurObj plus the resolved isaEasBoo/useWeiBoo/easMaxNum context above.


							actBoo : !iteCurObj.vacation,                                                                     // What: Active Boolean. Why: The Active sort puts vacationing items apart. How: This is true unless the item is on vacation.
							booNum : picCurObj.mode === 'dynamic' ? ( iteCurObj.value ?? 0 ) : null,                          // What: Boost Number. Why: The Boost sort needs a dynamic item's boost value. How: This is the item's value for a dynamic picker, otherwise null.
							couNum : isaEasBoo ? ( iteCurObj.value ?? 0 ) : ( useWeiBoo ? ( iteCurObj.weight ?? 1 ) : null ), // What: Count Number. Why: The Count sort needs each item's charge or weight. How: This is the value for ease modes, the weight for weighted/dynamic, otherwise null.
							groStr : null,                                                                                    // What: Group String. Why: Items have no group to sort by. How: This is always null.
							namStr : iteCurObj.name,                                                                          // What: Name String. Why: The Name sort needs each item's name. How: This reads the name directly.
							ranNum : isaEasBoo ? PIC_NAM_OBJ.driDayFun( easMaxNum ) : null,                                   // What: Range Number. Why: The Range sort needs an ease item's range in days. How: This converts easMaxNum to days through PIC_NAM_OBJ.driDayFun, or is null outside ease modes.
							typStr : null                                                                                     // What: Type String. Why: Items have no type to sort by. How: This is always null.


						};


					};


					const sorIteArr = [ ...picIteArr ].sort( ( iteOneObj, iteTwoObj ) => sorEntFun( iteEntFun( iteOneObj ), iteEntFun( iteTwoObj ), iteSorStr ) ); // What: Sorted Item Array. Why: The rendered item list needs to actually be in iteSorStr's own order. How: This sorts a copy of picIteArr via sorEntFun.
					const disIteArr = freEdiFun( sorIteArr, opeIteStr, newIteRef.current, froIndRef );                                                             // What: Display Item Array. Why: An item mid-edit must not visually jump position if its own sort key changes underneath it. How: This calls the shared freEdiFun helper.

					// #endregion Item Sorting



					// #region Card Item Actions

					const staAddFun = () => { // What: Start Add Function. Why: This is the "Add to X" button's own click action. How: This creates a fresh item and opens its own editor.


						if ( newIteRef.current ) return; // What: Rapid Click Guard. Why: A rapid double-click must not create 2 items at once. How: This bails out while a brand-new item is already in progress.



						keeIteFun(); // What: Keep Item Call. Why: An existing row left open when a new item starts is closing, and closing keeps its edits. How: This calls keeIteFun, which does nothing when no row is open.



						const buiIteObj = buiIteFun( picCurObj, picIteArr, 'New item' ); // What: Built Item Object. Why: A new item starts as a local draft with the same defaults the store would give it. How: This builds an item named 'New item' for picCurObj from its current items.


						newIteRef.current = buiIteObj.id; // What: New Item Mark. Why: "Cancel" must discard this exact item rather than keep it. How: This flags its ID as the brand-new, not-yet-kept item.


						setNewIteObj( buiIteObj ); // What: New Item Set Call. Why: The row renders from this local item until it's kept. How: This stores buiIteObj in newIteObj.

						setInsIteStr( buiIteObj.id ); // What: Insert Item Set Call. Why: The freshly-created row should play the slide-in entrance. How: This sets insIteStr to the new ID.

						setOpeIteStr( buiIteObj.id ); // What: Open Item Set Call. Why: The freshly-created item's own editor should open immediately. How: This sets opeIteStr to the new ID.


					};



					// #region keeCloFun

					/**
					 * keeCloFun = Keep Close Function
					 *
					 * @summary
					 * Commits the open row's draft, then closes the row only
					 * when the given item is still the open one, so a close
					 * arriving after another row opened leaves that row alone.
					 *
					 * @author z4nta0 <https://github.com/z4nta0>
					 *
					 * @param iteIdeStr - Item Identifier String: The ID of the
					 *                    item whose row is closing.
					 *
					 * @returns This function does not return anything.
					 *
					 * @example
					 * ```ts
					 * keeCloFun(iteIdeStr) // => void
					 * ```
					 *
					*/

					const keeCloFun = ( iteIdeStr : string ) => { // What: Keep Close Function. Why: The row's own collapse chevron and IteEdiCom's own "Save" both mean "keep this, I'm done", so both need the exact same cleanup, kept in one place so neither can drift out of sync with the other. How: This keeps the open draft, then closes the row only if this item is still the open one.


						keeIteFun(); // What: Keep Item Call. Why: The collapse chevron and "Save" both keep the row's edits. How: This commits the open draft, adding a brand-new item to its picker (the store, or the draft picker's local items) first.

						setOpeIteStr( ( opeCurStr ) => opeCurStr === iteIdeStr ? null : opeCurStr ); // What: Open Item Close Guard. Why: Only close if this item is still the open one (it might already have changed). How: This nulls opeIteStr only when it currently equals iteIdeStr.


					};

					// #endregion keeCloFun

					// #endregion Card Item Actions



					return (


						<section
							key={ picCurObj.id }
							ref={ isaDraBoo ? draCarRef : undefined } // What: Draft Card Reference Guard. Why: Only the draft card needs a handle for its scroll. How: This attaches draCarRef to the draft card and no reference to any other card.

							className={` ${ cssModObj.datCatSec }   ${ rmvPicStr === picCurObj.id ? cssModObj.datCatSecRemoving : '' }   ${ hetPicBoo ? cssModObj.datCatSecTour : '' } `}

							style={{
								animationDelay : ( isaDraBoo ? 0 : entIndNum * 45 ) + 'ms',

								...( isaDraBoo ? { scrollMarginTop : 'var( --spa-ver-bas )' } : {} ),                        // Spacing Vertical Base ~= 14.572px
								...( rmvPicStr === picCurObj.id && rmvHeiNum ? { '--cat-rmv-hei' : rmvHeiNum + 'px' } : {} ) // What: Removing Height Spread. Why: A removing card's collapse must start from its own measured height. How: This sets --cat-rmv-hei for the datCatSecRemoveFold keyframes only while this card is the one being removed.
							}}

							data-card-vacation-active={ allVacBoo || undefined } // What: Card Vacation Active Attribute. Why: A picker with every item on vacation fades back. How: This sets the presence-only attribute while allVacBoo is true.
							data-element-name-hook='datCatSec'
							data-picker-row-identifier={ picCurObj.id }

							onAnimationEnd={ ( aniEveObj ) => { // What: On Animation End Handler. Why: A removed picker must leave the store only after its exit animation has played. How: This deletes the picker and clears rmvPicStr once the card itself (not a child) finishes animating while marked for removal.


								if ( aniEveObj.target === aniEveObj.currentTarget && rmvPicStr === picCurObj.id ) { // What: Removal Finished Guard. Why: The card must actually be removed from the store only once its own removal animation (not a child's) has genuinely finished. How: This checks the event's own target/currentTarget match and that this card is still the one marked removing.


									actStoObj.delPicFun( picCurObj.id ); // What: Remove Picker Call. Why: This is the actual, final destructive action, deferred until the animation finished. How: This removes picCurObj.id from the store.

									setRmvPicStr( null ); // What: Removing Clear Call. Why: The removal-animation flag must clear once it's actually done its job. How: This resets rmvPicStr to null.


								}


							} }
						>{ /* What: Data Category Section Element. Why: This is one picker's own top-level card, matching every other Data tab category's own outer landmark. How: This plays the removal animation via rmvPicStr/onAnimationEnd, and renders the header + ColDisCom-wrapped body below. Its data-element-name-hook is read by the tours, help mode, the removal animation code, and the test suites. */ }


							<header
								className={ cssModObj.catHeaHed }

								data-element-name-hook='catHeaHed'

								onClick={ ( cliEveObj ) => { // What: On Click Handler. Why: Clicking anywhere on the header outside a real button toggles the card. How: This toggles the section unless it's a draft, the tour is guarding the header, or the click landed on a button.


									const notButBoo = !( cliEveObj.target as Element ).closest( 'button' ); // What: Not Button Boolean. Why: A click on a real button inside the header has its own action. How: This checks the click target isn't inside a button. // What: Type Assertion Note. Why: An event's target is typed as any EventTarget. How: It's read as an element, since a click always lands on one.
									const notDetBoo = !detPicBoo;                                           // What: Not Disable-Edit-Tour Boolean. Why: The Edit Items tour guards the header during some steps. How: This negates detPicBoo.
									const notDraBoo = !isaDraBoo;                                           // What: Not Draft Boolean. Why: A draft card is always expanded. How: This negates isaDraBoo.

									const togSecBoo = notDraBoo && notDetBoo && notButBoo; // What: Toggle Section Boolean. Why: The header only toggles when all 3 checks pass. How: This ANDs them.


									if ( togSecBoo ) togSecFun( picCurObj.id ); // What: Toggle Section Guard. Why: This is the actual toggle. How: This calls togSecFun when togSecBoo is true.


								} }
							>{ /* What: Category Header Header Element. Why: Clicking anywhere on the header (outside a real button) should toggle the card. How: This calls togSecFun unless this is a draft, the tour is guarding the header, or the click actually landed on a button. Its data-element-name-hook is read by help mode. */ }


								<button
									className={ cssModObj.catHeaBut }

									data-element-name-hook='catHeaBut'

									disabled={ isaDraBoo || detPicBoo } // What: Header Disabled Check. Why: A draft card always stays expanded, and some edit tour steps need this picker kept open. How: This disables the collapse toggle for a draft, and while detPicBoo guards those steps.
									type='button'

									aria-expanded={ secOpeBoo }

									onClick={ () => togSecFun( picCurObj.id ) }
								>{ /* What: Category Header Button Element. Why: This is the actual clickable control for expanding/collapsing the card. How: This is disabled for a draft (always expanded) or during the guarded tour step. Its data-element-name-hook is read by the tours and the test suites. */ }


									<span
										className={ cssModObj.chvDisSpa }

										data-chevron-open-active={ secOpeBoo || undefined } // What: Chevron Open Active Attribute. Why: An open disclosure points its chevron down. How: This sets the presence-only attribute while secOpeBoo is true.
									>{ /* What: Chevron Disclosure Span Element. Why: The card's own open/closed state needs a visible directional indicator. How: This rotates via data-chevron-open-active and renders the shared chevron icon. */ }


										<IcoSvgCom
											className={ cssModObj.chvDisSvg }

											icoNamStr='chvEle'
											sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
										/>{ /* What: Icon SVG Component. Why: The chevron span needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at a fixed size. */ }


									</span>



									<span className={ cssModObj.catMaiSpa }>{ /* What: Category Main Span Element. Why: The picker's own name and live count belong together. How: This wraps the h2 and the count span below. */ }


										<h2 className={ cssModObj.catNamHea }>{ picCurObj.name }</h2>{ /* What: Category Name Heading Element. Why: Every card needs its own visible name. How: This renders picCurObj's own name. */ }

										<span className={ cssModObj.catCouSpa }>{ /* What: Category Count Span Element. Why: The eligible/total count needs 3 separate elements (see tab-data.module.css) rather than one text run. How: This wraps the eligible count, the "of" separator, and the total count below. */ }


											<span>{ eliCouNum }</span>{ /* What: Eligible Count Span Element. Why: The count leads with how many items are currently eligible. How: This renders eliCouNum. */ }

											<span>of</span>{ /* What: Of Span Element. Why: The two counts need a joining word between them. How: This renders the literal text "of". */ }

											<span>{ picIteArr.length }</span>{ /* What: Total Count Span Element. Why: The count ends with the picker's total item count. How: This renders picIteArr.length. */ }


										</span>


									</span>


								</button>



								<span className={ cssModObj.catRigSpa }>{ /* What: Category Right Span Element. Why: The type/group tags and the active toggle need one grouped slot so that, at 500px wide and below, they stack together in place, freeing width for the name. How: This wraps the tags span and the vacTogBut button below. */ }


									<span className={ cssModObj.catTagSpa }>{ /* What: Category Tags Span Element. Why: The type and group pills each take a fixed width so they line up across every card regardless of text length, stacking in a column at 500px wide and below. How: This wraps 2 InfTipCom-wrapped labels below. */ }


										<InfTipCom
											className={ cssModObj.catModSpa }

											data-element-name-hook='catModSpa'

											labTexStr={ SED_NAM_OBJ.MOD_DEF_OBJ[ picCurObj.mode ].labStr }
											trnOnlBoo
										>{ SED_NAM_OBJ.MOD_DEF_OBJ[ picCurObj.mode ].labStr }</InfTipCom>{ /* What: Category Mode Span Info Tip Component. Why: A long mode label like "Dynamic Weighted" can still truncate at this width. How: This reveals the full label on demand only when it's actually truncated. Its data-element-name-hook is read by help mode. */ }



										<InfTipCom
											className={ cssModObj.catGroSpa }

											labTexStr={ picCurObj.group }
											trnOnlBoo
										>{ picCurObj.group }</InfTipCom>{ /* What: Category Group Span Info Tip Component. Why: A long group name can also still truncate at this width. How: This reveals the full name on demand only when it's actually truncated. */ }


									</span>



									<button
										className={ cssModObj.vacTogBut }

										aria-label={ `${ allVacBoo ? 'Inactive' : 'Active' }: all items in ${ picCurObj.name }` } // What: ARIA Label. Why: Speech control users say the words they see, so the name has to start with the visible "Active" or "Inactive", while still saying which picker it covers. How: This leads with the visible word and names the picker after it.
										aria-pressed={ !!allVacBoo }
										title='Active toggle for all items in this picker'

										onClick={ ( cliEveObj ) => { // What: On Click Handler. Why: The vacation button sits inside the clickable header, so it must act alone. How: This stops propagation, then toggles every item's vacation.


											cliEveObj.stopPropagation(); // What: Propagation Stop Call. Why: The click must not also toggle the card header underneath. How: This stops cliEveObj from bubbling.


											if ( isaDraBoo ) setDraIteArr( ( preIteArr ) => preIteArr.map( ( curIteObj ) => ( { // What: Draft Toggle Branch. Why: A draft picker's items are local, so the toggle sets them directly. How: This sets every draft item's vacation flag to the opposite of allVacBoo.


												...curIteObj, // What: Current Item Spread. Why: Every other field carries over as drafted. How: This spreads curIteObj first, so only the vacation flag below is overridden.

												vacation : !allVacBoo // What: Vacation. Why: The bulk toggle flips every item the same way. How: This sets the flag to the opposite of allVacBoo.


											} ) ) );

											else actStoObj.togVacFun( picCurObj.id, 'picker' ); // What: Store Toggle Branch. Why: This is the actual vacation toggle for a stored picker. How: This calls togVacFun with the picker's ID and kind.


										} }
									>{ /* What: Vacation Toggle Button Element. Why: This is the actual bulk active/inactive control for every item in this picker at once. How: This stops the click from also toggling the card's own collapse, then toggles every item, locally for the draft card. */ }


										<IcoSvgCom
											className={ cssModObj.vacTogSvg }

											icoNamStr={ allVacBoo ? 'mooEle' : 'spaEle' } // What: Vacation Icon Name. Why: The glyph reflects the bulk toggle's state. How: This picks the moon while allVacBoo is true and the sparkle otherwise.
											sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
										/>{ /* What: Icon SVG Component. Why: The bulk active/inactive toggle needs a recognizable glyph reflecting its own current state. How: This renders 'moon' while allVacBoo, 'sparkle' otherwise. */ }



										<span
											key={ allVacBoo ? 'inactive' : 'active' } // What: Label Key. Why: The label fades between its two states. How: This keys the span 'inactive' while allVacBoo is true and 'active' otherwise, so a change remounts it.

											className={ cssModObj.vacLabSpa }
										>{ allVacBoo ? 'Inactive' : 'Active' }</span>{ /* What: Vacation Label Span Element. Why: The toggle also needs its own live text, cross-faded via its own key change. How: This renders "Inactive" while allVacBoo, "Active" otherwise. */ }


									</button>


								</span>


							</header>



							<ColDisCom
								isaInsBoo={ isaDraBoo }
								open={ secOpeBoo }
							>{ /* What: Collapse Disclosure Component. Why: The card's own body (Controls + Items) only needs to exist while it's actually expanded, instant (no animation) for a brand-new draft. How: This opens per secOpeBoo. */ }


								<div
									className={ cssModObj.catBodDiv }

									data-element-name-hook='catBodDiv'
								>{ /* What: Category Body Div Element. Why: The Controls and Items disclosures both belong in one grouped body. How: This wraps both nested disclosures below. Its data-element-name-hook is read by the tours and help mode. */ }


									<CatTogCom
										ref={ trgMapObj.setFun( picCurObj.id + ':controls' ) }

										colValBoo={ conColBoo }
										disValBoo={ detConBoo }
										kicTexStr='Controls'
										sumTexStr={ `${ Object.keys( SED_NAM_OBJ.MOD_DEF_OBJ ).length } options` }
										touValBoo={ hetConBoo }

										onClick={ () => actStoObj.togColFun( picCurObj.id + ':controls' ) }
									/>{ /* What: Category Toggle Component. Why: This picker's own pick-algorithm/schedule config moved here from Settings, so it needs its own nested disclosure toggle. How: This toggles the persisted ':controls' entry, disabled during the guarded tour step, hinting at the number of pick options while collapsed. */ }



									<ColDisCom
										isaInsBoo={ isaDraBoo }
										open={ !conColBoo }
										trgEleFun={ trgMapObj.getFun( picCurObj.id + ':controls' ) }
									>{ /* What: Collapse Disclosure Component. Why: PicConCom only needs to exist while the Controls disclosure is actually open. How: This opens per !conColBoo. */ }


										<PicConCom
											actStoObj={ actStoObj }
											allGroArr={ exiGroArr }
											conIteArr={ staAppObj.conditionals || [] } // What: Conditionals Fallback. Why: The controls need a list even when the state holds no conditionals array. How: This passes staAppObj.conditionals, or an empty list when it's missing.
											hasNewBoo={ ownNewBoo }
											incDaiBoo={ incDaiBoo }
											isaNewBoo={ isaDraBoo }
											iteSecBoo={ draIteBoo }
											picDatObj={ picCurObj }
											picIteArr={ picIteArr }

											onCanNewFun={ canNewFun }
											onColConFun={ () => actStoObj.togColFun( picCurObj.id + ':controls' ) }
											onOpeSecFun={ () => { // What: On Open Section Function. Why: The draft's first "Add Items" click must open the Items section and also queue a ready-to-type new item. How: This opens draIteBoo and arms penAutBoo together.


												setDraIteBoo( true ); // What: Draft Items Open Call. Why: The draft's own Items section starts closed and must open here. How: This sets draIteBoo to true.

												setPenAutBoo( true ); // What: Pending Auto Set Call. Why: The first new item should be created once the section finishes opening. How: This sets penAutBoo to true.


											} }
											onPatNewFun={ isaDraBoo ? patNewFun : undefined } // What: On Patch New Function. Why: Only the draft card mirrors its Controls draft up, for its header and its new items' defaults. How: This passes patNewFun to the draft card only.
											onReqDelFun={ () => delPicFun( picCurObj.id ) }
											onSavNewFun={ savNewFun }
										/>{ /* What: Picker Controls Component. Why: This is this picker's own full Controls body. How: This is passed the picker (or the local draft picker), its items, and every handler this card's own draft lifecycle needs. */ }


									</ColDisCom>



									<CatTogCom
										colValBoo={ iteColBoo }
										disValBoo={ detIteBoo }
										kicTexStr='Items'
										sumTexStr={ `${ picIteArr.length } ${ picIteArr.length === 1 ? 'item' : 'items' }` }
										touValBoo={ hetIteBoo }

										onClick={ () => isaDraBoo ? setDraIteBoo( ( preOpeBoo ) => !preOpeBoo ) : actStoObj.togColFun( picCurObj.id + ':items' ) } // What: Items Toggle Click. Why: A fresh draft has no persisted entry to toggle yet. How: This flips draIteBoo for a draft, otherwise the persisted ':items' entry.
									/>{ /* What: Category Toggle Component. Why: The item list needs its own nested disclosure toggle, defaulting open except for a fresh draft. How: This toggles draIteBoo for a draft, otherwise the persisted ':items' entry, disabled during the guarded tour step, hinting at the item count while collapsed. */ }



									<ColDisCom open={ !iteColBoo }>{ /* What: Collapse Disclosure Component. Why: The item rows themselves only need to exist while the Items disclosure is actually open. How: This opens per !iteColBoo. */ }


										<React.Fragment>{ /* What: Items Fragment. Why: The add button, the sort control, and every item row are true siblings with no shared wrapper of their own. How: This groups all 3 pieces without adding an extra DOM node. */ }


											{ tutProBoo ? ( // What: Tutorial Progress Check. Why: The add control must stay disabled (with an explanatory tip) while the Welcome Tour's own checklist is still in progress. How: This renders a disabled InfTipCom-wrapped control in that state, otherwise the real button.


												<InfTipCom
													className={ cssModObj.rowAddSpa }

													data-element-name-hook='rowAddSpa'
													data-tour-disabled-active // What: Tour Disabled Active Attribute. Why: This add control only renders while the tutorials hold it disabled, so it always reads dimmed. How: This sets the presence-only attribute unconditionally, which InfTipCom forwards to its trigger.

													actNamStr={ `Add to ${ picCurObj.name.toLowerCase() }` }
													labTexStr='This button is disabled until all tutorials are completed.'
												>{ /* What: Row Add Span Info Tip Component. Why: A disabled control still needs to explain why it can't be clicked yet. How: This wraps the same visible label/icon the real button uses. Its data-element-name-hook is read by help mode. */ }


													<IcoSvgCom
														icoNamStr='pluEle'
														sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
													/>{ /* What: Icon SVG Component. Why: The disabled add control still needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } Add to { picCurObj.name.toLowerCase() }


												</InfTipCom>


											) : ( // What: Add Button Branch. Why: Outside the guided checklist, the real working Add-item control belongs here instead. How: This renders the else branch, taken while tutProBoo is false.


												<button
													ref={ trgMapObj.setFun( picCurObj.id + ':add' ) }

													className={ cssModObj.rowAddBut }

													data-element-name-hook='rowAddBut'

													disabled={ detAddBoo }

													onClick={ staAddFun }
												>{ /* What: Row Add Button Element. Why: This is the actual "create a brand-new item" affordance. How: This calls staAddFun on click, disabled during the guarded tour step. Its data-element-name-hook is read by help mode and the test suites. */ }


													<IcoSvgCom
														className={ cssModObj.rowAddSvg }

														icoNamStr='pluEle'
														sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
													/>{ /* What: Icon SVG Component. Why: The add control needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } Add to { picCurObj.name.toLowerCase() }


												</button>


											) }



											{ picIteArr.length > 1 && ( // What: Multiple Items Check. Why: A sort control is only useful once there's more than one item to sort. How: This renders SorSelCom only while picIteArr has 2 or more entries.


												<SorSelCom
													labTexStr='Sort'
													optLisArr={ pisOptFun( picCurObj.mode ) }
													selIdeStr={ `iteSorSel--${ picCurObj.id }` }
													value={ iteSorStr }

													onChange={ ( keyValStr ) => actStoObj.setSorFun( picCurObj.id, keyValStr ) }
												/> // What: Sort Select Component. Why: This is the actual control for reordering this picker's own item list, mode-dependent per pisOptFun. How: This commits the chosen key as this picker's own persisted item sort.


											) }



											{ disIteArr.map( ( iteCurObj ) => { // What: Item Row Map. Why: One collapsible row is needed per item, in disIteArr's own (freeze-aware) order. How: This computes this item's own meta text, then renders its closed/open row and editor below.


												const iteOpeBoo = opeIteStr === iteCurObj.id;                                                 // What: Item Open Boolean. Why: This specific row needs to know whether it is the currently-open one. How: This compares iteCurObj.id against opeIteStr.
												const easMinNum = iteCurObj.easeMin ?? falEasObj?.easeMin ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin; // What: Ease Minimum Number. Why: The meta text below needs this item's own (or the fallback) ease-min value, same fallback the picking engine itself uses. How: This reads iteCurObj.easeMin, falling back to falEasObj's own easeMin, then PIC_NAM_OBJ.DEF_EAS_OBJ's easeMin, the engine's own default band.
												const easMaxNum = iteCurObj.easeMax ?? falEasObj?.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax; // What: Ease Maximum Number. Why: Same reasoning as easMinNum, for the max end. How: This reads iteCurObj.easeMax, falling back to falEasObj's own easeMax, then PIC_NAM_OBJ.DEF_EAS_OBJ's easeMax, the engine's own default band.
												const sooValNum = PIC_NAM_OBJ.driDayFun( easMaxNum );                                         // What: Soonest Value Number. Why: The meta text's own day-band needs its own near end. How: This converts easMaxNum into a day count.
												const latValNum = PIC_NAM_OBJ.driDayFun( easMinNum );                                         // What: Latest Value Number. Why: Same reasoning as sooValNum, for the far end. How: This converts easMinNum into a day count.

												const rowSumStr = iteCurObj.vacation // What: Row Summary String. Why: The closed row's own summary line depends entirely on whether the item is on vacation, then on the picker's own mode. How: This picks "Inactive", an ease-band range, a weight, or "Equal chance".
													? 'Inactive'                                                                                 // What: Vacation Summary Branch. Why: An item on vacation just says so. How: This returns the literal "Inactive".
													: isaEasBoo                                                                                  // What: Ease Mode Check. Why: An ease item summarizes its day band instead of a weight. How: This checks isaEasBoo.
													? `${ sooValNum }–${ latValNum } ${ CAD_NAM_OBJ.uniWorFun( picCurObj.cadence, latValNum ) }` // What: Day Band Branch. Why: An ease item reads as its soonest-to-latest range. How: This joins both ends with the cadence's unit word.
													: useWeiBoo                                                                                  // What: Weighted Mode Check. Why: A weighted or dynamic item summarizes its weight. How: This checks useWeiBoo.
													? `Weight w${ iteCurObj.weight }`                                                            // What: Weight Branch. Why: A weighted item shows its weight. How: This prefixes the weight with "w".
													: 'Equal chance';                                                                            // What: Equal Chance Branch. Why: A plain random item has no weight to show. How: This returns the literal "Equal chance".



												return (


													<div
														key={ iteCurObj.id }
														ref={ iteOpeBoo ? opeRowRef : undefined } // What: Open Row Reference Guard. Why: Only the open row needs a handle so a new item can scroll into view. How: This attaches opeRowRef to this row only while it is the open one.

														className={` ${ cssModObj.lisIteDiv }   ${ insIteStr === iteCurObj.id ? cssModObj.lisIteDivInsert : '' }   ${ hetRowBoo ? cssModObj.lisIteDivTour : '' } `}

														data-element-name-hook='lisIteDiv'
														data-row-edit-active={ iteOpeBoo || undefined } // What: Row Edit Active Attribute. Why: An open row's header stops reacting like a button and its chevron turns the accent color. How: This sets the presence-only attribute while iteOpeBoo is true.
														data-row-vacation-active={ iteCurObj.vacation || undefined } // What: Row Vacation Active Attribute. Why: An item on vacation reads quieter than the rest. How: This sets the presence-only attribute while the item is on vacation.

														onAnimationEnd={ () => { if ( insIteStr === iteCurObj.id ) setInsIteStr( null ); } } // What: Insert Animation End Guard. Why: Only the row flagged as just inserted should clear the flag. How: This resets insIteStr once this row's animation ends while it is the flagged row.
													>{ /* What: List Item Div Element. Why: Every item needs its own collapsible row wrapper, capturing the entrance/insert animation and the tour highlight. How: This clears insIteStr once this row's own insert animation finishes. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


														{ iteOpeBoo ? ( // What: Editing Check. Why: The open row swaps its own header for a live name input, since a real button can't legally contain that input. How: This renders the editing header while iteOpeBoo is true, otherwise the normal clickable row.


															<div
																className={ cssModObj.lisRowDiv }

																data-element-name-hook='lisRowDiv'
															>{ /* What: List Row Div Element. Why: The name input and its own chevron button need their own row. How: This wraps the rowMaiSpa span and the chevron button below. Its data-element-name-hook is read by the tours and help mode. */ }


																<span className={ cssModObj.rowMaiSpa }>{ /* What: Row Main Span Element. Why: The name input needs its own wrapper matching the closed row's own layout. How: This wraps the input below. */ }


																	<input
																		ref={ ( inpCurEle ) => { // What: Focus Reference Callback. Why: The input should focus once when it mounts, without the page jumping. How: This focuses a newly attached input with preventScroll and remembers it in focInpRef so re-renders don't refocus it.


																			if ( inpCurEle && focInpRef.current !== inpCurEle ) { // What: New Input Guard. Why: Only a freshly attached input should take focus. How: This skips null detaches and the input already focused before.


																				inpCurEle.focus( { preventScroll : true } ); // What: Focus Call. Why: The user can type the name right away. How: This focuses inpCurEle without scrolling the page.


																				if ( newIteRef.current === iteCurObj.id ) inpCurEle.select(); // What: New Item Select Check. Why: A brand-new item opens with a default name that typing should replace outright, while an existing item's name is edited in place. How: This selects the text only when iteCurObj is the not-yet-kept new item.



																				focInpRef.current = inpCurEle; // What: Focused Input Record. Why: A later re-render must not steal focus back. How: This stores inpCurEle in focInpRef.


																			}


																		} }

																		className={ cssModObj.rowNamInp }

																		data-element-name-hook='rowNamInp'

																		maxLength={ 60 }
																		placeholder='Vacuum'
																		type='text'
																		value={ draIteObj && draIteObj.id === iteCurObj.id ? draIteObj.name : iteCurObj.name } // What: Value. Why: The open row's name lives in its draft until the row is kept. How: This shows the draft's name when the draft belongs to this item, else the item's own.

																		aria-label='Item name'

																		onChange={ ( chaEveObj ) => patDraFun( { name : chaEveObj.target.value } ) }
																		onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) keyEveObj.currentTarget.blur(); } } // What: Enter Key Blur Guard. Why: Pressing Enter should finish editing the name. How: This blurs the input only when the key pressed is Enter.
																	/>{ /* What: Row Name Input Element. Why: An item's own name is edited right in the row header. How: This writes every keystroke into the row's draft, trimmed when the draft is kept. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


																</span>



																<button
																	className={` ${ cssModObj.rowChvBut }   ${ cssModObj.chvDisBut } `}

																	data-chevron-open-active // What: Chevron Open Active Attribute. Why: This chevron only renders on an open row, so it always points down. How: This sets the presence-only attribute unconditionally.

																	type='button'

																	aria-label='Collapse'

																	onClick={ () => { reqFocFun( trgMapObj.getFun( iteCurObj.id ) ); keeCloFun( iteCurObj.id ); } } // What: Collapse Click. Why: The chevron button is replaced by the closed row's button, so focus must move there instead of falling to the page. How: This asks for focus on that row button, then keeps and closes the row.
																>{ /* What: Row Chevron Button Element. Why: The chevron is its own real button (not a decoration) since the row itself can no longer be one while editing. How: This calls keeCloFun, the same handler onSavEdiFun runs below. It also carries chvDisBut, the shared disclosure chevron look. */ }


																	<IcoSvgCom
																		className={ cssModObj.rowChvSvg }

																		icoNamStr='chvEle'
																		sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
																	/>{ /* What: Icon SVG Component. Why: The chevron button needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at a fixed size. */ }


																</button>


															</div>


														) : ( // What: Normal Row Branch. Why: A closed row just needs the plain clickable header instead. How: This renders the else branch, taken while iteOpeBoo is false.


															<button
																ref={ trgMapObj.setFun( iteCurObj.id ) }

																className={ cssModObj.lisRowBut }

																data-element-name-hook='lisRowBut'

																type='button'

																aria-expanded={ iteOpeBoo }

																onClick={ () => { // What: On Click Handler. Why: Opening this row closes whichever row was open, and closing keeps its edits. How: This keeps the open draft, then opens this row.


																	keeIteFun(); // What: Keep Item Call. Why: The row giving way keeps its edits. How: This calls keeIteFun, which does nothing when no row is open.

																	setOpeIteStr( iteCurObj.id ); // What: Open Item Set Call. Why: This row's own editor opens. How: This sets opeIteStr to this item's ID.


																} }
															>{ /* What: List Row Button Element. Why: A closed row is a plain clickable control that opens its own editor. How: This keeps any other open row's edits, then opens this one. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


																<span className={ cssModObj.rowMaiSpa }>{ /* What: Row Main Span Element. Why: The name and its own meta line belong together. How: This wraps the name and summary spans below. */ }


																	<span
																		className={ cssModObj.rowNamSpa }

																		data-element-name-hook='rowNamSpa'
																	>{ iteCurObj.name }</span>{ /* What: Row Name Span Element. Why: Every item row needs its own visible name. How: This renders iteCurObj.name. Its data-element-name-hook is read by help mode. */ }

																	<span className={ cssModObj.rowSumSpa }>{ rowSumStr }</span>{ /* What: Row Summary Span Element. Why: The closed row's meta line summarizes the item's state. How: This renders rowSumStr. */ }


																</span>



																<span
																	className={` ${ cssModObj.rowChvSpa }   ${ cssModObj.chvDisSpa } `}

																	aria-hidden='true'
																>{ /* What: Row Chevron Span Element. Why: A closed row shows a decorative chevron at its end. How: This is hidden from screen readers and wraps the chevron icon. It also carries chvDisSpa, the shared disclosure chevron look. */ }


																	<IcoSvgCom
																		className={ cssModObj.chvDisSvg }

																		icoNamStr='chvEle'
																		sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
																	/>{ /* What: Icon SVG Component. Why: The chevron span needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at a fixed size. */ }


																</span>


															</button>


														) }



														<ColDisCom
															open={ iteOpeBoo }
															trgEleFun={ trgMapObj.getFun( iteCurObj.id ) }
														>{ /* What: Collapse Disclosure Component. Why: This row's own editor only needs to exist while it's actually open. How: This opens only while iteOpeBoo is true. */ }


															<div className={ cssModObj.iteEdiDiv }>{ /* What: Item Editor Div Element. Why: IteEdiCom needs its own wrapper matching every other editor body in this file. How: This wraps IteEdiCom below. */ }


																<IteEdiCom
																	isaNewBoo={ newIteRef.current === iteCurObj.id }
																	iteCouNum={ picIteArr.length }
																	iteDatObj={ draIteObj && draIteObj.id === iteCurObj.id ? draIteObj : iteCurObj } // What: Item Data Object. Why: The open row's editor shows its draft, while one still collapsing after a close shows the item itself. How: This picks the draft only when it belongs to this row's own item.
																	picDatObj={ picCurObj }
																	picIteArr={ picIteArr }

																	onCanEdiFun={ () => { // What: On Cancel Edit Function. Why: Cancelling drops the row's draft, and a brand-new item goes away entirely. How: This marks the draft handled and closes the row, then drops a new item once the row's collapse animation finishes.


																		hanDraRef.current = draIteObj; // What: Handled Draft Mark. Why: The row's unmount must not keep a draft its own "Cancel" dropped. How: This records the dropped draft.


																		setOpeIteStr( ( opeCurStr ) => opeCurStr === iteCurObj.id ? null : opeCurStr ); // What: Open Item Close Guard. Why: Only close if this item is still the open one. How: This nulls opeIteStr only when it currently equals iteCurObj.id.



																		if ( newIteRef.current === iteCurObj.id ) { // What: Discard New Guard. Why: A brand-new, unsaved item's own "Cancel" removes it entirely, after the row plays the same collapse-close animation as "Save". How: This clears the new-item mark and hands focus to the "Add to" button, then drops the local item after that animation's duration.


																			newIteRef.current = null; // What: New Item Clear. Why: This item is no longer "brand new and undiscarded" once its own discard is underway. How: This clears newIteRef.


																			reqFocFun( trgMapObj.getFun( picCurObj.id + ':add' ) ); // What: Focus Request Call. Why: The dropped row goes with its focused "Cancel", so focus would fall to the page. How: This asks for the "Add to" button that opened the row.

																			setTimeout( () => setNewIteObj( null ), durMilFun( 'p02' ) ); // What: Deferred Drop Call. Why: The local item must stay until the row's own collapse animation finishes. How: This clears newIteObj after that animation's duration. // Duration Base Plus 2 ~= 277.0ms


																		}


																	} }
																	onDelIteFun={ () => { // What: On Delete Item Function. Why: Deleting an item should let its row collapse before the store drops it. How: This marks the draft handled and closes the row, then removes the item right away under reduced motion or after the collapse otherwise.


																		hanDraRef.current = draIteObj; // What: Handled Draft Mark. Why: A deleted item's draft must not be kept by the row's unmount. How: This records the dropped draft.


																		setOpeIteStr( ( opeCurStr ) => opeCurStr === iteCurObj.id ? null : opeCurStr ); // What: Open Item Close Guard. Why: Only close if this item is still the open one. How: This nulls opeIteStr only when it currently equals iteCurObj.id.



																		const delActObj = isaDraBoo ? draActObj : actStoObj; // What: Delete Actions Object. Why: A draft picker's item is removed from draIteArr, any other from the store. How: This picks draActObj inside the draft card, else actStoObj.
																		const rmvIdeStr = iteCurObj.id;                      // What: Remove Identifier String. Why: The (possibly deferred) removal below needs a stable copy of this item's own ID. How: This reads iteCurObj.id once.

																		const nexIdeStr = disIteArr[ disIteArr.findIndex( ( rowCurObj ) => rowCurObj.id === rmvIdeStr ) + 1 ]?.id; // What: Next Identifier String. Why: Focus should land on the row that takes this one's place. How: This reads the ID of the displayed row after this one, undefined for the last row.


																		reqFocFun( firTarFun( trgMapObj.getFun( nexIdeStr ?? '' ), trgMapObj.getFun( picCurObj.id + ':add' ) ) ); // What: Focus Request Call. Why: The deleted row's own "Delete" goes with the row, so focus would fall to the page. How: This asks for the next row's button, else the "Add to" button.

																		annStaFun( 'Item deleted.' ); // What: Item Deleted Announce Call. Why: A screen-reader user needs to hear that the delete worked, since the row goes away. How: This announces a fixed confirmation.



																		if ( redMotFun() ) { delActObj.delIteFun( rmvIdeStr ); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this happen instantly. How: This removes the item directly and returns.



																		setTimeout( () => delActObj.delIteFun( rmvIdeStr ), durMilFun( 'p02' ) ); // What: Deferred Remove Call. Why: The actual removal must wait until the row's own collapse animation finishes. How: This calls delIteFun after that animation's duration. // Duration Base Plus 2 ~= 277.0ms


																	} }
																	onPatIteFun={ patDraFun }
																	onSavEdiFun={ () => { // What: Item Save Handler. Why: "Save" keeps the row's edits and tells screen reader users the result, which the collapse chevron's own keep does not. How: This calls keeCloFun, then announces a fixed confirmation.


																		keeCloFun( iteCurObj.id ); // What: Keep Close Call. Why: "Save" keeps and closes the row the same way the chevron does. How: This calls keeCloFun with the row's ID.

																		annStaFun( 'Item saved.' ); // What: Item Saved Announce Call. Why: A screen-reader user needs to hear that the save worked, since the editor closes. How: This announces a fixed confirmation.


																	} }
																/>{ /* What: Item Editor Component. Why: This is the shared picker-item editor, reused so Today and Data stay exact copies. How: This is passed the row's draft (or its item while closing), its picker and items, and every handler this row's own lifecycle needs. */ }



																<UnmWatCom onUnmWatFun={ () => { if ( opeIteStr === iteCurObj.id ) cloIteFun(); } } />{ /* What: Unmount Watcher Component. Why: A row that disappears without its own chevron or "Save" (its card collapsing, say) still keeps its edits. How: This keeps and closes the row when the watcher unmounts while this row is still the open one, so a row finishing its close animation after another opened leaves that one alone. */ }


															</div>


														</ColDisCom>


													</div>


												);


											})}


										</React.Fragment>


									</ColDisCom>


								</div>


							</ColDisCom>


						</section>


					);


				})}



				{ shoCreBoo && ( // What: Create Picker Check. Why: A new picker draft has nothing to belong to while Type is filtered to Conditionals/Reminders, and only one draft can be in progress at a time. How: This renders the trigger only while neither condition applies.


					<button
						className={ cssModObj.datCreBut }

						data-element-name-hook='datCreBut'

						disabled={ disCreBoo }
						type='button'

						onClick={ staNewFun }
					>{ /* What: Data Create Button Element. Why: This is the only place a brand-new picker can be started from this tab. How: This calls staNewFun on click, disabled during the guarded tour step. Its data-element-name-hook is read by the tours and help mode. */ }


						<IcoSvgCom
							className={ cssModObj.datCreSvg }

							icoNamStr='pluEle'
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
						/>{ /* What: Icon SVG Component. Why: The create control needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } Create Picker


					</button>


				) }


			</div>


		</div>


	);


}

// #endregion TabDatCom

// #endregion Components



// #region Exports

export { TabDatCom }; // What: Named Export. Why: The Data tab is this file's one public binding. How: This exports TabDatCom by name; every other binding in this file is internal-only.

// #endregion Exports


