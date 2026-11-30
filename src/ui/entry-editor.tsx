


// #region Imports

import cssModObj from './entry-editor.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in entry-editor.module.css to its hashed module class.
import React     from 'react';                     // What: React. Why: This is the UI library EntEdiCom is built on. How: This is used directly (React.Fragment, for one) instead of importing individual named hooks.


import { BooResCom    } from './boost-reset.tsx';    // What: Boost Reset Component. Why: A dynamic-mode item's inline editor needs a control for resetting its boost value back to 0. How: This is rendered inside EntEdiCom's own Boost row.
import { ButBasCom    } from './button.tsx';         // What: Button Base Component. Why: The editor's own "Save", "Cancel", and "Delete" actions are shared styled buttons. How: This is rendered for each footer action and the delete confirm.
import { CAD_NAM_OBJ  } from '../core/cadence.ts';   // What: Cadence Namespace Object. Why: An ease item's day range reads in its picker's own cadence unit. How: This is called via CAD_NAM_OBJ.uniWorFun to word the "Soonest"/"Latest" range in the picker's own unit (days, weeks, months, or years).
import { EUR_WAR_STR  } from '../constants.ts';      // What: Ease-Up-Range Warning String. Why: An ease-up item's "Soonest"/"Latest" row needs its own explanatory warning text. How: This is passed as an InfTipCom's own label prop inside EasRowCom.
import { FilButCom    } from './fill-button.tsx';    // What: Fill Button Component. Why: Ease-up and ease-down items each need a button that instantly fills the item to its threshold. How: This is rendered inside ChrRowCom's own full-charge row, labeled per direction.
import { InfTipCom    } from './info-tip.tsx';       // What: Info Tip Component. Why: The ease range rows need an inline explanation of what their values mean. How: This renders an info bubble carrying EUR_WAR_STR next to those rows.
import { NumSteCom    } from './number-stepper.tsx'; // What: Number Stepper Component. Why: An ease-mode item's "Soonest"/"Latest" values need a shared plus/minus numeric control. How: This is rendered inside EasRowCom's own control cluster, once per ease bound.
import { PIC_NAM_OBJ  } from '../core/pickers.ts';   // What: Pickers Namespace Object. Why: An item with no ease band of its own falls back to its picker's average band, and the ease day range converts between drift values and days. How: This is called for the ease band and day conversion helpers (PIC_NAM_OBJ.aveEasFun, for one) and read for the full-charge ceiling and default band constants.
import { useEscCanFun } from './escape-cancel.ts';   // What: Use Escape Cancel Function. Why: EntEdiCom's own Escape key needs to cancel the edit (or back out of a delete confirm), as the other inline editors do. How: This is called once inside EntEdiCom with a handler that checks conDelBoo first.


import type { IteRcdTyp } from '../core/data-model.ts'; // What: Item Record Type. Why: The editor edits one item and averages its picker's items. How: This types EecProTyp's item, patches, and item list.
import type { PicRcdTyp } from '../core/data-model.ts'; // What: Picker Record Type. Why: The editor reads its item's picker, which can be an unsaved draft. How: This types EecProTyp's picker as a partial one.

// #endregion Imports



/**
 * entry-editor.tsx = Entry Editor
 *
 * @summary
 * The shared inline editor for one picker item, shared across tabs so each of
 * them edits an item through the same component. It offers an item's per-item
 * controls (a weight stepper, for one) and edits the caller's own draft copy
 * of the item (see record-draft.ts), so nothing reaches the real item until
 * the caller commits it.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type CrcProTyp = { chrValNum : number, isaDowBoo : boolean, labTexStr : string, onFilActFun : () => void, thrValNum : number }; // What: Charge-Row-Component Props Type. Why: Each full-charge row names its own action and direction and shows the item's charge against its picker's ceiling. How: This types ChrRowCom's props.

// #region ChrRowCom

/**
 * ChrRowCom = Charge Row Component
 *
 * @summary
 * Renders an ease item's full-charge row, "Fill" for ease-up and "Refill" for
 * ease-down: its label, a live summary of the item's charge that fades
 * whenever the charge reaches or leaves the shared full-charge ceiling (the
 * full summary of the "Fill" row also gives the charge), and a button that
 * raises the charge to the picker's own threshold, disabled once it's there.
 * The row is marked with its ease direction so help mode can tell the two
 * apart.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.chrValNum   - Charge Value Number: The item's current charge.
 * @param props.isaDowBoo   - Is-A Down Boolean: Whether the row is ease-down's
 *                            "Refill" row rather than ease-up's "Fill" row.
 * @param props.labTexStr   - Label Text String: The row's own label, also
 *                            the button's text.
 * @param props.onFilActFun - On Fill Action Function: Called when the button
 *                            is pressed.
 * @param props.thrValNum   - Threshold Value Number: The picker's own charge
 *                            ceiling, which disables the button once reached.
 *
 * @returns The full-charge row.
 *
 * @example
 * ```tsx
 * ChrRowCom({ chrValNum, isaDowBoo, labTexStr, ... }) // => <ChrRowCom />
 * ```
 *
*/

function ChrRowCom ( { chrValNum, isaDowBoo, labTexStr, onFilActFun, thrValNum } : CrcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ cssModObj.ediRowDiv }

			data-ease-down-active={ isaDowBoo || undefined } // What: Ease Down Active Attribute. Why: Help mode finds the "Refill" row as an ease-down row without reading its classes. How: This is present only while isaDowBoo is true, since undefined drops the attribute entirely.
			data-ease-up-active={ !isaDowBoo || undefined } // What: Ease Up Active Attribute. Why: Help mode finds the "Fill" row as an ease-up row without reading its classes. How: This is present only while isaDowBoo is false, since undefined drops the attribute entirely.
			data-element-name-hook='ediRowDiv'
		>{ /* What: Editor Row Div Element. Why: An ease item offers an instant full-charge shortcut. How: This renders the label and subtitle plus its FilButCom. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label and the live fill-state subtitle read as one stacked cluster. How: This wraps the label span and the subtitle span below. */ }


				<span className={ cssModObj.ediNamSpa }>{ labTexStr }</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders labTexStr. */ }

				<span
					key={ chrValNum >= PIC_NAM_OBJ.THR_VAL_NUM ? 'full' : 'part' } // What: Charge State Key. Why: The summary should re-fade only when the charge reaches or leaves full, not on every value change. How: This keys on whether chrValNum has reached THR_VAL_NUM.

					className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
				>{ chrValNum < PIC_NAM_OBJ.THR_VAL_NUM ? <>item at <strong>{ Math.round( chrValNum ) } charge</strong></> : isaDowBoo ? <>item is <strong>fully charged</strong></> : <>item is <strong>fully charged</strong> at { Math.round( chrValNum ) }</> }</span>{ /* What: Editor Sub Span Element. Why: The live charge subtitle needs its own fade-replace key so crossing the threshold visibly refreshes it. How: This renders the partial phrasing below THR_VAL_NUM, and otherwise the full phrasing, which "Fill" follows with the charge. */ }


			</div>



			<FilButCom
				isaDisBoo={ chrValNum >= thrValNum }
				labTexStr={ labTexStr }

				onFilActFun={ onFilActFun }
			/>{ /* What: Fill Button Component. Why: This is the actual instant-charge shortcut for an ease item. How: This calls onFilActFun, disabling itself once the charge meets thrValNum. */ }


		</div>


	);


}

// #endregion ChrRowCom



type ErcProTyp = { dayValNum : number, isaDowBoo : boolean, iteNamStr : string, labTexStr : string, maxValNum : number, onSetValFun : ( dayValNum : number ) => void, picModStr : string, subTexEle : React.ReactNode, uniWorStr : string }; // What: Ease-Row-Component Props Type. Why: Each ease row names its own bound and day count, with its own subtitle and limit. How: This types EasRowCom's props.

// #region EasRowCom

/**
 * EasRowCom = Ease Row Component
 *
 * @summary
 * Renders one ease range row, the "Soonest"/"Shortest" or "Latest"/"Longest"
 * bound: its heading, with ease-up's warning tip beside it, a live subtitle
 * that fades whenever the direction, day count, or unit word changes, and a
 * day count stepper with its unit word. The row is marked with its ease
 * direction so help mode can tell the two apart.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.dayValNum   - Day Value Number: The bound's day count.
 * @param props.isaDowBoo   - Is-A Down Boolean: {@link isaDowBoo}
 * @param props.iteNamStr   - Item Name String: The item's name, for the
 *                            stepper's accessible name.
 * @param props.labTexStr   - Label Text String: The row's own heading.
 * @param props.maxValNum   - Maximum Value Number: The largest day count the
 *                            stepper allows.
 * @param props.onSetValFun - On Set Value Function: Called with the new day
 *                            count.
 * @param props.picModStr   - Picker Mode String: {@link picModStr}
 * @param props.subTexEle   - Sub Text Element: The row's own subtitle.
 * @param props.uniWorStr   - Unit Word String: The unit word for the day
 *                            count.
 *
 * @returns The ease row.
 *
 * @example
 * ```tsx
 * EasRowCom({ dayValNum, isaDowBoo, iteNamStr, ... }) // => <EasRowCom />
 * ```
 *
*/

function EasRowCom ( { dayValNum, isaDowBoo, iteNamStr, labTexStr, maxValNum, onSetValFun, picModStr, subTexEle, uniWorStr } : ErcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ cssModObj.ediRowDiv }

			data-ease-down-active={ isaDowBoo || undefined } // What: Ease Down Active Attribute. Why: Help mode finds this row as an ease-down row without reading its classes. How: This is present only while isaDowBoo is true, since undefined drops the attribute entirely.
			data-ease-up-active={ !isaDowBoo || undefined } // What: Ease Up Active Attribute. Why: Help mode finds this row as an ease-up row without reading its classes. How: This is present only while isaDowBoo is false, since undefined drops the attribute entirely.
			data-element-name-hook='ediRowDiv'
		>{ /* What: Editor Row Div Element. Why: This is one "Soonest"/"Shortest" or "Latest"/"Longest" control row. How: This renders the row's own label/InfTipCom/subtitle plus its NumSteCom. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label/InfTipCom pair and the live subtitle read as one stacked cluster. How: This wraps the label row and the subtitle span below. */ }


				<span className={ cssModObj.namRowSpa }>{ /* What: Name Row Span Element. Why: The label text and its optional warning InfTipCom sit side by side. How: This wraps the label span and, for ease-up only, the warning InfTipCom. */ }


					<span className={ cssModObj.ediNamSpa }>{ labTexStr }</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders labTexStr directly. */ }



					{ picModStr === 'ease-up' && ( // What: Ease-Up Warning Check. Why: Only ease-up needs its own inline warning about item competition at high item counts. How: This renders the InfTipCom only while picModStr is 'ease-up'.


						<InfTipCom
							className={ cssModObj.helIcoSpa }

							labTexStr={ EUR_WAR_STR }
						>?</InfTipCom> // What: Info Tip Component. Why: Ease-up specifically needs its own warning about item competition at high item counts. How: This renders only for ease-up, labeled with EUR_WAR_STR.


					) }


				</span>



				<span
					key={ `${ isaDowBoo }-${ dayValNum }-${ uniWorStr }` }

					className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
				>{ subTexEle }</span>{ /* What: Editor Sub Span Element. Why: The live day count/unit-word combination needs its own fade-replace key so a change visibly refreshes. How: This renders subTexEle, keyed by direction/value/unit-word together. */ }


			</div>



			<div className={ cssModObj.ediConDiv }>{ /* What: Editor Control Div Element. Why: The numeric stepper and its own unit-word suffix read as one control cluster. How: This wraps the NumSteCom and the unit-word span below. */ }


				<NumSteCom
					maxValNum={ maxValNum }
					minValNum={ 1 }
					value={ dayValNum }

					ariLabStr={ `${ labTexStr } for ${ iteNamStr }` }

					onSetValFun={ onSetValFun }
				/>{ /* What: Number Stepper Component. Why: This is the actual editable control for the row's day count. How: This is passed dayValNum and onSetValFun, clamped to [1, maxValNum]. */ }



				<span
					className={ cssModObj.easUniSpa }

					data-element-name-hook='easUniSpa'
				>{ uniWorStr }</span>{ /* What: Ease Unit Span Element. Why: A bare number needs its own unit word right next to the stepper. How: This renders uniWorStr. Its data-element-name-hook is read by help mode. */ }


			</div>


		</div>


	);


}

// #endregion EasRowCom



type EecProTyp = { isaNewBoo? : boolean, iteCouNum? : number, iteDatObj : IteRcdTyp, onCanEdiFun : () => void, onDelIteFun? : () => void, onPatIteFun : ( patValObj : Partial< IteRcdTyp > ) => void, onSavEdiFun : () => void, picDatObj : Partial< PicRcdTyp > | null, picIteArr? : IteRcdTyp[] }; // What: Entry-Editor-Component Props Type. Why: The editor edits one draft item against its picker, which can itself be an unsaved draft, and hands every change, save, cancel, and delete to its parent. How: This types EntEdiCom's props, with the new flag, count, delete handler, and item list optional.

// #region EntEdiCom

/**
 * EntEdiCom = Entry Editor Component
 *
 * @summary
 * The shared inline editor for a picker item, shared across tabs so each of
 * them edits an item identically: a weight stepper for weighted/dynamic
 * pickers, a cadence range and a "Fill" or "Refill" row for ease-up/ease-down,
 * a "Boost" row for dynamic, an "Active"/"Inactive" toggle, and a
 * confirm-gated "Delete". It shows the caller's own draft copy of the item and
 * reports each change through onPatIteFun, so nothing reaches the real item
 * until "Save" hands the draft to the caller to commit.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.isaNewBoo   - Is-A New Boolean: Whether the item is a
 *                            brand-new, unsaved draft, which hides the
 *                            "Delete" button.
 * @param props.iteCouNum   - Item Count Number: The picker's own current item
 *                            total, used to refuse a delete below 2 items.
 * @param props.iteDatObj   - Item Data Object: The draft item being edited.
 * @param props.onCanEdiFun - On Cancel Edit Function: Drops the draft and
 *                            closes the editor ("Cancel" and Escape).
 * @param props.onDelIteFun - On Delete Item Function: Deletes the real item
 *                            once the delete is confirmed.
 * @param props.onPatIteFun - On Patch Item Function: Merges a changed field
 *                            or two into the draft.
 * @param props.onSavEdiFun - On Save Edit Function: Commits the draft and
 *                            closes the editor.
 * @param props.picDatObj   - Picker Data Object: The item's own picker, read
 *                            for its mode, cadence, and threshold.
 * @param props.picIteArr   - Picker Item Array: Every item, used to average
 *                            a fallback ease band for an unstamped item,
 *                            defaulting to none.
 *
 * @returns The editor's rows and footer, or the delete confirm prompt while
 *          one is showing.
 *
 * @example
 * ```tsx
 * EntEdiCom({ isaNewBoo, iteCouNum, iteDatObj, ... }) // => <EntEdiCom />
 * ```
 *
*/

function EntEdiCom ( { isaNewBoo, iteCouNum, iteDatObj, onCanEdiFun, onDelIteFun, onPatIteFun, onSavEdiFun, picDatObj, picIteArr = [] } : EecProTyp ) : React.JSX.Element {


	// #region Delete Confirm

	const [ conDelBoo, setConDelBoo ] = React.useState( false ); // What: Confirm Delete Boolean And Setter. Why: Delete is confirm-gated, morphing the footer into a "Delete"/"Cancel" prompt instead of firing immediately. How: This toggles between the plain footer and the confirm prompt below.

	const minIteBoo = iteCouNum != null && iteCouNum <= 2; // What: Minimum Item Boolean. Why: A picker needs at least 2 items for a pick to be a real choice, so this one must be refused if deleting it would drop below that; iteCouNum is the picker's CURRENT total including this item, and a caller that never wires it up (undefined) is treated as unrestricted rather than silently blocking. How: This is true only when iteCouNum is actually known and already at or under 2.

	// #endregion Delete Confirm



	useEscCanFun( true, () => { // What: Use Escape Cancel Function. Why: Escape should cancel the edit, except while the delete confirm is up, where it should just back out of the confirm instead. How: This closes the confirm prompt when open, otherwise calls onCanEdiFun.


		if ( conDelBoo ) setConDelBoo( false ); // What: Close Confirm Branch. Why: While the delete confirm prompt is up, Escape should just back out of it instead of cancelling the whole edit. How: This closes the confirm by setting conDelBoo false.

		else onCanEdiFun(); // What: Cancel Edit Branch. Why: With no confirm prompt up, Escape should cancel the edit like an explicit "Cancel" click. How: This calls onCanEdiFun.


	} );



	// #region Mode-Derived Display Values

	const picModStr = picDatObj ? picDatObj.mode : 'random';                // What: Picker Mode String. Why: Nearly every row below renders differently depending on the picker's own mode. How: This reads picker.mode, falling back to 'random' when no picker was passed at all.
	const isaEasBoo = picModStr === 'ease-up' || picModStr === 'ease-down'; // What: Is-An Ease Boolean. Why: Ease-up/ease-down show a cadence range instead of a weight stepper, since weight is irrelevant to those modes. How: This is true for either ease mode.
	const hasWeiBoo = picModStr === 'weighted' || picModStr === 'dynamic';  // What: Has Weight Boolean. Why: Weight is only a real lever for weighted/dynamic; random picks uniformly and ease modes ignore it entirely. How: This is true for either of those two modes.
	const isaDynBoo = picModStr === 'dynamic';                              // What: Is-A Dynamic Boolean. Why: Only dynamic mode also shows the "Boost" row beneath its weight stepper. How: This is true only when picModStr is 'dynamic'.

	// #endregion Mode-Derived Display Values



	// #region Ease Band Resolution

	const falEasObj = picDatObj ? PIC_NAM_OBJ.aveEasFun( picIteArr, picDatObj.id ) : null;        // What: Fallback Ease Object. Why: An item with no ease band of its own (e.g. one added before per-item stamping existed, or from an old imported backup) needs the same fallback the picking engine itself uses. How: This calls PIC_NAM_OBJ.aveEasFun against this picker's own items.
	const easMinNum = iteDatObj.easeMin ?? falEasObj?.easeMin ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin; // What: Ease Minimum Number. Why: This is the item's own resolved lower drift bound, read once and reused throughout this region. How: This reads item.easeMin, falling back to falEasObj's own easeMin, then PIC_NAM_OBJ.DEF_EAS_OBJ's easeMin, the engine's own default band.
	const easMaxNum = iteDatObj.easeMax ?? falEasObj?.easeMax ?? PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax; // What: Ease Maximum Number. Why: This is the item's own resolved upper drift bound, read once and reused throughout this region. How: This reads item.easeMax, falling back to falEasObj's own easeMax, then PIC_NAM_OBJ.DEF_EAS_OBJ's easeMax, the engine's own default band.
	const sooDayNum = PIC_NAM_OBJ.driDayFun( easMaxNum );                                         // What: Soonest Day Number. Why: The "Soonest"/"Shortest" row needs this as a plain day count to display and edit. How: This converts easMaxNum via PIC_NAM_OBJ.driDayFun.
	const latDayNum = PIC_NAM_OBJ.driDayFun( easMinNum );                                         // What: Latest Day Number. Why: The "Latest"/"Longest" row needs this as a plain day count to display and edit. How: This converts easMinNum via PIC_NAM_OBJ.driDayFun.



	// #region setSooFun

	/**
	 * setSooFun = Set Soonest Function
	 *
	 * @summary
	 * NumSteCom's handler for the "Soonest" (or "Shortest") day count. It
	 * clamps the typed count, converts it back to a drift value and writes it
	 * into the draft's easeMax field through onPatIteFun.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param dayCouNum - Day Count Number: The typed "Soonest" day count.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * setSooFun(3) // => void
	 * ```
	 *
	*/

	const setSooFun = ( dayCouNum : number ) => { // What: Set Soonest Function. Why: NumSteCom's own onSetValFun needs a handler that writes a typed "Soonest"/"Shortest" day count back onto the item's own easeMax field. How: This clamps dayCouNum, converts it back to a drift value, and writes it into the draft via onPatIteFun.


		const newMaxNum = PIC_NAM_OBJ.dayDriFun( Math.max( 1, Math.min( 60, dayCouNum ) ) ); // What: New Maximum Number. Why: The typed day count needs converting back into the drift value item.easeMax actually stores. How: This clamps dayCouNum to [1, 60] then converts it via PIC_NAM_OBJ.dayDriFun.


		onPatIteFun({ // What: Patch Item Call. Why: Lowering easeMax can push it below the existing easeMin, which would invert the band. How: This writes the new easeMax into the draft, clamping easeMin down to match if it would otherwise exceed the new easeMax.


			easeMax : newMaxNum,                       // What: Ease Maximum. Why: This is the new upper drift bound the user just typed. How: This writes newMaxNum.
			easeMin : Math.min( easMinNum, newMaxNum ) // What: Ease Minimum. Why: The band must never invert. How: This keeps the current easeMin unless it now exceeds newMaxNum.


		});


	};

	// #endregion setSooFun



	// #region setLatFun

	/**
	 * setLatFun = Set Latest Function
	 *
	 * @summary
	 * NumSteCom's handler for the "Latest" (or "Longest") day count. It clamps
	 * the typed count, converts it back to a drift value and writes it into
	 * the draft's easeMin field through onPatIteFun.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param dayCouNum - Day Count Number: The typed "Latest" day count.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * setLatFun(7) // => void
	 * ```
	 *
	*/

	const setLatFun = ( dayCouNum : number ) => { // What: Set Latest Function. Why: NumSteCom's own onSetValFun needs a handler that writes a typed "Latest"/"Longest" day count back onto the item's own easeMin field. How: This clamps dayCouNum, converts it back to a drift value, and writes it into the draft via onPatIteFun.


		const newMinNum = PIC_NAM_OBJ.dayDriFun( Math.max( 1, Math.min( 90, dayCouNum ) ) ); // What: New Minimum Number. Why: The typed day count needs converting back into the drift value item.easeMin actually stores. How: This clamps dayCouNum to [1, 90] then converts it via PIC_NAM_OBJ.dayDriFun.


		onPatIteFun({ // What: Patch Item Call. Why: Raising easeMin can push it above the existing easeMax, which would invert the band. How: This writes the new easeMin into the draft, clamping easeMax up to match if it would otherwise fall under the new easeMin.


			easeMax : Math.max( easMaxNum, newMinNum ), // What: Ease Maximum. Why: The band must never invert. How: This keeps the current easeMax unless it now falls under newMinNum.
			easeMin : newMinNum                         // What: Ease Minimum. Why: This is the new lower drift bound the user just typed. How: This writes newMinNum.


		});


	};

	// #endregion setLatFun



	const isaDowBoo = picModStr === 'ease-down';          // What: Is-A Down Boolean. Why: Ease-down uses different row labels/phrasing ("Shortest"/"Longest"/"Refill") than ease-up ("Soonest"/"Latest"/"Fill"). How: This is true only when picModStr is 'ease-down'.
	const sooLabStr = isaDowBoo ? 'Shortest' : 'Soonest'; // What: Soonest Label String. Why: The "Soonest" row's own heading text differs by direction. How: This picks 'Shortest' for ease-down, 'Soonest' otherwise.
	const latLabStr = isaDowBoo ? 'Longest' : 'Latest';   // What: Latest Label String. Why: The "Latest" row's own heading text differs by direction. How: This picks 'Longest' for ease-down, 'Latest' otherwise.



	const uniWorFun = ( valCouNum : number ) => CAD_NAM_OBJ.uniWorFun( picDatObj && picDatObj.cadence, valCouNum ); // What: Unit Word Function. Why: Every day count below needs a correctly-pluralized cadence unit word next to it. How: This calls CAD_NAM_OBJ.uniWorFun with the picker's own cadence and valCouNum.


	const sooSubEle = isaDowBoo // What: Soonest Sub Element. Why: The "Soonest"/"Shortest" row's own subtitle phrasing differs by direction. How: This renders "stays picked N days minimum" for ease-down, or "N days until pickable again" otherwise.
		? <>stays picked <strong>{ sooDayNum } { uniWorFun( sooDayNum ) }</strong> minimum</>  // What: Ease-Down Soonest Branch. Why: Ease-down's lower bound is a minimum stay. How: This phrases it as "stays picked N days minimum".
		: <><strong>{ sooDayNum } { uniWorFun( sooDayNum ) }</strong> until pickable again</>; // What: Ease-Up Soonest Branch. Why: Ease-up's lower bound is a cooldown before the item can return. How: This phrases it as "N days until pickable again".

	const latSubEle = isaDowBoo // What: Latest Sub Element. Why: The "Latest"/"Longest" row's own subtitle phrasing differs by direction. How: This renders "stays picked N days maximum" for ease-down, or "N days until pick is mandatory" otherwise.
		? <>stays picked <strong>{ latDayNum } { uniWorFun( latDayNum ) }</strong> maximum</>     // What: Ease-Down Latest Branch. Why: Ease-down's upper bound is a maximum stay. How: This phrases it as "stays picked N days maximum".
		: <><strong>{ latDayNum } { uniWorFun( latDayNum ) }</strong> until pick is mandatory</>; // What: Ease-Up Latest Branch. Why: Ease-up's upper bound is when the item is forced back in. How: This phrases it as "N days until pick is mandatory".

	// #endregion Ease Band Resolution



	return (


		<div
			className={ cssModObj.entEdiDiv }

			data-element-name-hook='entEdiDiv'
		>{ /* What: Entry Editor Div Element. Why: This is EntEdiCom's own root wrapper. How: This renders the mode-specific rows above a confirm-gated footer. Its data-element-name-hook is read by help mode. */ }


			<div className={ cssModObj.ediLisDiv }>{ /* What: Editor List Div Element. Why: Every mode-specific control row shares this one column. How: This renders exactly one of the ease/weight/no-weight branches, plus the optional Boost row and the always-present "Active"/"Inactive" row. */ }


				{ isaEasBoo ? ( // What: Ease Rows Branch. Why: Ease-up/ease-down show a cadence range instead of a weight stepper. How: This renders the "Soonest"/"Latest" rows while isaEasBoo is true.


					// #region Ease Direction Split

					/**
					 * entry-editor.tsx = Ease Direction Split
					 *
					 * @summary
					 * data-ease-up-active/data-ease-down-active (on each ease
					 * row) let help mode tell the two directions apart (see
					 * the help catalogs' itemChargeRangeUp/Down), split by
					 * direction rather than one shared marker, since
					 * "Soonest"/"Latest"/"Fill" (ease-up) and
					 * "Shortest"/"Longest"/"Refill" (ease-down) get entirely
					 * different tip copy, not just relabeled headings.
					 * FilButCom (fill-button.tsx) has no identity of its own
					 * to distinguish it by, and it only renders for ONE
					 * direction at a time, so nothing else marks exactly "this
					 * direction's ease rows".
					 *
					 * @author z4nta0 <https://github.com/z4nta0>
					 *
					*/

					<React.Fragment>{ /* What: Ease Rows Fragment. Why: The "Soonest"/"Latest" rows plus one direction-specific "Fill"/"Refill" row are true siblings with no shared wrapper of their own. How: This groups all 3 without adding an extra DOM node. */ }


						<EasRowCom
							dayValNum={ sooDayNum }
							isaDowBoo={ isaDowBoo }
							iteNamStr={ iteDatObj.name }
							labTexStr={ sooLabStr }
							maxValNum={ 60 }
							picModStr={ picModStr }
							subTexEle={ sooSubEle }
							uniWorStr={ uniWorFun( sooDayNum ) }

							onSetValFun={ setSooFun }
						/>{ /* What: Ease Row Component. Why: This is the "Soonest"/"Shortest" control row. How: This renders the row's own label, subtitle, and day count stepper, clamped to [1, 60]. The row it renders carries a data-element-name-hook that the tours and help mode read. */ }



						<EasRowCom
							dayValNum={ latDayNum }
							isaDowBoo={ isaDowBoo }
							iteNamStr={ iteDatObj.name }
							labTexStr={ latLabStr }
							maxValNum={ 90 }
							picModStr={ picModStr }
							subTexEle={ latSubEle }
							uniWorStr={ uniWorFun( latDayNum ) }

							onSetValFun={ setLatFun }
						/>{ /* What: Ease Row Component. Why: This is the "Latest"/"Longest" control row. How: This renders the row's own label, subtitle, and day count stepper, clamped to [1, 90]. The row it renders carries a data-element-name-hook that the tours and help mode read. */ }



						{ picModStr === 'ease-up' && ( // What: Fill Row Visibility Check. Why: Only ease-up offers an instant-fill shortcut for its own charge. How: This renders the "Fill" row only while picModStr is 'ease-up'.


							<ChrRowCom
								chrValNum={ iteDatObj.value ?? 0 }
								isaDowBoo={ false }
								labTexStr='Fill'
								thrValNum={ picDatObj!.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM } // What: Threshold Value Fallback. Why: A picker with no threshold of its own still needs a ceiling for the "Fill" row to check against. How: This passes the picker's threshold, or THR_VAL_NUM when none is set. // What: Non-Null Note. Why: The ease rows only render for an ease-mode picker, so a picker is always present here. How: The ! tells TypeScript picDatObj is set.

								onFilActFun={ () => onPatIteFun( { value : Math.max( iteDatObj.value ?? 0, picDatObj!.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM ) } ) } // What: Fill Action Handler. Why: Fill must only raise the charge, never lower it. How: This patches the item's value to the larger of its current charge and the picker's threshold, or THR_VAL_NUM when none is set. // What: Non-Null Note. Why: The ease rows only render for an ease-mode picker, so a picker is always present here. How: The ! tells TypeScript picDatObj is set.
							/> // What: Charge Row Component. Why: This is ease-up's "Fill" row. How: This raises the item's charge to its picker's threshold, falling back to the shared ceiling.


						) }



						{ picModStr === 'ease-down' && ( // What: Refill Row Visibility Check. Why: Only ease-down offers an instant-refill shortcut for its own charge. How: This renders the "Refill" row only while picModStr is 'ease-down'.


							<ChrRowCom
								chrValNum={ iteDatObj.value ?? 0 }
								isaDowBoo={ true }
								labTexStr='Refill'
								thrValNum={ picDatObj!.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM } // What: Threshold Value Fallback. Why: A picker with no threshold of its own still needs a ceiling for the "Refill" row to check against. How: This passes the picker's threshold, or THR_VAL_NUM when none is set. // What: Non-Null Note. Why: The ease rows only render for an ease-mode picker, so a picker is always present here. How: The ! tells TypeScript picDatObj is set.

								onFilActFun={ () => onPatIteFun( { value : Math.max( iteDatObj.value ?? 0, picDatObj!.threshold ?? PIC_NAM_OBJ.THR_VAL_NUM ) } ) } // What: Refill Action Handler. Why: Refill must only raise the charge, never lower it. How: This patches the item's value to the larger of its current charge and the picker's threshold, or THR_VAL_NUM when none is set. // What: Non-Null Note. Why: The ease rows only render for an ease-mode picker, so a picker is always present here. How: The ! tells TypeScript picDatObj is set.
							/> // What: Charge Row Component. Why: This is ease-down's "Refill" row. How: This raises the item's charge to its picker's threshold, falling back to the shared ceiling.


						) }


					</React.Fragment>

					// #endregion Ease Direction Split


				) : hasWeiBoo ? ( // What: Weight Row Branch. Why: Weighted/dynamic show an editable weight stepper instead. How: This renders the weight label/subtitle plus a plain plus/minus control.


					<div
						className={ cssModObj.ediRowDiv }

						data-element-name-hook='ediRowDiv'
					>{ /* What: Editor Row Div Element. Why: This is the weighted/dynamic weight control row. How: This renders the label/subtitle plus the plus/minus weight stepper below. Its data-element-name-hook is read by the tours and help mode. */ }


						<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label and the live weight subtitle read as one stacked cluster. How: This wraps the label span and the subtitle span below. */ }


							<span className={ cssModObj.ediNamSpa }>Weight</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders the literal word "Weight". */ }

							<span
								key={ iteDatObj.weight }

								className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
							>{ iteDatObj.weight === 1 ? <><strong>baseline</strong> pick chance</> : <><strong>{ iteDatObj.weight }×</strong> more likely than w1</> }</span>{ /* What: Editor Sub Span Element. Why: The live weight subtitle needs its own fade-replace key so a change visibly refreshes it. How: This renders one of two phrasings depending on whether item.weight is the baseline 1, keyed by weight. */ }


						</div>

						<div
							className={ cssModObj.weiSteDiv }

							data-element-name-hook='weiSteDiv'
						>{ /* What: Weight Stepper Div Element. Why: The minus/value/plus trio reads as one compact control. How: This wraps both plus/minus buttons around the current weight display. Its data-element-name-hook is read by help mode. */ }


							<button
								className={ cssModObj.weiSteBut }

								disabled={ iteDatObj.weight <= 1 }

								aria-label='Less weight'

								onClick={ () => onPatIteFun( { weight : Math.max( 1, iteDatObj.weight - 1 ) } ) }
							>−</button>{ /* What: Weight Step Button Element. Why: This is the actual decrement control. How: This clamps the draft's weight down to a minimum of 1 via onPatIteFun. */ }

							<span className={ cssModObj.weiValSpa }>w{ iteDatObj.weight }</span>{ /* What: Weight Value Span Element. Why: The current weight needs a plain numeric display between the two buttons. How: This renders the literal "w" prefix plus item.weight. */ }

							<button
								className={ cssModObj.weiSteBut }

								disabled={ iteDatObj.weight >= 9 }

								aria-label='More weight'

								onClick={ () => onPatIteFun( { weight : Math.min( 9, iteDatObj.weight + 1 ) } ) }
							>+</button>{ /* What: Weight Step Button Element. Why: This is the actual increment control. How: This clamps the draft's weight up to a maximum of 9 via onPatIteFun. */ }


						</div>


					</div>


				) : ( // What: No-Weight Row Branch. Why: Random mode ignores weight entirely (it picks uniformly), so this row is purely informational. How: This renders a plain informational row with no stepper.


					<div
						className={ cssModObj.ediRowDiv }

						data-element-name-hook='ediRowDiv'
					>{ /* What: Editor Row Div Element. Why: Random mode still needs a "Weight" row for layout parity, but with no editable control. How: This renders a fixed explanatory subtitle and a plain "No weight" note instead of any stepper. Its data-element-name-hook is read by the tours and help mode. */ }


						<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label and its fixed explanatory subtitle read as one stacked cluster. How: This wraps the label span and the subtitle span below. */ }


							<span className={ cssModObj.ediNamSpa }>Weight</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders the literal word "Weight". */ }

							<span className={ cssModObj.ediSubSpa }>truly random items have equal chance</span>{ /* What: Editor Sub Span Element. Why: The user still deserves an explanation for why no weight control appears. How: This renders a fixed explanatory sentence. */ }


						</div>

						<span className={ cssModObj.weiNonSpa }>No weight</span>{ /* What: Weight None Span Element. Why: This row still needs SOME visible content where a control would otherwise sit. How: This renders the literal phrase "No weight". */ }


					</div>


				) }



				{ isaDynBoo && ( // What: Boost Row Visibility Check. Why: Only dynamic mode has a boost value worth showing/resetting. How: This renders the "Boost" row only while isaDynBoo is true.


					<div
						className={ cssModObj.ediRowDiv }

						data-element-name-hook='ediRowDiv'
					>{ /* What: Editor Row Div Element. Why: This is the dynamic-mode boost control row. How: This renders the label/subtitle plus a BooResCom control. Its data-element-name-hook is read by the tours and help mode. */ }


						<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label and the live boost subtitle read as one stacked cluster. How: This wraps the label span and the subtitle span below. */ }


							<span className={ cssModObj.ediNamSpa }>Boost</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders the literal word "Boost". */ }

							<span
								key={ ( iteDatObj.value || 0 ) > 0 ? 'boost' : 'none' } // What: Subtitle Key. Why: The subtitle fades between its boosted and unboosted text. How: This keys the span 'boost' while the item's value is above 0 and 'none' otherwise, so a change remounts it.

								className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
							>{ ( iteDatObj.value || 0 ) > 0 ? <><strong>+{ iteDatObj.value }</strong> to weight, resets when picked</> : <><strong>no bonus</strong> to weight, will increase when not picked</> }</span>{ /* What: Editor Sub Span Element. Why: The live boost subtitle needs its own fade-replace key so a change visibly refreshes it. How: This renders one of two phrasings depending on whether item.value is currently positive, keyed by which one is showing. */ }


						</div>



						<div className={ cssModObj.ediConDiv }>{ /* What: Editor Control Div Element. Why: The boost row's own reset control needs a consistent control-column slot, matching every other row. How: This wraps the BooResCom below. */ }


							<BooResCom
								booValNum={ iteDatObj.value || 0 } // What: Boost Value Fallback. Why: The boost control needs a number to show before the item has one. How: This passes iteDatObj.value, or 0 when it's missing.

								onResBooFun={ () => onPatIteFun( { value : 0 } ) }
							/>{ /* What: Boost Reset Component. Why: This is the actual control for zeroing out a dynamic item's own accumulated boost. How: This is passed item.value and writes 0 into the draft via onPatIteFun on reset. */ }


						</div>


					</div>


				) }



				<div
					className={ cssModObj.ediRowDiv }

					data-element-name-hook='ediRowDiv'
				>{ /* What: Editor Row Div Element. Why: Every mode, regardless of the branches above, still needs the same "Active"/"Inactive" toggle row. How: This renders the label/subtitle plus a plain switch button. Its data-element-name-hook is read by the tours and help mode. */ }


					<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label and the live active-state subtitle read as one stacked cluster. How: This wraps the label span and the subtitle span below. */ }


						<span
							key={ `lbl-${ !!iteDatObj.vacation }` }

							className={` ${ cssModObj.ediNamSpa }   ${ cssModObj.ediNamSpaFade } `}
						>{ iteDatObj.vacation ? 'Inactive' : 'Active' }</span>{ /* What: Editor Name Span Element. Why: The row's own heading text itself flips with the item's own current state. How: This renders "Inactive" or "Active" depending on item.vacation, keyed so the flip fades. */ }

						<span
							key={ `sub-${ !!iteDatObj.vacation }` }

							className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
						>{ iteDatObj.vacation ? <><strong>not eligible</strong> to be picked</> : <><strong>eligible</strong> to be picked</> }</span>{ /* What: Editor Sub Span Element. Why: The live eligibility subtitle needs its own fade-replace key so a toggle visibly refreshes it. How: This renders one of two phrasings depending on item.vacation, keyed the same way as the label above. */ }


					</div>

					<button
						className={ cssModObj.togSwiBut }

						data-element-name-hook='togSwiBut'

						aria-label={ iteDatObj.vacation ? 'Activate' : 'Deactivate' } // What: Toggle Label Text. Why: The switch's accessible name says what a press does. How: This reads "Activate" while the item is inactive and "Deactivate" otherwise.
						aria-pressed={ !iteDatObj.vacation }

						onClick={ () => onPatIteFun( { vacation : !iteDatObj.vacation } ) }
					>{ /* What: Toggle Switch Button Element. Why: This is the actual "Active"/"Inactive" toggle control. How: This flips the draft's vacation flag via onPatIteFun. Its data-element-name-hook is read by help mode and the test suites. */ }


						<i className={ cssModObj.swiKnoIta } />{ /* What: Switch Knob Italic Element. Why: This is the switch's own purely decorative sliding knob. How: This renders empty, positioned entirely via CSS off its parent button's own aria-pressed. */ }


					</button>


				</div>


			</div>



			{ conDelBoo ? ( // What: Confirm Delete Branch. Why: The delete confirm prompt replaces the plain footer entirely while it is up. How: This renders the confirm prompt while conDelBoo is true.


				<div
					key='confirm' // What: Confirm Key. Why: Each footer state should replay the footer swap fade when it appears. How: A new key remounts the row when the footer changes state.

					className={` ${ cssModObj.ediFooDiv }   ${ cssModObj.ediFooDivConfirm } `}

					data-element-name-hook='ediFooDiv'
				>{ /* What: Editor Footer Div Element. Why: This is the delete-confirm prompt's own root, replacing the plain footer row. How: This renders the confirm message and its own "Cancel"/"Delete" actions. Its data-element-name-hook is read by help mode. */ }


					<span className={ cssModObj.delMesSpa }>Delete this item?</span>{ /* What: Delete Message Span Element. Why: This asks the user to confirm before anything is actually removed. How: This renders the literal confirmation question. */ }



					<div className={ cssModObj.delActDiv }>{ /* What: Delete Actions Div Element. Why: The confirm's own "Cancel"/"Delete" buttons need to sit together. How: This wraps both ButBasCom elements below. */ }


						<ButBasCom
							kinValStr='ghost'
							sizValStr='sm'

							onClick={ () => setConDelBoo( false ) }
						>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This backs out of the delete confirm without changing anything. How: This closes conDelBoo, returning to the plain footer. */ }



						<ButBasCom
							data-element-name-hook='delActBut'

							kinValStr='danger'
							sizValStr='sm'

							onClick={ onDelIteFun }
						>Delete</ButBasCom>{ /* What: Button Base Component. Why: This is the actual, confirmed deletion trigger. How: This calls the caller's own onDelIteFun. Its data-element-name-hook is read by help mode. */ }


					</div>


				</div>


			) : ( // What: Plain Foot Branch. Why: The normal, non-confirming footer shows whenever conDelBoo is false. How: This renders the normal footer while conDelBoo is false.


				<div
					key='foot' // What: Footer Key. Why: Each footer state should replay the footer swap fade when it appears. How: A new key remounts the row when the footer changes state.

					className={ cssModObj.ediFooDiv }

					data-element-name-hook='ediFooDiv'
				>{ /* What: Editor Footer Div Element. Why: This is the normal footer, holding an optional "Delete" button (suppressed for a brand-new item) plus the "Cancel"/"Save" actions. A parent can hide the "Delete" button by setting --ent-del-dis, which this footer hands to ButBasCom's danger variant. How: This renders "Delete" (plain, or InfTipCom-wrapped and disabled while minIteBoo) unless isaNewBoo, then the "Cancel"/"Save" pair. Its data-element-name-hook is read by help mode. */ }


					{ !isaNewBoo && ( minIteBoo ? ( // What: Delete Visibility Check. Why: A brand-new item has nothing to delete yet, only to discard via "Cancel"/implicit-close; an existing item at the 2-item floor gets a disabled, explained "Delete" instead of a working one. How: This hides "Delete" for a new item, and otherwise shows the blocked-delete tip while minIteBoo holds, or the real "Delete" button.


						<InfTipCom
							className={ cssModObj.delTipSpa }

							labTexStr='Pickers require at least 2 items in their list, you need to add another item first or delete the entire picker instead.'
						>{ /* What: Info Tip Component. Why: A blocked delete still needs to explain itself on hover/tap, not just silently refuse. How: This wraps the disabled "Delete" button with the fixed floor-explanation text. */ }


							<ButBasCom
								data-element-name-hook='delActBut'

								disabled
								icoNamStr='traEle'
								kinValStr='danger'
								sizValStr='sm'
							>Delete</ButBasCom>{ /* What: Button Base Component. Why: This shows the disabled "Delete" control the wrapping InfTipCom explains. How: This never fires, since disabled is always set in this branch. Its data-element-name-hook is read by help mode. */ }


						</InfTipCom>


					) : ( // What: Working Delete Branch. Why: With more than 2 items in the pool, or no count given, a real working "Delete" button belongs here instead. How: This renders the else branch, taken while minIteBoo is false.


						<ButBasCom
							data-element-name-hook='delActBut'

							icoNamStr='traEle'
							kinValStr='danger'
							sizValStr='sm'

							onClick={ () => setConDelBoo( true ) }
						>Delete</ButBasCom> // What: Button Base Component. Why: This opens the delete confirm prompt above instead of deleting immediately. How: This sets conDelBoo to true. Its data-element-name-hook is read by help mode.


					))}



					<div className={ cssModObj.fooRigDiv }>{ /* What: Footer Right Div Element. Why: "Cancel" and "Save" read as a pair, right-aligned opposite "Delete". How: This wraps both ButBasCom elements below. */ }


						<ButBasCom
							data-element-name-hook='iteCanBut'

							kinValStr='ghost'
							sizValStr='sm'

							onClick={ onCanEdiFun }
						>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This discards the draft's edits. How: This calls the caller's own onCanEdiFun. Its data-element-name-hook is read by the tours and the test suites. */ }



						<ButBasCom
							data-element-name-hook='iteSavBut'

							kinValStr='ghost'
							sizValStr='sm'

							onClick={ onSavEdiFun }
						>Save</ButBasCom>{ /* What: Button Base Component. Why: This commits the draft's edits. How: This calls the caller's own onSavEdiFun. Its data-element-name-hook is read by the tours and the test suites. */ }


					</div>


				</div>


			) }


		</div>


	);


}

// #endregion EntEdiCom

// #endregion Components



// #region Exports

export { EntEdiCom }; // What: Named Export. Why: The item editor is one shared component. How: This exports EntEdiCom by name.

// #endregion Exports


