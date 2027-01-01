


// #region Imports

import cssModObj from './entry-editor.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in entry-editor.module.css to its hashed module class.
import React     from 'react';                     // What: React. Why: This is the UI library EntEdiCom is built on. How: This is used directly (React.Fragment, for one) instead of importing individual named hooks.


import { BooResCom   } from './boost-reset.tsx';    // What: Boost Reset Component. Why: A dynamic-mode item's inline editor needs a control for resetting its boost value back to 0. How: This is rendered inside EntEdiCom's own Boost row.
import { ButBasCom   } from './button.tsx';         // What: Button Base Component. Why: The blocked "Delete" control is a shared styled button. How: This is rendered as the disabled "Delete" inside the blocked-delete tip.
import { CAD_NAM_OBJ } from '../core/cadence.ts';   // What: Cadence Namespace Object. Why: An ease item's day range reads in its picker's own cadence unit. How: This is called via CAD_NAM_OBJ.uniWorFun to word the "Soonest"/"Latest" range in the picker's own unit (days, weeks, months, or years).
import { ChrRowCom   } from './ease-rows.tsx';      // What: Charge Row Component. Why: An ease item's full-charge row, "Fill" or "Refill", is shared with the conditional controls. How: This is rendered once, inside EntEdiCom's ease rows, with its words picked by direction.
import { EasRowCom   } from './ease-rows.tsx';      // What: Ease Row Component. Why: An ease item's Soonest/Latest bound rows are shared with the conditional controls. How: This is rendered once per ease bound, inside EntEdiCom's ease rows.
import { EdiFooCom   } from './editor-footer.tsx';  // What: Editor Footer Component. Why: The item editor's "Delete"/"Cancel"/"Save" row and its delete confirm are the shared footer. How: This is rendered at the bottom of EntEdiCom, with the item editor's own classes and blocked "Delete" tip.
import { EUR_WAR_STR } from '../constants.ts';      // What: Ease-Up-Range Warning String. Why: An ease-up item's Soonest/Latest row needs its own explanatory warning text. How: This is passed as the label of the InfTipCom built in eurTipEle.
import { InfTipCom   } from './info-tip.tsx';       // What: Info Tip Component. Why: The ease range rows need an inline explanation of what their values mean. How: This renders an info bubble carrying EUR_WAR_STR next to those rows.
import { LAT_LAB_OBJ } from './ease-rows.tsx';      // What: Latest Label Object. Why: An ease item's later bound row is named by its direction. How: This is read for that row's heading.
import { NonRowCom   } from './ease-rows.tsx';      // What: None Row Component. Why: A random item's "No weight" row is shared with the conditional controls. How: This is rendered in place of the weight stepper when the item's picker is random.
import { PIC_NAM_OBJ } from '../core/pickers.ts';   // What: Pickers Namespace Object. Why: An item with no ease band of its own falls back to its picker's average band, the ease day range converts between drift values and days, and the Fill and Refill rows check the picker's threshold. How: This is called for the ease band, day conversion, and threshold helpers (PIC_NAM_OBJ.aveEasFun, for one). It also checks which kind a mode is.
import { SOO_LAB_OBJ } from './ease-rows.tsx';      // What: Soonest Label Object. Why: An ease item's sooner bound row is named by its direction. How: This is read for that row's heading.
import { TogSwiCom   } from './toggle-switch.tsx';  // What: Toggle Switch Component. Why: The Active row's switch is shared with the conditional controls. How: This is rendered in EntEdiCom's Active row.
import { WeiSteCom   } from './weight-stepper.tsx'; // What: Weight Stepper Component. Why: The weight row's minus, value, and plus control is shared with the conditional controls' odds row. How: This is rendered in EntEdiCom's weight row for weighted and dynamic items.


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
 *  - Constants
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const LAT_MAX_NUM = 90; // What: Latest Maximum Number. Why: An item's later ease bound stops at one longest day count. How: The bound's stepper and its commit clamp read this.
const SOO_MAX_NUM = 60; // What: Soonest Maximum Number. Why: An item's sooner ease bound stops at one longest day count. How: The bound's stepper and its commit clamp read this.
const WEI_MAX_NUM = 9;  // What: Weight Maximum Number. Why: An item's weight stops at one ceiling. How: The weight stepper's raise button reads this.
const WEI_MIN_NUM = 1;  // What: Weight Minimum Number. Why: An item's weight stops at one floor. How: The weight stepper's lower button reads this.

// #endregion Constants



// #region Components

type ElcProTyp = { children : React.ReactNode, heaTexStr : string, namKeyStr? : string, subKeyStr : string }; // What: Editor-Label-Component Props Type. Why: Each editor row shows its heading over a live subtitle that fades when it changes, and in one row the heading fades too. How: This types the subtitle children, the heading, its optional key, and the subtitle key EdiLabCom takes.

// #region EdiLabCom

/**
 * EdiLabCom = Editor Label Component
 *
 * @summary
 * Draws an editor row's label cluster: the row's heading with its live
 * subtitle stacked under it. The subtitle's span is keyed on subKeyStr, so
 * a new key remounts it and replays its fade, and a heading given namKeyStr
 * is keyed and fades the same way.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.children  - Children: The subtitle's content.
 * @param props.heaTexStr - Heading Text String: The row's heading text.
 * @param props.namKeyStr - Name Key String: The key that remounts the
 *                          heading when it changes, none for a heading that
 *                          never changes.
 * @param props.subKeyStr - Subtitle Key String: The key that remounts the
 *                          subtitle when it changes.
 *
 * @returns The heading and its live subtitle.
 *
 * @example
 * ```tsx
 * EdiLabCom({ children, heaTexStr, namKeyStr, ... }) // => <EdiLabCom />
 * ```
 *
*/

function EdiLabCom ( { children, heaTexStr, namKeyStr, subKeyStr } : ElcProTyp ) : React.JSX.Element {


	return (


		<div className={ cssModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label and the live subtitle read as one stacked cluster. How: This wraps the heading span and the subtitle span below. */ }


			<span
				key={ namKeyStr } // What: Name Key. Why: A heading that changes must replay its fade. How: This keys the span on namKeyStr, so a new key remounts it.

				className={` ${ cssModObj.ediNamSpa }   ${ namKeyStr ? cssModObj.ediNamSpaFade : '' } `}
			>{ heaTexStr }</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders heaTexStr, and its ediNamSpaFade class plays the fade when namKeyStr is set. */ }

			<span
				key={ subKeyStr } // What: Subtitle Key. Why: The live subtitle must replay its fade when its meaning changes. How: This keys the span on subKeyStr, so a new key remounts it.

				className={` ${ cssModObj.ediSubSpa }   ${ cssModObj.ediSubSpaFade } `}
			>{ children }</span>{ /* What: Editor Sub Span Element. Why: This is the live subtitle of the row's own setting. How: This renders the children, and its ediSubSpaFade class plays the fade. */ }


		</div>


	);


}

// #endregion EdiLabCom



type EecProTyp = { isaNewBoo? : boolean, iteCouNum? : number, iteDatObj : IteRcdTyp, onCanEdiFun : () => void, onDelIteFun? : () => void, onPatIteFun : ( patValObj : Partial< IteRcdTyp > ) => void, onSavEdiFun : () => void, picDatObj : Partial< PicRcdTyp > | null, picIteArr? : IteRcdTyp[] }; // What: Entry-Editor-Component Props Type. Why: The editor edits one draft item against its picker, which can itself be an unsaved draft, and hands every change, save, cancel, and delete to its parent. How: This types EntEdiCom's props, with the new flag, count, delete handler, and item list optional.

// #region EntEdiCom

/**
 * EntEdiCom = Entry Editor Component
 *
 * @summary
 * The shared inline editor for a picker item, shared across tabs so each of
 * them edits an item identically: the rows its picker's mode calls for (a
 * weight stepper, for one), an "Active"/"Inactive" toggle, and a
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
 *                            for its mode, cadence, threshold, and ID.
 * @param props.picIteArr   - Picker Item Array: Every item, used to average
 *                            a fallback ease band for an unstamped item,
 *                            defaulting to none.
 *
 * @returns The editor's rows and its footer, whose row becomes the delete
 *          confirm prompt while one is showing.
 *
 * @example
 * ```tsx
 * EntEdiCom({ isaNewBoo, iteCouNum, iteDatObj, ... }) // => <EntEdiCom />
 * ```
 *
*/

function EntEdiCom ( { isaNewBoo, iteCouNum, iteDatObj, onCanEdiFun, onDelIteFun, onPatIteFun, onSavEdiFun, picDatObj, picIteArr = [] } : EecProTyp ) : React.JSX.Element {


	const minIteBoo = iteCouNum != null && iteCouNum <= PIC_NAM_OBJ.MIN_ITE_NUM; // What: Minimum Item Boolean. Why: A picker needs at least 2 items for a pick to be a real choice, so this one must be refused if deleting it would drop below that; iteCouNum is the picker's current total including this item, and a caller that never wires it up (undefined) is treated as unrestricted rather than silently blocking. How: This is true only when iteCouNum is actually known and already at or under 2.



	// #region Mode-Derived Display Values

	const picModStr = picDatObj ? picDatObj.mode : 'random';                // What: Picker Mode String. Why: Nearly every row below renders differently depending on the picker's own mode. How: This reads picker.mode, falling back to 'random' when no picker was passed at all.
	const isaEasBoo = PIC_NAM_OBJ.isaEasFun( picModStr ); // What: Is-An Ease Boolean. Why: Ease-up/ease-down show a cadence range instead of a weight stepper, since weight is irrelevant to those modes. How: This is true for either ease mode.
	const hasWeiBoo = PIC_NAM_OBJ.isaWeiFun( picModStr );  // What: Has Weight Boolean. Why: Weight is only a real lever for weighted/dynamic; random picks uniformly and ease modes ignore it entirely. How: This is true for either of those two modes.
	const isaDynBoo = picModStr === 'dynamic';                              // What: Is-A Dynamic Boolean. Why: Only dynamic mode also shows the Boost row beneath its weight stepper. How: This is true only when picModStr is 'dynamic'.

	// #endregion Mode-Derived Display Values



	// #region Ease Band Resolution

	const falEasObj = picDatObj ? PIC_NAM_OBJ.aveEasFun( picIteArr, picDatObj.id ) : null; // What: Fallback Ease Object. Why: An item with no ease band of its own (e.g. one added before per-item stamping existed) needs the same fallback the picking engine itself uses. How: This calls PIC_NAM_OBJ.aveEasFun against this picker's own items.

	const { easeMax : easMaxNum, easeMin : easMinNum } = PIC_NAM_OBJ.iteEasFun( iteDatObj, falEasObj ); // What: Ease Maximum Number. Why: This is the item's own resolved upper drift bound, read once and reused throughout this region. How: This destructures iteEasFun's easeMax, which falls back to falEasObj's own, then the engine's default band. // What: Ease Minimum Number. Why: This is the item's own resolved lower drift bound, read once and reused throughout this region. How: This destructures iteEasFun's easeMin, which falls back the same way.

	const sooDayNum = PIC_NAM_OBJ.driDayFun( easMaxNum ); // What: Soonest Day Number. Why: The Soonest/Shortest row needs this as a plain day count to display and edit. How: This converts easMaxNum via PIC_NAM_OBJ.driDayFun.
	const latDayNum = PIC_NAM_OBJ.driDayFun( easMinNum ); // What: Latest Day Number. Why: The Latest/Longest row needs this as a plain day count to display and edit. How: This converts easMinNum via PIC_NAM_OBJ.driDayFun.



	// #region setSooFun

	/**
	 * setSooFun = Set Soonest Function
	 *
	 * @summary
	 * NumSteCom's handler for the "Soonest" (or "Shortest") day count. It
	 * clamps the typed count, converts it back to a drift value, and writes it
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


		const newMaxNum = PIC_NAM_OBJ.claDriFun( dayCouNum, SOO_MAX_NUM ); // What: New Maximum Number. Why: The typed day count needs converting back into the drift value item.easeMax actually stores. How: This clamps dayCouNum to [1, 60] then converts it via PIC_NAM_OBJ.claDriFun.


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
	 * the typed count, converts it back to a drift value, and writes it into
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


		const newMinNum = PIC_NAM_OBJ.claDriFun( dayCouNum, LAT_MAX_NUM ); // What: New Minimum Number. Why: The typed day count needs converting back into the drift value item.easeMin actually stores. How: This clamps dayCouNum to [1, 90] then converts it via PIC_NAM_OBJ.claDriFun.


		onPatIteFun({ // What: Patch Item Call. Why: Raising easeMin can push it above the existing easeMax, which would invert the band. How: This writes the new easeMin into the draft, clamping easeMax up to match if it would otherwise fall under the new easeMin.


			easeMax : Math.max( easMaxNum, newMinNum ), // What: Ease Maximum. Why: The band must never invert. How: This keeps the current easeMax unless it now falls under newMinNum.
			easeMin : newMinNum                         // What: Ease Minimum. Why: This is the new lower drift bound the user just typed. How: This writes newMinNum.


		});


	};

	// #endregion setLatFun



	const isaDowBoo = picModStr === 'ease-down';          // What: Is-A Down Boolean. Why: Ease-down uses different row labels/phrasing ("Shortest"/"Longest"/"Refill") than ease-up ("Soonest"/"Latest"/"Fill"). How: This is true only when picModStr is 'ease-down'.
	const sooLabStr = isaDowBoo ? SOO_LAB_OBJ[ 'ease-down' ] : SOO_LAB_OBJ[ 'ease-up' ]; // What: Soonest Label String. Why: The Soonest row's own heading text differs by direction. How: This reads SOO_LAB_OBJ for ease-down or ease-up.
	const latLabStr = isaDowBoo ? LAT_LAB_OBJ[ 'ease-down' ] : LAT_LAB_OBJ[ 'ease-up' ];   // What: Latest Label String. Why: The Latest row's own heading text differs by direction. How: This reads LAT_LAB_OBJ for ease-down or ease-up.



	const uniWorFun = ( valCouNum : number ) => CAD_NAM_OBJ.uniWorFun( picDatObj && picDatObj.cadence, valCouNum ); // What: Unit Word Function. Why: Every day count below needs a correctly-pluralized cadence unit word next to it. How: This calls CAD_NAM_OBJ.uniWorFun with the picker's own cadence and valCouNum.
	const subKeyFun = ( dayValNum : number ) => `${ isaDowBoo }-${ dayValNum }-${ uniWorFun( dayValNum ) }`;        // What: Subtitle Key Function. Why: Both range rows re-fade their subtitle by the same rule. How: This joins the direction, day count, and unit word.


	const sooStrEle = <strong>{ sooDayNum } { uniWorFun( sooDayNum ) }</strong>; // What: Soonest Strong Element. Why: Both directions bold the same lower bound. How: This pairs the day count with its unit word.
	const latStrEle = <strong>{ latDayNum } { uniWorFun( latDayNum ) }</strong>; // What: Latest Strong Element. Why: Both directions bold the same upper bound. How: This pairs the day count with its unit word.

	const sooSubEle = isaDowBoo // What: Soonest Subtitle Element. Why: The Soonest/Shortest row's own subtitle phrasing differs by direction. How: This renders "stays picked N days minimum" for ease-down, or "N days until pickable again" otherwise.
		? <>stays picked { sooStrEle } minimum</>  // What: Ease-Down Soonest Branch. Why: Ease-down's lower bound is a minimum stay. How: This phrases it as "stays picked N days minimum".
		: <>{ sooStrEle } until pickable again</>; // What: Ease-Up Soonest Branch. Why: Ease-up's lower bound is a cooldown before the item can return. How: This phrases it as "N days until pickable again".

	const latSubEle = isaDowBoo // What: Latest Subtitle Element. Why: The Latest/Longest row's own subtitle phrasing differs by direction. How: This renders "stays picked N days maximum" for ease-down, or "N days until pick is mandatory" otherwise.
		? <>stays picked { latStrEle } maximum</>     // What: Ease-Down Latest Branch. Why: Ease-down's upper bound is a maximum stay. How: This phrases it as "stays picked N days maximum".
		: <>{ latStrEle } until pick is mandatory</>; // What: Ease-Up Latest Branch. Why: Ease-up's upper bound is when the item is forced back in. How: This phrases it as "N days until pick is mandatory".

	const chrValNum = iteDatObj.value ?? 0;                          // What: Charge Value Number. Why: The Fill, Refill, and Boost rows all show or compare the item's value. How: This reads item.value, treating a missing one as 0.
	const thrValNum = PIC_NAM_OBJ.thrValFun( picDatObj?.threshold ); // What: Threshold Value Number. Why: A picker with no threshold of its own still needs a ceiling for the Fill and Refill rows to check against. How: This reads the picker's threshold, or THR_VAL_NUM when none is set.
	const chrFulBoo = chrValNum >= thrValNum;                        // What: Charge Full Boolean. Why: The Fill and Refill rows word and disable a full item differently. How: This is true once the charge reaches the threshold.

	const chrSubEle = !chrFulBoo // What: Charge Subtitle Element. Why: The Fill and Refill rows' live summary words the charge differently below the picker's own threshold, at it for ease-down, and at it for ease-up. How: This renders the partial phrasing while chrFulBoo is false, and otherwise the full phrasing, which Fill follows with the charge.
		? <>item at <strong>{ Math.round( chrValNum ) } charge</strong></>            // What: Partial Charge Branch. Why: Below the threshold the summary gives the charge. How: This phrases it as "item at N charge".
		: isaDowBoo                                                                   // What: Full Charge Direction Check. Why: Ease-down's full summary omits the charge while ease-up's gives it. How: This branches on isaDowBoo.
		? <>item is <strong>fully charged</strong></>                                 // What: Ease-Down Full Branch. Why: Ease-down's Refill row only needs to say the item is full. How: This phrases it as "item is fully charged".
		: <>item is <strong>fully charged</strong> at { Math.round( chrValNum ) }</>; // What: Ease-Up Full Branch. Why: Ease-up's Fill row also gives the charge at full. How: This phrases it as "item is fully charged at N".

	const eurTipEle = picModStr === 'ease-up' ? ( // What: Ease-Up Range Tip Element. Why: Only ease-up needs its own inline warning about item competition at high item counts. How: This renders the InfTipCom only while picModStr is 'ease-up', and nothing otherwise.


		<InfTipCom
			className={ cssModObj.helIcoSpa }

			labTexStr={ EUR_WAR_STR }
		>?</InfTipCom> // What: Info Tip Component. Why: Ease-up specifically needs its own warning about item competition at high item counts. How: This renders only for ease-up, labeled with EUR_WAR_STR.


	) : null; // What: No Tip Branch. Why: Ease-down shows no warning beside its bound rows. How: This renders nothing.

	// #endregion Ease Band Resolution



	return (


		<div
			className={ cssModObj.entEdiDiv }

			data-element-name-hook='entEdiDiv'
		>{ /* What: Entry Editor Div Element. Why: This is EntEdiCom's own root wrapper. How: This renders the mode-specific rows above a confirm-gated footer. Its data-element-name-hook is read by help mode. */ }


			<div className={ cssModObj.ediLisDiv }>{ /* What: Editor List Div Element. Why: Every mode-specific control row shares this one column. How: This renders exactly one of the ease/weight/no-weight branches, plus the optional Boost row and the always-present Active/Inactive row. */ }


				{ isaEasBoo ? ( // What: Ease Rows Branch. Why: Ease-up/ease-down show a cadence range instead of a weight stepper. How: This renders the Soonest/Latest rows while isaEasBoo is true.


					// #region Ease Direction Split

					/**
					 * entry-editor.tsx = Ease Direction Split
					 *
					 * @summary
					 * The rows below carry which direction they belong to
					 * (isaDowBoo), so help mode can tell the two directions
					 * apart (see the help catalogs' itemChargeRangeUp and
					 * itemChargeRangeDown): "Soonest", "Latest", and "Fill"
					 * (ease-up) and "Shortest", "Longest", and "Refill"
					 * (ease-down) get entirely different tip copy, not just
					 * relabeled headings.
					 *
					 * @author z4nta0 <https://github.com/z4nta0>
					 *
					*/

					<React.Fragment>{ /* What: Ease Rows Fragment. Why: The Soonest/Latest rows plus one direction-specific Fill/Refill row are true siblings with no shared wrapper of their own. How: This groups all 3 without adding an extra DOM node. */ }


						<EasRowCom
							claModObj={ cssModObj }
							dayValNum={ sooDayNum }
							isaDowBoo={ isaDowBoo }
							labTexStr={ sooLabStr }
							maxValNum={ SOO_MAX_NUM }
							rowTipEle={ eurTipEle }
							subKeyStr={ subKeyFun( sooDayNum ) } // What: Subtitle Key String. Why: The subtitle should re-fade whenever the direction, day count, or unit word changes. How: This joins isaDowBoo, the day count, and the unit word into one key.
							subTexEle={ sooSubEle }
							uniWorStr={ uniWorFun( sooDayNum ) }

							ariLabStr={ `${ sooLabStr } for ${ iteDatObj.name }` }

							onSetValFun={ setSooFun }
						/>{ /* What: Ease Row Component. Why: This is the Soonest/Shortest control row. How: This renders the row's own label, subtitle, and day count stepper, clamped to [1, 60]. The row it renders carries a data-element-name-hook that the tours and help mode read. */ }



						<EasRowCom
							claModObj={ cssModObj }
							dayValNum={ latDayNum }
							isaDowBoo={ isaDowBoo }
							labTexStr={ latLabStr }
							maxValNum={ LAT_MAX_NUM }
							rowTipEle={ eurTipEle }
							subKeyStr={ subKeyFun( latDayNum ) } // What: Subtitle Key String. Why: The subtitle should re-fade whenever the direction, day count, or unit word changes. How: This joins isaDowBoo, the day count, and the unit word into one key.
							subTexEle={ latSubEle }
							uniWorStr={ uniWorFun( latDayNum ) }

							ariLabStr={ `${ latLabStr } for ${ iteDatObj.name }` }

							onSetValFun={ setLatFun }
						/>{ /* What: Ease Row Component. Why: This is the Latest/Longest control row. How: This renders the row's own label, subtitle, and day count stepper, clamped to [1, 90]. The row it renders carries a data-element-name-hook that the tours and help mode read. */ }



						{ isaEasBoo && ( // What: Charge Row Visibility Check. Why: Only the ease modes offer an instant-fill shortcut for their own charge. How: This renders the row only while isaEasBoo is true, with isaDowBoo choosing "Refill" over "Fill".


							<ChrRowCom
								key={ isaDowBoo ? 'down' : 'up' } // What: Charge Row Key. Why: A mode switch between ease-up and ease-down must remount the row. How: This is 'down' while isaDowBoo is true, and 'up' otherwise.

								claModObj={ cssModObj }
								isaDisBoo={ chrFulBoo }
								isaDowBoo={ isaDowBoo }
								isaFulBoo={ chrFulBoo }
								labTexStr={ isaDowBoo ? 'Refill' : 'Fill' } // What: Label Text String. Why: Ease-down reads "Refill" and ease-up reads "Fill". How: This picks the label by isaDowBoo.
								subTexEle={ chrSubEle }

								onFilActFun={ () => onPatIteFun( { value : Math.max( chrValNum, thrValNum ) } ) } // What: On Fill Action Function. Why: "Fill" or "Refill" must only raise the charge, never lower it. How: This patches the item's value to the larger of its current charge and the picker's threshold, or THR_VAL_NUM when none is set.
							/> // What: Charge Row Component. Why: This is the Fill row under ease-up and the Refill row under ease-down. How: This raises the item's charge to its picker's threshold, falling back to the shared ceiling.


						) }


					</React.Fragment>

					// #endregion Ease Direction Split


				) : hasWeiBoo ? ( // What: Weight Row Branch. Why: Weighted/dynamic show an editable weight stepper instead. How: This renders the weight label/subtitle plus a plain plus/minus control.


					<div
						className={ cssModObj.ediRowDiv }

						data-element-name-hook='ediRowDiv'
					>{ /* What: Editor Row Div Element. Why: This is the weighted/dynamic weight control row. How: This renders the label/subtitle plus the plus/minus weight stepper below. Its data-element-name-hook is read by the tours and help mode. */ }


						<EdiLabCom
							heaTexStr='Weight'
							subKeyStr={ String( iteDatObj.weight ) }
						>{ /* What: Editor Label Component. Why: The label and the live weight subtitle read as one stacked cluster, the subtitle refreshing with a fade whenever the weight changes. How: This renders the label "Weight" and a subtitle of one of two phrasings depending on whether item.weight is the baseline 1, keyed by weight. */ }


							{ iteDatObj.weight === 1 ? <><strong>baseline</strong> pick chance</> : <><strong>{ iteDatObj.weight }×</strong> more likely than w1</> }{ /* What: Weight Subtitle Choice. Why: The subtitle should say whether the item's weight is the baseline or a multiple of it. How: This shows "baseline pick chance" while the weight is 1 and the multiple otherwise. */ }


						</EdiLabCom>



						<WeiSteCom
							claModObj={ cssModObj }
							isaLowBoo={ iteDatObj.weight <= WEI_MIN_NUM }
							isaRaiBoo={ iteDatObj.weight >= WEI_MAX_NUM }
							valTexStr={ `w${ iteDatObj.weight }` }

							lowAriStr='Less weight'
							raiAriStr='More weight'

							onLowWeiFun={ () => onPatIteFun( { weight : Math.max( WEI_MIN_NUM, iteDatObj.weight - 1 ) } ) } // What: On Lower Weight Function. Why: The weight never drops below WEI_MIN_NUM. How: This clamps the draft's weight down to a minimum of 1 via onPatIteFun.
							onRaiWeiFun={ () => onPatIteFun( { weight : Math.min( WEI_MAX_NUM, iteDatObj.weight + 1 ) } ) } // What: On Raise Weight Function. Why: The weight never rises above WEI_MAX_NUM. How: This clamps the draft's weight up to a maximum of 9 via onPatIteFun.
						/>{ /* What: Weight Stepper Component. Why: The weighted/dynamic weight needs a compact minus/value/plus control. How: This shows "w" and the item's weight between the two buttons, each disabled at its limit. Its stepper div carries a data-element-name-hook that help mode reads. */ }


					</div>


				) : ( // What: No-Weight Row Branch. Why: Random mode ignores weight entirely (it picks uniformly), so this row is purely informational. How: This renders a plain informational row with no stepper.


					<NonRowCom
						claModObj={ cssModObj }
						subTexStr='truly random items have equal chance'
					/> // What: None Row Component. Why: Random mode ignores weight entirely, so the shared Weight row is purely informational. How: This shows a fixed subtitle and a "No weight" note in place of a stepper.


				) }



				{ isaDynBoo && ( // What: Boost Row Visibility Check. Why: Only dynamic mode has a boost value worth showing/resetting. How: This renders the Boost row only while isaDynBoo is true.


					<div
						className={ cssModObj.ediRowDiv }

						data-element-name-hook='ediRowDiv'
					>{ /* What: Editor Row Div Element. Why: This is the dynamic-mode boost control row. How: This renders the label/subtitle plus a BooResCom control. Its data-element-name-hook is read by the tours and help mode. */ }


						<EdiLabCom
							heaTexStr='Boost'
							subKeyStr={ chrValNum > 0 ? 'boost' : 'none' } // What: Subtitle Key String. Why: The subtitle fades between its boosted and unboosted text. How: This keys the span 'boost' while chrValNum is above 0 and 'none' otherwise, so a change remounts it.
						>{ /* What: Editor Label Component. Why: The label and the live boost subtitle read as one stacked cluster, the subtitle refreshing with a fade between its boosted and unboosted text. How: This renders the label "Boost" and a subtitle of one of two phrasings depending on whether item.value is currently positive. */ }


							{ chrValNum > 0 ? <><strong>+{ iteDatObj.value }</strong> to weight, resets when picked</> : <><strong>no bonus</strong> to weight, increases when not picked</> }{ /* What: Boost Subtitle Choice. Why: The subtitle should say whether the item currently carries a boost. How: This shows the boost amount while the value is above 0 and "no bonus" otherwise. */ }


						</EdiLabCom>



						<div className={ cssModObj.ediConDiv }>{ /* What: Editor Control Div Element. Why: The boost row's own reset control needs a control-column slot beside its label. How: This wraps the BooResCom below. */ }


							<BooResCom
								booValNum={ chrValNum } // What: Boost Value Number. Why: The boost control needs a number to show before the item has one. How: This passes chrValNum, which is 0 when the item has no value.

								onResBooFun={ () => onPatIteFun( { value : 0 } ) }
							/>{ /* What: Boost Reset Component. Why: This is the actual control for zeroing out a dynamic item's own accumulated boost. How: This is passed item.value and writes 0 into the draft via onPatIteFun on reset. */ }


						</div>


					</div>


				) }



				<div
					className={ cssModObj.ediRowDiv }

					data-element-name-hook='ediRowDiv'
				>{ /* What: Editor Row Div Element. Why: Every mode, regardless of the branches above, still needs the same Active/Inactive toggle row. How: This renders the label/subtitle plus a plain switch button. Its data-element-name-hook is read by the tours and help mode. */ }


					<EdiLabCom
						heaTexStr={ iteDatObj.vacation ? 'Inactive' : 'Active' } // What: Heading Text String. Why: The row's own heading text itself flips with the item's own current state. How: This reads "Inactive" or "Active" depending on item.vacation, which the label fades to.
						namKeyStr={ `lbl-${ !!iteDatObj.vacation }` }
						subKeyStr={ `sub-${ !!iteDatObj.vacation }` }
					>{ /* What: Editor Label Component. Why: The label and the live eligibility subtitle read as one stacked cluster, both fading when the item's own state flips. How: This renders the heading and a subtitle of one of two phrasings depending on item.vacation, each keyed so the flip fades. */ }


						{ iteDatObj.vacation ? <><strong>not eligible</strong> to be picked</> : <><strong>eligible</strong> to be picked</> }{ /* What: Eligibility Subtitle Choice. Why: The subtitle should say whether the item can currently be picked. How: This shows "not eligible" while the item is on vacation and "eligible" otherwise. */ }


					</EdiLabCom>



					<TogSwiCom
						claModObj={ cssModObj }

						ariActBoo={ !iteDatObj.vacation }
						ariLabStr={ iteDatObj.vacation ? 'Activate' : 'Deactivate' } // What: ARIA Label String. Why: The switch's accessible name says what a press does. How: This reads "Activate" while the item is inactive and "Deactivate" otherwise.

						onTogSwiFun={ () => onPatIteFun( { vacation : !iteDatObj.vacation } ) }
					/>{ /* What: Toggle Switch Component. Why: This is the actual "Active"/"Inactive" toggle control. How: This flips the draft's vacation flag via onPatIteFun, marked pressed while the item is active. Its button carries a data-element-name-hook that help mode and the test suites read. */ }


				</div>


			</div>



			<EdiFooCom
				bloDelEle={ minIteBoo ? ( // What: Blocked Delete Element. Why: An existing item at the 2-item floor gets a disabled, explained "Delete" instead of a working one. How: This is the blocked-delete tip while minIteBoo holds, and nothing otherwise, so the footer draws its own working "Delete".


					<InfTipCom
						className={ cssModObj.delTipSpa }

						labTexStr='Pickers require at least 2 items in their list. Add another item first, or delete the entire picker instead.'
					>{ /* What: Info Tip Component. Why: A blocked delete still needs to explain itself on hover/tap, not just silently refuse. How: This wraps the disabled "Delete" button with the fixed floor-explanation text. */ }


						<ButBasCom
							data-element-name-hook='delActBut'

							disabled
							icoNamStr='traEle'
							kinValStr='danger'
							sizValStr='sm'
						>Delete</ButBasCom>{ /* What: Button Base Component. Why: This shows the disabled "Delete" control the wrapping InfTipCom explains. How: This never fires, since disabled is always set in this branch. Its data-element-name-hook is read by help mode. */ }


					</InfTipCom>


				) : undefined }
				canHooStr='iteCanBut' // What: Cancel Hook String. Why: The tours and the test suites find the item editor's "Cancel" by this hook. How: This names the hook EdiFooCom puts on the plain footer's "Cancel".
				claModObj={ cssModObj }
				delMesStr='Delete this item?'
				isaNewBoo={ isaNewBoo }
				savHooStr='iteSavBut' // What: Save Hook String. Why: The tours and the test suites find the item editor's "Save" by this hook. How: This names the hook EdiFooCom puts on the plain footer's "Save".

				onCanTasFun={ onCanEdiFun }
				onDelTasFun={ onDelIteFun! } // What: On Delete Task Function. Why: The footer's delete confirm removes the item being edited. How: This passes the editor's delete handler. // What: Non-Null Note. Why: EdiFooCom's delete handler is required, and its confirm opens only from the footer's own "Delete" button, which a caller that passes no onDelIteFun hides through --ent-del-dis. How: The ! tells TypeScript the handler exists, since it is only called once that button has been pressed.
				onDonTasFun={ onSavEdiFun }
			/>{ /* What: Editor Footer Component. Why: The item editor ends in the shared "Delete"/"Cancel"/"Save" row, whose delete confirm hands focus on. How: This renders EdiFooCom with this editor's own classes, confirm question, hooks, and blocked-delete tip. */ }


		</div>


	);


}

// #endregion EntEdiCom

// #endregion Components



// #region Exports

export { EntEdiCom }; // What: Named Export. Why: The item editor is one shared component. How: This exports EntEdiCom by name.

// #endregion Exports


