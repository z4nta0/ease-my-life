


// #region Imports

import { ButBasCom } from '../../ui/button.tsx';       // What: Button Base Component. Why: The delete confirm's "Cancel" and "Delete" actions are buttons. How: This renders each with its own kind and size.
import { firTarFun } from '../../ui/focus-handoff.ts'; // What: First Target Function. Why: A confirmed pool row delete must name where focus goes once its row is gone. How: This builds a lookup that walks the next row's candidates and takes the first usable one.
import { IcoSvgCom } from '../../ui/icon.tsx';         // What: Icon SVG Component. Why: The edit and delete actions each carry a glyph. How: This renders the pencil and the trash.
import { InfTipCom } from '../../ui/info-tip.tsx';     // What: Info Tip Component. Why: A row's "Delete" must explain why it is unavailable once the pool is at its floor. How: This wraps the trash glyph with the explanatory tooltip.


import type { IteRcdTyp    } from '../../core/data-model.ts';  // What: Item Record Type. Why: Both components read a pool item's ID and name. How: This types the item props.
import type { useFocHanFun } from '../../ui/focus-handoff.ts'; // What: Use Focus Handoff Function. Why: Both components hand focus on through the function this hook returns. How: This types reqFocFun through that return type.
import type { useTrgMapFun } from '../../ui/focus-handoff.ts'; // What: Use Trigger Map Function. Why: Both components look the row's buttons up through the map this hook returns. How: This types trgMapObj through that return type.

// #endregion Imports



/**
 * pool-row-parts.tsx = Pool Row Parts
 *
 * @summary
 * The two parts of a pool row the picker view and the create form share: the
 * inline delete confirmation that replaces a row's content, and the row's
 * "Edit" and "Delete" buttons, the "Delete" giving way to an explanatory tip
 * once the pool is at its floor. The caller hands in its own module's
 * classes, since the two pools style the same markup separately, and holds
 * the confirm state, the removal state, and the focus handoff itself.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type EdcProTyp = { claObj : Record< string, string >, curIteObj : Pick< IteRcdTyp, 'id' | 'name' >, disEdiBoo? : boolean, iteCouNum : number, onEdiFun : () => void, reqFocFun : ReturnType< typeof useFocHanFun >, setConDelStr : ( nexIdeStr : string | null ) => void, trgMapObj : ReturnType< typeof useTrgMapFun > }; // What: Edit-Delete-Component Props Type. Why: A pool row's edit and delete buttons need the item they name, the pool's size, and the caller's own edit and focus handling. How: This types EdiDelCom's props.

// #region EdiDelCom

/**
 * EdiDelCom = Edit Delete Component
 *
 * @summary
 * Renders a pool row's "Edit" button and its "Delete" control side by side as
 * two cells of the row. "Delete" opens the row's delete confirm, and gives
 * way to a disabled tip explaining why once the pool holds only 2 items.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claObj       - Class Object: The caller's own module classes,
 *                             which style the buttons.
 * @param props.curIteObj    - Current Item Object: The item the buttons name.
 * @param props.disEdiBoo    - Disable Edit Boolean: Whether both buttons are
 *                             disabled, as while a tour holds the row; absent
 *                             when they never are.
 * @param props.iteCouNum    - Item Count Number: How many items the pool
 *                             holds.
 * @param props.onEdiFun     - On Edit Function: Called when "Edit" is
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
 * EdiDelCom({ claObj, curIteObj, disEdiBoo, ... }) // => <EdiDelCom />
 * ```
 *
*/

function EdiDelCom ( { claObj, curIteObj, disEdiBoo, iteCouNum, onEdiFun, reqFocFun, setConDelStr, trgMapObj } : EdcProTyp ) : React.JSX.Element {


	return (


		<>{ /* What: Edit And Delete Fragment. Why: The edit button and the delete control are two sibling cells of the row's own grid with no wrapper of their own. How: This groups the edit button and the delete branch. */ }


			<button
				ref={ trgMapObj.setFun( `edi:${ curIteObj.id }` ) }

				className={ claObj.pooEdiBut }

				disabled={ disEdiBoo }
				type='button'

				aria-label={ `Edit ${ curIteObj.name }` }
				title='Edit'

				onClick={ onEdiFun }
			>{ /* What: Pool Edit Button Element. Why: Every row needs a way to open its own item in the shared editor slot below. How: This calls onEdiFun. */ }


				<IcoSvgCom
					className={ claObj.pooEdiSvg }

					icoNamStr='ediEle'
					sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
				/>{ /* What: Icon SVG Component. Why: The edit action needs a recognizable pencil glyph. How: This renders the 'ediEle' icon at a fixed size. */ }


			</button>



			{ iteCouNum <= 2 ? ( // What: Delete Guard Check. Why: A picker must always keep at least 2 items, so the last two rows can't offer a real delete button at all. How: This renders a disabled, explanatory InfTipCom instead of a working "Delete" button whenever the pool is at that floor.


				<InfTipCom
					className={ claObj.pooDelSpa }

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
					ref={ trgMapObj.setFun( `del:${ curIteObj.id }` ) }

					className={ claObj.pooDelBut }

					disabled={ disEdiBoo }
					type='button'

					aria-label={ `Delete ${ curIteObj.name }` }

					onClick={ () => { reqFocFun( trgMapObj.getFun( `can:${ curIteObj.id }` ) ); setConDelStr( curIteObj.id ); } } // What: Open Confirm Click. Why: The row's "Delete" is replaced by its confirm, so focus must move to the confirm's "Cancel". How: This asks for focus on this row's "Cancel", then opens the confirm.
				>{ /* What: Pool Delete Button Element. Why: This starts this row's own delete-confirm flow. How: This writes curIteObj.id into conDelStr. */ }


					<IcoSvgCom
						className={ claObj.pooDelSvg }

						icoNamStr='traEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The delete action needs a recognizable trash glyph. How: This renders the 'traEle' icon at a fixed size. */ }


				</button>


			) }


		</>


	);


}

// #endregion EdiDelCom



type PdcProTyp = { canConFun : () => void, claObj : Record< string, string >, conLeaBoo : boolean, curIteObj : Pick< IteRcdTyp, 'id' | 'name' >, iteArr : Array< Pick< IteRcdTyp, 'id' > >, reqFocFun : ReturnType< typeof useFocHanFun >, setConDelStr : ( nexIdeStr : string | null ) => void, setRmvIdeStr : ( nexIdeStr : string | null ) => void, trgMapObj : ReturnType< typeof useTrgMapFun > }; // What: Pool-Delete-Component Props Type. Why: A pool row's delete confirm needs the item it names, the pool it leaves, and the caller's own confirm, removal, and focus handling. How: This types PooDelCom's props.

// #region PooDelCom

/**
 * PooDelCom = Pool Delete Component
 *
 * @summary
 * Renders a pool row's inline delete confirmation: the question naming the
 * item, a "Cancel" button that backs out, and a "Delete" button that hands
 * focus to the next row's control, clears the confirm, and starts the row's
 * removal animation.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.canConFun    - Cancel Confirm Function: Called when "Cancel" is
 *                             pressed, after it asks for focus on the row's
 *                             "Delete".
 * @param props.claObj       - Class Object: The caller's own module classes,
 *                             which style the confirm.
 * @param props.conLeaBoo    - Confirm Leaving Boolean: Whether the confirm is
 *                             playing its leaving animation after "Cancel".
 * @param props.curIteObj    - Current Item Object: The item the confirm names.
 * @param props.iteArr       - Item Array: The pool's items in order, which
 *                             say where focus goes once this one is gone.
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
 * PooDelCom({ canConFun, claObj, conLeaBoo, ... }) // => <PooDelCom />
 * ```
 *
*/

function PooDelCom ( { canConFun, claObj, conLeaBoo, curIteObj, iteArr, reqFocFun, setConDelStr, setRmvIdeStr, trgMapObj } : PdcProTyp ) : React.JSX.Element {


	return (


		<div className={` ${ claObj.delConDiv }   ${ conLeaBoo ? claObj.delConDivLeaving : '' } `}>{ /* What: Delete Confirm Div Element. Why: The delete question and its "Cancel"/"Delete" buttons form one block. How: This wraps delMesSpa and delActDiv. Its leaving modifier slides it back out once the delete is cancelled. */ }


			<span className={ claObj.delMesSpa }>Delete <strong>{ curIteObj.name }</strong>?</span>{ /* What: Delete Message Span Element. Why: The user must see exactly which item they're about to remove. How: This renders curIteObj.name inside the fixed question text. */ }



			<div className={ claObj.delActDiv }>{ /* What: Delete Actions Div Element. Why: "Cancel" and "Delete" need to sit side by side. How: This wraps those two buttons. */ }


				<ButBasCom
					ref={ trgMapObj.setFun( `can:${ curIteObj.id }` ) }

					kinValStr='ghost'
					sizValStr='sm'

					onClick={ () => { reqFocFun( trgMapObj.getFun( `del:${ curIteObj.id }` ) ); canConFun(); } } // What: Cancel Delete Click. Why: The confirm's "Cancel" is replaced by the row's own buttons, so focus must return to its "Delete". How: This asks for focus on this row's "Delete", then backs out of the confirm.
				>Cancel</ButBasCom>{ /* What: Button Base Component. Why: The user needs a clear way to back out of a delete they didn't mean to start. How: This calls canConFun. */ }



				<ButBasCom
					icoNamStr='traEle'
					kinValStr='danger'
					sizValStr='sm'

					onClick={ () => { // What: On Click Handler. Why: Confirming a delete starts the row's removal animation, and the focused "Delete" goes with the confirm. How: This asks for focus on the next row's control, clears the confirm state, and marks the row as removing.


						const nexIdeStr = iteArr[ iteArr.findIndex( ( iteCurObj ) => iteCurObj.id === curIteObj.id ) + 1 ]?.id; // What: Next Identifier String. Why: Focus should land on the row that takes this one's place. How: This reads the ID of the row after this one, undefined for the last row.
						const nexDelBoo = iteArr.length - 1 > 2;                                                                          // What: Next Delete Boolean. Why: Once 2 items remain, every row's "Delete" gives way to the explanatory tip, so it cannot hold focus. How: This is true while more than 2 items remain after this delete.


						reqFocFun( firTarFun( ...( nexDelBoo ? [ trgMapObj.getFun( `del:${ nexIdeStr }` ) ] : [] ), trgMapObj.getFun( `edi:${ nexIdeStr }` ), trgMapObj.getFun( 'iteAdd' ) ) ); // What: Focus Request Call. Why: Focus would fall to the page once the removed row unmounts. How: This asks for the next row's "Delete" when it will stay, else its "Edit", else the "Add Item" button.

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

export { EdiDelCom, PooDelCom }; // What: Named Exports. Why: The picker view and the create form each render a pool row's delete confirm and its edit and delete buttons. How: This exports both components by name.

// #endregion Exports


