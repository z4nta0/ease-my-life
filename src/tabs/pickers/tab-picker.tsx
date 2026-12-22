


// #region Imports

import cssModObj from './tab-picker.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in tab-picker.module.css to its hashed module class.
import React     from 'react';                   // What: React. Why: TabPicCom is built directly on React's own APIs. How: This is used directly (React.useCallback, for one) instead of importing individual named hooks.


import { annStaFun    } from '../../ui/announce.ts';                // What: Announce Status Function. Why: A created picker needs to tell screen reader users the form's result. How: This is called once the create succeeds.
import { BraMarCom    } from '../../ui/brand-mark-icon.tsx';        // What: Brand Mark Component. Why: The page header draws the logo mark through this one shared component. How: This renders the logo mark SVG.
import { clePicFun    } from '../../help/sample-data.ts';           // What: Clear Pickers Function. Why: Help mode's disposable sample pickers/conditionals must be torn down the moment help mode turns off or this tab unmounts. How: This is called from TabPicCom's own help-mode effect and its unmount cleanup.
import { emlTouObj    } from '../../state/tour-bus.ts';             // What: Ease-My-Life Tour Object. Why: A staged empty-state prefill must be cleared synchronously once consumed, not through React state. How: This is written via emlTouObj.set() to clear a staged empty-state prefill.
import { exiGroFun    } from '../../state/filter-values.ts';        // What: Existing Group Function. Why: The group filter pills and chips need the groups in use. How: This is called inside a memo.
import { exiModFun    } from '../../state/filter-values.ts';        // What: Existing Mode Function. Why: The Type filter pills need the modes in use. How: This is called inside a memo.
import { FilRaiCom    } from '../../ui/filter-rail.tsx';            // What: Filter Rail Component. Why: The Group and Type filter rows share one labeled pill rail. How: This is rendered once for each of those rows, fed its own entries and actions.
import { firTarFun    } from '../../ui/focus-handoff.ts';           // What: First Target Function. Why: The create form's cancel names the control that opened it, then the selected picker's tab, then the picker heading, as the places focus may land. How: This is called once in the cancel step to combine those three lookups.
import { HelButCom    } from '../../help/button.tsx';               // What: Help Button Component. Why: This page needs its own toggle for entering/exiting help mode. How: This is rendered in the page header, wired to the local helOpeBoo boolean.
import { HelOveCom    } from '../../help/mode.tsx';                 // What: Help Overlay Component. Why: Help mode needs its own highlighted-tooltip overlay layered above the page. How: This is rendered once, fed this page's own PIC_HEL_ARR.
import { IcoSvgCom    } from '../../ui/icon.tsx';                   // What: Icon SVG Component. Why: The add tab shows a plus glyph. How: This is rendered inside AddLabCom for the plus icon.
import { InfTipCom    } from '../../ui/info-tip.tsx';               // What: Info Tip Component. Why: The "Add New Picker" button is disabled until the tutorials are complete and must say so. How: This wraps that button with the reason as its tip.
import { ONB_CHE_OBJ  } from '../../state/onboarding-checklist.ts'; // What: Onboarding Checklist Object. Why: The "Add New Picker" button must stay disabled while the guided-tour checklist is still in progress. How: This is checked via ONB_CHE_OBJ.tutProFun against the shared state.
import { PIC_HEL_ARR  } from '../../help/pickers-catalog.tsx';      // What: Picker Help Array. Why: Help mode needs this page's own list of highlighted elements and their explanations. How: This is passed straight through to HelOveCom.
import { PicForCom    } from './picker-form.tsx';                   // What: Picker Form Component. Why: Creating a picker happens in the same slot a picker's view would occupy. How: This is rendered while the create form is open.
import { PicVieCom    } from './picker-view.tsx';                   // What: Picker View Component. Why: The selected picker's run stage and pool list render below the picker rails. How: This is rendered while the create form is closed and a picker is selected.
import { scrFinFun    } from './main-scroll.ts';                    // What: Scroll Finish Function. Why: The create form's cancel and success paths scroll the app's main area back to its top before the form closes. How: This is called with the close step to scroll the main scroller to its top.
import { SED_NAM_OBJ  } from '../../state/seed.ts';                 // What: Seed Namespace Object. Why: This is the canonical lookup of every picker mode's own label and hint text. How: This is read (MOD_DEF_OBJ) for each mode's label in the Type filter pills and each tab's mode line.
import { sedPicFun    } from '../../help/sample-data.ts';           // What: Seed Pickers Function. Why: Help mode needs real pickers of every mode, plus a conditional-gated one, to point its tooltips at. How: This is called the moment help mode turns on.
import { useEdgFadFun } from '../../ui/edge-fade.ts';               // What: Use Edge Fade Function. Why: Every scrolling rail row needs its fades wired and torn down with the component. How: This is called once, with the rail refs and the values that change what overflows.
import { useEmlTouFun } from '../../state/tour-bus.ts';             // What: Use Ease-My-Life Tour Function. Why: Several behaviors here read the shared tour bus as React state. How: This is called once per component to subscribe to the shared tour bus.
import { useFocHanFun } from '../../ui/focus-handoff.ts';           // What: Use Focus Handoff Function. Why: Cancelling the create form removes the focused "Cancel", and focus must not fall to the page. How: This is called once in TabPicCom and its request function is used by the cancel step.
import { visCouFun    } from '../../state/filter-values.ts';        // What: Visible Count Function. Why: The "All" pill of a Group or Type filter row needs the total of visible pickers. How: This is called with the full picker list.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The tab changes state through the store's actions. How: This types TpcProTyp's actStoObj.
import type { PicArgTyp } from '../../core/data-model.ts'; // What: Picker Argument Type. Why: The empty-state prefill is handed to the create form. How: This types the state holding it.
import type { PicRcdTyp } from '../../core/data-model.ts'; // What: Picker Record Type. Why: The filter rail reads each picker's group, mode, and visibility. How: This types its picker array prop.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The tab reads the current app state. How: This types TpcProTyp's staAppObj.

// #endregion Imports



/**
 * tab-picker.tsx = Tab Picker
 *
 * @summary
 * The Pickers tab: browse, manually run, and create or edit pickers. TabPicCom
 * renders the Group and Type filter rails and the picker tabs, then either the
 * selected picker's PicVieCom (picker-view.tsx) or the create form's PicForCom
 * (picker-form.tsx), plus the help mode that seeds and clears disposable
 * sample pickers, and the tour gates and prefill.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

// #region AddLabCom

/**
 * AddLabCom = Add Label Component
 *
 * @summary
 * Renders the "Add New Picker" tab's own contents, a decorative plus glyph
 * followed by its visible label, for the working tab and the disabled one
 * alike.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props - This component does not use any props.
 *
 * @returns The plus glyph and the label.
 *
 * @example
 * ```tsx
 * AddLabCom() // => <AddLabCom />
 * ```
 *
*/

function AddLabCom () : React.JSX.Element {


	return (


		<>{ /* What: Add Label Fragment. Why: The glyph and label sit straight inside whichever tab holds them. How: This groups them without a wrapper of its own. */ }


			<span
				className={ cssModObj.addIcoSpa }

				aria-hidden='true'
			>{ /* What: Add Icon Span Element. Why: The add tab leads with a decorative plus glyph. How: This is hidden from screen readers and wraps the icon. */ }


				<IcoSvgCom
					icoNamStr='pluEle'
					sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
				/>{ /* What: Icon SVG Component. Why: The add tab needs a recognizable "add" glyph. How: This renders the 'pluEle' icon at a fixed size. */ }


			</span>



			<span className={ cssModObj.tabNamSpa }>Add New Picker</span>{ /* What: Tab Name Span Element. Why: The add tab needs its own visible label. How: This renders the literal text "Add New Picker". */ }


		</>


	);


}

// #endregion AddLabCom



type PfrProTyp = { allPicArr : PicRcdTyp[], ariLabStr : string, 'data-element-name-hook' : string, entNamFun : ( entValStr : string ) => string, entStrArr : string[], fieKeyStr : 'group' | 'mode', labTexStr : string, onAllFilFun : () => void, onSelFilFun : ( entValStr : string ) => void, ref : React.Ref< HTMLDivElement >, selFilStr : string }; // What: Picker-Filter-Rail-Component Props Type. Why: The Group and Type rails differ only in the field they filter on, their entries, their labels, and what a pill does. How: This types PifRaiCom's props.

// #region PifRaiCom

/**
 * PifRaiCom = Picker-Filter Rail Component
 *
 * @summary
 * Renders one of the Pickers tab's filter rails, an "All" pill and one pill
 * per entry, each counting the visible pickers whose chosen field matches
 * it. The Group rail and the Type rail both render through it, handing in
 * the field they filter on, their entries, and what each pill does.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.allPicArr              - All Picker Array: Every picker, hidden
 *                                       ones included.
 * @param props.ariLabStr              - ARIA Label String: The rail's
 *                                       accessible name.
 * @param props.data-element-name-hook - Data Element Name Hook: The rail's
 *                                       identity hook, forwarded onto it.
 * @param props.entNamFun              - Entry Name Function: Turns an entry
 *                                       into its pill's label.
 * @param props.entStrArr              - Entry String Array: The values the
 *                                       rail has a pill for.
 * @param props.fieKeyStr              - Field Key String: The picker field
 *                                       the pills filter on, "group" or
 *                                       "mode".
 * @param props.labTexStr              - Label Text String: The rail's visible
 *                                       label.
 * @param props.onAllFilFun            - On All Filter Function: Called when
 *                                       the "All" pill is pressed.
 * @param props.onSelFilFun            - On Select Filter Function: Called with
 *                                       an entry when its pill is pressed.
 * @param props.ref                    - Reference: Attached to the rail.
 * @param props.selFilStr              - Selected Filter String: The chosen
 *                                       value, or "all".
 *
 * @returns The filter rail.
 *
 * @example
 * ```tsx
 * PifRaiCom({ ariLabStr, entStrArr, ... }) // => <PifRaiCom />
 * ```
 *
*/

function PifRaiCom ( { allPicArr, ariLabStr, 'data-element-name-hook' : hooNamStr, entNamFun, entStrArr, fieKeyStr, labTexStr, onAllFilFun, onSelFilFun, ref, selFilStr } : PfrProTyp ) : React.JSX.Element {


	return (


		<FilRaiCom
			ref={ ref }

			data-element-name-hook={ hooNamStr }

			allCouNum={ visCouFun( allPicArr ) } // What: All Count Number. Why: The "All" pill needs its own total count. How: This counts every visible picker regardless of its field through visCouFun.
			allSelBoo={ selFilStr === 'all' }
			entIteArr={ entStrArr.map( ( curEntStr ) => ( { // What: Entry Item Array. Why: Every entry needs its own selectable filter pill with its own count. How: This maps entStrArr to one entry per curEntStr.


				cliFun : () => onSelFilFun( curEntStr ),                                                                        // What: Click Function. Why: Tapping a pill should narrow the Show row down to just that entry. How: This hands curEntStr to onSelFilFun.
				couNum : allPicArr.filter( ( picCurObj ) => picCurObj[ fieKeyStr ] === curEntStr && !picCurObj.hidden ).length, // What: Count Number. Why: Each pill needs to show how many visible pickers actually match it. How: This counts allPicArr matching both curEntStr and visibility.
				keyStr : curEntStr,                                                                                             // What: Key String. Why: React needs a stable key per pill. How: This is the entry itself.
				namStr : entNamFun( curEntStr ),                                                                                // What: Name String. Why: Every pill needs its own visible label. How: This is entNamFun's label for the entry.
				selBoo : selFilStr === curEntStr                                                                                // What: Selected Boolean. Why: The active pill is highlighted. How: This checks selFilStr against the entry.


			} ) ) }
			labTexStr={ labTexStr }

			ariLabStr={ ariLabStr }

			onAllPilFun={ onAllFilFun }
		/> // What: Filter Rail Component. Why: The label and its own pill rail filter the Show row by one picker field. How: This renders the shared rail with an "All" pill and one pill per entry in entStrArr.


	);


}

// #endregion PifRaiCom



type TpcProTyp = { actStoObj : ActStoTyp, aniStyStr : string, onNavHomFun? : () => void, onNavTabFun? : ( tabIdeStr : string ) => void, staAppObj : StaAppTyp }; // What: Tab-Picker-Component Props Type. Why: The Pickers tab reads and edits the whole app state, picks with the chosen animation, and can navigate to other tabs. How: This types TabPicCom's props.

// #region TabPicCom

/**
 * TabPicCom = Tab Picker Component
 *
 * @summary
 * The whole Pickers page: a header, Group/Type filter rows, a Show row of
 * per-picker tabs (plus an "Add New Picker" tab), and below it either
 * PicForCom (creating a fresh picker) or PicVieCom (running/editing the
 * selected one). Also owns this page's own help mode (seeding/tearing down
 * a disposable copy set of sample pickers) and the several tour/checklist
 * gates that narrow what a first-time user can click before they've
 * finished the guided walkthroughs.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.aniStyStr   - Animation Style String: Which PicStrCom
 *                            animation style PicVieCom should play.
 * @param props.onNavHomFun - On Navigate Home Function: Navigates back to
 *                            the Today tab.
 * @param props.onNavTabFun - On Navigate Tab Function: {@link selTabFun}
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns The whole Pickers page: its header, filter rows, the Show tab row,
 *          and whichever of PicForCom/PicVieCom currently applies.
 *
 * @example
 * ```tsx
 * TabPicCom({ actStoObj, aniStyStr, onNavHomFun, ... }) // => <TabPicCom />
 * ```
 *
*/

function TabPicCom ( { actStoObj, aniStyStr, onNavHomFun, onNavTabFun, staAppObj } : TpcProTyp ) : React.JSX.Element {


	// #region Picker Selection And Filters

	const [ actPicStr, setActPicStr ] = React.useState< string | undefined >( () => ( // What: Active Picker String And Setter. Why: This defaults to the first picker the Show row itself will display (see sorPicArr below), alphabetical, not pickers' own storage-array order, which the row's own render is sorted by too. How: This duplicates sorPicArr's own filter+sort inline, since that memo isn't declared yet at this point in the component, purely for this one initial value.


		[ ...staAppObj.pickers ].filter( ( picCurObj ) => !picCurObj.hidden ).sort( ( picOneObj, picTwoObj ) => picOneObj.name.localeCompare( picTwoObj.name ) )[ 0 ]?.id // What: First Visible Picker Expression. Why: The page opens on the first picker the Show row lists. How: This sorts the visible pickers by name and takes the first ID.


	) );



	const [ creOpeBoo, setCreOpeBoo ] = React.useState( false ); // What: Create Open Boolean And Setter. Why: This is whether PicForCom is currently showing in place of PicVieCom. How: This is set true by whatever opens the create form and false by whatever closes it.
	const [ groFilStr, setGroFilStr ] = React.useState( 'all' ); // What: Group Filter String And Setter. Why: This is which group pill is currently narrowing the Show row. How: This starts on 'all' and is set by the Group filter row below.
	const [ typFilStr, setTypFilStr ] = React.useState( 'all' ); // What: Type Filter String And Setter. Why: This is which mode pill is currently narrowing the Show row. How: This starts on 'all' and is set by the Type filter row below.

	const actPicObj = staAppObj.pickers.find( ( picCurObj ) => picCurObj.id === actPicStr ); // What: Active Picker Object. Why: PicVieCom needs the actual current picker record, not just its ID. How: This looks up actPicStr in staAppObj.pickers.

	// #endregion Picker Selection And Filters



	// #region Help Mode

	const [ helOpeBoo, setHelOpeBoo ] = React.useState( false ); // What: Help Open Boolean And Setter. Why: Help mode (see help/mode.tsx) needs real pickers of every mode plus a conditional-gated one to point at, so a disposable copy set is seeded the moment it turns on and torn down the moment it turns off (see help/sample-data.ts's own header comment for why this is a separate disposable namespace from the page tour's own `pt_`-prefixed copies). How: This is toggled by HelButCom below.

	const helExiFun = React.useCallback( () => setHelOpeBoo( false ), [] ); // What: Help Exit Function. Why: HelOveCom needs a stable callback to close itself with. How: This just sets helOpeBoo false.



	React.useEffect( () => { // What: Help Seed Effect. Why: Help mode needs disposable sample pickers only while it's on. How: This seeds them when helOpeBoo turns on and clears them when it turns off.


		if ( helOpeBoo ) sedPicFun( staAppObj, actStoObj ); // What: Seed Branch. Why: The disposable help-mode sample set must exist the instant help mode turns on. How: This calls sedPicFun with the live state/actions.

		else clePicFun( actStoObj ); // What: Clear Branch. Why: The disposable sample set must not linger once help mode turns back off. How: This calls clePicFun with actions.


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: With help mode off, every state change would re-run the clear helper, whose deletes change the state again, in a loop, and with it on, a sample the user deleted would come back. How: staAppObj is read from the render where help mode toggled.
	}, [ actStoObj, helOpeBoo ] ); // What: Effect Dependency Array. Why: This only needs re-running when help mode itself is toggled. How: helOpeBoo is the trigger, and actStoObj never changes identity.


	React.useEffect( () => () => clePicFun( actStoObj ), [ actStoObj ] ); // What: Unmount Cleanup Effect. Why: A tab switch away from Pickers with help mode still on needs its own cleanup, since the effect above only clears the samples when helOpeBoo turns false, not on unmount. How: This is unconditional and harmless if nothing was ever seeded, since clePicFun's delPicFun/delConFun calls find no matching IDs and change no data, and it lists actStoObj, which never changes identity, so it still runs only on unmount.

	// #endregion Help Mode



	// #region Tour Gating And Prefill

	const touBusObj = useEmlTouFun();                                                                                      // What: Tour Bus Object. Why: This page needs the shared tour bus to stage a prefilled create form and to gate several buttons during the guided walkthroughs. How: This subscribes via useEmlTouFun, which re-renders the page whenever the bus changes.
	const isaTouBoo = touBusObj.touPhaStr === 'tour';                                                                      // What: Is-A Tour Boolean. Why: The tour-ID gates below need to know a tour is actually running before they check which one. How: This is reused as the shared first operand of disAddBoo and picTouBoo below.
	const disAddBoo = isaTouBoo && touBusObj.touIdeStr === 'page-explore_pickers' && touBusObj.touSteNum === 3;            // What: Disable Add Boolean. Why: The Pickers page tour's own Step 4 highlights "Add New Picker" but explicitly doesn't want the user opening the real create form from it, since that flow is what the separate picker mini-tours already cover. How: This is gated on the tour ID, not just step index alone, since some other tour could just as easily be sitting on step index 3 for its own unrelated reason.
	const picTouBoo = isaTouBoo && typeof touBusObj.touIdeStr === 'string' && touBusObj.touIdeStr.startsWith( 'picker-' ); // What: Picker Tour Boolean. Why: A running picker mini-tour's own Step 2 wants the user to click the real "Add New Picker" button themselves, not a simulated click, so the tour is exempted from tutProBoo's own gate below for its whole run. How: This checks the shared 'picker-' tour ID prefix convention picker mini-tours use.
	const tutProBoo = ONB_CHE_OBJ.tutProFun( staAppObj ) && !picTouBoo;                                                    // What: Tutorial Progress Boolean. Why: This button is separately disabled anywhere from the Welcome Tour's first step through the closing Generate card's flow completing. How: This is distinct from disAddBoo above (still needed on its own: a Replay of the Pickers page tour runs after the checklist finishes, when this is always false), and is exempted for the whole run of a picker mini-tour via picTouBoo.

	const [ empIniObj, setEmpIniObj ] = React.useState< ( PicArgTyp & { focusName? : boolean } ) | null >( null ); // What: Empty Initial Object And Setter. Why: Prefill staged by Today's empty-state card needs to survive clearing the bus signal that carried it. How: This is set once by the empty-state effect below and consumed as PicForCom's own iniForObj prop.


	React.useEffect( () => { // What: Empty-State Create Effect. Why: Today's "no pickers" empty-state card should open the create form with its own staged prefill. How: This consumes touBusObj.staCreObj once, then clears it, prefilling a "Chores" group only when no visible picker has a group, and otherwise leaving group unset so the form auto-selects an existing one.


		if ( touBusObj.staCreObj && !creOpeBoo ) { // What: Start Create Guard. Why: Only a genuinely-staged empty-state prefill, with nothing already open, should trigger this. How: This checks both conditions before doing anything.


			const staPayObj = exiGroArr.length === 0 ? { ...touBusObj.staCreObj, group : 'Chores' } : touBusObj.staCreObj; // What: Staged Payload Object. Why: A brand-new install with no groups at all should land the empty-state picker in a sensible default group. How: This adds group:'Chores' only when exiGroArr is empty, otherwise passing the staged prefill through unchanged.


			setEmpIniObj( staPayObj ); // What: Prefill Store Call. Why: PicForCom needs this exact shape as its own iniForObj prop. How: This writes staPayObj into empIniObj.

			setCreOpeBoo( true ); // What: Open Form Call. Why: The create form must actually show for the staged prefill to matter at all. How: This flips creOpeBoo true.

			emlTouObj.set( { staCreObj : null } ); // What: Bus Clear Call. Why: This staged signal must only ever be consumed once. How: This writes staCreObj : null back onto the shared bus.


		}


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: exiGroArr is declared further down this component, so reading it in this array would throw before the memo exists, and creOpeBoo only matters at the moment the signal arrives. How: Both are read fresh from the closure each time the signal changes.
	}, [ touBusObj.staCreObj ] ); // What: Effect Dependency Array. Why: Only a genuine change to this exact staged signal should re-run this. How: touBusObj.staCreObj is the sole trigger.

	// #endregion Tour Gating And Prefill



	// #region Filter Rows

	const exiGroArr = React.useMemo( () => exiGroFun( staAppObj.pickers ), [ staAppObj.pickers ] ); // What: Existing Group Array. Why: Distinct group names, alphabetical, offered as chips in the form and as the group filter bar above the picker strip. How: This collects them through exiGroFun, recomputing only when the picker list itself changes.
	const exiModArr = React.useMemo( () => exiModFun( staAppObj.pickers ), [ staAppObj.pickers ] ); // What: Existing Mode Array. Why: Distinct modes actually in use, alphabetical by their own display label, are this page's own Type filter bar pills. How: This collects them through exiModFun, recomputing only when the picker list itself changes.



	const visPicArr = React.useMemo( () => staAppObj.pickers.filter( ( picCurObj ) => { // What: Visible Picker Array. Why: The picker strip is scoped to the selected group and type, independent filters (`all` on either leaves that axis unfiltered); hidden pickers (see store.ts's `hidden` flag) never appear here. How: This filters staAppObj.pickers against groFilStr/typFilStr, each independently gated by its own `all` check.


		const groMatBoo = groFilStr === 'all' || picCurObj.group === groFilStr; // What: Group Match Boolean. Why: The Group filter narrows by group. How: This passes every picker while it's 'all', otherwise only a matching group.
		const notHidBoo = !picCurObj.hidden;                                    // What: Not Hidden Boolean. Why: A hidden picker (a saved sample kept out of sight until a tour shows it) never lists here. How: This negates picCurObj.hidden.
		const typMatBoo = typFilStr === 'all' || picCurObj.mode === typFilStr;  // What: Type Match Boolean. Why: The Type filter narrows by mode. How: This passes every picker while it's 'all', otherwise only a matching mode.

		const incPicBoo = notHidBoo && groMatBoo && typMatBoo; // What: Include Picker Boolean. Why: A picker lists only when every filter passes it. How: This ANDs the 3 checks above.



		return incPicBoo; // What: Include Picker Return. Why: filter() needs a yes/no per picker. How: This returns incPicBoo.


	} ), [ staAppObj.pickers, groFilStr, typFilStr ] ); // What: Memo Dependency Array. Why: The visible list only changes when the pickers or either filter change. How: Each of these values independently affects which pickers pass.



	const sorPicArr = React.useMemo( () => ( // What: Sorted Picker Array. Why: This is the same alphabetical order the Show row itself renders in below, reused so "jump to the first card" always agrees with what's actually shown first, not visPicArr's own storage-array order. How: This sorts a copy of visPicArr by name.


		[ ...visPicArr ].sort( ( picOneObj, picTwoObj ) => picOneObj.name.localeCompare( picTwoObj.name ) ) // What: Name Sort Expression. Why: The Show row lists pickers alphabetically. How: This sorts a copy of visPicArr by name.


	), [ visPicArr ] ); // What: Memo Dependency Array. Why: The sorted list only changes when the visible list does. How: visPicArr is the single value it sorts.



	const preFilRef = React.useRef( { groStr : groFilStr, typStr : typFilStr } ); // What: Previous Filters Reference. Why: The selection-coherence effect below needs to remember the last-seen filter values across renders to detect an actual filter change, distinct from the picker list itself changing for some unrelated reason. How: This starts at the current filters and is updated by that effect whenever either one changes.


	React.useEffect( () => { // What: Selection Coherence Effect. Why: Either filter itself just changing should land on the first card in the new Show row, matching it exactly rather than only reacting once the old selection happens to fall out of view (e.g. switching from a wide group to a narrower one that still happens to contain the same active picker used to leave it stranded, not jumped to the new first card); the picker list changing for some unrelated reason (e.g. the active picker got deleted) should only jump when the current selection actually became invalid. How: This computes filChaBoo by comparing against preFilRef, then jumps to sorPicArr's own first entry whenever either that or an invalid selection applies.


		if ( creOpeBoo ) return; // What: Creating Guard. Why: The create form has no "selection" of its own to keep coherent. How: This bails out entirely while creOpeBoo is true.



		const filChaBoo = preFilRef.current.groStr !== groFilStr || preFilRef.current.typStr !== typFilStr; // What: Filter Changed Boolean. Why: The jump-to-first behavior below depends specifically on whether a filter itself just changed. How: This compares both current filter values against what preFilRef last recorded.


		preFilRef.current = { groStr : groFilStr, typStr : typFilStr }; // What: Previous Filters Update. Why: The next run of this effect needs to compare against the filters that are current now. How: This overwrites preFilRef with both current filter values.


		if ( filChaBoo || !visPicArr.some( ( picCurObj ) => picCurObj.id === actPicStr ) ) setActPicStr( sorPicArr[ 0 ]?.id ); // What: Jump To First Guard. Why: Either a genuine filter change, or the current selection no longer being visible at all, should land on the new first card. How: This writes sorPicArr's own first entry's ID into actPicStr.


	}, [ groFilStr, typFilStr, visPicArr, sorPicArr, actPicStr, creOpeBoo ] ); // What: Effect Dependency Array. Why: This must re-check whenever any of these could change what "coherent" means. How: groFilStr/typFilStr are the filters themselves, visPicArr/sorPicArr are what they produce, actPicStr is the current selection, and creOpeBoo gates whether this applies at all.

	// #endregion Filter Rows



	// #region Created Picker Focus

	const creFocRef = React.useRef( false ); // What: Created Focus Reference. Why: Focus should move to the new picker's heading only after a create closes the form, not after a cancel or a tab pick. How: This is set true by the create handler and cleared by the focus effect below.

	const addButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Add Button Reference. Why: Cancelling the create form must hand focus back to the "Add New Picker" button that opened it. How: This is attached to that button and holds it while the tab strip shows it.

	const reqFocFun = useFocHanFun(); // What: Request Focus Function. Why: The create form's "Cancel" unmounts on close, and focus must land on a control that stays. How: This is called by the cancel step, naming the control that takes focus.


	React.useEffect( () => { // What: Created Picker Focus Effect. Why: The create form disappears on save, so focus must land on what replaces it instead of falling to the page. How: This focuses the new picker's heading once the form has closed after a create.


		if ( creOpeBoo || !creFocRef.current ) return; // What: Not Created Guard. Why: A cancel hands focus on through its own step, and the form still being open has nothing to move yet. How: This returns unless the form just closed after a create.



		creFocRef.current = false; // What: Created Flag Clear. Why: The focus move happens once per create. How: This resets the flag.


		document.querySelector< HTMLElement >( '[data-element-name-hook~="picTitHea"]' )?.focus(); // What: Heading Focus Call. Why: A screen reader announces the new picker's name when focus lands on its heading. How: This focuses the picker view's heading, found by its hook; the heading takes tabIndex -1 so script can focus it.


	}, [ creOpeBoo ] ); // What: Effect Dependency Array. Why: This effect must check again whenever the create form opens or closes. How: creOpeBoo changing is the only moment the form can have just closed.

	// #endregion Created Picker Focus



	// #region Filter Rails

	const tabRaiRef = React.useRef< HTMLDivElement | null >( null ); // What: Tab Rail Reference. Why: The scroll-edge fade effect below needs the Show row's own element. How: This is attached to that rail's ref prop. // What: Scroll-Aware Edge Fades Design Note. Why: The tab strip and the Group and Type filter rails each show a scroll-edge mask-gradient fade only on the side that has more content. How: This ref, groRaiRef, and typRaiRef are attached to those three rails, whose fades the useEdgFadFun call right after wires.
	const groRaiRef = React.useRef< HTMLDivElement | null >( null ); // What: Group Rail Reference. Why: The scroll-edge fade effect below needs the Group rail's own element. How: This is attached to that rail's ref prop.
	const typRaiRef = React.useRef< HTMLDivElement | null >( null ); // What: Type Rail Reference. Why: Same reasoning as groRaiRef, for the Type rail. How: This is attached to that rail's ref prop.


	useEdgFadFun( [ tabRaiRef, groRaiRef, typRaiRef ], [ staAppObj.pickers.length, exiGroArr.length, exiModArr.length, groFilStr, typFilStr, visPicArr.length ] ); // What: Use Edge Fade Call. Why: Every filter rail shares the same scroll-edge fade affordance. How: This wires the edge fades of every mounted rail through useEdgFadFun, re-running on the values named in its dependency array. // What: Effect Dependency Array. Why: Any of these can change whether a rail's own content actually overflows, requiring the fades to be recomputed. How: staAppObj.pickers.length/exiGroArr.length/exiModArr.length/visPicArr.length all reflect content-size changes, and groFilStr/typFilStr reflect the Show row's own content changing under a new filter.

	// #endregion Filter Rails



	// #region cleFilFun

	/**
	 * cleFilFun = Clear Filter Function
	 *
	 * @summary
	 * Handles the "All" pill of the Group or Type rail: it resets that rail's
	 * filter to 'all', closes the create form, and selects the first visible
	 * picker so the Show row lands on a real one.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param setFilFun - Set Filter Function: The setter of the filter the
	 *                    pressed rail controls, setGroFilStr or setTypFilStr.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * cleFilFun(setGroFilStr) // => void
	 * ```
	 *
	*/

	const cleFilFun = ( setFilFun : ( filValStr : string ) => void ) => { // What: Clear Filter Function. Why: The Group and Type rails' "All" pills do the same three things and differ only in which filter they reset. How: This resets the given filter, closes the create form, and selects the first visible picker.


		setFilFun( 'all' ); // What: Filter Reset Call. Why: The "All" pill clears its rail's filter. How: This writes 'all' into the given filter.

		setCreOpeBoo( false ); // What: Create Close Call. Why: Choosing a filter or picker closes the create form. How: This resets creOpeBoo to false.

		setActPicStr( staAppObj.pickers.find( ( picCurObj ) => !picCurObj.hidden )?.id ); // What: Active Picker Reset Call. Why: The Show row should land on a real picker. How: This selects the first visible picker's ID.


	};

	// #endregion cleFilFun



	// #region Create Form Closing

	// #region canCreFun

	/**
	 * canCreFun = Cancel Create Function
	 *
	 * @summary
	 * Backs out of the create form. It scrolls the page to the top first,
	 * while the tall form is still mounted so the scroll has real distance to
	 * glide, then swaps back to the picker view 240ms later; under reduced
	 * motion it closes at once without scrolling.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * canCreFun() // => void
	 * ```
	 *
	*/

	const canCreFun = () => { // What: Cancel Create Function. Why: Backing out of the create form should scroll up first (while the tall form is still mounted, so there's real distance to glide), then swap back to the picker view. How: This scrolls to the top first and closes the form 240ms later, once the glide has had time to play.


		scrFinFun( () => { // What: Scroll Finish Call. Why: Backing out should scroll up first while the tall form is still mounted, then close it. How: This passes the close step to scrFinFun, which scrolls and runs it after the glide, or at once under reduced motion.


			reqFocFun( firTarFun( // What: Focus Request Call. Why: The closed form's "Cancel" unmounts, so focus goes to the control that opened the form. How: This names the "Add New Picker" button first, then the selected picker's tab, then the picker's heading, which the hook focuses once the view is back.


				() => addButRef.current,                                                                                      // What: Add Button Lookup. Why: The "Add New Picker" button opens the form from this tab. How: This returns the button while it is mounted.
				() => document.querySelector< HTMLElement >( '[data-element-name-hook~="picTabBut"][data-tab-select-active]' ), // What: Selected Tab Lookup. Why: While tutorials are in progress the add tab is a disabled tip with no button to return to, so focus goes to the selected picker's tab when one shows. How: This finds the tab marked selected.
				() => document.querySelector< HTMLElement >( '[data-element-name-hook~="picTitHea"]' )                          // What: Heading Lookup. Why: A last choice keeps focus on the page's content. How: This finds the picker view's heading.


			) );

			setCreOpeBoo( false ); // What: Create Close Call. Why: Cancelling closes the create form. How: This resets creOpeBoo to false.


		} );


	};

	// #endregion canCreFun

	// #endregion Create Form Closing



	return (


		<div className={ cssModObj.tabPagDiv }>{ /* What: Tab Page Div Element. Why: This is TabPicCom's own root, holding the help overlay, the header, and the body (filters, Show row, and the active create/view content). How: This wraps every piece of the whole Pickers page. */ }


			<HelOveCom
				actModBoo={ helOpeBoo }
				helIteArr={ PIC_HEL_ARR }

				onCloAllFun={ helExiFun }
			/>{ /* What: Help Overlay Component. Why: This page needs its own highlighted-tooltip walkthrough. How: This is fed PIC_HEL_ARR and stays mounted regardless of helOpeBoo, gating its own visibility internally. */ }



			<header className={ cssModObj.pagHeaHed }>{ /* What: Page Header Header Element. Why: The kicker/help row, the brand lead, and the intro paragraph form one page header. How: This wraps those three pieces. */ }


				<div className={ cssModObj.kicRowDiv }>{ /* What: Kicker Row Div Element. Why: The page kicker and the Help toggle sit side by side. How: This wraps those two pieces. */ }


					<div className={ cssModObj.pagKicDiv }>Pickers</div>{ /* What: Page Kicker Div Element. Why: A small eyebrow label orients the reader before the page's own heading below. How: This renders the literal word "Pickers". */ }



					<HelButCom
						actModBoo={ helOpeBoo }

						onTogModFun={ () => setHelOpeBoo( ( preOpeBoo ) => !preOpeBoo ) }
					/>{ /* What: Help Button Component. Why: The user needs a way to toggle this page's own help mode. How: This flips helOpeBoo on click. */ }


				</div>



				<div
					className={ cssModObj.heaLeaDiv }

					data-element-name-hook='heaLeaDiv'
				>{ /* What: Header Lead Div Element. Why: The brand mark and the page's own main heading sit side by side. How: This wraps those two pieces. Its data-element-name-hook is read by help mode. */ }


					<button
						className={ cssModObj.braMarBut }

						data-element-name-hook='braMarBut'

						type='button'

						aria-label='Ease My Life, go to the Today page'

						onClick={ onNavHomFun }
					>{ /* What: Brand Mark Button Element. Why: The logo also works as a shortcut back to the Today tab. How: This wraps the logo SVG and calls onNavHomFun on click. Its data-element-name-hook is read by help mode. */ }


						<BraMarCom
							claNamStr={ cssModObj.braMarSvg }
							cliIdeStr={ 'braMarCli--pic' }
							isaHidBoo
						/>{ /* What: Brand Mark Component. Why: This draws the small square "Ease My Life" logo mark. How: This renders the shared logo mark with its own class and a clip ID no other page header uses, hidden from screen readers. */ }


					</button>



					<div className={ cssModObj.heaTitDiv }>{ /* What: Header Title Div Element. Why: The page's own main heading needs its own wrapper for layout. How: This wraps pagTitHea. */ }


						<h1 className={ cssModObj.pagTitHea }><span className={ cssModObj.titAccSpa }>Easing</span> your life, one pick at a time.</h1>{ /* What: Page Title Heading Element. Why: Every tab needs its own main heading. How: This renders a fixed heading with its first word given its own accent-colored span. */ }


					</div>


				</div>



				<p className={ cssModObj.pagSubPar }>Each picker has its own rule for how it chooses. Run a picker for a random item or just select an item manually and then push it to the Today tab. You can also create an entirely new picker here, add to its list of items, or edit an existing picker and its items’ settings. Conditionals and reminders can be managed in the <button className={ cssModObj.subLinBut } type='button' onClick={ () => onNavTabFun && onNavTabFun( 'data' ) }>Data page</button>.</p>{ /* What: Page Sub Paragraph Element. Why: A first-time user needs a plain-language orientation to the whole page before touching anything. How: This renders a fixed explanatory paragraph with an inline link that switches to the Data tab. */ }


			</header>



			<div
				className={ cssModObj.pagBodDiv }

				style={ touBusObj.resTopNum ? { paddingTop : touBusObj.resTopNum } : undefined } // What: Tour Padding Style. Why: A running tour can reserve top padding to keep its coach clear of the header. How: This sets paddingTop to touBusObj.resTopNum while it holds a nonzero value, and no style otherwise.
			>{ /* What: Page Body Div Element. Why: A running tour can reserve extra top padding to keep its own coach clear of the header. How: This wraps every filter row, the Show row, and the active create/view content below. */ }


				<div className={ cssModObj.pagFilDiv }>{ /* What: Page Filters Div Element. Why: The Group row, the Type row, and the Show row sit together as one filter block. How: This wraps the Group row, the Type row, and the Show row. */ }


					{ exiGroArr.length > 1 && ( // What: Group Row Check. Why: A single-group install has nothing to actually filter by. How: This renders the whole Group filter row only once more than one distinct group exists.


						<PifRaiCom
							ref={ groRaiRef }

							data-element-name-hook='groFilDiv'

							allPicArr={ staAppObj.pickers }
							entNamFun={ ( curGroStr ) => curGroStr } // What: Entry Name Function. Why: A group's pill is labelled with the group's own name. How: This returns the group unchanged.
							entStrArr={ exiGroArr }
							fieKeyStr='group'
							labTexStr='Group'
							selFilStr={ groFilStr }

							ariLabStr='Filter pickers by group'

							onAllFilFun={ () => cleFilFun( setGroFilStr ) }
							onSelFilFun={ setGroFilStr } // What: On Select Filter Function. Why: Tapping a group pill should narrow the Show row down to just that group. How: This writes the pressed group into groFilStr.
						/> // What: Picker-Filter Rail Component. Why: The Group label and its own pill rail filter the Show row by group. How: This renders the shared rail with an "All" pill and one pill per entry in exiGroArr. Its data-element-name-hook is read by the tours and help mode.


					) }



					{ exiModArr.length > 1 && ( // What: Type Row Check. Why: A single-mode install has nothing to actually filter by. How: This renders the whole Type filter row only once more than one distinct mode exists.


						<PifRaiCom
							ref={ typRaiRef }

							data-element-name-hook='typFilDiv'

							allPicArr={ staAppObj.pickers }
							entNamFun={ ( curModStr ) => SED_NAM_OBJ.MOD_DEF_OBJ[ curModStr ].labStr } // What: Entry Name Function. Why: Every type pill needs its mode's visible label. How: This reads the mode's label.
							entStrArr={ exiModArr }
							fieKeyStr='mode'
							labTexStr='Type'
							selFilStr={ typFilStr }

							ariLabStr='Filter pickers by type'

							onAllFilFun={ () => cleFilFun( setTypFilStr ) }
							onSelFilFun={ setTypFilStr } // What: On Select Filter Function. Why: Tapping a type pill should narrow the Show row down to just that mode. How: This writes the pressed mode into typFilStr.
						/> // What: Picker-Filter Rail Component. Why: The Type label and its own pill rail filter the Show row by type. How: This renders the shared rail with an "All" pill and one pill per entry in exiModArr. Its data-element-name-hook is read by the tours, help mode, and the test suites.


					) }



					<div className={ cssModObj.filRowDiv }>{ /* What: Filter Row Div Element. Why: The "Show" label sits above the per-picker tab rail. How: This wraps filLabSpa and the picTabDiv rail. */ }


						<span className={ cssModObj.filLabSpa }>Show</span>{ /* What: Filter Label Span Element. Why: The rail below needs a readable label. How: This renders the literal word "Show". */ }



						<div
							key={ groFilStr + '|' + typFilStr }
							ref={ tabRaiRef }

							className={ cssModObj.picTabDiv }

							data-element-name-hook='picTabDiv'
							data-rail-wheel-scroll // What: Rail Wheel Scroll Attribute. Why: A rail that scrolls sideways needs the shared wheel and focus scrolling to reach it. How: This presence-only attribute marks the scroller for the handlers that find it by the attribute.
						>{ /* What: Picker Tab Div Element. Why: The "Add New Picker" tab plus one tab per currently-visible picker need a horizontally-scrolling rail; re-keying by the two filters together replays each tab's own stagger-in animation whenever either filter changes. How: This wraps the "Add New Picker" tab and one tab per entry in sorPicArr. Its data-element-name-hook is read by the tours and help mode. */ }


							{ tutProBoo ? ( // What: Tutorials In Progress Check. Why: Distinct from disAddBoo below, this tooltip's wording ("until all tutorials are completed") would be misleading during a Replay of the Pickers page tour, which runs after the checklist finishes, when tutProBoo is always false, so that case still falls through to the plain disabled button with no tooltip. How: This renders a disabled, explanatory InfTipCom instead of the real button while the guided checklist is still in progress.


								<InfTipCom
									className={ cssModObj.picAddSpa }

									data-element-name-hook='picAddSpa'
									data-tab-select-active={ creOpeBoo || undefined } // What: Tab Select Active Attribute. Why: While the create form is open, its add tab reads as selected. How: This sets the presence-only attribute, which InfTipCom forwards to its trigger, while creOpeBoo is true.

									actNamStr='Add New Picker'
									labTexStr='This button is disabled until all tutorials are completed.'
								>{ /* What: Info Tip Component. Why: A disabled add tab still needs to explain why it can't be clicked yet. How: This wraps the same visible label the real tab uses. Its data-element-name-hook is read by the tours and help mode. */ }


									<AddLabCom />{ /* What: Add Label Component. Why: The add tab needs its plus glyph and visible label. How: This renders both. */ }


								</InfTipCom>


							) : ( // What: Add Button Branch. Why: Outside the guided checklist, the real working "Add New Picker" button belongs here instead. How: This renders the else branch, taken while tutProBoo is false.


								<button
									ref={ addButRef }

									className={ cssModObj.picAddBut }

									style={{ animationDelay : '0ms' }}

									data-element-name-hook='picAddBut'
									data-tab-select-active={ creOpeBoo || undefined } // What: Tab Select Active Attribute. Why: While the create form is open, its add tab reads as selected. How: This sets the presence-only attribute while creOpeBoo is true.

									disabled={ disAddBoo }
									type='button'

									onClick={ () => setCreOpeBoo( true ) }
								>{ /* What: Picker Add Button Element. Why: This is the real entry point into PicForCom's own create flow. How: This opens creOpeBoo, disabled only during the page tour's own intercepted step. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


									<AddLabCom />{ /* What: Add Label Component. Why: The add tab needs its plus glyph and visible label. How: This renders both. */ }


								</button>


							) }



							{ sorPicArr.map( ( curPicObj, picIndNum ) => ( // What: Picker Tab List Render. Why: Every currently-visible picker needs its own selectable tab, staggered in by its own position. How: This maps sorPicArr to one button per curPicObj.


								<button
									key={ curPicObj.id }

									className={ cssModObj.picTabBut }

									style={{ animationDelay : ( ( picIndNum + 1 ) * 40 ) + 'ms' }}

									data-element-name-hook='picTabBut'
									data-tab-select-active={ ( !creOpeBoo && curPicObj.id === actPicStr ) || undefined } // What: Tab Select Active Attribute. Why: The picker showing below reads as selected in the strip, unless the create form has taken over. How: This sets the presence-only attribute while this tab's picker is the active one and the form is closed.

									onClick={ () => { // What: On Click Function. Why: Tapping a picker's tab shows that picker. How: This closes the create form and selects the picker.


										setCreOpeBoo( false ); // What: Create Close Call. Why: Choosing a filter or picker closes the create form. How: This resets creOpeBoo to false.

										setActPicStr( curPicObj.id ); // What: Active Picker Set Call. Why: This tab's picker becomes the shown one. How: This writes curPicObj.id into actPicStr.


									} }
								>{ /* What: Picker Tab Button Element. Why: Tapping a picker's own tab should select it and close the create form. How: This writes curPicObj.id into actPicStr. Its data-element-name-hook is read by the tours, help mode, and this file's own focus handoff. */ }


									<span className={ cssModObj.tabNamSpa }>{ curPicObj.name }</span>{ /* What: Tab Name Span Element. Why: Every tab needs its own picker name. How: This renders curPicObj.name. */ }

									<span className={ cssModObj.tabModSpa }>{ SED_NAM_OBJ.MOD_DEF_OBJ[ curPicObj.mode ].labStr }</span>{ /* What: Tab Mode Span Element. Why: Every tab also names its picker's mode. How: This renders the mode's label. */ }


								</button>


							))}


						</div>


					</div>


				</div>



				<div
					key={ creOpeBoo ? '__new' : ( actPicStr || '__none' ) } // What: Fade Key. Why: Each distinct view needs its own mounted instance so the fade replays. How: This keys the wrapper '__new' while the create form is open, otherwise by the active picker's ID, or '__none' when nothing is selected.

					className={ cssModObj.picFadDiv }
				>{ /* What: Picker Fade Div Element. Why: Switching between create/view (or between two different pickers) should play a fade transition, and React needs a stable key to treat each as a distinct mounted instance. How: This wraps whichever of PicForCom/PicVieCom currently applies. */ }


					{ creOpeBoo ? ( // What: Create Open Check. Why: The body shows either the create form or the selected picker's view. How: This picks PicForCom while creOpeBoo is on, otherwise PicVieCom.


						<PicForCom
							conObjArr={ staAppObj.conditionals || [] } // What: Conditional Object Array. Why: The form always needs a list to read. How: This passes the saved conditionals, or an empty array when the state has none.
							exiGroArr={ exiGroArr }
							iniForObj={ touBusObj.prePayObj || empIniObj || null } // What: Initial Form Object. Why: The form opens with a tour's prefill first, else the empty-state card's, else none. How: This takes touBusObj.prePayObj, then empIniObj, then null.
							iniGroStr={ groFilStr === 'all' ? '' : groFilStr } // What: Initial Group String. Why: A new picker starts in the group being filtered on. How: This passes the group filter, or an empty string while it is 'all'.

							onCanForFun={ () => { // What: On Cancel Form Function. Why: Cancelling the create form must also drop any staged prefill. How: This clears the prefill, then runs canCreFun.


								setEmpIniObj( null ); // What: Empty Prefill Clear Call. Why: A cancelled form should not reopen with the old prefill. How: This resets empIniObj to null.

								canCreFun(); // What: Cancel Create Call. Why: The rest of the cancel teardown is shared. How: This calls canCreFun.


							} }
							onCrePicFun={ ( payForObj ) => { // What: On Create Picker Function. Why: A successful create must reconcile with whatever the guided-tour checklist expects, then land the user on the freshly-made picker. How: This tags a tour-created picker for later replay matching, then advances the selection once the created ID comes back.


								const newPicStr = actStoObj.addPicFun({ // What: New Picker String. Why: This is the actual created (or replayed-in-place) picker's own ID. How: This calls actions.addPicFun with the payload plus the tour-driven fields below.


									...payForObj, // What: Payload Spread. Why: Every field the form collected goes into the new picker. How: This spreads in payForObj.

									hidden : !!touBusObj.shoCheBoo, // What: Hidden. Why: A picker made while the tour checklist is up stays out of sight until the tour finishes. How: This is true while the bus shows the checklist. // What: Hidden Field Note. Why: While the mini-tour checklist is up, any picker created here (via a tutorial's own walkthrough or the user clicking this same real button) stays out of the real list until the closing Generate step. How: This is driven by touBusObj.shoCheBoo.

									...( touBusObj.prePayObj ? { createdFromSample : touBusObj.samIdeStr! } : {} ), // What: Sample Tag Spread. Why: A tour-prefilled picker records which sample it came from. How: This adds createdFromSample only while a prefill is active. // What: Non-Null Note. Why: A picker tour sets its prefill and its sample ID in the same bus write. How: The ! tells TypeScript samIdeStr is set whenever prePayObj is.
									...( touBusObj.exiIdeStr ? { replaceId : touBusObj.exiIdeStr } : {} )           // What: Replace ID Spread. Why: A tour replay updates its earlier picker in place instead of adding a duplicate. How: This adds replaceId only while the bus names an existing picker. // What: Replay Update Note. Why: A replay updates the same picker in place (via replaceId) instead of creating a duplicate, see store.ts's own addPicFun. How: This is gated on touBusObj.exiIdeStr, which names the earlier picker only while a replay runs.


								});


								setEmpIniObj( null ); // What: Empty Prefill Clear Call. Why: A consumed empty-state prefill must not linger for the next time this form opens. How: This resets empIniObj to null.

								annStaFun( 'Picker created.' ); // What: Picker Created Announce Call. Why: A screen-reader user needs to hear that the create worked, since the form is about to disappear. How: This announces a fixed confirmation.



								const finAniFun = () => { // What: Finish Animation Function. Why: scrFinFun runs the same final state change after its scroll glide or at once, so the change is written once. How: This closes the form and selects the freshly-created picker.


									setCreOpeBoo( false ); // What: Create Close Call. Why: A successful create closes the form. How: This resets creOpeBoo to false.

									setActPicStr( newPicStr ); // What: Active Picker Set Call. Why: The newly created picker becomes the shown one. How: This writes newPicStr into actPicStr.


									creFocRef.current = true; // What: Created Flag Set. Why: The focus effect should move focus only after a create. How: This sets the flag the effect reads when the form closes.


								};


								scrFinFun( finAniFun ); // What: Scroll Finish Call. Why: A successful create should scroll up first while the tall form is still mounted, then finish. How: This passes finAniFun to scrFinFun, which scrolls and finishes after the glide, or at once under reduced motion.


							} }
						/> // What: Picker Form Component. Why: Creating a picker uses the full two-step form. How: This is passed the prefill, the starting group, the existing groups and conditionals, and the create/cancel handlers.


					) : actPicObj ? ( // What: Picker View Check. Why: With the form closed, the selected picker's own view shows, when there is one. How: This renders PicVieCom only while actPicObj exists.


						<PicVieCom
							actStoObj={ actStoObj }
							aniStyStr={ aniStyStr }
							picDatObj={ actPicObj }
							staAppObj={ staAppObj }
						/> // What: Picker View Component. Why: This is the selected picker's own run stage and pool. How: This is passed the picker plus the shared state, actions, and animation style.


					) : null }


				</div>


			</div>


		</div>


	);


}

// #endregion TabPicCom

// #endregion Components



// #region Exports

export { TabPicCom }; // What: Named Export. Why: The Pickers tab is this file's one public binding. How: This exports TabPicCom by name; every other binding in this file is internal-only.

// #endregion Exports


