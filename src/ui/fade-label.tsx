


// #region Imports

import cssModObj from './fade-label.module.css'; // What: CSS Module Object. Why: The label fades through its own module's class. How: This maps each class name in fade-label.module.css to its hashed module class.

// #endregion Imports



/**
 * fade-label.tsx = Fade Label
 *
 * @summary
 * A button's label that cross-fades to its new words when its text changes,
 * such as a submit button reading that it is sending.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type LfcProTyp = { labTexStr : string }; // What: Fade-Label-Component Props Type. Why: The label needs only its words. How: This types FadLabCom's props.

// #region FadLabCom

/**
 * FadLabCom = Fade Label Component
 *
 * @summary
 * Draws the label in a span keyed on its own text, so new words remount it
 * and fade in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.labTexStr - Label Text String: The words to show.
 *
 * @returns The label span.
 *
 * @example
 * ```tsx
 * FadLabCom({ labTexStr }) // => <FadLabCom />
 * ```
 *
*/

function FadLabCom ( { labTexStr } : LfcProTyp ) : React.JSX.Element {


	return (


		<span
			key={ labTexStr } // What: Label Key. Why: The label fades as its words change. How: This keys the span on its text, so a change remounts it.

			className={ cssModObj.fadLabSpa }
		>{ labTexStr }</span> // What: Fade Label Span Element. Why: The words need their own box to fade. How: This shows labTexStr and fades it in each time it mounts.


	);


}

// #endregion FadLabCom

// #endregion Components



// #region Exports

export { FadLabCom }; // What: Named Export. Why: Buttons whose words change share this fade. How: This exports FadLabCom by name.

// #endregion Exports


