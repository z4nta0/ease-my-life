


// #region Imports

import cssModObj from './editor-footer.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in editor-footer.module.css to its hashed module class.
import React     from 'react';                      // What: React. Why: EdiFooCom is built directly on React's own APIs. How: This is used directly (React.useState) instead of importing individual named hooks.


import { ButBasCom    } from './button.tsx';       // What: Button Base Component. Why: The footer's own "Delete", "Cancel", and "Save" actions need consistently-styled buttons. How: This is rendered throughout EdiFooCom.
import { useEscCanFun } from './escape-cancel.ts'; // What: Use Escape Cancel Function. Why: Escape must back out of the footer's own delete confirm. How: This is called once inside EdiFooCom.
import { useFocHanFun } from './focus-handoff.ts'; // What: Use Focus Handoff Function. Why: A footer swap must not drop focus to the page. How: This is called once inside EdiFooCom.

// #endregion Imports



/**
 * editor-footer.tsx = Editor Footer
 *
 * @summary
 * The "Delete"/"Cancel"/"Save" row that ends an editor, such as a reminder's.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type EfcProTyp = { bloDelEle? : React.ReactNode, canHooStr? : string, claModObj? : Record< string, string >, delMesStr? : string, isaNewBoo? : boolean, onCanTasFun : () => void, onDelTasFun : () => void, onDonTasFun : () => void, savDisBoo? : boolean, savHooStr? : string }; // What: Editor-Footer-Component Props Type. Why: The footer runs its parent's "Cancel", "Delete", and "Save", hides "Delete" for an editor that isn't kept yet, and lets an editor word its confirm, swap in a blocked "Delete", disable "Save", and style the row with its own classes. How: This types EdiFooCom's props, with every one but the three handlers optional.

// #region EdiFooCom

/**
 * EdiFooCom = Editor Footer Component
 *
 * @summary
 * The "Cancel"/"Save"/"Delete" footer for an editor, such as a reminder's.
 * "Delete" is confirm-gated inline, morphing just this footer row while the
 * editor above it stays intact. "Cancel" and "Save" call the handlers the
 * footer is given.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.bloDelEle   - Blocked Delete Element: What stands in for the
 *                            working "Delete" button while a delete is
 *                            refused, defaulting to none.
 * @param props.canHooStr   - Cancel Hook String: The data-element-name-hook
 *                            on the plain footer's "Cancel", defaulting to
 *                            none.
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, defaulting to this file's own.
 * @param props.delMesStr   - Delete Message String: The confirm's question,
 *                            defaulting to "Delete this reminder?".
 * @param props.isaNewBoo   - Is-A New Boolean: Whether the edited record is a
 *                            brand-new, not-yet-kept one, which shows no
 *                            "Delete" button.
 * @param props.onCanTasFun - On Cancel Task Function: Called on "Cancel" or
 *                            Escape.
 * @param props.onDelTasFun - On Delete Task Function: Called after a confirmed
 *                            "Delete".
 * @param props.onDonTasFun - On Done Task Function: Called on "Save".
 * @param props.savDisBoo   - Save Disabled Boolean: Whether "Save" is
 *                            disabled, defaulting to enabled.
 * @param props.savHooStr   - Save Hook String: The data-element-name-hook on
 *                            the plain footer's "Save", defaulting to none.
 *
 * @returns The plain footer, or the delete confirm prompt while it is open.
 *
 * @example
 * ```tsx
 * EdiFooCom({ bloDelEle, canHooStr, claModObj, ... }) // => <EdiFooCom />
 * ```
 *
*/

function EdiFooCom ( { bloDelEle, canHooStr, claModObj = cssModObj, delMesStr = 'Delete this reminder?', isaNewBoo, onCanTasFun, onDelTasFun, onDonTasFun, savDisBoo, savHooStr } : EfcProTyp ) : React.JSX.Element {


	const [ conOpeBoo, setConOpeBoo ] = React.useState( false ); // What: Confirm Open Boolean And Setter. Why: "Delete" is confirm-gated, morphing this footer into a "Delete"/"Cancel" prompt instead of firing immediately. How: This toggles between the plain footer and the confirm prompt.

	const conCanRef = React.useRef< HTMLButtonElement | null >( null ); // What: Confirm Cancel Reference. Why: Opening the delete confirm removes the focused "Delete" button, so focus needs the confirm's "Cancel" to land on. How: This is attached to the confirm's "Cancel" button below.
	const delButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Delete Button Reference. Why: Closing the delete confirm removes the focused "Cancel" button, so focus needs the footer's "Delete" to return to. How: This is attached to the footer's "Delete" button below.
	const reqFocFun = useFocHanFun();                                   // What: Request Focus Function. Why: A closing footer row must name where focus goes before the focused button unmounts. How: This is called by each handler that swaps the footer, naming the button that takes its place.


	useEscCanFun( true, () => { // What: Use Escape Cancel Function. Why: Escape should cancel the edit, except while the delete confirm is up, where it should just back out of the confirm instead. How: This closes the confirm prompt when open, otherwise calls onCanTasFun.


		if ( conOpeBoo ) { // What: Close Confirm Branch. Why: While the delete confirm prompt is up, Escape should just back out of it instead of cancelling the whole edit. How: This closes the confirm by setting conOpeBoo false.


			reqFocFun( delButRef ); // What: Delete Button Focus Request. Why: The confirm pair is about to unmount, taking the focused control with it. How: This names the delete button as where focus goes once the pair closes.

			setConOpeBoo( false ); // What: Confirm Close Call. Why: Escape should back out of the prompt and show the plain footer again. How: This sets conOpeBoo false.


		}

		else onCanTasFun(); // What: Cancel Edits Branch. Why: With no confirm prompt up, Escape should cancel the edit like an explicit "Cancel" click. How: This calls onCanTasFun.


	} );


	if ( conOpeBoo ) { // What: Confirm Open Branch. Why: The delete confirm prompt replaces the plain footer entirely while it's up. How: This returns the confirm prompt's own markup instead of falling through to the plain footer below.


		return (


			<div
				key='confirm' // What: Confirm Key. Why: Each footer state should replay the footer swap fade when it appears. How: A new key remounts the footer when it changes state.

				className={` ${ claModObj.ediFooDiv }   ${ claModObj.ediFooDivConfirm } `}

				data-element-name-hook='ediFooDiv'
			>{ /* What: Editor Footer Div Element. Why: This is the delete-confirm prompt's own root, replacing the plain footer row. How: This renders the confirm message and its own "Cancel"/"Delete" actions, its ediFooDivConfirm class, styled by whichever module the footer is given, setting the confirm row apart from the plain footer. Its data-element-name-hook is read by help mode and the test suites. */ }


				<span className={ claModObj.delMesSpa }>{ delMesStr }</span>{ /* What: Delete Message Span Element. Why: This asks the user to confirm before anything is actually removed. How: This renders delMesStr, the caller's own confirmation question. */ }



				<div className={ claModObj.delActDiv }>{ /* What: Delete Actions Div Element. Why: The confirm's own "Cancel"/"Delete" buttons need to sit together. How: This wraps both ButBasCom elements below. */ }


					<ButBasCom
						ref={ conCanRef }

						kinValStr='ghost'
						sizValStr='sm'

						onClick={ () => { // What: On Click Handler. Why: Backing out must leave focus on the footer's "Delete", where the person started. How: This asks for focus on delButRef, then closes the confirm.


							reqFocFun( delButRef ); // What: Focus Request Call. Why: Backing out must leave focus on the footer's "Delete", where the person started. How: This asks for focus on delButRef.

							setConOpeBoo( false ); // What: Confirm Close Call. Why: Backing out dismisses the confirm. How: This sets the confirm's open flag to false.


						} }
					>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This backs out of the delete confirm without changing anything. How: This closes conOpeBoo, returning to the plain footer. */ }



					<ButBasCom
						data-element-name-hook='delActBut'

						kinValStr='danger'
						sizValStr='sm'

						onClick={ onDelTasFun }
					>Delete</ButBasCom>{ /* What: Button Base Component. Why: This is the actual, confirmed deletion trigger. How: This calls onDelTasFun. Its data-element-name-hook is read by help mode. */ }


				</div>


			</div>


		);


	}



	return (


		<div
			key='foot' // What: Footer Key. Why: Each footer state should replay the footer swap fade when it appears. How: A new key remounts the footer when it changes state.

			className={ claModObj.ediFooDiv }

			data-element-name-hook='ediFooDiv'
		>{ /* What: Editor Footer Div Element. Why: This is the normal, non-confirming footer shown whenever conOpeBoo is false. How: This renders an optional "Delete" button (suppressed for a brand-new record) plus the "Cancel"/"Save" actions. Its data-element-name-hook is read by help mode and the test suites. */ }


			{ !isaNewBoo && ( bloDelEle ?? ( // What: Delete Visibility Check. Why: A brand-new, not-yet-kept record has nothing to delete yet, only to discard via "Cancel", and a caller may refuse a delete with its own explained stand-in. How: This renders nothing for a new record, otherwise bloDelEle when given, or else the "Delete" button.


				<ButBasCom
					ref={ delButRef }

					data-element-name-hook='delActBut'

					icoNamStr='traEle'
					kinValStr='danger'
					sizValStr='sm'

					onClick={ () => { // What: On Click Handler. Why: The "Delete" button leaves the page when the confirm opens, so focus must move to the confirm's "Cancel". How: This asks for focus on conCanRef, then opens the confirm.


						reqFocFun( conCanRef ); // What: Focus Request Call. Why: The "Delete" button leaves the page when the confirm opens, so focus must move to the confirm's "Cancel". How: This asks for focus on conCanRef.

						setConOpeBoo( true ); // What: Confirm Open Call. Why: The press must show the confirm. How: This sets the confirm's open flag to true.


					} }
				>Delete</ButBasCom> // What: Button Base Component. Why: This opens the delete confirm prompt above instead of deleting immediately. How: This sets conOpeBoo to true. Its data-element-name-hook is read by help mode.


			) ) }



			<div className={ claModObj.fooRigDiv }>{ /* What: Footer Right Div Element. Why: "Cancel" and "Save" read as a pair, right-aligned opposite "Delete". How: This wraps both ButBasCom elements below. */ }


				<ButBasCom
					data-element-name-hook={ canHooStr }

					kinValStr='ghost'
					sizValStr='sm'

					onClick={ onCanTasFun }
				>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This discards the edit. How: This calls onCanTasFun. Its data-element-name-hook, when canHooStr is given, is read by the tours and the test suites. */ }



				<ButBasCom
					data-element-name-hook={ savHooStr }

					disabled={ savDisBoo }
					kinValStr='ghost'
					sizValStr='sm'

					onClick={ onDonTasFun }
				>Save</ButBasCom>{ /* What: Button Base Component. Why: This keeps the edit. How: This calls onDonTasFun, and is disabled while savDisBoo is true. Its data-element-name-hook, when savHooStr is given, is read by the tours and the test suites. */ }


			</div>


		</div>


	);


}

// #endregion EdiFooCom

// #endregion Components



// #region Exports

export { EdiFooCom }; // What: Named Export. Why: The editor footer is one shared component. How: This exports EdiFooCom by name.

// #endregion Exports


