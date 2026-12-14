


/**
 * weight-stepper.tsx = Weight Stepper
 *
 * @summary
 * The compact minus, value, and plus control the item editor's weight row and
 * the conditional controls' odds row share. The caller hands in its own
 * module's classes, since the two editors style the same markup differently,
 * along with each button's name, disabled state, and handler, and the text
 * between them. It holds no state, so each caller keeps its own step size,
 * limits, and focus handling.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type WscProTyp = { claModObj : Record< string, string >, isaLowBoo : boolean, isaRaiBoo : boolean, lowAriStr : string, lowButRef? : React.Ref< HTMLButtonElement >, onLowWeiFun : () => void, onRaiWeiFun : () => void, raiAriStr : string, raiButRef? : React.Ref< HTMLButtonElement >, valTexStr : string }; // What: Weight-Stepper-Component Props Type. Why: Each stepper names its own buttons, limits, handlers, and readout. How: This types WeiSteCom's props.

// #region WeiSteCom

/**
 * WeiSteCom = Weight Stepper Component
 *
 * @summary
 * Renders a minus button, a value readout, and a plus button as one compact
 * control, each button disabled by its caller once its limit is reached. It
 * carries a hook that help mode reads.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, which style the control.
 * @param props.isaLowBoo   - Is-A Lower Boolean: Whether the minus button is
 *                            disabled, at the floor.
 * @param props.isaRaiBoo   - Is-A Raise Boolean: Whether the plus button is
 *                            disabled, at the ceiling.
 * @param props.lowAriStr   - Lower ARIA String: The minus button's accessible
 *                            name.
 * @param props.lowButRef   - Lower Button Reference: An optional reference to
 *                            the minus button, which a caller moves focus to.
 * @param props.onLowWeiFun - On Lower Weight Function: Called when the minus
 *                            button is pressed.
 * @param props.onRaiWeiFun - On Raise Weight Function: Called when the plus
 *                            button is pressed.
 * @param props.raiAriStr   - Raise ARIA String: The plus button's accessible
 *                            name.
 * @param props.raiButRef   - Raise Button Reference: An optional reference to
 *                            the plus button, which a caller moves focus to.
 * @param props.valTexStr   - Value Text String: The text between the buttons.
 *
 * @returns The weight stepper.
 *
 * @example
 * ```tsx
 * WeiSteCom({ claModObj, isaLowBoo, isaRaiBoo, ... }) // => <WeiSteCom />
 * ```
 *
*/

function WeiSteCom ( { claModObj, isaLowBoo, isaRaiBoo, lowAriStr, lowButRef, onLowWeiFun, onRaiWeiFun, raiAriStr, raiButRef, valTexStr } : WscProTyp ) : React.JSX.Element {


	return (


		<div
			className={ claModObj.weiSteDiv }

			data-element-name-hook='weiSteDiv'
		>{ /* What: Weight Stepper Div Element. Why: The minus/value/plus trio reads as one compact control. How: This wraps both buttons around the current value readout. Its data-element-name-hook is read by help mode. */ }


			<button
				ref={ lowButRef }

				className={ claModObj.weiSteBut }

				disabled={ isaLowBoo }

				aria-label={ lowAriStr }

				onClick={ onLowWeiFun }
			>−</button>{ /* What: Weight Step Button Element. Why: This is the actual decrement control. How: This calls onLowWeiFun, disabled while isaLowBoo holds. */ }

			<span className={ claModObj.weiValSpa }>{ valTexStr }</span>{ /* What: Weight Value Span Element. Why: The current value needs a plain readout between the two buttons. How: This renders valTexStr. */ }

			<button
				ref={ raiButRef }

				className={ claModObj.weiSteBut }

				disabled={ isaRaiBoo }

				aria-label={ raiAriStr }

				onClick={ onRaiWeiFun }
			>+</button>{ /* What: Weight Step Button Element. Why: This is the actual increment control. How: This calls onRaiWeiFun, disabled while isaRaiBoo holds. */ }


		</div>


	);


}

// #endregion WeiSteCom

// #endregion Components



// #region Exports

export { WeiSteCom }; // What: Named Export. Why: The weight stepper is one shared component. How: This exports WeiSteCom by name.

// #endregion Exports


