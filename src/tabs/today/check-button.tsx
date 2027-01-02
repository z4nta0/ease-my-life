


// #region Imports

import { IcoSvgCom    } from '../../ui/icon.tsx';       // What: Icon SVG Component. Why: A done card's check button shows a checkmark glyph. How: This is rendered inside the button once the card is done.
import { useLeaMouFun } from '../../ui/leave-mount.ts'; // What: Use Leave Mount Function. Why: The checkmark stays through its own leave once a card is unmarked. How: This is called with whether the card is done.

// #endregion Imports



/**
 * check-button.tsx = Check Button
 *
 * @summary
 * The done-toggle check button a card opens with: a checkbox-styled button
 * with a ripple span, which shows a checkmark once its card is done, and that
 * toggles the card without the card's own row click firing too. Each caller
 * hands in its own module's classes and the name of what the button marks. An
 * unmarked card's checkmark leaves before it unmounts.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type CbcProTyp = { ariSubStr : string, claModObj : Record< string, string >, isaDonBoo : boolean, onTogCheFun : () => void, ref? : React.Ref< HTMLButtonElement > }; // What: Check-Button-Component Props Type. Why: Each check button names what it marks, its card's classes, whether the card is done, and what pressing it does. How: This types CheButCom's props, with the button's ref optional.

// #region CheButCom

/**
 * CheButCom = Check Button Component
 *
 * @summary
 * Renders a card's done-toggle button. Its accessible name says whether
 * pressing it marks its subject complete or unmarks it, and it is pressed
 * while the card is done. A press toggles the card through onTogCheFun and
 * goes no further, so the card's own row click does not toggle it a second
 * time. The button carries a hook that help mode and the test suites read.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariSubStr   - ARIA Subject String: What the button marks, such
 *                            as the card's name, which ends its accessible
 *                            name.
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, which style the button, its ripple, and
 *                            its icon.
 * @param props.isaDonBoo   - Is-A Done Boolean: Whether the card is done.
 * @param props.onTogCheFun - On Toggle Check Function: Called when the button
 *                            is pressed, to toggle the card's done state.
 * @param props.ref         - Reference: The button element's own ref, omitted
 *                            when the caller needs none.
 *
 * @returns The check button.
 *
 * @example
 * ```tsx
 * CheButCom({ ariSubStr, claModObj, isaDonBoo, ... }) // => <CheButCom />
 * ```
 *
*/

function CheButCom ( { ariSubStr, claModObj, isaDonBoo, onTogCheFun, ref } : CbcProTyp ) : React.JSX.Element {


	const cheMouObj = useLeaMouFun< boolean >( isaDonBoo ? true : null ); // What: Check Mount Object. Why: The checkmark must stay mounted while it leaves. How: This holds it until its leave animation ends.



	return (


		<button
			ref={ ref }

			className={ claModObj.carCheBut }

			data-element-name-hook='carCheBut'

			type='button'

			aria-label={ `${ isaDonBoo ? 'Unmark' : 'Mark' } ${ ariSubStr } complete` } // What: Check Button Name. Why: A screen reader should hear whether pressing the button marks the card complete or unmarks it. How: This reads "Unmark" while isaDonBoo is true and "Mark" otherwise, then the subject and "complete".
			aria-pressed={ isaDonBoo }

			onClick={ ( cliEveObj ) => { // What: On Click. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


				cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own row click handler would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

				onTogCheFun(); // What: Check Toggle Call. Why: This button toggles the card's own done state. How: This calls onTogCheFun.


			} }
		>{ /* What: Card Check Button Element. Why: This is the actual done-toggle control for the card. How: This calls onTogCheFun, and shows a checkmark while isaDonBoo is true and through its leave after. Its data-element-name-hook is read by help mode and the test suites. */ }


			<span
				className={ claModObj.cheRipSpa }

				aria-hidden='true'
			/>{ /* What: Check Ripple Span Element. Why: A completed check needs a ripple flourish. How: This is a purely decorative, empty span. */ }



			{ cheMouObj.valAny && ( // What: Done Icon Check. Why: A done card's own checkbox needs a checkmark glyph, and an unmarked one's leaves before it goes. How: This renders the icon while the card is done and through the leave after it.


				<IcoSvgCom
					className={ cheMouObj.cloBoo ? ` ${ claModObj.cheIcoSvg }   ${ claModObj.cheIcoSvgLeaving } ` : claModObj.cheIcoSvg } // What: Class Name. Why: The leaving modifier plays the checkmark's way out. How: This adds it while cheMouObj.cloBoo is true.

					icoNamStr='cheEle'
					sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px

					onAnimationEnd={ cheMouObj.onLeaEndFun } // What: On Animation End. Why: The checkmark unmounts once its leave ends. How: This hands the end event to the leave hook.
				/> // What: Icon SVG Component. Why: A completed card needs a checkmark glyph. How: This renders the 'cheEle' icon while cheMouObj holds it.


			) }


		</button>


	);


}

// #endregion CheButCom

// #endregion Components



// #region Exports

export { CheButCom }; // What: Named Export. Why: The check button is this file's one public binding. How: This exports CheButCom by name.

// #endregion Exports


