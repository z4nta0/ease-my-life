


// #region Imports

import { FilButCom } from './fill-button.tsx';    // What: Fill Button Component. Why: A full-charge row needs a button that instantly fills the charge. How: This is rendered inside ChrRowCom, labeled per direction.
import { NumSteCom } from './number-stepper.tsx'; // What: Number Stepper Component. Why: A bound row needs a shared plus/minus numeric control for its day count. How: This is rendered inside EasRowCom's control cluster.

// #endregion Imports



/**
 * ease-rows.tsx = Ease Rows
 *
 * @summary
 * The settings rows the item editor and the conditional controls share for
 * their modes: the full-charge row ("Fill" or "Refill") and the bound row
 * ("Soonest"/"Shortest" or "Latest"/"Longest") of the ease modes, and the
 * "No weight" row of random mode. Each caller hands in its own module's
 * classes, since the two editors style the same markup differently, along
 * with the label, the subtitle, and the handlers.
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

const LAT_LAB_OBJ = { 'ease-down' : 'Longest',  'ease-up' : 'Latest'  }; // What: Latest Label Object. Why: The later bound is named differently for each ease direction. How: This holds its label for ease-down and for ease-up.
const SOO_LAB_OBJ = { 'ease-down' : 'Shortest', 'ease-up' : 'Soonest' }; // What: Soonest Label Object. Why: The sooner bound is named differently for each ease direction. How: This holds its label for ease-down and for ease-up.

// #endregion Constants



// #region Components

type CrcProTyp = { claModObj : Record< string, string >, isaDisBoo : boolean, isaDowBoo : boolean, isaFulBoo : boolean, labTexStr : string, onFilActFun : () => void, subTexEle : React.ReactNode }; // What: Charge-Row-Component Props Type. Why: Each full-charge row names its own action and direction and shows the charge as its caller words it. How: This types ChrRowCom's props.

// #region ChrRowCom

/**
 * ChrRowCom = Charge Row Component
 *
 * @summary
 * Renders an ease-mode full-charge row, "Fill" for ease-up and "Refill" for
 * ease-down: its label, a live summary of the charge that fades whenever the
 * charge reaches or leaves full, and a button that raises the charge to its
 * ceiling, disabled once it's there. The row is marked with its ease
 * direction so help mode can tell the two apart.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, which style the row.
 * @param props.isaDisBoo   - Is-A Disabled Boolean: Whether the charge is
 *                            already at its ceiling, which disables the
 *                            button.
 * @param props.isaDowBoo   - Is-A Down Boolean: Whether the row is ease-down's
 *                            Refill row rather than ease-up's Fill row.
 * @param props.isaFulBoo   - Is-A Full Boolean: Whether the summary reads as
 *                            full, which re-fades it when it flips.
 * @param props.labTexStr   - Label Text String: The row's own label, also
 *                            the button's text.
 * @param props.onFilActFun - On Fill Action Function: Called when the button
 *                            is pressed.
 * @param props.subTexEle   - Subtitle Text Element: The row's own live
 *                            summary.
 *
 * @returns The full-charge row.
 *
 * @example
 * ```tsx
 * ChrRowCom({ claModObj, isaDisBoo, isaDowBoo, ... }) // => <ChrRowCom />
 * ```
 *
*/

function ChrRowCom ( { claModObj, isaDisBoo, isaDowBoo, isaFulBoo, labTexStr, onFilActFun, subTexEle } : CrcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ claModObj.ediRowDiv }

			data-ease-down-active={ isaDowBoo || undefined } // What: Ease Down Active Attribute. Why: Help mode finds the Refill row as an ease-down row without reading its classes. How: This is present only while isaDowBoo is true, since undefined drops the attribute entirely.
			data-ease-up-active={ !isaDowBoo || undefined } // What: Ease Up Active Attribute. Why: Help mode finds the Fill row as an ease-up row without reading its classes. How: This is present only while isaDowBoo is false, since undefined drops the attribute entirely.
			data-element-name-hook='ediRowDiv'
		>{ /* What: Editor Row Div Element. Why: The charge can be jumped straight to full instead of waiting out the drift or a fresh streak. How: This wraps the label block and the FilButCom button below. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ claModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and live charge summary need to sit together. How: This wraps the title span and the fading charge summary span below. */ }


				<span className={ claModObj.ediNamSpa }>{ labTexStr }</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders labTexStr. */ }

				<span
					key={ isaFulBoo ? 'full' : 'part' } // What: Charge State Key. Why: The summary should re-fade only when the charge reaches or leaves full, not on every value change. How: This keys on isaFulBoo.

					className={` ${ claModObj.ediSubSpa }   ${ claModObj.ediSubSpaFade } `}
				>{ subTexEle }</span>{ /* What: Editor Sub Span Element. Why: The user needs to see the current charge, or know it is already full, before deciding to fill it. How: This renders subTexEle, re-keying, and so re-fading, whenever the full/part state flips, its ediSubSpaFade class playing the fade on each remount. */ }


			</div>



			<FilButCom
				isaDisBoo={ isaDisBoo }
				labTexStr={ labTexStr }

				onFilActFun={ onFilActFun }
			/>{ /* What: Fill Button Component. Why: This is the actual jump-to-full control. How: This calls onFilActFun, disabling itself once isaDisBoo holds. */ }


		</div>


	);


}

// #endregion ChrRowCom



type ErcProTyp = { ariLabStr : string, claModObj : Record< string, string >, dayValNum : number, isaDowBoo : boolean, labTexStr : string, maxValNum : number, onSetValFun : ( dayValNum : number ) => void, rowTipEle? : React.ReactNode, subKeyStr : string, subTexEle : React.ReactNode, uniWorStr : string }; // What: Ease-Row-Component Props Type. Why: Each ease bound row names its own bound and day count, with its own subtitle, limit, and optional tip. How: This types EasRowCom's props.

// #region EasRowCom

/**
 * EasRowCom = Ease Row Component
 *
 * @summary
 * Renders one ease bound row, the "Soonest"/"Shortest" or "Latest"/"Longest"
 * bound: its heading with an optional tip beside it, a live subtitle that
 * fades whenever its key changes, and a day count stepper with its unit word.
 * The row is marked with its ease direction so help mode can tell the two
 * apart.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariLabStr   - ARIA Label String: The stepper's accessible
 *                            name.
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, which style the row.
 * @param props.dayValNum   - Day Value Number: The bound's day count.
 * @param props.isaDowBoo   - Is-A Down Boolean: Whether the row belongs to
 *                            ease-down rather than ease-up.
 * @param props.labTexStr   - Label Text String: The row's own heading.
 * @param props.maxValNum   - Maximum Value Number: The largest day count the
 *                            stepper allows.
 * @param props.onSetValFun - On Set Value Function: Called with the new day
 *                            count.
 * @param props.rowTipEle   - Row Tip Element: An optional tip drawn beside the
 *                            heading.
 * @param props.subKeyStr   - Subtitle Key String: The subtitle's key, which
 *                            re-fades it when it changes.
 * @param props.subTexEle   - Subtitle Text Element: The row's own subtitle.
 * @param props.uniWorStr   - Unit Word String: The unit word for the day
 *                            count.
 *
 * @returns The ease bound row.
 *
 * @example
 * ```tsx
 * EasRowCom({ ariLabStr, claModObj, dayValNum, ... }) // => <EasRowCom />
 * ```
 *
*/

function EasRowCom ( { ariLabStr, claModObj, dayValNum, isaDowBoo, labTexStr, maxValNum, onSetValFun, rowTipEle, subKeyStr, subTexEle, uniWorStr } : ErcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ claModObj.ediRowDiv }

			data-ease-down-active={ isaDowBoo || undefined } // What: Ease Down Active Attribute. Why: Help mode finds this row as an ease-down row without reading its classes. How: This is present only while isaDowBoo is true, since undefined drops the attribute entirely.
			data-ease-up-active={ !isaDowBoo || undefined } // What: Ease Up Active Attribute. Why: Help mode finds this row as an ease-up row without reading its classes. How: This is present only while isaDowBoo is false, since undefined drops the attribute entirely.
			data-element-name-hook='ediRowDiv'
		>{ /* What: Editor Row Div Element. Why: This is one Soonest/Shortest or Latest/Longest control row. How: This renders the row's own label, optional tip, and subtitle plus its NumSteCom. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ claModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The label and the live subtitle read as one stacked cluster. How: This wraps the label row and the subtitle span below. */ }


				<span className={ claModObj.namRowSpa }>{ /* What: Name Row Span Element. Why: The label text and its optional tip sit side by side. How: This wraps the label span and rowTipEle. */ }


					<span className={ claModObj.ediNamSpa }>{ labTexStr }</span>{ /* What: Editor Name Span Element. Why: This is the row's own heading text. How: This renders labTexStr directly. */ }



					{ rowTipEle }


				</span>



				<span
					key={ subKeyStr }

					className={` ${ claModObj.ediSubSpa }   ${ claModObj.ediSubSpaFade } `}
				>{ subTexEle }</span>{ /* What: Editor Sub Span Element. Why: The live subtitle needs its own fade-replace key so a change visibly refreshes. How: This renders subTexEle, keyed by subKeyStr. */ }


			</div>



			<div className={ claModObj.ediConDiv }>{ /* What: Editor Control Div Element. Why: The numeric stepper and its own unit-word suffix read as one control cluster. How: This wraps the NumSteCom and the unit-word span below. */ }


				<NumSteCom
					maxValNum={ maxValNum }
					minValNum={ 1 }
					value={ dayValNum }

					ariLabStr={ ariLabStr }

					onSetValFun={ onSetValFun }
				/>{ /* What: Number Stepper Component. Why: This is the actual editable control for the row's day count. How: This is passed dayValNum and onSetValFun, clamped to [1, maxValNum]. */ }



				<span
					className={ claModObj.easUniSpa }

					data-element-name-hook='easUniSpa'
				>{ uniWorStr }</span>{ /* What: Ease Unit Span Element. Why: A bare number needs its own unit word right next to the stepper. How: This renders uniWorStr. Its data-element-name-hook is read by help mode. */ }


			</div>


		</div>


	);


}

// #endregion EasRowCom



type NrcProTyp = { claModObj : Record< string, string >, subTexStr : string, weiHooStr? : string }; // What: None-Row-Component Props Type. Why: Each editor's no-weight row differs only in its classes, its subtitle, and whether its note carries a hook. How: This takes the caller's classes, the subtitle text, and an optional hook for the note.

// #region NonRowCom

/**
 * NonRowCom = None Row Component
 *
 * @summary
 * Renders the Weight row of a random-mode item or conditional: its label,
 * a subtitle saying why there is nothing to set, and a "No weight" note in
 * place of a control. The note carries its own hook only when the caller
 * names one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claModObj - Class Module Object: The caller's own module
 *                          classes, which style the row.
 * @param props.subTexStr - Subtitle Text String: The subtitle under the
 *                          "Weight" label.
 * @param props.weiHooStr - Weight Hook String: The hook the "No weight" note
 *                          carries, left off when not given.
 *
 * @returns The Weight row with its "No weight" note.
 *
 * @example
 * ```tsx
 * NonRowCom({ claModObj, subTexStr, weiHooStr }) // => <NonRowCom />
 * ```
 *
*/

function NonRowCom ( { claModObj, subTexStr, weiHooStr } : NrcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ claModObj.ediRowDiv }

			data-element-name-hook='ediRowDiv'
		>{ /* What: Editor Row Div Element. Why: A random item or conditional still shows a Weight row for layout parity, with no control to set. How: This wraps the label block and the "No weight" note. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ claModObj.ediLabDiv }>{ /* What: Editor Label Div Element. Why: The row's own title and its subtitle need to sit together. How: This wraps the "Weight" title span and the subtitle span below. */ }


				<span className={ claModObj.ediNamSpa }>Weight</span>{ /* What: Editor Name Span Element. Why: This names what the row would otherwise control. How: This renders the literal word "Weight". */ }

				<span className={ claModObj.ediSubSpa }>{ subTexStr }</span>{ /* What: Editor Sub Span Element. Why: The user needs to understand why there is no weight control for this mode. How: This renders subTexStr. */ }


			</div>

			<span
				className={ claModObj.weiNonSpa }

				data-element-name-hook={ weiHooStr }
			>No weight</span>{ /* What: Weight None Span Element. Why: This fills the control slot the other modes use for an adjustable value. How: This renders the literal text "No weight". Its data-element-name-hook, when given, is read by help mode and the tours. */ }


		</div>


	);


}

// #endregion NonRowCom

// #endregion Components



// #region Exports

export { ChrRowCom, EasRowCom, LAT_LAB_OBJ, NonRowCom, SOO_LAB_OBJ }; // What: Named Exports. Why: Other files share these rows and their bound labels. How: This exports the row components and the label objects by name.

// #endregion Exports


