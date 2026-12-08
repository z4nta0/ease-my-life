


// #region Imports

import cssModObj from './conditionals-manager.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in conditionals-manager.module.css to its hashed module class.
import React     from 'react';                             // What: React. Why: Every component in this file is built directly on React's own APIs. How: This is used directly (React.useEffect, for one) instead of importing individual named hooks.


import { annStaFun    } from '../../ui/announce.ts';                // What: Announce Status Function. Why: A confirmed delete removes its row, which a screen reader user must still hear happened. How: This is called with a short confirmation once the delete is chosen.
import { ButBasCom    } from '../../ui/button.tsx';                 // What: Button Base Component. Why: ConEdiCom's own "Save"/"Cancel"/"Delete" footer needs consistently-styled buttons. How: This is rendered throughout ConEdiCom below.
import { CodConCom    } from '../../ui/conditional-controls.tsx';   // What: Conditional Control Component. Why: ConEdiCom reuses the exact same "type + settings" editor the Pickers create-flow uses, so both stay in sync. How: This is rendered directly inside ConEdiCom below.
import { ColDisCom    } from '../../ui/collapse.tsx';               // What: Collapse Disclosure Component. Why: Each conditional row opens and closes with the same collapse-height animation the app's other disclosures use. How: This wraps each row's editor body, driven by that row's open state.
import { colMapFun    } from '../../state/store.ts';                // What: Collapsed Map Function. Why: The saved section collapse state may be missing on an old save. How: This is called with the app state to read the collapse map, empty when there is none.
import { CON_NAM_OBJ  } from '../../core/conditionals.ts';          // What: Conditionals Namespace Object. Why: A conditional's sortable Odds falls back to the shared default odds. How: This reads CON_NAM_OBJ.DEF_ODD_NUM in conOddFun.
import { conDraFun    } from '../../ui/conditional-controls.tsx';   // What: Conditional Draft Function. Why: A brand-new conditional started from ConManCom needs the same sensible starting draft the Pickers create-flow uses. How: This is called once when the "Add a conditional" button is clicked.
import { durMilFun    } from '../../utils/rhythm.ts';               // What: Duration Millisecond Function. Why: Timers that wait on a CSS animation must end with it. How: This returns a duration step's length in milliseconds, matching the stylesheet's own --dur-* tokens.
import { firTarFun    } from '../../ui/focus-handoff.ts';           // What: First Target Function. Why: A removed row must name the next row's button, then the add button, as one lookup. How: This is called inside focNexFun.
import { IcoSvgCom    } from '../../ui/icon.tsx';                   // What: Icon SVG Component. Why: The chevrons and the add control need recognizable glyphs. How: This is rendered throughout ConManCom below.
import { InfTipCom    } from '../../ui/info-tip.tsx';               // What: Info Tip Component. Why: A disabled add control still needs to explain itself on demand. How: This wraps that control in ConManCom.
import { norConFun    } from '../../core/pickers.ts';               // What: Normalize Conditional Function. Why: A newly-typed conditional name needs the same tidy-casing rule pickers themselves already use. How: This is called on ConManCom's own in-progress draft name.
import { ONB_CHE_OBJ  } from '../../state/onboarding-checklist.ts'; // What: Onboarding Checklist Object. Why: Adding a conditional must stay disabled while the Welcome Tour's own checklist is still in progress. How: This is checked via tutProFun in ConManCom.
import { PIC_NAM_OBJ  } from '../../core/pickers.ts';               // What: Pickers Namespace Object. Why: A conditional's sortable Range falls back to the shared full-charge ceiling and default drift band. How: This reads PIC_NAM_OBJ.THR_VAL_NUM and DEF_EAS_OBJ in conRanFun.
import { ranIdeFun    } from '../../utils/random-id.ts';            // What: Random Identifier Function. Why: A brand-new conditional draft needs its own ID at once. How: This mints a 'cnd_' ID.
import { redMotFun    } from '../../utils/motion.ts';               // What: Reduced Motion Function. Why: A user who prefers reduced motion should see this section's row close, save, delete, and scroll steps happen at once. How: This is checked at the start of each of those steps in ConManCom.
import { SED_NAM_OBJ  } from '../../state/seed.ts';                 // What: Seed Namespace Object. Why: Each conditional mode's own label comes from this shared catalog. How: This is read (MOD_DEF_OBJ) in ConManCom for each row's type label.
import { sorEntFun    } from './list-sorting.ts';                   // What: Sort Entries Function. Why: The conditional list shares the app's own sort-key vocabulary. How: This is called once per comparison inside ConManCom's own sort.
import { SorSelCom    } from './sort-select.tsx';                   // What: Sort Select Component. Why: The conditional list needs the same sort control every other list uses. How: This is rendered in ConManCom's body with CIS_OPT_ARR as its options.
import { useEscCanFun } from '../../ui/escape-cancel.ts';           // What: Use Escape Cancel Function. Why: ConEdiCom's Escape key must cancel the current edit (or back out of a delete confirm) the same way every other editor in the app does. How: This is called once inside ConEdiCom.
import { useFocHanFun } from '../../ui/focus-handoff.ts';           // What: Use Focus Handoff Function. Why: A row's collapse button must hand focus on when it closes the row. How: This is called once inside ConManCom.
import { useLeaMouFun } from '../../ui/leave-mount.ts';             // What: Use Leave Mount Function. Why: The name error keeps its last message mounted while it fades out. How: This is called once in ConEdiCom to hold namErrStr through its leave.
import { useTrgMapFun } from '../../ui/focus-handoff.ts';           // What: Use Trigger Map Function. Why: Each row needs its opening button found again when it closes. How: This is called once inside ConManCom.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The component changes state through the store's actions. How: This types its actStoObj.
import type { ConRcdTyp } from '../../core/data-model.ts'; // What: Conditional Record Type. Why: The component edits conditionals and their drafts. How: This types them.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The component reads the current app state. How: This types its staAppObj.

// #endregion Imports



/**
 * conditionals-manager.tsx = Conditionals Manager
 *
 * @summary
 * The Data tab's own Conditionals section: ConManCom lists every conditional
 * as a collapsible, sortable row (CIS_OPT_ARR holds its sort options), and
 * ConEdiCom is the editor body rendered inside an open row, reusing the same
 * CodConCom editor the Pickers create-flow uses.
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

// #region CIS_OPT_ARR

/**
 * CIS_OPT_ARR = Conditional-Item-Sort Options Array
 *
 * @summary
 * Sort options for ConManCom's own conditional list, extrapolated from
 * SEC_SOR_ARR's own vocabulary but adapted to what a single conditional
 * actually has. Odds (not "Weight", despite the picker-item-sort analog
 * being called that) because a conditional's own `weight` field is
 * vestigial; its real weighted/dynamic trigger-likelihood knob is
 * `oddsPct`, which its own editor calls Odds (see conOddFun in
 * ConManCom and conditionals.ts' own truOddFun). Boost (dynamic only)
 * and Range (the ease band's soonest/shortest end) are each meaningful
 * for only some modes; on every other row they are irrelevant rather
 * than genuinely missing, so sorEntFun always sorts them to
 * the bottom regardless of direction instead of flipping to the top on
 * a "High to Low" sort the way a truly missing value would.
 *
 * Every entry below shares this exact shape, passed as SorSelCom's own
 * options prop from ConManCom's own sort bar; none of the 12 entries
 * repeat these same fields' own boilerplate comments (see the
 * "Repeated-shape object literals" comment exception in CLAUDE.md).
 * Each entry's own trailing comment instead just names which specific
 * sort option it represents.
 *
 * - `keyStr` (String): Key String is the sort key ConManCom compares
 *   against its own persisted iteSorStr and writes back on selection;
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

const CIS_OPT_ARR = [ // What: Conditional-Item-Sort Options Array. Why: ConManCom's own conditional list needs one sort entry per key a conditional actually supports. How: This is passed as SorSelCom's own options prop in ConManCom's own sort bar.


	{ keyStr : 'name-asc',    labStr : 'Name (A–Z)'          }, // What: Name Ascending Option. Why: This is the conditional list's own default sort. How: This orders conditionals by name, A to Z.
	{ keyStr : 'name-desc',   labStr : 'Name (Z–A)'          }, // What: Name Descending Option. Why: This is the reverse of the default sort. How: This orders conditionals by name, Z to A.
	{ keyStr : 'type-asc',    labStr : 'Type (A–Z)'          }, // What: Type Ascending Option. Why: Type is each conditional's own mode label. How: This orders conditionals by that label, A to Z.
	{ keyStr : 'type-desc',   labStr : 'Type (Z–A)'          }, // What: Type Descending Option. Why: This is the reverse of the type sort. How: This orders conditionals by mode label, Z to A.
	{ keyStr : 'odds-asc',    labStr : 'Odds (Low to High)'  }, // What: Odds Ascending Option. Why: Weighted and dynamic conditionals expose their real trigger likelihood as Odds. How: This orders them from lowest odds to highest, other modes last.
	{ keyStr : 'odds-desc',   labStr : 'Odds (High to Low)'  }, // What: Odds Descending Option. Why: This is the reverse of the odds sort. How: This orders them from highest odds to lowest, other modes still last.
	{ keyStr : 'boost-asc',   labStr : 'Boost (Low to High)' }, // What: Boost Ascending Option. Why: Only a dynamic conditional has a meaningful boost value. How: This orders dynamic conditionals from lowest boost to highest, other modes last.
	{ keyStr : 'boost-desc',  labStr : 'Boost (High to Low)' }, // What: Boost Descending Option. Why: This is the reverse of the boost sort. How: This orders dynamic conditionals from highest boost to lowest, other modes still last.
	{ keyStr : 'range-asc',   labStr : 'Range (Low to High)' }, // What: Range Ascending Option. Why: Only an ease-up or ease-down conditional has a meaningful soonest/shortest band. How: This orders ease conditionals from shortest range to longest, other modes last.
	{ keyStr : 'range-desc',  labStr : 'Range (High to Low)' }, // What: Range Descending Option. Why: This is the reverse of the range sort. How: This orders ease conditionals from longest range to shortest, other modes still last.
	{ keyStr : 'active-asc',  labStr : 'Active to Inactive'  }, // What: Active Ascending Option. Why: Every conditional has its own active/inactive state. How: This lists active conditionals before inactive ones.
	{ keyStr : 'active-desc', labStr : 'Inactive to Active'  }  // What: Active Descending Option. Why: This is the reverse of the active sort. How: This lists inactive conditionals before active ones.


];

// #endregion CIS_OPT_ARR

// #endregion Constants



// #region Components

type CecProTyp = { actStoObj : ActStoTyp, conDraObj : Partial< ConRcdTyp >, curConObj : ConRcdTyp, isaNewBoo : boolean, namErrStr : string | null, onCloEdiFun : () => void, onDelConFun : () => void, onDisDraFun : () => void, onSavNewFun? : () => void, setConDraObj : ( nexDraObj : Partial< ConRcdTyp > | null ) => void, tidNamStr : string }; // What: Conditional-Editor-Component Props Type. Why: A conditional row edits a draft of one conditional, new or existing, and hands every save, close, discard, and delete to its section. How: This types ConEdiCom's props.

// #region ConEdiCom

/**
 * ConEdiCom = Conditional Editor Component
 *
 * @summary
 * The editor body for one conditional, rendered inside ConManCom's own
 * collapsible row. The draft itself is owned by ConManCom (so the row
 * can host the inline name input the same way a picker item's own row
 * does); this component just renders CodConCom against it and
 * supplies "Save"/"Cancel"/"Delete". "Save" normalizes the name (Title Case
 * tidy) and is blocked on a collision, mirroring the Pickers
 * create-flow's own guard. "Cancel" discards a brand-new conditional or
 * simply closes an existing one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj    - Action Store Object: {@link useAppStaFun}
 * @param props.conDraObj    - Conditional Draft Object: {@link conDraObj}
 * @param props.curConObj    - Current Conditional Object: The conditional
 *                             record this row belongs to.
 * @param props.isaNewBoo    - Is-A New Boolean: {@link isaPenBoo}
 * @param props.namErrStr    - Name Error String: {@link namErrStr}
 * @param props.onCloEdiFun  - On Close Editor Function: {@link cloEdiFun}
 * @param props.onDelConFun  - On Delete Conditional Function: Deletes this
 *                             existing conditional.
 * @param props.onDisDraFun  - On Discard Draft Function: Discards a brand-new
 *                             conditional entirely.
 * @param props.onSavNewFun  - On Save New Function: Commits a brand-new
 *                             conditional, when set; undefined for an existing
 *                             one.
 * @param props.setConDraObj - Set Conditional Draft Object:
 *                             {@link setConDraObj}
 * @param props.tidNamStr    - Tidied Name String: {@link tidNamStr}
 *
 * @returns This conditional's own editor body: any name error, the shared
 *          CodConCom fields, and the footer.
 *
 * @example
 * ```tsx
 * ConEdiCom({ actStoObj, conDraObj, curConObj, ... }) // => <ConEdiCom />
 * ```
 *
*/

function ConEdiCom ( { actStoObj, conDraObj, curConObj, isaNewBoo, namErrStr, onCloEdiFun, onDelConFun, onDisDraFun, onSavNewFun, setConDraObj, tidNamStr } : CecProTyp ) : React.JSX.Element {


	const [ conDelBoo, setConDelBoo ] = React.useState( false ); // What: Confirm Delete Boolean And Setter. Why: Deleting an existing conditional needs an inline confirm step before it actually happens. How: This is flipped true by the "Delete" button and read below to swap in the confirm row.

	const conCanRef = React.useRef< HTMLButtonElement | null >( null ); // What: Confirm Cancel Reference. Why: Opening the delete confirm removes the focused "Delete" button, so focus needs the confirm's "Cancel" to land on. How: This is attached to the confirm's "Cancel" button below.
	const delButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Delete Button Reference. Why: Closing the delete confirm removes the focused "Cancel" button, so focus needs the footer's "Delete" to return to. How: This is attached to the footer's "Delete" button below.

	const reqFocFun = useFocHanFun(); // What: Request Focus Function. Why: A footer swap must name where focus goes before the focused button unmounts. How: This is called by each handler that swaps the footer, naming the button that takes its place.

	const namLeaObj = useLeaMouFun( namErrStr ); // What: Name Leave Object. Why: The name error must stay mounted through its fade out after the error clears. How: This keeps the last namErrStr in the paragraph until the leave animation ends, or null when none was shown.



	const savConFun = () => { // What: Save Conditional Function. Why: "Save" must normalize the name and route through whichever commit path applies (a brand-new conditional vs. an existing one). How: This blocks on a name error, delegates to onSavNewFun for a brand-new conditional, otherwise updates the existing one directly.


		if ( namErrStr ) return; // What: Name Error Guard. Why: An invalid or colliding name must never be committed. How: This bails out of "Save" entirely while namErrStr holds a message.



		annStaFun( 'Conditional saved.' ); // What: Conditional Saved Announce Call. Why: A screen-reader user needs to hear that the save worked, since the editor closes and nothing else changes at the focused button. How: This announces a fixed confirmation once the name passed its guard, ahead of either commit path below.



		if ( onSavNewFun ) { onSavNewFun(); return; } // What: New Save Guard. Why: A brand-new conditional's own commit (including its animated collapse+add) is owned by ConManCom, not this component. How: This delegates to onSavNewFun and returns early when it's set.



		actStoObj.updConFun( curConObj.id, { ...conDraObj, name : tidNamStr } ); // What: Update Conditional Call. Why: An existing conditional's edits only take effect once actually committed. How: This writes every draft field, with name replaced by its tidied form.

		onCloEdiFun(); // What: Close Call. Why: A successful save should also close this row. How: This calls onCloEdiFun after the update above.


	};



	const canConFun = () => { // What: Cancel Conditional Function. Why: Cancelling a brand-new conditional must discard it entirely, while cancelling an existing one just closes without saving. How: This calls onDisDraFun when isaNewBoo, otherwise onCloEdiFun.


		if ( isaNewBoo ) onDisDraFun(); // What: Discard Branch. Why: A brand-new, not-yet-saved conditional has nothing worth keeping, so cancelling it should discard it entirely. How: This calls onDisDraFun.

		else onCloEdiFun(); // What: Close Branch. Why: An existing conditional's edits should simply be dropped, leaving the saved version untouched. How: This calls onCloEdiFun.


	};



	useEscCanFun( true, () => { // What: Use Escape Cancel Function. Why: Escape should back out of the delete confirm if it's showing, otherwise cancel the edit itself. How: This is always active while this row is mounted.


		if ( conDelBoo ) { reqFocFun( delButRef ); setConDelBoo( false ); } // What: Close Confirm Branch. Why: While the delete confirm prompt is showing, Escape should just back out of it instead of cancelling the whole edit, and the focused confirm button goes with the prompt. How: This asks for focus on the footer's "Delete", then closes the confirm by setting conDelBoo false.

		else canConFun(); // What: Cancel Edit Branch. Why: With no confirm prompt up, Escape should cancel the edit like canConFun's own explicit "Cancel" button. How: This calls canConFun.


	} );



	return (


		<div
			className={ cssModObj.conEdiDiv }

			data-element-name-hook='conEdiDiv'
		>{ /* What: Conditional Editor Div Element. Why: This is ConEdiCom's own root element. How: This wraps the ediBodDiv div below. Its data-element-name-hook is read by help mode. */ }


			<div className={ cssModObj.ediBodDiv }>{ /* What: Editor Body Div Element. Why: The name error, the shared Controls fields, and the footer all belong in one grouped body. How: This wraps the 3 pieces below. */ }


				<p
					id={ `conNamErr--${ curConObj.id }` }

					className={ cssModObj.namErrPar }

					data-error-leave-active={ namLeaObj.cloBoo || undefined }

					role='alert'

					onAnimationEnd={ namLeaObj.onLeaEndFun }
				>{ namLeaObj.valAny }</p>{ /* What: Name Error Paragraph Element. Why: An invalid/colliding name needs an inline warning right above the fields, and an alert region has to be in the page, empty, from the first render to be announced when its message arrives. How: This renders the message from namLeaObj, which holds the last one through its fade out, and sits out of the layout while empty. The row's name input describes itself through it. */ }



				<CodConCom
					conDraObj={ conDraObj }
					hidNamBoo // What: Hide Name Boolean. Why: The row's own header already holds the live name input. How: This makes CodConCom omit its own name field.
					layVarStr='inline' // What: Layout Variant String. Why: The editor sits inside a row rather than on a card. How: This picks CodConCom's inline layout.

					onChange={ setConDraObj }
				/>{ /* What: Conditional Control Component. Why: Every non-name field (type + settings) is edited through the exact same control the Pickers create-flow uses. How: This is passed the current draft, committing every change back via setConDraObj. */ }



				<div
					className={ cssModObj.conFooDiv }

					data-element-name-hook='conFooDiv'
				>{ /* What: Conditional Footer Div Element. Why: "Delete"/"Cancel"/"Save" (or the delete confirm) needs its own bottom group. How: This renders whichever of the 2 footer states below matches conDelBoo. Its data-element-name-hook is read by help mode and the test suites. */ }


					{ conDelBoo ? ( // What: Confirm Delete Check. Why: "Delete" morphs the footer into an inline confirm before actually deleting. How: This renders the confirm row while conDelBoo is true.


						<div
							key='confirm' // What: Confirm Key. Why: Each footer state should replay the footer swap fade when it appears. How: A new key remounts the row when the footer changes state.

							className={ cssModObj.delConDiv }
						>{ /* What: Delete Confirm Div Element. Why: The confirm message and its own "Cancel"/"Delete" buttons need their own grouped row. How: This wraps the confirm message and the delActDiv row below. */ }


							<div className={ cssModObj.delMesDiv }>Delete the “{ curConObj.name }” conditional? Pickers using it will be detached. This can’t be undone.</div>{ /* What: Delete Message Div Element. Why: A destructive action needs an explicit, specific warning before it happens. How: This names the conditional and states that any picker using it will be detached. */ }



							<div className={ cssModObj.delActDiv }>{ /* What: Delete Actions Div Element. Why: The confirm's own "Cancel" and "Delete" buttons need their own row. How: This wraps both ButBasCom instances below. */ }


								<ButBasCom
									ref={ conCanRef }

									kinValStr='ghost'
									sizValStr='sm'

									onClick={ () => { reqFocFun( delButRef ); setConDelBoo( false ); } } // What: Close Confirm Click. Why: Backing out must leave focus on the footer's "Delete", where the person started. How: This asks for focus on delButRef, then closes the confirm.
								>Cancel</ButBasCom>{ /* What: Button Base Component. Why: Backing out of the confirm should not delete anything. How: This closes the confirm row. */ }



								<ButBasCom
									data-element-name-hook='delActBut'

									kinValStr='danger'
									sizValStr='sm'

									onClick={ () => onDelConFun() }
								>Delete</ButBasCom>{ /* What: Button Base Component. Why: This is the actual, final destructive action. How: This calls onDelConFun on click. Its data-element-name-hook is read by help mode. */ }


							</div>


						</div>


					) : ( // What: Plain Foot Branch. Why: With no delete confirmation pending, the normal "Delete"/"Cancel"/"Save" footer belongs here instead. How: This renders the else branch, taken while conDelBoo is false.


						<div
							key='foot' // What: Footer Key. Why: Each footer state should replay the footer swap fade when it appears. How: A new key remounts the row when the footer changes state.

							className={ cssModObj.fooRowDiv }
						>{ /* What: Footer Row Div Element. Why: "Delete" (left, existing conditionals only) and "Cancel"/"Save" (right) both belong in the same footer row. How: This conditionally renders the "Delete" ButBasCom, then the fooRigDiv div below. */ }


							{ !isaNewBoo && ( // What: Existing Conditional Check. Why: A brand-new conditional has nothing saved to delete. How: This renders the "Delete" button only while isaNewBoo is false.


								<ButBasCom
									ref={ delButRef }

									data-element-name-hook='delActBut'

									icoNamStr='traEle'
									kinValStr='danger'
									sizValStr='sm'

									onClick={ () => { reqFocFun( conCanRef ); setConDelBoo( true ); } } // What: Open Confirm Click. Why: The "Delete" button leaves the page when the confirm opens, so focus must move to the confirm's "Cancel". How: This asks for focus on conCanRef, then opens the confirm.
								>Delete</ButBasCom> // What: Button Base Component. Why: A brand-new, not-yet-saved conditional has nothing to delete yet. How: This opens the inline delete confirm, rendered only while isaNewBoo is false. Its data-element-name-hook is read by help mode.


							) }



							<div className={ cssModObj.fooRigDiv }>{ /* What: Footer Right Div Element. Why: "Cancel" and "Save" anchor to the footer's own right edge. How: This wraps both ButBasCom instances below. */ }


								<ButBasCom
									kinValStr='ghost'
									sizValStr='sm'

									onClick={ canConFun }
								>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This discards a brand-new conditional or closes an existing one's edits. How: This calls canConFun on click. */ }



								<ButBasCom
									disabled={ !!namErrStr }
									kinValStr='ghost'
									sizValStr='sm'

									onClick={ savConFun }
								>Save</ButBasCom>{ /* What: Button Base Component. Why: This commits the draft's own fields. How: This calls savConFun on click, disabled while namErrStr holds a message. */ }


							</div>


						</div>


					) }


				</div>


			</div>


		</div>


	);


}

// #endregion ConEdiCom



type CmcProTyp = { actStoObj : ActStoTyp, staAppObj : StaAppTyp }; // What: Conditionals-Manager-Component Props Type. Why: The Conditionals section reads the saved conditionals and changes them through the store. How: This types ConManCom's props.

// #region ConManCom

/**
 * ConManCom = Conditionals Manager Component
 *
 * @summary
 * Lists every conditional as a collapsible card whose body is ConEdiCom. Edits
 * stay in a draft until "Save" (updConFun) or the row's chevron keeps them. A
 * brand-new conditional is held locally (not written to the store) until
 * "Save", so a reload or tab-switch mid-create discards it, mirroring the
 * "nothing committed until Save" contract of TabDatCom's own new-picker draft
 * flow.
 * "Delete" detaches the conditional from any pickers that reference it, which
 * the store's delConFun handles.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj - Action Store Object: {@link useAppStaFun}
 * @param props.staAppObj - State App Object: {@link useAppStaFun}
 *
 * @returns The Conditionals section: its own header and, while it is
 *          expanded, its controls (the add control, for one), and every
 *          conditional's own collapsible row.
 *
 * @example
 * ```tsx
 * ConManCom({ actStoObj, staAppObj }) // => <ConManCom />
 * ```
 *
*/

function ConManCom ( { actStoObj, staAppObj } : CmcProTyp ) : React.JSX.Element {


	// #region List Data

	const conIteArr = staAppObj.conditionals || []; // What: Conditional Item Array. Why: Every render needs the current list of conditionals to display. How: This reads staAppObj.conditionals, falling back to an empty array.
	const allPicArr = staAppObj.pickers || [];      // What: All Picker Array. Why: The "N pickers" usage count per conditional needs every picker to check against. How: This reads staAppObj.pickers, falling back to an empty array.

	// #endregion List Data



	// #region Editor State

	const [ opeIdeStr, setOpeIdeStr ] = React.useState< string | null >( null );                                     // What: Open Identifier String And Setter. Why: Only one conditional's own row can be expanded for editing at a time. How: This holds whichever conditional's own ID is currently open, or null.
	const [ conDraObj, setConDraObj ] = React.useState< Partial< ConRcdTyp > | null >( null );                       // What: Conditional Draft Object And Setter. Why: The open row's own in-progress, not-yet-committed field values need somewhere to live. How: This is populated by opeEdiFun and cleared by cloEdiFun.
	const [ penConObj, setPenConObj ] = React.useState< ( Partial< ConRcdTyp > & { id : string } ) | null >( null ); // What: Pending Conditional Object And Setter. Why: A brand-new conditional is held locally, not written to the store, until "Save". How: This holds the brand-new conditional's own object while it's still unsaved.
	const [ cloIdeStr, setCloIdeStr ] = React.useState< string | null >( null );                                     // What: Closing Identifier String And Setter. Why: A deleted conditional's own row must finish its collapse-shut animation before actually being removed. How: This holds whichever conditional's own ID is currently mid-delete-animation.

	// #endregion Editor State



	// #region Section Collapse State

	const colMapObj = colMapFun( staAppObj );                  // What: Collapsed Map Object. Why: The section's own collapse state is persisted the same way every picker card's own Controls/Items disclosures are. How: This reads staAppObj.ui.controlsCollapsed, falling back to an empty object.
	const secOpeBoo = colMapObj[ '__conditionals' ] === false; // What: Section Open Boolean. Why: This section defaults collapsed (absent means collapsed), unlike its own nested disclosures. How: This is true only when the persisted entry is explicitly false.

	// #endregion Section Collapse State



	// #region Row Values And Sorting

	const picCouFun = ( conIdeStr : string ) => allPicArr.filter( ( picCurObj ) => picCurObj.conditionalId === conIdeStr && !picCurObj.hidden ).length; // What: Picker Count Function. Why: Every conditional's own row needs to show how many (non-hidden) pickers currently use it. How: This counts the non-hidden pickers whose own conditionalId matches conIdeStr.



	// #region conRanFun

	/**
	 * conRanFun = Conditional Range Function
	 *
	 * @summary
	 * Gives an ease-up or ease-down conditional's range in days, its threshold
	 * divided by its easeMax (each falling back to the shared default),
	 * rounded and never below 1, or null for every other mode so the Range
	 * sort can put it last.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param conCurObj - Conditional Current Object: The conditional to read.
	 *
	 * @returns The range in days, or null when the mode has none.
	 *
	 * @example
	 * ```ts
	 * conRanFun(conCurObj) // => 7
	 * ```
	 *
	*/

	const conRanFun = ( conCurObj : ConRcdTyp ) => ( conCurObj.mode === 'ease-up' || conCurObj.mode === 'ease-down' ) // What: Conditional Range Function. Why: Ease-mode conditionals expose a sortable Range value, the same soonest/latest-band math their own editor uses, collapsed to its near end. How: This computes it only for ease-up/ease-down, null otherwise.
		? Math.max( 1, Math.round( ( conCurObj.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM ) / ( conCurObj.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax ) ) ) // What: Ease Range Branch. Why: An ease-mode conditional's range is roughly how many days it takes to fully charge. How: This divides threshold by easeMax, never below 1.
		: null; // What: No Range Branch. Why: Every other mode has no range to sort by. How: This returns null.

	// #endregion conRanFun



	// #region conOddFun

	/**
	 * conOddFun = Conditional Odds Function
	 *
	 * @summary
	 * Gives a weighted or dynamic conditional's odds, falling back to the
	 * shared default odds, or null for every other mode so the Odds sort can
	 * put it last.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param conCurObj - Conditional Current Object: The conditional to read.
	 *
	 * @returns The odds, or null when the mode has none.
	 *
	 * @example
	 * ```ts
	 * conOddFun(conCurObj) // => 50
	 * ```
	 *
	*/

	const conOddFun = ( conCurObj : ConRcdTyp ) => ( conCurObj.mode === 'weighted' || conCurObj.mode === 'dynamic' ) ? ( conCurObj.oddsPct ?? CON_NAM_OBJ.DEF_ODD_NUM ) : null; // What: Conditional Odds Function. Why: Weighted/dynamic conditionals expose their real trigger-likelihood as Odds, not their own vestigial weight field. How: This reads conCurObj.oddsPct only for those 2 modes, null otherwise.

	// #endregion conOddFun



	// #region conBooFun

	/**
	 * conBooFun = Conditional Boost Function
	 *
	 * @summary
	 * Gives a dynamic conditional's boost value, 0 when it has none, or null
	 * for every other mode so the Boost sort can put it last.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param conCurObj - Conditional Current Object: The conditional to read.
	 *
	 * @returns The boost value, or null when the mode has none.
	 *
	 * @example
	 * ```ts
	 * conBooFun(conCurObj) // => 0
	 * ```
	 *
	*/

	const conBooFun = ( conCurObj : ConRcdTyp ) => ( conCurObj.mode === 'dynamic' ) ? ( conCurObj.value ?? 0 ) : null; // What: Conditional Boost Function. Why: Only a dynamic conditional has a meaningful boost value, the same value field ease modes reuse for charge. How: This reads conCurObj.value only for 'dynamic', null otherwise.

	// #endregion conBooFun



	const iteSorStr = staAppObj.ui?.dataSort?.conditionals || 'name-asc'; // What: Item Sort String. Why: This section's own list needs its own persisted sort choice. How: This reads staAppObj.ui.dataSort.conditionals, falling back to 'name-asc'.


	const sorConArr = [ ...conIteArr ].sort( ( conOneObj, conTwoObj ) => sorEntFun( // What: Sorted Conditional Array. Why: The rendered list needs to actually be in iteSorStr's own order. How: This builds a matching sort-entry shape for both sides and delegates the comparison to sorEntFun.


		{ // What: First Sort Entry Object. Why: sorEntFun compares 2 entries of one shared sortable shape. How: This maps the left-hand conditional onto that shape.


			actBoo : conOneObj.active !== false,                                                  // What: Active Boolean. Why: The Active sort needs each conditional's on/off state. How: This treats anything but an explicit false as active.
			booNum : conBooFun( conOneObj ),                                                      // What: Boost Number. Why: The Boost sort needs a dynamic conditional's boost value. How: This calls conBooFun.
			couNum : null,                                                                        // What: Count Number. Why: Conditionals have no item count to sort by. How: This is always null.
			groStr : null,                                                                        // What: Group String. Why: Conditionals have no group to sort by. How: This is always null.
			namStr : conOneObj.name,                                                              // What: Name String. Why: The Name sort needs each conditional's name. How: This reads the name directly.
			oddNum : conOddFun( conOneObj ),                                                      // What: Odds Number. Why: The Odds sort needs a weighted/dynamic conditional's odds. How: This calls conOddFun.
			ranNum : conRanFun( conOneObj ),                                                      // What: Range Number. Why: The Range sort needs an ease-mode conditional's range. How: This calls conRanFun.
			typStr : ( SED_NAM_OBJ.MOD_DEF_OBJ[ conOneObj.mode ] || {} ).labStr || conOneObj.mode // What: Type String. Why: The Type sort needs each conditional's mode label. How: This reads the mode's label, falling back to its raw ID.


		},

		{ // What: Second Sort Entry Object. Why: sorEntFun compares 2 entries of one shared sortable shape. How: This maps the right-hand conditional onto that shape.


			actBoo : conTwoObj.active !== false,                                                  // What: Active Boolean. Why: The Active sort needs each conditional's on/off state. How: This treats anything but an explicit false as active.
			booNum : conBooFun( conTwoObj ),                                                      // What: Boost Number. Why: The Boost sort needs a dynamic conditional's boost value. How: This calls conBooFun.
			couNum : null,                                                                        // What: Count Number. Why: Conditionals have no item count to sort by. How: This is always null.
			groStr : null,                                                                        // What: Group String. Why: Conditionals have no group to sort by. How: This is always null.
			namStr : conTwoObj.name,                                                              // What: Name String. Why: The Name sort needs each conditional's name. How: This reads the name directly.
			oddNum : conOddFun( conTwoObj ),                                                      // What: Odds Number. Why: The Odds sort needs a weighted/dynamic conditional's odds. How: This calls conOddFun.
			ranNum : conRanFun( conTwoObj ),                                                      // What: Range Number. Why: The Range sort needs an ease-mode conditional's range. How: This calls conRanFun.
			typStr : ( SED_NAM_OBJ.MOD_DEF_OBJ[ conTwoObj.mode ] || {} ).labStr || conTwoObj.mode // What: Type String. Why: The Type sort needs each conditional's mode label. How: This reads the mode's label, falling back to its raw ID.


		},

		iteSorStr // What: Item Sort String Argument. Why: sorEntFun needs to know which sort is active. How: This passes iteSorStr straight through.


	) );

	// #endregion Row Values And Sorting



	// #region Row Open And Close

	const opeEdiFun = ( conCurObj : ConRcdTyp ) => { // What: Open Editor Function. Why: Opening an existing conditional's row needs a fresh draft copy and no pending flag. How: This seeds conDraObj from conCurObj and opens its own row.


		setPenConObj( null ); // What: Pending Clear Call. Why: Opening an existing conditional abandons any pending new one. How: This resets penConObj to null.

		setConDraObj( { ...conCurObj } ); // What: Draft Seed Call. Why: The editor works on a copy so edits stay uncommitted until kept. How: This sets conDraObj to a shallow copy of conCurObj.

		setOpeIdeStr( conCurObj.id ); // What: Open Set Call. Why: The chosen row must expand. How: This sets opeIdeStr to conCurObj.id.


	};



	const cloEdiFun = () => { // What: Close Editor Function. Why: Closing a row (without any special animation) just clears every piece of open-row state. How: This clears penConObj, conDraObj, and opeIdeStr together.


		setPenConObj( null ); // What: Pending Clear Call. Why: A closed row has no pending new conditional. How: This resets penConObj to null.

		setConDraObj( null ); // What: Draft Clear Call. Why: A closed row has no editor draft. How: This resets conDraObj to null.

		setOpeIdeStr( null ); // What: Open Clear Call. Why: No row stays open. How: This resets opeIdeStr to null.


	};



	// #region cloAniFun

	/**
	 * cloAniFun = Close Animated Function
	 *
	 * @summary
	 * Cancels a brand-new conditional so its row visibly collapses before the
	 * draft is dropped: it closes the row at once, then clears the draft and
	 * pending state once the collapse animation has finished. Under reduced
	 * motion it clears everything immediately.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * cloAniFun() // => void
	 * ```
	 *
	*/

	const cloAniFun = () => { // What: Close Animated Function. Why: Cancelling a brand-new conditional should collapse its row first (so it visibly animates shut) before actually dropping it, rather than unmounting it instantly. How: This clears the row, draft, and pending state at once when motion is reduced, otherwise closes the row and defers the draft and pending drop by the p02 duration step.


		if ( redMotFun() ) { // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this happen instantly, not mid-animation. How: This clears every piece of state synchronously and returns early.


			setOpeIdeStr( null ); // What: Open Clear Call. Why: The row closes at once. How: This resets opeIdeStr to null.

			setConDraObj( null ); // What: Draft Clear Call. Why: The draft is dropped at once too. How: This resets conDraObj to null.

			setPenConObj( null ); // What: Pending Clear Call. Why: The pending new conditional is dropped at once too. How: This resets penConObj to null.



			return; // What: Early Return. Why: Nothing is left to animate. How: This skips the deferred drop below.


		}



		setOpeIdeStr( null ); // What: Row Collapse Call. Why: The editor itself must stay mounted (still holding conDraObj/penConObj) so its own ColDisCom can actually animate shut. How: This only closes the row's own open flag, not the draft/pending state yet.


		setTimeout( () => { // What: Deferred Drop Call. Why: The draft/pending state must survive until the collapse animation actually finishes. How: This clears both once the collapse's own p02 duration step has passed.


			setConDraObj( null ); // What: Draft Clear Call. Why: The draft only goes away once the collapse has finished. How: This resets conDraObj to null.

			setPenConObj( null ); // What: Pending Clear Call. Why: The pending new conditional goes away at the same moment. How: This resets penConObj to null.


		}, durMilFun( 'p02' ) ); // What: Collapse Animation Delay. Why: The draft must outlive the row's own collapse. How: This waits the same p02 duration step ColDisCom collapses over. // Duration Base Plus 2 ~= 277.0ms


	};

	// #endregion cloAniFun



	// #region delAniFun

	/**
	 * delAniFun = Delete Animated Function
	 *
	 * @summary
	 * Deletes an existing conditional after its row collapses: it marks the
	 * row as closing so the editor stays mounted through its own collapse,
	 * then removes the conditional from the store and clears every piece of
	 * open-row state once the collapse has finished. Under reduced motion it
	 * removes it immediately.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param conIdeStr - Conditional Identifier String: The ID of the
	 *                    conditional to delete.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * delAniFun(conIdeStr) // => void
	 * ```
	 *
	*/

	const delAniFun = ( conIdeStr : string ) => { // What: Delete Animated Function. Why: Deleting an existing conditional should collapse its card shut before actually removing it from the store. How: This runs the removal immediately when motion is reduced, otherwise defers it by the p02 duration step while the row plays its own collapse.


		const delFinFun = () => { // What: Delete Finish Function. Why: The actual removal and every piece of open/closing state need to clear together, whenever this finally runs. How: This is called either immediately or after the deferred timeout below.


			actStoObj.delConFun( conIdeStr ); // What: Remove Conditional Call. Why: This is the actual store removal. How: This calls delConFun with conIdeStr.

			setCloIdeStr( null ); // What: Closing Clear Call. Why: The closing animation is over. How: This resets cloIdeStr to null.

			setConDraObj( null ); // What: Draft Clear Call. Why: The removed conditional's draft is no longer needed. How: This resets conDraObj to null.

			setOpeIdeStr( null ); // What: Open Clear Call. Why: No row stays open after the removal. How: This resets opeIdeStr to null.


		};



		if ( redMotFun() ) { delFinFun(); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this happen instantly. How: This calls delFinFun synchronously and returns early.



		setCloIdeStr( conIdeStr ); // What: Closing ID Set. Why: The editor must stay mounted (via cloIdeStr) through its own collapse animation instead of unmounting immediately. How: This flags conIdeStr as the row currently mid-delete-animation.

		setOpeIdeStr( null ); // What: Row Collapse Call. Why: Collapsing the row's own open state is what actually triggers its ColDisCom to animate shut. How: This clears opeIdeStr.

		setTimeout( delFinFun, durMilFun( 'p02' ) ); // What: Deferred Removal Call. Why: The actual store removal must wait until the collapse animation finishes. How: This calls delFinFun after the collapse animation's own p02 duration step. // Duration Base Plus 2 ~= 277.0ms


	};

	// #endregion delAniFun



	// #region savAniFun

	/**
	 * savAniFun = Save Animated Function
	 *
	 * @summary
	 * Commits a brand-new conditional after its row collapses, so the row
	 * stays in place with the same ID and name rather than visibly jumping: it
	 * closes the row at once, then adds the conditional to the store under its
	 * tidied final name and clears the draft and pending state once the
	 * collapse has finished. Under reduced motion it commits immediately.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param finNamStr - Final Name String: {@link tidNamStr}
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * savAniFun(finNamStr) // => void
	 * ```
	 *
	*/

	const savAniFun = ( finNamStr : string ) => { // What: Save Animated Function. Why: Committing a brand-new conditional to the store should happen after the row's own collapse, so the row stays in place (same ID and name) rather than visibly jumping. How: This commits immediately when motion is reduced, otherwise defers the commit by the p02 duration step.


		const finDraObj = { ...conDraObj, name : finNamStr }; // What: Final Draft Object. Why: The committed conditional needs its own name replaced by the freshly-tidied final one. How: This spreads conDraObj with name overridden by finNamStr.


		const wriConFun = () => { // What: Write Conditional Function. Why: The actual store write and clearing the local-only draft/pending state need to happen together. How: This is called either immediately or after the deferred timeout below.


			actStoObj.addConFun( finDraObj ); // What: Add Conditional Call. Why: This is the actual store write of the new conditional. How: This calls addConFun with finDraObj.

			setConDraObj( null ); // What: Draft Clear Call. Why: The saved draft is no longer needed. How: This resets conDraObj to null.

			setPenConObj( null ); // What: Pending Clear Call. Why: The conditional is real now, not pending. How: This resets penConObj to null.


		};


		if ( redMotFun() ) { // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this happen instantly. How: This closes the row and commits synchronously, then returns early.


			setOpeIdeStr( null ); // What: Open Clear Call. Why: The row closes at once. How: This resets opeIdeStr to null.

			wriConFun(); // What: Write Conditional Call. Why: The commit happens at once too. How: This calls wriConFun synchronously.



			return; // What: Early Return. Why: Nothing is left to animate. How: This skips the deferred commit below.


		}



		setOpeIdeStr( null ); // What: Row Collapse Call. Why: Collapsing the row's own open state is what actually triggers its ColDisCom to animate shut before the commit below lands. How: This clears opeIdeStr.

		setTimeout( wriConFun, durMilFun( 'p02' ) ); // What: Deferred Commit Call. Why: The actual store write must wait until the collapse animation finishes. How: This calls wriConFun after the collapse animation's own p02 duration step. // Duration Base Plus 2 ~= 277.0ms


	};

	// #endregion savAniFun



	const tidNamStr = ( conDraObj && norConFun( conDraObj.name ) ) || ''; // What: Tidied Name String. Why: Every save/collision-check below needs the draft's own name already normalized to the app's tidy-casing rule. How: This calls norConFun on conDraObj.name when a draft exists, empty string otherwise.

	const namErrStr = conDraObj && !tidNamStr // What: Name Error String. Why: The open row's own editor needs a specific validation message whenever its name is empty or collides with another conditional. How: This checks emptiness first, then a case-insensitive collision against every other conditional, null when the name is valid.
		? 'Enter a name for this conditional.'                                            // What: Empty Name Message. Why: A blank name can't be saved. How: This asks for a name.
		: conDraObj && conIteArr.some( ( conCurObj ) => conCurObj.id !== opeIdeStr && ( conCurObj.name || '' ).toLowerCase() === tidNamStr.toLowerCase() ) // What: Duplicate Name Check. Why: A name matching another conditional (ignoring case) can't be saved either. How: This compares tidNamStr against every other conditional's name.
		? `A conditional named “${ tidNamStr }” already exists. Choose a different name.` // What: Duplicate Name Message. Why: The user needs to know why the name was rejected. How: This names the colliding value.
		: null;                                                                           // What: Valid Name Branch. Why: A unique, non-empty name has no error. How: This returns null.


	const keeCloFun = () => { // What: Keep Close Function. Why: The row's own collapse chevron is a deliberate close, not an accidental one; a plain cloEdiFun there would discard a brand-new conditional or revert an edited existing one back to its pre-edit values. How: This commits the current draft (new or existing) unless the name itself is invalid, in which case it falls back to a plain (discarding) close.


		if ( namErrStr ) { cloEdiFun(); return; } // What: Invalid Name Guard. Why: An empty or colliding name can't be committed at all. How: This falls back to a plain close when namErrStr holds a message.



		if ( penConObj ) { savAniFun( tidNamStr ); return; } // What: Pending Guard. Why: A brand-new conditional's own "keep" means actually saving it, the animated way. How: This delegates to savAniFun and returns early when penConObj is set.



		actStoObj.updConFun( opeIdeStr!, { ...conDraObj, name : tidNamStr } ); // What: Update Conditional Call. Why: An existing conditional's own "keep" means committing its edited fields. How: This writes every draft field, with name replaced by its tidied form. // What: Non-Null Note. Why: keeCloFun expects a row already open, so opeIdeStr is set when it runs. How: The ! tells TypeScript opeIdeStr is set here.

		cloEdiFun(); // What: Close Editor Call. Why: A successful keep should also close the row. How: This calls cloEdiFun after the update above.


	};

	// #endregion Row Open And Close



	// #region New Row Scroll

	const opeRowRef = React.useRef< HTMLDivElement | null >( null ); // What: Open Row Reference. Why: A brand-new conditional's own "Add a conditional" click needs a handle on the resulting row so it can be scrolled into view. How: This is attached to whichever row is currently open.


	React.useEffect( () => { // What: Scroll Into View Effect. Why: A freshly-created conditional's own form should scroll into view once its ColDisCom has actually finished opening. How: This waits the p02 duration step (matching the ColDisCom open animation) before scrolling, or scrolls instantly under reduced motion.


		const notOpeBoo = !opeIdeStr;         // What: Not Open Boolean. Why: No row is open, so there is nothing to scroll to. How: This negates opeIdeStr.
		const notPenBoo = !penConObj;         // What: Not Pending Boolean. Why: Only a brand-new pending row needs this scroll. How: This negates penConObj.
		const notRowBoo = !opeRowRef.current; // What: Not Row Boolean. Why: The row's node must be mounted before it can scroll. How: This negates opeRowRef.current.

		const skiScrBoo = notOpeBoo || notPenBoo || notRowBoo; // What: Skip Scroll Boolean. Why: Any one missing piece means this effect has nothing to do. How: This ORs the 3 checks above.


		if ( skiScrBoo ) return; // What: Not Applicable Guard. Why: Only a brand-new (pending), currently-open row with a mounted ref needs this scroll. How: This bails out whenever any of the 3 conditions isn't met.



		const rowCurEle = opeRowRef.current!; // What: Row Current Element. Why: The scroll call below needs a stable local reference to the live row node. How: This reads opeRowRef.current once and reuses it. // What: Non-Null Note. Why: The skip guard above already returned when the row wasn't mounted. How: The ! tells TypeScript the row is set here.



		if ( redMotFun() ) { rowCurEle.scrollIntoView( { behavior : 'auto', block : 'nearest' } ); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this scroll happen instantly, not after a delay. How: This scrolls immediately and returns early.



		const scrTimNum = setTimeout( () => rowCurEle.scrollIntoView( { behavior : 'smooth', block : 'nearest' } ), durMilFun( 'p02' ) ); // What: Scroll Timeout Number. Why: The ColDisCom open animation needs to finish growing the editor before the scroll starts, or it would scroll to the wrong final position. How: This schedules the smooth scroll after that animation's own p02 duration step. // Duration Base Plus 2 ~= 277.0ms



		return () => clearTimeout( scrTimNum ); // What: Effect Cleanup Return. Why: A stale scroll must not fire after this effect re-runs (e.g. a different row opens) or the component unmounts. How: This cancels scrTimNum.


	}, [ opeIdeStr, penConObj ] ); // What: Effect Dependency Array. Why: This scroll only ever needs to reconsider itself when which row is open, or whether it's a pending new one, actually changes. How: opeIdeStr and penConObj are set together when a new conditional opens, and a re-run after penConObj clears returns at the guard.

	// #endregion New Row Scroll



	// #region Focus Handoff

	const focInpRef = React.useRef< HTMLInputElement | null >( null ); // What: Focused Input Reference. Why: The name input focuses itself via a ref callback (below, inline) instead of the plain autoFocus attribute, so it can pass preventScroll and avoid fighting the deliberate smooth scroll above. How: This is guarded by node identity so a later re-render of the same input doesn't refocus it repeatedly.
	const reqFocFun = useFocHanFun();                                  // What: Request Focus Function. Why: The open row's collapse chevron is replaced by the closed row's button, and focus must land on it. How: This is called by the chevron's click handler, naming the control that takes its place.
	const trgMapObj = useTrgMapFun();                                  // What: Trigger Map Object. Why: Each row hands focus back to the button that opened it when it closes. How: This keeps those buttons by conditional ID for the row disclosures' own lookups.



	// #region focNexFun

	/**
	 * focNexFun = Focus Next Function
	 *
	 * @summary
	 * Asks the focus handoff to land on the row after a conditional that is
	 * about to be removed, or on the "Add a conditional" button when it is the
	 * last row, so focus never falls to the page when the removed row's own
	 * button goes.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param conIdeStr - Conditional Identifier String: The ID of the
	 *                    conditional about to be removed.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * focNexFun(conIdeStr) // => void
	 * ```
	 *
	*/

	const focNexFun = ( conIdeStr : string ) => { // What: Focus Next Function. Why: See the doc comment just above. How: This looks up the sorted row after conIdeStr and asks for focus on its closed-row button, falling back to the add button.


		const nexIdeStr = sorConArr[ sorConArr.findIndex( ( conCurObj ) => conCurObj.id === conIdeStr ) + 1 ]?.id; // What: Next Identifier String. Why: Focus should land on the row that takes this one's place. How: This reads the ID of the sorted row after conIdeStr, undefined for the last row.


		reqFocFun( firTarFun( trgMapObj.getFun( nexIdeStr ?? '' ), trgMapObj.getFun( 'add' ) ) ); // What: Focus Request Call. Why: Focus would fall to the page once the removed row's button unmounts. How: This asks for the next row's button, else the "Add a conditional" button.


	};

	// #endregion focNexFun

	// #endregion Focus Handoff



	return (


		<section
			className={ cssModObj.datCatSec }

			data-element-name-hook='datCatSec conCatSec'
		>{ /* What: Data Category Section Element. Why: This is ConManCom's own root element, matching every other Data tab category's own outer landmark. How: This renders the header, then the ColDisCom-wrapped body below. Its data-element-name-hook is read by the tours, help mode, the removal animation code, and the test suites. */ }


			<header
				className={ cssModObj.catHeaHed }

				data-element-name-hook='catHeaHed'
			>{ /* What: Category Header Header Element. Why: Every section shares the same header shape (chevron + name + count). How: This wraps the collapse-toggle button below. Its data-element-name-hook is read by help mode. */ }


				<button
					className={ cssModObj.catHeaBut }

					data-element-name-hook='catHeaBut'

					type='button'

					aria-expanded={ secOpeBoo }

					onClick={ () => actStoObj.togColFun( '__conditionals', true ) }
				>{ /* What: Category Header Button Element. Why: This is the actual clickable control for expanding/collapsing the whole section. How: This toggles the section's own persisted collapse state, defaulting collapsed. Its data-element-name-hook is read by the tours and the test suites. */ }


					<span
						className={ cssModObj.chvDisSpa }

						data-chevron-open-active={ secOpeBoo || undefined } // What: Chevron Open Active Attribute. Why: An open disclosure points its chevron down. How: This sets the presence-only attribute while secOpeBoo is true.
					>{ /* What: Chevron Disclosure Span Element. Why: The section's own open/closed state needs a visible directional indicator. How: This rotates via data-chevron-open-active and renders the shared chevron icon. */ }


						<IcoSvgCom
							icoNamStr='chvEle'
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
						/>{ /* What: Icon SVG Component. Why: The chevron span needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at a fixed size. */ }


					</span>



					<span className={ cssModObj.catMaiSpa }>{ /* What: Category Main Span Element. Why: The section's own name and live count belong together. How: This wraps the h2 and the count span below. */ }


						<h2 className={ cssModObj.catNamHea }>Conditionals</h2>{ /* What: Category Name Heading Element. Why: Every section needs its own visible name. How: This renders the literal text "Conditionals". */ }

						<span className={ cssModObj.catCouSpa }>{ /* What: Category Count Span Element. Why: The active/total count needs 3 separate elements (see conditionals-manager.module.css) rather than one text run. How: This wraps the active count, the "of" separator, and the total count below. */ }


							<span>{ conIteArr.filter( ( conCurObj ) => conCurObj.active !== false ).length }</span>{ /* What: Active Count Span Element. Why: The active conditional count needs its own element. How: This counts every conditional whose own active field isn't explicitly false. */ }

							<span>of</span>{ /* What: Count Of Span Element. Why: The separator between the active and total counts needs its own element. How: This renders the literal text "of". */ }

							<span>{ conIteArr.length }</span>{ /* What: Total Count Span Element. Why: The total conditional count needs its own element. How: This renders conIteArr's own length. */ }


						</span>


					</span>


				</button>


			</header>



			<ColDisCom open={ secOpeBoo }>{ /* What: Collapse Disclosure Component. Why: The whole section's own body only needs to exist while it's actually expanded. How: This opens only while secOpeBoo is true. */ }


				<div
					className={ cssModObj.catBodDiv }

					data-element-name-hook='catBodDiv'
				>{ /* What: Category Body Div Element. Why: The add control, the empty-state message, the sort control, and every conditional row all belong in one body. How: This wraps every piece below. Its data-element-name-hook is read by the tours and help mode. */ }


					{ ONB_CHE_OBJ.tutProFun( staAppObj ) ? ( // What: Tutorials In Progress Check. Why: The add control must stay disabled (with an explanatory tip) while the Welcome Tour's own checklist is still in progress. How: This renders a disabled InfTipCom-wrapped control in that state, otherwise the real button.


						<InfTipCom
							className={ cssModObj.rowAddSpa }

							data-element-name-hook='rowAddSpa'

							actNamStr='Add a conditional'
							labTexStr='This button is disabled until all tutorials are completed.'
						>{ /* What: Row Add Span Info Tip Component. Why: A disabled control still needs to explain why it can't be clicked yet. How: This wraps the same visible label/icon the real button uses. Its data-element-name-hook is read by help mode. */ }


							<IcoSvgCom
								icoNamStr='pluEle'
								sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
							/>{ /* What: Icon SVG Component. Why: The disabled add control still needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } Add a conditional


						</InfTipCom>


					) : ( // What: Add Button Branch. Why: Outside the guided checklist, the real working Add control belongs here instead. How: This renders the else branch, taken while the checklist isn't in progress.


						<button
							ref={ trgMapObj.setFun( 'add' ) }

							className={ cssModObj.rowAddBut }

							data-element-name-hook='rowAddBut'

							onClick={ () => { // What: On Click Handler. Why: Adding a conditional starts a local-only draft that nothing else sees until "Save". How: This builds a draft with a fresh ID, then holds it as pending, as the editor draft, and as the open row.


								if ( penConObj ) return; // What: One Draft Guard. Why: Only one brand-new conditional can be in progress at a time. How: This bails out of the click entirely while penConObj already holds one.



								// #region Draft Build

								const basDraObj = conDraFun( '', conIteArr.map( ( conCurObj ) => conCurObj.name ) ); // What: Base Draft Object. Why: A brand-new conditional needs a sensible starting draft, with a name that won't collide with any existing one. How: This calls the shared conDraFun helper.
								const nexIdeStr = ranIdeFun( 'cnd_' );                                               // What: Next Identifier String. Why: The brand-new draft needs its own ID immediately, even before it's ever written to the store. How: This generates a short random ID with a 'cnd_' prefix.
								const nexDraObj = { ...basDraObj, id : nexIdeStr };                                  // What: Next Draft Object. Why: The draft object itself needs to carry its own freshly-generated ID. How: This spreads basDraObj with ID set to nexIdeStr.

								// #endregion Draft Build



								// #region Draft State Staging

								setPenConObj( nexDraObj ); // What: Pending Set Call. Why: This is held locally, not written to the store, until "Save". How: This sets penConObj to nexDraObj.

								setConDraObj( nexDraObj ); // What: Draft Set Call. Why: The editor below needs the same object as its own in-progress draft. How: This sets conDraObj to the same nexDraObj.

								setOpeIdeStr( nexIdeStr ); // What: Open Set Call. Why: The brand-new row must open immediately so its own editor is visible. How: This sets opeIdeStr to nexIdeStr.

								// #endregion Draft State Staging


							} }
						>{ /* What: Row Add Button Element. Why: This starts a brand-new conditional from the Conditionals section. How: This seeds a fresh local-only draft and opens its own row. Its data-element-name-hook is read by help mode and the test suites. */ }


							<IcoSvgCom
								className={ cssModObj.rowAddSvg }

								icoNamStr='pluEle'
								sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
							/>{ /* What: Icon SVG Component. Why: The add control needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } Add a conditional


						</button>


					) }



					{ !conIteArr.length && !penConObj && ( // What: Empty State Check. Why: A genuinely empty list needs its own explanatory message instead of an empty body. How: This renders only while there are no conditionals at all and none is currently being created.


						<p className={ cssModObj.lisEmpPar }>No conditionals yet. Add one here, then attach it to any picker.</p> // What: List Empty Paragraph Element. Why: A genuinely empty list needs its own explanatory message. How: This renders a fixed message.


					) }



					{ conIteArr.length > 1 && ( // What: Multiple Conditionals Check. Why: A sort control is only useful once there's more than one conditional to sort. How: This renders SorSelCom only while conIteArr has 2 or more entries.


						<SorSelCom
							labTexStr='Sort'
							optLisArr={ CIS_OPT_ARR }
							selIdeStr='conSorSel'
							value={ iteSorStr }

							onChange={ ( keyValStr ) => actStoObj.setSorFun( 'conditionals', keyValStr ) }
						/> // What: Sort Select Component. Why: This is the actual control for reordering the conditional list. How: This commits the chosen key as this section's own persisted conditionals sort.


					) }



					{ ( penConObj ? [ penConObj as ConRcdTyp, ...sorConArr ] : sorConArr ).map( ( conCurObj ) => { // What: Conditional Row Map. Why: A brand-new pending conditional renders first, ahead of every sorted existing one. How: This maps the combined list to one collapsible row each. // What: Type Assertion Note. Why: A pending draft holds only the fields conDraFun gives a new conditional, but it renders through the same row as a saved one until "Save" fills in the rest. How: The as ConRcdTyp lets it share that row.


						const isaPenBoo = !!penConObj && conCurObj.id === penConObj.id; // What: Is-A Pending Boolean. Why: The pending row needs slightly different editor treatment (isaNewBoo) than an existing one. How: This is true only for the one row matching penConObj's own ID.
						const isaOpeBoo = opeIdeStr === conCurObj.id;                   // What: Is-An Open Boolean. Why: Every row needs to know whether it specifically is the currently-open one. How: This compares conCurObj.id against opeIdeStr.
						const picCouNum = picCouFun( conCurObj.id );                    // What: Picker Count Number. Why: Every row's own closed-state summary shows how many pickers currently use it. How: This calls picCouFun for conCurObj.id.



						return (


							<div
								key={ conCurObj.id }
								ref={ isaOpeBoo ? opeRowRef : undefined } // What: Open Row Reference. Why: Only the open row needs scrolling into view. How: This attaches opeRowRef only while isaOpeBoo is true.

								className={ cssModObj.lisIteDiv }

								data-element-name-hook='lisIteDiv'
								data-row-edit-active={ isaOpeBoo || undefined } // What: Row Edit Active Attribute. Why: An open row's header stops reacting like a button and its chevron turns the accent color. How: This sets the presence-only attribute while isaOpeBoo is true.
							>{ /* What: List Item Div Element. Why: Every conditional needs its own collapsible row wrapper. How: This marks itself with data-row-edit-active while isaOpeBoo is true, and captures opeRowRef only while it's the open row. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


								{ isaOpeBoo && conDraObj ? ( // What: Editing Check. Why: The open row swaps its own header for a live name input, since a real button can't legally contain that input (interactive-in-interactive) and would otherwise lose its own accessible name. How: This renders the editing header while isaOpeBoo is true and a draft exists, otherwise the normal clickable row.


									<div
										className={ cssModObj.lisRowDiv }

										data-element-name-hook='lisRowDiv'
									>{ /* What: List Row Div Element. Why: The name input and its own chevron button need their own row. How: This wraps the rowMaiSpa span and the chevron button below. Its data-element-name-hook is read by the tours and help mode. */ }


										<span className={ cssModObj.rowMaiSpa }>{ /* What: Row Main Span Element. Why: The name input needs its own wrapper matching the closed row's own layout. How: This wraps the input below. */ }


											<input
												ref={ ( inpCurEle ) => { // What: Focus Reference Callback. Why: The input should focus once when it mounts, without the page jumping. How: This focuses a newly attached input with preventScroll and remembers it in focInpRef so re-renders don't refocus it.


													if ( inpCurEle && focInpRef.current !== inpCurEle ) { // What: New Input Guard. Why: Only a freshly attached input should take focus. How: This skips null detaches and the input already focused before.


														inpCurEle.focus( { preventScroll : true } ); // What: Focus Call. Why: The user can type the name right away. How: This focuses inpCurEle without scrolling the page.


														if ( isaPenBoo ) inpCurEle.select(); // What: New Conditional Select Check. Why: A brand-new conditional opens with a default name that typing should replace outright, while an existing one's name is edited in place. How: This selects the whole name only for the pending new conditional.



														focInpRef.current = inpCurEle; // What: Focused Input Record. Why: A later re-render must not steal focus back. How: This stores inpCurEle in focInpRef.


													}


												} }

												className={ cssModObj.rowNamInp }

												data-element-name-hook='rowNamInp'

												maxLength={ 40 }
												placeholder='Skip on rainy days'
												type='text'
												value={ conDraObj.name }

												aria-describedby={ `conNamErr--${ conCurObj.id }` }
												aria-invalid={ !!namErrStr }
												aria-label='Conditional name'

												onBlur={ () => { if ( tidNamStr ) setConDraObj( { ...conDraObj, name : tidNamStr } ); } } // What: On Blur Function. Why: The typed name should settle into its tidy casing once the person leaves the field. How: This replaces the draft name with tidNamStr only when tidNamStr is not empty.
												onChange={ ( chaEveObj ) => setConDraObj( { ...conDraObj, name : chaEveObj.target.value } ) }
												onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) keyEveObj.currentTarget.blur(); } } // What: On Key Down Function. Why: Enter should finish the name edit the way leaving the field does. How: This blurs the input only when the key is Enter.
											/>{ /* What: Row Name Input Element. Why: A conditional's own name is edited live, right in the row header. How: This writes every keystroke into the draft, and tidies the name on blur. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


										</span>



										<button
											className={ cssModObj.rowChvBut }

											type='button'

											aria-label='Collapse'

											onClick={ () => { reqFocFun( trgMapObj.getFun( conCurObj.id ) ); keeCloFun(); } } // What: Collapse Click. Why: The chevron button is replaced by the closed row's button, so focus must move there instead of falling to the page. How: This asks for focus on that row button, then keeps and closes the row.
										>{ /* What: Row Chevron Button Element. Why: The chevron is its own real button (not a decoration) since the row itself can no longer be one while editing. How: This calls keeCloFun, which commits the draft unless its name is invalid. */ }


											<span
												className={ cssModObj.chvDisSpa }

												data-chevron-open-active // What: Chevron Open Active Attribute. Why: This chevron only renders on an open row, so it always points down. How: This sets the presence-only attribute unconditionally.
											>{ /* What: Chevron Disclosure Span Element. Why: The disclosure's own open/closed state needs a visible directional indicator. How: This wraps the chevron icon, rotated via its own data-chevron-open-active. */ }


												<IcoSvgCom
													icoNamStr='chvEle'
													sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
												/>{ /* What: Icon SVG Component. Why: The chevron span needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at a fixed size. */ }


											</span>


										</button>


									</div>


								) : ( // What: Normal Row Branch. Why: A closed row just needs the plain clickable header instead. How: This renders the else branch, taken while isaOpeBoo is false or conDraObj is missing.


									<button
										ref={ trgMapObj.setFun( conCurObj.id ) }

										className={ cssModObj.lisRowBut }

										data-element-name-hook='lisRowBut'

										type='button'

										aria-expanded={ isaOpeBoo }

										onClick={ () => { // What: On Click Handler. Why: A row click toggles its own editor open or closed. How: This calls cloEdiFun when the row is open, otherwise opeEdiFun.


											if ( isaOpeBoo ) cloEdiFun(); // What: Close Branch. Why: An already-open row's own click should collapse it back down. How: This calls cloEdiFun.

											else opeEdiFun( conCurObj ); // What: Open Branch. Why: A closed row's own click should expand its editor. How: This calls opeEdiFun with conCurObj.


										} }
									>{ /* What: List Row Button Element. Why: A closed row is a plain clickable control that opens (or closes) its own editor. How: This toggles between opeEdiFun and cloEdiFun based on isaOpeBoo. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


										<span className={ cssModObj.rowMaiSpa }>{ /* What: Row Main Span Element. Why: The name and its own summary line belong together. How: This wraps the name and summary spans below. */ }


											<span
												className={ cssModObj.rowNamSpa }

												data-element-name-hook='rowNamSpa'
											>{ conCurObj.name }</span>{ /* What: Row Name Span Element. Why: Every row needs its own visible name. How: This renders conCurObj's own name. Its data-element-name-hook is read by help mode. */ }

											<span className={ cssModObj.rowSumSpa }>{ /* What: Row Summary Span Element. Why: The closed row's own summary needs mode, usage count, and active state in one line. How: This joins the mode label, the picker count, and an inactive suffix when applicable. */ }
												{ ( SED_NAM_OBJ.MOD_DEF_OBJ[ conCurObj.mode ] || {} ).labStr || conCurObj.mode }{ /* What: Mode Label Expression. Why: The summary leads with the conditional's mode. How: This renders the mode's label, falling back to its raw ID. */ }
												{ ' ' }<span aria-hidden='true'>·</span>{ ' ' }{ picCouNum } { picCouNum === 1 ? 'picker' : 'pickers' }{ /* What: Usage Count Expression. Why: The summary says how many pickers use this conditional, behind a dot the row button's name leaves out. How: This renders a hidden dot and picCouNum with a singular or plural noun. */ }
												{ conCurObj.active === false ? <>{ ' ' }<span aria-hidden='true'>·</span> inactive</> : '' }{ /* What: Inactive Flag Expression. Why: An inactive conditional says so in its summary, behind a dot the row button's name leaves out. How: This appends a hidden dot and "inactive" only when active is false. */ }
											</span>


										</span>



										<span className={ cssModObj.rowChvSpa }>{ /* What: Row Chevron Span Element. Why: The row's chevron needs its own fixed-width slot at the row's end. How: This wraps the rotating chevron span. */ }


											<span
												className={ cssModObj.chvDisSpa }

												data-chevron-open-active={ isaOpeBoo || undefined } // What: Chevron Open Active Attribute. Why: An open disclosure points its chevron down. How: This sets the presence-only attribute while isaOpeBoo is true.
											>{ /* What: Chevron Disclosure Span Element. Why: The closed row's own open/closed state needs a visible directional indicator. How: This rotates via data-chevron-open-active and renders the shared chevron icon. */ }


												<IcoSvgCom
													icoNamStr='chvEle'
													sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
												/>{ /* What: Icon SVG Component. Why: The chevron span needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at a fixed size. */ }


											</span>


										</span>


									</button>


								) }



								<ColDisCom
									open={ isaOpeBoo }
									trgEleFun={ trgMapObj.getFun( conCurObj.id ) }
								>{ /* What: Collapse Disclosure Component. Why: This row's own editor only needs to exist while it's actually open (or animating shut). How: This opens only while isaOpeBoo is true. */ }


									{ conDraObj && ( isaOpeBoo || isaPenBoo || cloIdeStr === conCurObj.id ) && ( // What: Editor Mount Check. Why: The editor must also stay mounted while pending or mid-delete-animation, not only while strictly open. How: This renders ConEdiCom only while a draft exists and one of the 3 conditions holds.


										<ConEdiCom
											actStoObj={ actStoObj }
											conDraObj={ conDraObj }
											curConObj={ conCurObj }
											isaNewBoo={ isaPenBoo }
											namErrStr={ namErrStr }
											setConDraObj={ setConDraObj }
											tidNamStr={ tidNamStr }

											onCloEdiFun={ cloEdiFun }
											onDelConFun={ () => { // What: On Delete Conditional Function. Why: A confirmed delete removes the focused "Delete" along with the row. How: This asks for focus on the next row's button, then starts the animated delete.


												focNexFun( conCurObj.id ); // What: Focus Next Call. Why: Focus would fall to the page once the row goes. How: This asks for focus on the next row's button, else the add button.

												annStaFun( 'Conditional deleted.' ); // What: Conditional Deleted Announce Call. Why: A screen-reader user needs to hear that the delete worked, since the row goes away. How: This announces a fixed confirmation.

												delAniFun( conCurObj.id ); // What: Animated Delete Call. Why: The row collapses before the conditional is removed. How: This calls delAniFun with this row's ID.


											} }
											onDisDraFun={ isaPenBoo ? ( () => { // What: On Discard Draft Function. Why: A cancelled new conditional's row goes away, and the focused "Cancel" goes with it. How: This asks for focus on the "Add a conditional" button that opened it, then starts the animated close.


												reqFocFun( trgMapObj.getFun( 'add' ) ); // What: Focus Request Call. Why: Focus would fall to the page once the discarded row goes. How: This asks for focus on the add button.

												cloAniFun(); // What: Animated Close Call. Why: The row collapses before the draft is dropped. How: This calls cloAniFun.


											} ) : ( () => { // What: On Discard Draft Function. Why: A pending row discards with its collapse animation, while any other row just closes and removes the conditional. How: This passes cloAniFun for a pending row, otherwise an arrow that closes the editor and deletes by ID.


												const rmvIdeStr = conCurObj.id; // What: Remove Identifier String. Why: The removal below needs a stable copy of this row's ID. How: This reads conCurObj.id once.


												focNexFun( rmvIdeStr ); // What: Focus Next Call. Why: Focus would fall to the page once the row goes. How: This asks for focus on the next row's button, else the add button.

												cloEdiFun(); // What: Close Editor Call. Why: The row closes before its conditional goes away. How: This calls cloEdiFun.

												actStoObj.delConFun( rmvIdeStr ); // What: Remove Conditional Call. Why: This is the actual store removal. How: This calls delConFun with rmvIdeStr.


											} ) }
											onSavNewFun={ isaPenBoo ? ( () => savAniFun( tidNamStr ) ) : undefined } // What: On Save New Function. Why: Only a brand-new row commits through the animated save. How: This passes an arrow calling savAniFun with tidNamStr for the pending row, otherwise undefined.
										/> // What: Conditional Editor Component. Why: This is the actual editor body for this one conditional. How: This is passed the live conditional, its draft, and every handler this row needs.


									) }


								</ColDisCom>


							</div>


						);


					})}


				</div>


			</ColDisCom>


		</section>


	);


}

// #endregion ConManCom

// #endregion Components



// #region Exports

export { ConManCom }; // What: Named Export. Why: The Conditionals section is this file's one public binding. How: This exports ConManCom by name; ConEdiCom and CIS_OPT_ARR stay private to this file.

// #endregion Exports


