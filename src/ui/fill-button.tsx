


// #region Imports

import cssModObj from './fill-button.module.css'; // What: CSS Module Object. Why: The lever's icon spin lives in its own module. How: This maps each class name in fill-button.module.css to its hashed module class.
import React     from 'react';                    // What: React. Why: FilButCom is built directly on React's own APIs. How: This is used directly (React.useState) instead of importing individual named hooks.


import { ButBasCom } from './button.tsx';       // What: Button Base Component. Why: The "Fill" lever is a ghost-styled shared button. How: This renders the lever with its refresh icon and label.
import { neaUsaFun } from './focus-handoff.ts'; // What: Nearest Usable Function. Why: A lever that disables itself after its press must hand focus to a control that still works. How: This is called in the lever's disabled-focus effect.
import { redMotFun } from '../utils/motion.ts'; // What: Reduced Motion Function. Why: The decorative icon spin is skipped for a user who prefers reduced motion. How: This is checked before the spin starts.

// #endregion Imports



/**
 * fill-button.tsx = Fill Button
 *
 * @summary
 * The ghost "Fill" / "Refill" lever for ease modes. It spins its refresh icon
 * once on click and takes a disabled flag for when the target is already fully
 * charged.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type FbcProTyp = { isaDisBoo : boolean, labTexStr : string, onFilActFun : () => void }; // What: Fill-Button-Component Props Type. Why: The lever needs its label, its action, and whether it's available. How: This types FilButCom's props.

// #region FilButCom

/**
 * FilButCom = Fill Button Component
 *
 * @summary
 * The ghost lever for an ease mode's "Fill" or "Refill" action. Spins its
 * refresh icon once on click for subtle feedback, and takes a disabled
 * flag so a target already at full charge can't be re-filled.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.isaDisBoo   - Is-A Disabled Boolean: Whether this lever is
 *                            currently unavailable (e.g. already at full
 *                            charge).
 * @param props.labTexStr   - Label Text String: The button's own visible text
 *                            (e.g. "Refill").
 * @param props.onFilActFun - On Fill Action Function: The real
 *                            "Fill"/"Refill" action, called once the
 *                            disabled guard passes.
 *
 * @returns The lever rendered as a ButBasCom, with its own spin-on-click
 *          behavior layered on top.
 *
 * @example
 * ```tsx
 * FilButCom({ isaDisBoo, labTexStr, onFilActFun }) // => <FilButCom />
 * ```
 *
*/

function FilButCom ( { isaDisBoo, labTexStr, onFilActFun } : FbcProTyp ) : React.JSX.Element {


	const butEleRef = React.useRef< HTMLButtonElement | null >( null ); // What: Button Element Reference. Why: When a press disables this lever, focus must be moved off it, which needs the button itself. How: This is attached to the ButBasCom below.
	const cliStaRef = React.useRef( -Infinity );                        // What: Click Stamp Reference. Why: Only a disable that follows this lever's own press should move focus, never one caused by the data changing elsewhere. How: This holds when the lever was last pressed.

	const [ spiAniBoo, setSpiAniBoo ] = React.useState( false ); // What: Spin Animate Boolean And Setter. Why: The refresh icon's own spin is purely decorative feedback, layered on top of the real "Fill"/"Refill" action. How: This is started on a live click (unless reduced motion) and cleared once the CSS spin animation finishes.



	React.useLayoutEffect( () => { // What: Disabled Focus Effect. Why: A press that fills the target disables this lever, and a focused control that disables itself leaves focus with nothing usable. How: This runs when the lever becomes disabled right after its own press, and moves focus to the nearest usable control.


		if ( !isaDisBoo || performance.now() - cliStaRef.current > 600 ) return; // What: Own Press Guard. Why: Only a disable that follows this lever's own press should move focus. How: This skips the effect while the lever is enabled or was not pressed in the last 600ms.



		const butCurEle = butEleRef.current; // What: Button Current Element. Why: The checks below read the lever more than once. How: This reads butEleRef once.

		const bodDifBoo = document.activeElement !== document.body; // What: Body Different Boolean. Why: Focus resting on the page wasn't moved by the person. How: This compares the focused element with the body.
		const butDifBoo = document.activeElement !== butCurEle;     // What: Button Different Boolean. Why: Focus still on the lever has not moved. How: This compares the focused element with the lever.
		const butMisBoo = !butCurEle;                               // What: Button Missing Boolean. Why: An unmounted lever has no neighbor to hand focus to. How: This is true when the reference is empty.

		const focMovBoo = butMisBoo || ( butDifBoo && bodDifBoo ); // What: Focus Moved Boolean. Why: Focus is left alone when there is no lever or the person has moved on. How: This combines the three checks.


		if ( focMovBoo ) return; // What: Focus Held Guard. Why: Focus that already moved elsewhere must stay there. How: This skips the move unless focus is still on the lever or has already fallen to the page.



		neaUsaFun( butCurEle )?.focus( { preventScroll : true } ); // What: Nearest Focus Call. Why: Focus must land on a control that still works. How: This focuses the usable control nearest the lever.


	}, [ isaDisBoo ] ); // What: Effect Dependency Array. Why: This effect only needs to run when the lever's disabled state changes. How: isaDisBoo is the value the guards above read; the press time and button come from references.



	return (


		<ButBasCom
			ref={ butEleRef }

			disabled={ isaDisBoo }
			icoClaStr={ spiAniBoo ? cssModObj.refIcoSvgSpinning : '' } // What: Icon Class String. Why: The refresh icon should turn only while the spin is on. How: This hands ButBasCom the spin class while spiAniBoo is true, otherwise an empty string.
			icoNamStr='refEle'
			kinValStr='ghost'
			sizValStr='sm'

			onAnimationEnd={ () => setSpiAniBoo( false ) } // What: On Animation End Handler. Why: The spin is a self-ending CSS animation that must be re-armable for the next click. How: This clears the spinning flag once the animation finishes.
			onClick={ () => { // What: On Click Handler. Why: A disabled FilButCom must be fully inert, and clicking a live one should spin the icon (unless reduced motion) before performing the real action. How: This guards on disabled, conditionally starts the spin, then calls the caller's own onFilActFun.


				if ( isaDisBoo ) return; // What: Disabled Guard. Why: A disabled button must not spin or fire its own action at all. How: This bails out before touching spiAniBoo or calling onFilActFun.



				cliStaRef.current = performance.now(); // What: Click Stamp Set. Why: A disable that follows this press may need to move focus. How: This records the press time in cliStaRef.


				if ( !redMotFun() ) setSpiAniBoo( true ); // What: Spin Start Guard. Why: The spin is purely decorative feedback, skipped entirely under reduced motion. How: This starts the spin animation only when redMotFun() reports false.



				onFilActFun(); // What: On Fill Action Call. Why: This is the actual "Fill"/"Refill" action the caller owns. How: This invokes the passed-in onFilActFun handler unconditionally once the guards above pass.


			} }
		>{ /* What: Button Base Component. Why: This is FilButCom's own rendered control, reusing ButBasCom for consistent button chrome. How: This shows the spin class while spiAniBoo is true, is fully inert while disabled, and clears the spin on its own CSS animation finishing. */ }


			{ labTexStr }


		</ButBasCom>


	);


}

// #endregion FilButCom

// #endregion Components



// #region Exports

export { FilButCom }; // What: Named Export. Why: The "Fill" and "Refill" lever is one shared component. How: This exports FilButCom by name.

// #endregion Exports


