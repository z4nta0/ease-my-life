


// #region Imports

import React from 'react'; // What: React. Why: The slot remembers that an editor has held it, and a row that its delete control has swapped. How: This is called for useState.


import { annStaFun   } from '../../ui/announce.ts';      // What: Announce Status Function. Why: A saved item's editor closes, and a deleted item's row goes away, so each result must be announced to screen reader users. How: This is called once the item saves or its delete is confirmed.
import { ButBasCom   } from '../../ui/button.tsx';       // What: Button Base Component. Why: The delete confirm's "Cancel" and "Delete" actions are buttons. How: This renders each with its own kind and size.
import { draMatFun   } from '../../ui/record-draft.ts';  // What: Draft Match Function. Why: A row shows its draft only while that draft is its own. How: This is called with the draft and the row's record ID.
import { ediKeyFun   } from '../../ui/focus-handoff.ts'; // What: Edit Key Function. Why: A row's "Edit" button is filed and looked up under one key. How: This builds that trigger map key.
import { firTarFun   } from '../../ui/focus-handoff.ts'; // What: First Target Function. Why: A confirmed pool row delete must name where focus goes once its row is gone. How: This builds a lookup that walks the candidates in order and takes the first mounted, enabled one.
import { IcoSvgCom   } from '../../ui/icon.tsx';         // What: Icon SVG Component. Why: The edit and delete actions each carry a glyph. How: This renders the pencil and the trash.
import { InfTipCom   } from '../../ui/info-tip.tsx';     // What: Info Tip Component. Why: A row's "Delete" must explain why it is unavailable once the pool is at its floor. How: This wraps the trash glyph with the explanatory tooltip.
import { IteCarCom   } from './item-card.tsx';           // What: Item Card Component. Why: The slot below a pool renders an open item's editor through the item card. How: This renders the existing item's editor with its focus handoff and closing animation.
import { PIC_NAM_OBJ } from '../../core/pickers.ts';     // What: Pickers Namespace Object. Why: The smallest pool size is a shared value. How: This is read for MIN_ITE_NUM.


import type { IteRcdTyp    } from '../../core/data-model.ts';  // What: Item Record Type. Why: The components read a pool item's ID and name. How: This types the item props.
import type { PicRcdTyp    } from '../../core/data-model.ts';  // What: Picker Record Type. Why: The slot's item editor reads the picker's mode, threshold, and cadence. How: This types the picker prop.
import type { useFocHanFun } from '../../ui/focus-handoff.ts'; // What: Use Focus Handoff Function. Why: The components hand focus on through the function this hook returns. How: This types reqFocFun through that return type.
import type { useTrgMapFun } from '../../ui/focus-handoff.ts'; // What: Use Trigger Map Function. Why: The components look the row's buttons up through the map this hook returns. How: This types trgMapObj through that return type.

// #endregion Imports



/**
 * pool-row-parts.tsx = Pool Row Parts
 *
 * @summary
 * The parts of a pool the picker view and the create form share: the inline
 * delete confirmation that replaces a row's content, the row's "Edit" and
 * "Delete" buttons, the "Delete" giving way to an explanatory tip once the
 * pool is at its floor, and the slot below the rows that holds an item editor
 * or the "Add Item" button. The caller hands in its own module's classes,
 * since the two pools style the same markup separately, and holds the confirm
 * state, the removal state, the editor state, and the focus handoff itself.
 * It also holds the animation-end step both pools' rows run.
 *
 * Sections:
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region aniEndFun

/**
 * aniEndFun = Animation End Function
 *
 * @summary
 * Runs when a pool row's animation ends. It clears the insert flag when the
 * row is the one that just slid in, and, once the row's own removal
 * animation (not a child's) finishes, deletes the item and clears the
 * removal flag.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param aniEveObj - Animation Event Object: The row's animation end event.
 * @param delIteFun - Delete Item Function: Drops an item from the pool by
 *                    its ID.
 * @param insIdeStr - Insert Identifier String: The ID of the row that just
 *                    slid in, or null.
 * @param insSetFun - Insert Set Function: Writes the insert ID.
 * @param rmvIdeStr - Removing Identifier String: The ID of the row playing
 *                    its removal, or null.
 * @param rmvSetFun - Removing Set Function: Writes the removing ID.
 * @param rowIdeStr - Row Identifier String: The ID of the item this row
 *                    shows.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * aniEndFun(aniEveObj, delIteFun, insIdeStr, ...) // => void
 * ```
 *
*/

const aniEndFun = ( aniEveObj : React.AnimationEvent, delIteFun : ( iteIdeStr : string ) => void, insIdeStr : string | null, insSetFun : ( nexIdeStr : string | null ) => void, rmvIdeStr : string | null, rmvSetFun : ( nexIdeStr : string | null ) => void, rowIdeStr : string ) => { // What: Animation End Function. Why: A saved or added row's slide-in and a deleted row's removal both finish on the row's own animation end, in the picker view and the create form alike. How: This clears the insert flag for this row, and drops the item and clears the removal flag once this row's own removal animation ends.


	if ( insIdeStr === rowIdeStr ) insSetFun( null ); // What: Insert Clear Guard. Why: A just-added row's slide-in plays only once. How: This clears the insert ID when its animation belongs to this row.



	if ( rmvIdeStr === rowIdeStr && aniEveObj.target === aniEveObj.currentTarget ) { // What: Removal Finished Guard. Why: The item leaves the pool only after its own row finishes the removal animation. How: This waits for an animation end on the row itself, not a child's.


		delIteFun( rowIdeStr ); // What: Remove Item Call. Why: The row's removal animation has finished, so the pool can drop it. How: This calls delIteFun with this row's ID.

		rmvSetFun( null ); // What: Removing Clear Call. Why: The removal is finished. How: This resets the removing ID to null.


	}


};

// #endregion aniEndFun



const canKeyFun = ( iteIdeStr : string ) : string => `can:${ iteIdeStr }`; // What: Cancel Key Function. Why: A row's delete confirm "Cancel" button is filed and looked up in the trigger map under one key. How: This prefixes the item's ID with "can:".
const delKeyFun = ( iteIdeStr : string ) : string => `del:${ iteIdeStr }`; // What: Delete Key Function. Why: A row's "Delete" button is filed and looked up in the trigger map under one key. How: This prefixes the item's ID with "del:".

// #endregion Helpers



// #region Components

type EdcProTyp = { claModObj : Record< string, string >, curIteObj : Pick< IteRcdTyp, 'id' | 'name' >, disEdiBoo? : boolean, iteCouNum : number, onEdiIteFun : () => void, reqFocFun : ReturnType< typeof useFocHanFun >, setConDelStr : ( nexIdeStr : string | null ) => void, trgMapObj : ReturnType< typeof useTrgMapFun > }; // What: Edit-Delete-Component Props Type. Why: A pool row's edit and delete buttons need the item they name, the pool's size, and the caller's own edit and focus handling. How: This types EdiDelCom's props.

// #region EdiDelCom

/**
 * EdiDelCom = Edit Delete Component
 *
 * @summary
 * Renders a pool row's "Edit" button and its "Delete" control side by side as
 * two cells of the row. "Delete" opens the row's delete confirm, and gives
 * way to a disabled tip explaining why once the pool holds only 2 items. A
 * control swapped in after the row first showed is marked so it fades in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claModObj    - Class Module Object: The caller's own module
 *                             classes, which style the buttons.
 * @param props.curIteObj    - Current Item Object: The item the buttons name.
 * @param props.disEdiBoo    - Disable Edit Boolean: Whether both buttons are
 *                             disabled, as while a tour holds the row; absent
 *                             when they never are.
 * @param props.iteCouNum    - Item Count Number: How many items the pool
 *                             holds.
 * @param props.onEdiIteFun  - On Edit Item Function: Called when "Edit" is
 *                             pressed.
 * @param props.reqFocFun    - Request Focus Function: {@link useFocHanFun}
 * @param props.setConDelStr - Set Confirm Delete String: Opens this row's
 *                             delete confirm.
 * @param props.trgMapObj    - Trigger Map Object: {@link useTrgMapFun}
 *
 * @returns A fragment holding the edit button and the delete control.
 *
 * @example
 * ```tsx
 * EdiDelCom({ claModObj, curIteObj, disEdiBoo, ... }) // => <EdiDelCom />
 * ```
 *
*/

function EdiDelCom ( { claModObj, curIteObj, disEdiBoo, iteCouNum, onEdiIteFun, reqFocFun, setConDelStr, trgMapObj } : EdcProTyp ) : React.JSX.Element {


	const isaBloBoo = iteCouNum <= PIC_NAM_OBJ.MIN_ITE_NUM; // What: Is-A Blocked Boolean. Why: A picker must always keep at least 2 items. How: This checks the pool is at that floor.

	const [ iniBloBoo ]               = React.useState( isaBloBoo ); // What: Initial Blocked Boolean. Why: The control the row first showed takes no fade. How: This keeps isaBloBoo's value from the row's first render.
	const [ hasSwaBoo, setHasSwaBoo ] = React.useState( false );     // What: Has Swapped Boolean And Setter. Why: Once the control has swapped, each one that takes over should ease in, the first kind included. How: This starts false.


	if ( !hasSwaBoo && isaBloBoo !== iniBloBoo ) setHasSwaBoo( true ); // What: First Swap Guard. Why: The first swap has to be marked in the same render that draws it. How: This sets hasSwaBoo during render once the control differs from the first one.



	return (


		<>{ /* What: Edit And Delete Fragment. Why: The edit button and the delete control are two sibling cells of the row's own grid with no wrapper of their own. How: This groups the edit button and the delete branch. */ }


			<button
				ref={ trgMapObj.setFun( ediKeyFun( curIteObj.id ) ) } // What: Reference. Why: A closing item editor hands focus back to the "Edit" button that opened it. How: This files the button under the row's edit key in the trigger map.

				className={ claModObj.pooEdiBut }

				disabled={ disEdiBoo }
				type='button'

				aria-label={ `Edit ${ curIteObj.name }` }
				title='Edit'

				onClick={ onEdiIteFun }
			>{ /* What: Pool Edit Button Element. Why: Every row needs a way to open its own item in the shared editor slot below. How: This calls onEdiIteFun. */ }


				<IcoSvgCom
					className={ claModObj.pooEdiSvg }

					icoNamStr='ediEle'
					sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
				/>{ /* What: Icon SVG Component. Why: The edit action needs a recognizable pencil glyph. How: This renders the 'ediEle' icon at a fixed size. */ }


			</button>



			{ isaBloBoo ? ( // What: Delete Guard Check. Why: A picker must always keep at least 2 items, so the last two rows can't offer a real delete button at all. How: This renders a disabled, explanatory InfTipCom instead of a working "Delete" button whenever the pool is at that floor.


				<InfTipCom
					className={ claModObj.pooDelSpa }

					data-swap-arrive-active={ hasSwaBoo || undefined } // What: Data Swap Arrive Active Attribute. Why: A tip taking over from the "Delete" button should ease in rather than replace it at once. How: This sets the presence-only attribute, which InfTipCom forwards to its trigger.

					actNamStr='Delete'
					labTexStr='Pickers require at least 2 items in their list. Add another item first, or delete the entire picker instead.'
				>{ /* What: Info Tip Component. Why: The user should understand why "Delete" is unavailable rather than it just silently not working. How: This wraps the trash glyph with the explanatory tooltip above. */ }


					<IcoSvgCom
						icoNamStr='traEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The delete action needs a recognizable trash glyph. How: This renders the 'traEle' icon at a fixed size. */ }


				</InfTipCom>


			) : ( // What: Delete Button Branch. Why: With more than 2 items, a real working "Delete" button belongs here instead. How: This renders the else branch, taken while the pool is above that floor.


				<button
					ref={ trgMapObj.setFun( delKeyFun( curIteObj.id ) ) } // What: Reference. Why: Cancelling the delete confirm hands focus back to this row's "Delete" button. How: This files the button under the row's delete key in the trigger map.

					className={ claModObj.pooDelBut }

					data-swap-arrive-active={ hasSwaBoo || undefined } // What: Swap Arrive Active Attribute. Why: A "Delete" button taking over from its tip should ease in rather than replace it at once. How: This sets the presence-only attribute once the row's delete control has swapped.

					disabled={ disEdiBoo }
					type='button'

					aria-label={ `Delete ${ curIteObj.name }` }

					onClick={ () => { // What: On Click. Why: The row's "Delete" is replaced by its confirm, so focus must move to the confirm's "Cancel". How: This asks for focus on this row's "Cancel", then opens the confirm.


						reqFocFun( trgMapObj.getFun( canKeyFun( curIteObj.id ) ) ); // What: Cancel Focus Request Call. Why: The row's "Delete" is replaced by its confirm, so focus must move to the confirm's "Cancel". How: This asks for focus on this row's "Cancel".

						setConDelStr( curIteObj.id ); // What: Delete Confirm Open Call. Why: The press must open this row's delete confirm. How: This writes curIteObj.id into conDelStr.


					} }
				>{ /* What: Pool Delete Button Element. Why: This starts this row's own delete-confirm flow. How: This writes curIteObj.id into conDelStr. */ }


					<IcoSvgCom
						className={ claModObj.pooDelSvg }

						icoNamStr='traEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The delete action needs a recognizable trash glyph. How: This renders the 'traEle' icon at a fixed size. */ }


				</button>


			) }


		</>


	);


}

// #endregion EdiDelCom



type IacProTyp = { claModObj : Record< string, string >, cmtDraFun : () => void, disAddBoo? : boolean, draIteObj : IteRcdTyp | null, ediCloBoo : boolean, ediIteStr : string | null, newIteObj : IteRcdTyp | null | undefined, onAddIteFun : () => void, opePenFun : () => void, patDraFun : ( patValObj : Partial< IteRcdTyp > ) => void, picDatObj : Partial< PicRcdTyp > | null, picIteArr? : IteRcdTyp[], pooIteArr : IteRcdTyp[], reqFocFun : ReturnType< typeof useFocHanFun >, setEdiCloBoo : ( ediCloBoo : boolean ) => void, setEdiIteStr : ( nexIdeStr : string | null ) => void, shoNewFun : ( newIteObj : IteRcdTyp ) => React.JSX.Element, trgMapObj : ReturnType< typeof useTrgMapFun > }; // What: Item-Add-Component Props Type. Why: The slot below a pool holds an open item editor, a new-item editor, or the plain "Add Item" button, and hands every edit, close, and add back to its caller. How: This types IteAddCom's props.

// #region IteAddCom

/**
 * IteAddCom = Item Add Component
 *
 * @summary
 * Fills the slot below a pool's rows with whichever of three things belongs
 * there. An open existing-item editor takes priority, rendered here through
 * the item card with its focus handoff and closing animation. Otherwise a
 * new-item draft editor the caller renders through shoNewFun takes the slot,
 * and with neither open the plain "Add Item" button does, fading in when it
 * takes the slot back from an editor. The caller holds
 * the editor state, the draft, and the new-item branch itself, since the two
 * pools commit a new item differently, and hands in its own module's classes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claModObj    - Class Module Object: The caller's own module
 *                             classes, which style the "Add Item" button.
 * @param props.cmtDraFun    - Commit Draft Function: Applies the open item's
 *                             draft to the item on "Save".
 * @param props.disAddBoo    - Disable Add Boolean: Whether the "Add Item"
 *                             button is disabled, as while a tour holds it;
 *                             defaults to false.
 * @param props.draIteObj    - Draft Item Object: The open item editor's draft,
 *                             or null.
 * @param props.ediCloBoo    - Editing Closing Boolean: Whether the open item
 *                             editor is playing its closing animation.
 * @param props.ediIteStr    - Editing Item String: The ID of the item whose
 *                             editor is open, or null.
 * @param props.newIteObj    - New Item Object: The new-item draft, or a
 *                             missing one while none is open.
 * @param props.onAddIteFun  - On Add Item Function: Called when "Add Item" is
 *                             pressed.
 * @param props.opePenFun    - Open Pending Function: Opens any editor
 *                             requested while this one was closing.
 * @param props.patDraFun    - Patch Draft Function: Merges an edit into the
 *                             open item's draft.
 * @param props.picDatObj    - Picker Data Object: The picker the item editor
 *                             reads its mode, threshold, and cadence from.
 * @param props.picIteArr    - Picker Item Array: The pool's items for the
 *                             editor to read, absent when it needs none.
 * @param props.pooIteArr    - Pool Item Array: The pool's items, which the
 *                             open editor's item is looked up in.
 * @param props.reqFocFun    - Request Focus Function: {@link useFocHanFun}
 * @param props.setEdiCloBoo - Set Editing Closing Boolean: Starts or clears
 *                             the open editor's closing animation.
 * @param props.setEdiIteStr - Set Editing Item String: Opens or clears an
 *                             item's editor.
 * @param props.shoNewFun    - Show New Function: Renders the new-item editor
 *                             for the given draft.
 * @param props.trgMapObj    - Trigger Map Object: {@link useTrgMapFun}
 *
 * @returns The open item editor, the new-item editor, or the "Add Item"
 *          button, or null while the open item has vanished.
 *
 * @example
 * ```tsx
 * IteAddCom({ claModObj, cmtDraFun, draIteObj, ... }) // => <IteAddCom />
 * ```
 *
*/

function IteAddCom ( { claModObj, cmtDraFun, disAddBoo = false, draIteObj, ediCloBoo, ediIteStr, newIteObj, onAddIteFun, opePenFun, patDraFun, picDatObj, picIteArr, pooIteArr, reqFocFun, setEdiCloBoo, setEdiIteStr, shoNewFun, trgMapObj } : IacProTyp ) : React.JSX.Element | null {


	const [ hasEdiBoo, setHasEdiBoo ] = React.useState( false ); // What: Has Editor Boolean And Setter. Why: "Add Item" fades in when it takes the slot back, never as the slot first shows. How: This starts false and turns true once an editor has held the slot.



	if ( !hasEdiBoo && ( ediIteStr || newIteObj ) ) setHasEdiBoo( true ); // What: Editor Held Check. Why: The first editor to hold the slot means the button's next showing is a return. How: This sets the flag while rendering, which React applies before the screen updates.



	if ( ediIteStr ) { // What: Existing Item Editor Branch. Why: An existing item's own editor takes priority whenever one is open. How: This looks up the live item (needed while the editor closes and to notice a deletion) and renders its editor, or nothing if it vanished.


		const ediLivObj = pooIteArr.find( ( iteCurObj ) => iteCurObj.id === ediIteStr ); // What: Editing Live Object. Why: The editor slot needs the real item, both to fall back on while closing and to notice it was deleted. How: This looks up ediIteStr fresh in pooIteArr on every render.


		if ( !ediLivObj ) return null; // What: Vanished Item Guard. Why: The item may have been deleted while its editor was open. How: This renders nothing rather than crashing against a missing item.



		const begCloFun = () => { // What: Begin Close Function. Why: "Cancel" and "Save" both hand focus back to the item's "Edit" button and start the editor's close. How: This asks for focus, then flips ediCloBoo.


			reqFocFun( trgMapObj.getFun( ediKeyFun( ediLivObj.id ) ) ); // What: Focus Request Call. Why: Focus would fall to the page once the editor unmounts. How: This asks for focus on the "Edit" button that opened the editor.

			setEdiCloBoo( true ); // What: Start Closing Call. Why: The editor has nothing left to show. How: This flips ediCloBoo, which plays the closing animation.


		};



		return (


			<IteCarCom
				ediKeyStr={ ediLivObj.id }
				iteCloBoo={ ediCloBoo }
				iteDatObj={ draMatFun( draIteObj, ediLivObj.id ) ?? ediLivObj } // What: Item Data Object. Why: The open editor shows its draft, while a closing one shows the real item. How: This picks the draft only when it belongs to this item.
				namValStr={ draMatFun( draIteObj, ediLivObj.id )?.name ?? ediLivObj.name } // What: Name Value String. Why: The open editor's name lives in its draft until "Save", while a closing editor shows the real name. How: This shows the draft's name when the draft belongs to this item, else the item's own.
				picDatObj={ picDatObj }
				picIteArr={ picIteArr }

				onCanEdiFun={ () => { // What: On Cancel Edit Function. Why: "Cancel" only has to close the editor, since closing drops its draft, and the editor's focused button goes with it. How: This asks for focus on the item's own "Edit" button, then starts the editor's closing animation.


					begCloFun(); // What: Begin Close Call. Why: A cancelled editor has nothing left to show, and focus would fall to the page once it unmounts. How: This calls begCloFun.


				} }
				onCloEndFun={ () => { // What: On Close End Function. Why: The item editor's own close animation must finish before its state clears. How: This clears the closing and open flags, then opens any editor requested meanwhile.


					setEdiCloBoo( false ); // What: Closing Clear Call. Why: The close animation is over. How: This resets ediCloBoo to false.

					setEdiIteStr( null ); // What: Editor Clear Call. Why: No item's editor stays open. How: This resets ediIteStr to null.

					opePenFun(); // What: Pending Editor Open Call. Why: A different item's editor may have been requested while this one was closing. How: This opens it through opePenFun once this editor has finished closing.


				} }
				onNamChaFun={ ( namValStr ) => patDraFun( { name : namValStr } ) }
				onPatIteFun={ patDraFun }
				onSavEdiFun={ () => { // What: On Save Edit Function. Why: "Save" must apply the draft to the real item before the editor closes. How: This commits the draft, asks for focus on the item's own "Edit" button, starts the editor's closing animation, then announces the save.


					cmtDraFun(); // What: Commit Draft Call. Why: The draft's edits only reach the item on "Save". How: This calls cmtDraFun.

					begCloFun(); // What: Begin Close Call. Why: A saved editor has nothing left to show, and focus would fall to the page once it unmounts. How: This calls begCloFun.

					annStaFun( 'Item saved.' ); // What: Item Saved Announce Call. Why: A screen-reader user needs to hear that the save worked, since the editor closes. How: This announces a fixed confirmation.


				} }
			/> // What: Item Card Component. Why: This is the whole existing-item editor slot, playing its own closing animation before actually unmounting. How: This is passed the item's draft (or the item itself while closing) and the draft-bound handlers, and reopens whatever edit the caller staged once its closing animation ends.


		);


	}



	if ( !newIteObj ) return ( // What: No Draft Branch. Why: When neither an existing edit nor a new draft is open, the plain add button belongs in this slot. How: This returns the "Add Item" button directly.


		<button
			ref={ trgMapObj.setFun( 'iteAdd' ) } // What: Reference. Why: A closing item editor hands focus to the "Add Item" button that takes its slot. How: This files the button under the add key in the trigger map.

			className={ claModObj.iteAddBut }

			data-add-return-active={ hasEdiBoo || undefined } // What: Add Return Active Attribute. Why: The button eases back in after an editor leaves the slot. How: This sets the presence-only attribute once an editor has held the slot.
			data-element-name-hook='iteAddBut'

			disabled={ disAddBoo }
			type='button'

			onClick={ onAddIteFun }
		>{ /* What: Item Add Button Element. Why: This starts a brand-new item draft in the pool. How: This calls onAddIteFun on click, disabled while disAddBoo is true. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<IcoSvgCom
				className={ claModObj.iteAddSvg }

				icoNamStr='pluEle'
				sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
			/>{ /* What: Icon SVG Component. Why: The button needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } Add Item


		</button>


	);



	return shoNewFun( newIteObj ); // What: New Item Editor Return. Why: The new-item draft's editor belongs to the caller, since the two pools commit a new item differently. How: This renders the caller's editor for the draft.


}

// #endregion IteAddCom



type PdcProTyp = { canConFun : () => void, claModObj : Record< string, string >, conLeaBoo : boolean, curIteObj : Pick< IteRcdTyp, 'id' | 'name' >, pooIteArr : Array< Pick< IteRcdTyp, 'id' > >, reqFocFun : ReturnType< typeof useFocHanFun >, setConDelStr : ( nexIdeStr : string | null ) => void, setRmvIdeStr : ( nexIdeStr : string | null ) => void, trgMapObj : ReturnType< typeof useTrgMapFun > }; // What: Pool-Delete-Component Props Type. Why: A pool row's delete confirm needs the item it names, the pool it leaves, and the caller's own confirm, removal, and focus handling. How: This types PooDelCom's props.

// #region PooDelCom

/**
 * PooDelCom = Pool Delete Component
 *
 * @summary
 * Renders a pool row's inline delete confirmation: the question naming the
 * item, a "Cancel" button that backs out, and a "Delete" button that hands
 * focus to the next row's control, announces the delete, clears the confirm,
 * and starts the row's removal animation.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.canConFun    - Cancel Confirm Function: Called when "Cancel" is
 *                             pressed, after it asks for focus on the row's
 *                             "Delete".
 * @param props.claModObj    - Class Module Object: The caller's own module
 *                             classes, which style the confirm.
 * @param props.conLeaBoo    - Confirm Leaving Boolean: Whether the confirm is
 *                             playing its leaving animation after "Cancel".
 * @param props.curIteObj    - Current Item Object: The item the confirm names.
 * @param props.pooIteArr    - Pool Item Array: The pool's items in order,
 *                             which say where focus goes once this one is
 *                             gone.
 * @param props.reqFocFun    - Request Focus Function: {@link useFocHanFun}
 * @param props.setConDelStr - Set Confirm Delete String: Clears the row ID
 *                             whose confirm is showing.
 * @param props.setRmvIdeStr - Set Removing Identifier String: Marks the row
 *                             that plays its removal animation.
 * @param props.trgMapObj    - Trigger Map Object: {@link useTrgMapFun}
 *
 * @returns The delete confirm div holding the question and its two buttons.
 *
 * @example
 * ```tsx
 * PooDelCom({ canConFun, claModObj, conLeaBoo, ... }) // => <PooDelCom />
 * ```
 *
*/

function PooDelCom ( { canConFun, claModObj, conLeaBoo, curIteObj, pooIteArr, reqFocFun, setConDelStr, setRmvIdeStr, trgMapObj } : PdcProTyp ) : React.JSX.Element {


	return (


		<div className={` ${ claModObj.delConDiv }   ${ conLeaBoo ? claModObj.delConDivLeaving : '' } `}>{ /* What: Delete Confirm Div Element. Why: The delete question and its "Cancel"/"Delete" buttons form one block. How: This wraps delMesSpa and delActDiv. Its leaving modifier slides it back out once the delete is cancelled. */ }


			<span className={ claModObj.delMesSpa }>Delete <strong>{ curIteObj.name }</strong>?</span>{ /* What: Delete Message Span Element. Why: The user must see exactly which item they're about to remove. How: This renders curIteObj.name inside the fixed question text. */ }



			<div className={ claModObj.delActDiv }>{ /* What: Delete Actions Div Element. Why: "Cancel" and "Delete" need to sit side by side. How: This wraps those two buttons. */ }


				<ButBasCom
					ref={ trgMapObj.setFun( canKeyFun( curIteObj.id ) ) } // What: Reference. Why: Opening the delete confirm hands focus to its "Cancel" button. How: This files the button under the row's cancel key in the trigger map.

					kinValStr='ghost'
					sizValStr='sm'

					onClick={ () => { // What: On Click. Why: The confirm's "Cancel" is replaced by the row's own buttons, so focus must return to its "Delete". How: This asks for focus on this row's "Delete", then backs out of the confirm.


						reqFocFun( trgMapObj.getFun( delKeyFun( curIteObj.id ) ) ); // What: Delete Focus Request Call. Why: The confirm's "Cancel" is replaced by the row's own buttons, so focus must return to its "Delete". How: This asks for focus on this row's "Delete".

						canConFun(); // What: Confirm Cancel Call. Why: The press must back out of the delete confirm. How: This calls canConFun.


					} }
				>Cancel</ButBasCom>{ /* What: Button Base Component. Why: The user needs a clear way to back out of a delete they didn't mean to start. How: This calls canConFun. */ }



				<ButBasCom
					icoNamStr='traEle'
					kinValStr='danger'
					sizValStr='sm'

					onClick={ () => { // What: On Click. Why: Confirming a delete starts the row's removal animation, and the focused "Delete" goes with the confirm. How: This asks for focus on the next row's control, announces the delete, clears the confirm state, and marks the row as removing.


						const nexIdeStr = pooIteArr[ pooIteArr.findIndex( ( iteCurObj ) => iteCurObj.id === curIteObj.id ) + 1 ]?.id; // What: Next Identifier String. Why: Focus should land on the row that takes this one's place. How: This reads the ID of the row after this one, undefined for the last row.
						const nexDelBoo = pooIteArr.length - 1 > PIC_NAM_OBJ.MIN_ITE_NUM;                                             // What: Next Delete Boolean. Why: Once 2 items remain, every row's "Delete" gives way to the explanatory tip, so it cannot hold focus. How: This is true while more than 2 items remain after this delete.


						reqFocFun( firTarFun( ...( nexDelBoo ? [ trgMapObj.getFun( delKeyFun( nexIdeStr ) ) ] : [] ), trgMapObj.getFun( ediKeyFun( nexIdeStr ) ), trgMapObj.getFun( 'iteAdd' ) ) ); // What: Focus Request Call. Why: Focus would fall to the page once the removed row unmounts. How: This asks for the next row's "Delete" when it will stay, else its "Edit", else the "Add Item" button.

						annStaFun( 'Item deleted.' ); // What: Item Deleted Announce Call. Why: A screen-reader user needs to hear that the delete worked, since the row goes away. How: This announces a fixed confirmation.

						setConDelStr( null ); // What: Confirm Clear Call. Why: No row stays in its delete-confirm state. How: This resets conDelStr to null.

						setRmvIdeStr( curIteObj.id ); // What: Removing Set Call. Why: The row plays its removal animation before the item is dropped. How: This writes this row's ID into rmvIdeStr.


					} }
				>Delete</ButBasCom>{ /* What: Button Base Component. Why: This is the actual confirmed removal action. How: This clears the confirm state and starts the row's own removal animation. */ }


			</div>


		</div>


	);


}

// #endregion PooDelCom

// #endregion Components



// #region Exports

export { aniEndFun, EdiDelCom, IteAddCom, PooDelCom }; // What: Named Exports. Why: These are the parts a pool's rows and the slot below them share. How: This exports the helper and all three components by name.

// #endregion Exports


