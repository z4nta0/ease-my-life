


// #region Imports

import React from 'react'; // What: React. Why: ModHinCom is a React component. How: This is the default import the JSX runtime pairs with, used for its element and fragment types.

// #endregion Imports



/**
 * mode-hint.tsx = Mode Hint
 *
 * @summary
 * The hint text a picker mode explains itself with, shown wherever a mode is
 * described. A hint is either one string or a list of paragraph strings, and
 * each site names its own element tag, class, and optional identity hook.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type MhcProTyp = { hinClaStr : string, hinTagStr : 'div' | 'p' | 'span', hinTexAny : string | string[] | undefined, hooNamStr? : string }; // What: Mode-Hint-Component Props Type. Why: A hint names its text, its element tag, its class, and optionally its identity hook. How: This types ModHinCom's props.

// #region ModHinCom

/**
 * ModHinCom = Mode Hint Component
 *
 * @summary
 * Renders a mode's hint as one element when the hint is a string, or as one
 * element per paragraph, keyed by position, when it is an array. Every
 * element takes the same tag, class, and hook.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.hinClaStr - Hint Class String: The module class each hint
 *                          element takes.
 * @param props.hinTagStr - Hint Tag String: The element tag each hint element
 *                          renders as.
 * @param props.hinTexAny - Hint Text Any: The mode's hint, one string or an
 *                          array of paragraph strings.
 * @param props.hooNamStr - Hook Name String: The data-element-name-hook each
 *                          hint element takes, defaulting to none.
 *
 * @returns One hint element, or one per paragraph.
 *
 * @example
 * ```tsx
 * ModHinCom({ hinClaStr, hinTagStr, hinTexAny, ... }) // => <ModHinCom />
 * ```
 *
*/

function ModHinCom ( { hinClaStr, hinTagStr, hinTexAny, hooNamStr } : MhcProTyp ) : React.JSX.Element {


	const ModHinTag = hinTagStr; // What: Mode Hint Tag. Why: JSX reads a lowercase name as a fixed HTML tag, and each site picks its own. How: This holds hinTagStr under a capitalized name so the elements below render as that tag.



	if ( !Array.isArray( hinTexAny ) ) { // What: Single Hint Guard. Why: A plain-string hint is just one paragraph. How: This returns it wrapped in one hint element.


		return (


			<ModHinTag
				className={ hinClaStr }

				data-element-name-hook={ hooNamStr }
			>{ hinTexAny }</ModHinTag> // What: Mode Hint Tag Element. Why: A plain-string hint needs just one element. How: This renders hinTexAny.


		);


	}



	return (


		<>{ /* What: Mode Hint Fragment. Why: A multi-paragraph hint renders its paragraphs as siblings with no wrapper of their own. How: This groups the hint elements below. */ }


			{ hinTexAny.map( ( parCurStr, parIndNum ) => ( // What: Paragraph Hint Map. Why: A multi-paragraph hint needs one element per entry. How: This maps each string to its own hint element, keyed by position.


				<ModHinTag
					key={ parIndNum }

					className={ hinClaStr }

					data-element-name-hook={ hooNamStr }
				>{ parCurStr }</ModHinTag> // What: Mode Hint Tag Element. Why: Each hint paragraph needs its own element. How: This renders parCurStr.


			) ) }


		</>

	);


}

// #endregion ModHinCom

// #endregion Components



// #region Exports

export { ModHinCom }; // What: Named Export. Why: The picker, Data, and Stats views import this component by name. How: This exports ModHinCom by name.

// #endregion Exports


