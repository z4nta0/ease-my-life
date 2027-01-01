


// #region Imports

import cssModObj from './number-stepper.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in number-stepper.module.css to its hashed module class.
import React     from 'react';                       // What: React. Why: NumSteCom is built directly on React's own APIs. How: This is used directly (React.useEffect, for one) instead of importing individual named hooks.


import { useFocHanFun } from './focus-handoff.ts'; // What: Use Focus Handoff Function. Why: A button that disables itself at a limit must hand focus on. How: This is called once in NumSteCom.

// #endregion Imports



/**
 * number-stepper.tsx = Number Stepper
 *
 * @summary
 * A minus, editable number, plus stepper. The value can also be typed
 * directly, committing on blur or Enter clamped to its range.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type NscProTyp = { ariLabStr : string, maxValNum? : number, minValNum? : number, onSetValFun : ( newValNum : number ) => void, value : number }; // What: Number-Stepper-Component Props Type. Why: The stepper edits one whole number between optional bounds and hands each change to its parent. How: This types NumSteCom's props.

// #region NumSteCom

/**
 * NumSteCom = Number Stepper Component
 *
 * @summary
 * A -/[editable number]/+ stepper. The value can be typed directly
 * (handy for big jumps the +/- buttons make tedious); typing commits
 * on blur/Enter, clamped to [minValNum,maxValNum]. onSetValFun receives
 * the new integer.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariLabStr   - ARIA Label String: The accessible name for the
 *                            whole stepper group and its own text input.
 * @param props.maxValNum   - Maximum Value Number: The highest allowed value;
 *                            defaults to 99.
 * @param props.minValNum   - Minimum Value Number: The lowest allowed value;
 *                            defaults to 1.
 * @param props.onSetValFun - On Set Value Function: Receives the newly
 *                            committed, clamped integer.
 * @param props.value       - Value: The current committed integer.
 *
 * @returns The stepper's own -/text/+ trio as one grouped control.
 *
 * @example
 * ```tsx
 * NumSteCom({ ariLabStr, maxValNum, minValNum, ... }) // => <NumSteCom />
 * ```
 *
*/

function NumSteCom ( { ariLabStr, maxValNum = 99, minValNum = 1, onSetValFun, value } : NscProTyp ) : React.JSX.Element {


	// #region Focus Handoff

	const fewButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Fewer Button Reference. Why: The "More days" button disables itself at the ceiling, so focus needs this other button to move to. How: This is attached to the "Fewer days" button below.
	const morButRef = React.useRef< HTMLButtonElement | null >( null ); // What: More Button Reference. Why: The "Fewer days" button disables itself at the floor, so focus needs this other button to move to. How: This is attached to the "More days" button below.

	const reqFocFun = useFocHanFun(); // What: Request Focus Function. Why: The other button only becomes usable after the render the press causes. How: This focuses the requested button once it is ready.

	// #endregion Focus Handoff



	// #region Typed Value

	const [ texValStr, setTexValStr ] = React.useState( String( value ) ); // What: Text Value String And Setter. Why: The value must be typeable as free text, not just steppable, so a separate string buffer is needed alongside the real numeric value. How: This starts mirroring the initial value and is kept in sync by the effect below and overwritten locally while the user types.


	React.useEffect( () => { setTexValStr( String( value ) ); }, [ value ] ); // What: Value Sync Effect. Why: An external change to value (such as a +/- click) must be reflected in the typed text too. How: This overwrites texValStr with the current value whenever it changes.


	const cmtTexFun = () => { // What: Commit Text Function. Why: Whatever the user typed must be parsed, validated, and clamped before it becomes the real committed value. How: This parses texValStr, falls back to the last real value if unparseable, clamps to [minValNum,maxValNum], calls onSetValFun, and re-syncs the text buffer to the final result.


		let parIntNum = parseInt( texValStr, 10 ); // What: Parsed Integer Number. Why: The raw typed text needs to become a real number before it can be validated. How: This parses texValStr as a base-10 integer, which yields NaN for anything unparseable.


		if ( isNaN( parIntNum ) ) parIntNum = value; // What: Not A Number Guard. Why: An unparseable or emptied text field should fall back to the last known-good value rather than committing NaN. How: This overwrites parIntNum with the current value when parsing failed.



		parIntNum = Math.max( minValNum, Math.min( maxValNum, parIntNum ) ); // What: Clamp Call. Why: A typed value can freely exceed [minValNum,maxValNum], which must never reach onSetValFun. How: This clamps parIntNum into the allowed range.


		onSetValFun( parIntNum ); // What: On Set Value Call. Why: The parent owns the real persisted value. How: This hands the freshly-validated integer up to the caller.

		setTexValStr( String( parIntNum ) ); // What: Text Value Sync. Why: The visible text should reflect exactly what was actually committed, not whatever was typed. How: This overwrites texValStr with the final clamped value.


	};

	// #endregion Typed Value



	return (


		<div
			className={ cssModObj.numSteDiv }

			aria-label={ ariLabStr }
			role='group'
		>{ /* What: Number Stepper Div Element. Why: This groups the -/text/+ trio as one accessible group. How: This renders the decrement button, the editable text input, and the increment button below. */ }


			<button
				ref={ fewButRef }

				className={ cssModObj.numSteBut }

				disabled={ value <= minValNum }

				aria-label='Fewer days'

				onClick={ () => { // What: On Click. Why: The stepper must never go below its minimum, and the press that reaches it disables this button. How: This hands focus to "More days" when the new value is the floor, then sets the value one lower, clamped at minValNum.


					const nexValNum = Math.max( minValNum, value - 1 ); // What: Next Value Number. Why: Whether this press reaches the floor decides where focus goes. How: This lowers value by 1, clamped at minValNum.


					if ( nexValNum <= minValNum ) reqFocFun( morButRef ); // What: Floor Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This asks for focus on the "More days" button, the nearest one still usable.



					onSetValFun( nexValNum ); // What: On Set Value Call. Why: The parent owns the real persisted value. How: This hands the lowered value up.


				} }
			>−</button>{ /* What: Number Stepper Button Element. Why: This is the "−" side of the stepper. How: This is disabled once value reaches minValNum, otherwise steps it down by 1 on click. */ }

			<input
				className={ cssModObj.numSteInp }

				inputMode='numeric'
				placeholder='3'
				type='text'
				value={ texValStr }

				aria-label={ ariLabStr }

				onBlur={ cmtTexFun }
				onChange={ ( chaEveObj ) => setTexValStr( chaEveObj.target.value.replace( /[^0-9]/g, '' ) ) } // What: On Change. Why: The field only accepts whole numbers. How: This strips every non-digit before storing the typed text.
				onFocus={ ( focEveObj ) => focEveObj.target.select() } // What: On Focus. Why: A user typing a new number shouldn't have to delete the old one first. How: This selects the field's whole text on focus.
				onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) cmtTexFun(); } } // What: On Key Down. Why: Enter should commit the typed value while the field keeps focus. How: This calls cmtTexFun on Enter, the same commit leaving the field runs.
			/>{ /* What: Number Stepper Input Element. Why: This lets the value be typed directly, handy for big jumps the +/- buttons make tedious. How: This mirrors texValStr, strips non-digit characters as the user types, selects-all on focus, commits on blur, and commits on Enter while staying focused. */ }

			<button
				ref={ morButRef }

				className={ cssModObj.numSteBut }

				disabled={ value >= maxValNum }

				aria-label='More days'

				onClick={ () => { // What: On Click. Why: The stepper must never go above its maximum, and the press that reaches it disables this button. How: This hands focus to "Fewer days" when the new value is the ceiling, then sets the value one higher, clamped at maxValNum.


					const nexValNum = Math.min( maxValNum, value + 1 ); // What: Next Value Number. Why: Whether this press reaches the ceiling decides where focus goes. How: This raises value by 1, clamped at maxValNum.


					if ( nexValNum >= maxValNum ) reqFocFun( fewButRef ); // What: Ceiling Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This asks for focus on the "Fewer days" button, the nearest one still usable.



					onSetValFun( nexValNum ); // What: On Set Value Call. Why: The parent owns the real persisted value. How: This hands the raised value up.


				} }
			>+</button>{ /* What: Number Stepper Button Element. Why: This is the "+" side of the stepper. How: This is disabled once value reaches maxValNum, otherwise steps it up by 1 on click. */ }


		</div>


	);


}

// #endregion NumSteCom

// #endregion Components



// #region Exports

export { NumSteCom }; // What: Named Export. Why: The stepper is one shared component. How: This exports NumSteCom by name.

// #endregion Exports


