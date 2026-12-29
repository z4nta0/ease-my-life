


// #region Imports

import cssModObj from './fade-hint.module.css'; // What: CSS Module Object. Why: This file's element fades through its own module's keyframes. How: This maps each class name in fade-hint.module.css to its hashed module class.


import { useLeaMouFun } from './leave-mount.ts'; // What: Use Leave Mount Function. Why: The hint stays mounted through its fade out. How: This holds the last hint text until its leave animation ends.

// #endregion Imports



/**
 * fade-hint.tsx = Fade Hint
 *
 * @summary
 * A field's short hint paragraph that fades in when it applies and fades out
 * before it unmounts, styled by whichever class its caller passes.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type HfcProTyp = { className : string, hinTexStr : string | null }; // What: Hint-Fade-Component Props Type. Why: The hint takes its caller's look and the text to show, if any. How: This types HinFadCom's props.

// #region HinFadCom

/**
 * HinFadCom = Hint Fade Component
 *
 * @summary
 * Shows a hint paragraph while hinTexStr holds text. It fades in as it
 * mounts, and once the text clears it keeps the last text through a fade out,
 * then unmounts.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.className - Class Name: The caller's own class for the
 *                          paragraph.
 * @param props.hinTexStr - Hint Text String: The hint to show, or null for
 *                          none.
 *
 * @returns The hint paragraph, or null while there is no hint to show.
 *
 * @example
 * ```tsx
 * HinFadCom({ className, hinTexStr }) // => <HinFadCom />
 * ```
 *
*/

function HinFadCom ( { className, hinTexStr } : HfcProTyp ) : React.JSX.Element | null {


	const hinLeaObj = useLeaMouFun( hinTexStr ); // What: Hint Leave Object. Why: The hint must stay mounted through its fade out after its text clears. How: This keeps the last hinTexStr until the leave animation ends, or null when none was shown.



	if ( !hinLeaObj.valAny ) return null; // What: No Hint Guard. Why: With no text to show or fade, nothing is drawn. How: This returns null.



	return (


		<p
			className={` ${ cssModObj.hinFadPar }   ${ className } `}

			data-hint-leave-active={ hinLeaObj.cloBoo || undefined } // What: Hint Leave Active Attribute. Why: The hint eases away once it no longer applies. How: This sets the presence-only attribute while the leave plays.

			onAnimationEnd={ hinLeaObj.onLeaEndFun } // What: On Animation End. Why: The hint unmounts once its own leave has ended. How: This hands the end event to the leave, which acts only on the paragraph's own.
		>{ hinLeaObj.valAny }</p> // What: Hint Fade Paragraph Element. Why: A field's hint reads under its controls. How: This shows the hint text, fading in on mount and out through the leave.


	);


}

// #endregion HinFadCom

// #endregion Components



// #region Exports

export { HinFadCom }; // What: Named Export. Why: The cadence and schedule editors share this hint. How: This exports HinFadCom by name.

// #endregion Exports


