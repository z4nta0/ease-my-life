


// #region Imports

import cssModObj from './item-card.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in item-card.module.css to its hashed module class.


import { EntEdiCom } from '../../ui/entry-editor.tsx'; // What: Entry Editor Component. Why: Adding or editing a pool item reuses the shared item editor. How: This is rendered once below the card's name row.


import type { IteRcdTyp } from '../../core/data-model.ts'; // What: Item Record Type. Why: The card edits one pool item. How: This types IccProTyp's item, pool, and patches.
import type { PicRcdTyp } from '../../core/data-model.ts'; // What: Picker Record Type. Why: The editor reads the item's picker, which may still be an unsaved draft. How: This types IccProTyp's picDatObj.

// #endregion Imports



/**
 * item-card.tsx = Item Card
 *
 * @summary
 * The card a Pickers tab pool opens below its list to add a new item or edit
 * an existing one, a card the Pickers tab's pools share: a name row with its
 * own name field above the shared item editor. The card springs in
 * as it mounts and plays its closing animation while its parent marks it
 * closing, handing the end of that animation back so the parent can keep,
 * drop, or tidy up the item.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type IccProTyp = { ediKeyStr? : string, iteCloBoo : boolean, iteDatObj : IteRcdTyp, namInpRef? : ( namInpEle : HTMLInputElement | null ) => void, namValStr : string, onCanEdiFun : () => void, onCloEndFun : () => void, onNamChaFun : ( namValStr : string ) => void, onNamCmtFun? : ( namValStr : string ) => void, onPatIteFun : ( patValObj : Partial< IteRcdTyp > ) => void, onSavEdiFun : () => void, picDatObj : Partial< PicRcdTyp > | null, picIteArr? : IteRcdTyp[] }; // What: Item-Card-Component Props Type. Why: The card shows one item's name and editor, focuses its name field on mount, may key its editor, and hands every edit, save, cancel, and close back to its parent. How: This types IteCarCom's props.

// #region IteCarCom

/**
 * IteCarCom = Item Card Component
 *
 * @summary
 * Draws one item card: a name row whose field shows namValStr and reports
 * each keystroke through onNamChaFun, above the shared item editor for
 * iteDatObj. When onNamCmtFun is given, leaving the field or pressing Enter
 * in it commits its trimmed name through it, unless the name is blank.
 * While iteCloBoo is true the card plays its closing animation, and once that
 * animation (not one of its children's) ends, it calls onCloEndFun. The
 * editor's own footer "Delete" stays hidden, since deleting an item is the
 * pool row's own trash icon and confirm.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ediKeyStr   - Editor Key String: The optional key for the
 *                            editor, so switching straight from one item to
 *                            another mounts a fresh editor.
 * @param props.iteCloBoo   - Item Closing Boolean: Whether the card is
 *                            playing its closing animation.
 * @param props.iteDatObj   - Item Data Object: The item the editor shows.
 * @param props.namInpRef   - Name Input Reference: The optional ref callback
 *                            for the name field.
 * @param props.namValStr   - Name Value String: The name field's value.
 * @param props.onCanEdiFun - On Cancel Edit Function: Called by the editor's
 *                            "Cancel".
 * @param props.onCloEndFun - On Close End Function: Called once the card's
 *                            closing animation ends.
 * @param props.onNamChaFun - On Name Change Function: Called with the name
 *                            field's value on every change.
 * @param props.onNamCmtFun - On Name Commit Function: The optional handler
 *                            called with the trimmed name when the field loses
 *                            focus or Enter is pressed in it, unless the name
 *                            is blank.
 * @param props.onPatIteFun - On Patch Item Function: Called with each change
 *                            the editor makes.
 * @param props.onSavEdiFun - On Save Edit Function: Called by the editor's
 *                            "Save".
 * @param props.picDatObj   - Picker Data Object: The item's picker.
 * @param props.picIteArr   - Picker Item Array: The optional pool the editor
 *                            averages ease values over.
 *
 * @returns The item card.
 *
 * @example
 * ```tsx
 * IteCarCom({ iteCloBoo, iteDatObj, namValStr, ... }) // => <IteCarCom />
 * ```
 *
*/

function IteCarCom ( { ediKeyStr, iteCloBoo, iteDatObj, namInpRef, namValStr, onCanEdiFun, onCloEndFun, onNamChaFun, onNamCmtFun, onPatIteFun, onSavEdiFun, picDatObj, picIteArr } : IccProTyp ) : React.JSX.Element {


	const cmtNamFun = ( rawNamStr : string ) => { // What: Commit Name Function. Why: Leaving the name field and pressing Enter in it commit a tidied name the same way. How: This trims the value and hands it to onNamCmtFun, where one is given, when it's non-empty.


		const newNamStr = rawNamStr.trim(); // What: New Name String. Why: A commit should tidy the name, not keep stray whitespace. How: This trims the raw value.


		if ( newNamStr ) onNamCmtFun?.( newNamStr ); // What: Rename Item Guard. Why: A blank name must never be committed. How: This hands the tidied name to onNamCmtFun only when newNamStr is non-empty.


	};



	return (


		<div
			className={` ${ cssModObj.lisIteDiv }   ${ iteCloBoo ? cssModObj.lisIteDivClosing : '' } `}

			data-element-name-hook='lisIteDiv'

			onAnimationEnd={ ( aniEveObj ) => { // What: On Animation End. Why: The card's own close animation must finish before its parent clears or keeps the item. How: This hands the end to onCloEndFun once the closing animation is over.


				if ( !iteCloBoo || aniEveObj.target !== aniEveObj.currentTarget ) return; // What: Not Closing Guard. Why: Only the card's own closing animation should finish the close. How: This bails out unless iteCloBoo is set and the event came from this element.



				onCloEndFun(); // What: Close End Call. Why: The parent decides what the finished close means for its item. How: This calls onCloEndFun.


			} }
		>{ /* What: List Item Div Element. Why: This is the whole item card slot, playing its own closing animation before its parent tears it down. How: This hands the end of that closing keyframe to onCloEndFun. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<div
				className={ cssModObj.lisRowDiv }

				onClick={ ( cliEveObj ) => cliEveObj.stopPropagation() } // What: On Click. Why: A click in the name row must not reach the pool wrap around it. How: This calls stopPropagation on the click event.
			>{ /* What: List Row Div Element. Why: A click inside the name row must not bubble up to whatever the pool wrap itself listens for. How: This stops propagation on every click. */ }


				<span className={ cssModObj.rowMaiSpa }>{ /* What: Row Main Span Element. Why: The name input sits in a span that takes the row's remaining width. How: This wraps the input below. */ }


					<input
						ref={ namInpRef }

						className={ cssModObj.rowNamInp }

						data-element-name-hook='rowNamInp'

						autoFocus
						maxLength={ 60 }
						placeholder='Vacuum'
						type='text'
						value={ namValStr }

						aria-label='Item name'

						onBlur={ ( bluEveObj ) => cmtNamFun( bluEveObj.target.value ) } // What: On Blur. Why: Leaving the name field commits a tidied name, where the parent asks for it. How: This hands the field's value to cmtNamFun.
						onChange={ ( chaEveObj ) => onNamChaFun( chaEveObj.target.value ) }
						onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) cmtNamFun( keyEveObj.currentTarget.value ); } } // What: On Key Down. Why: Enter should commit the name while the field keeps focus. How: This hands the field's value to cmtNamFun on Enter.
					/>{ /* What: Row Name Input Element. Why: This is the actual live-typed name field for the item being added or edited. How: This reports every change through onNamChaFun and commits on blur or Enter. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


				</span>


			</div>



			<div className={ cssModObj.iteEdiDiv }>{ /* What: Item Edit Div Element. Why: The shared item editor's own controls need their own slot below the name row. How: This wraps a single EntEdiCom instance. */ }


				<EntEdiCom
					key={ ediKeyStr } // What: Editor Key. Why: Switching straight from one item to another should start a fresh editor. How: A new key remounts EntEdiCom, dropping the last item's editor state.

					iteDatObj={ iteDatObj }
					picDatObj={ picDatObj }
					picIteArr={ picIteArr }

					onCanEdiFun={ onCanEdiFun }
					onPatIteFun={ onPatIteFun }
					onSavEdiFun={ onSavEdiFun }
				/>{ /* What: Entry Editor Component. Why: Adding or editing a pool item reuses the shared item editor. How: This is passed the item, its picker and pool, and the cancel, patch, and save handlers. */ }{ /* What: No Delete Prop Design Note. Why: EntEdiCom's own footer "Delete" button is already hidden by the lisIteDiv rule (its --ent-del-dis : none). How: Deleting an item stays solely the pool row's own trash icon + confirm flow, one delete affordance per item instead of two that could disagree with each other, so no onDelIteFun prop is passed. */ }{ /* What: Editor Key Design Note. Why: Without a key keyed to the item's ID, switching straight from one item's editor to another can commit in a single React batch with no intervening null render, so this would stay the same EntEdiCom instance across the switch, carrying its own editor state over to the next item. How: The key above, ediKeyStr, forces React to unmount the old instance and mount a fresh one whenever the ID changes, even within one commit. */ }


			</div>


		</div>


	);


}

// #endregion IteCarCom

// #endregion Components



// #region Exports

export { IteCarCom }; // What: Named Export. Why: The add-item and edit-item card is one shared component. How: This exports IteCarCom by name.

// #endregion Exports


