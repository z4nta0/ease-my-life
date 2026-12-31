


// #region Imports

import React from 'react'; // What: React. Why: ConPilCom's return type and fragment come from the React namespace. How: This is read for React.JSX.Element.


import { SED_NAM_OBJ } from '../state/seed.ts'; // What: Seed Namespace Object. Why: Each pill shows its conditional's mode label. How: This is called for modLabFun.


import type { ConRcdTyp } from '../core/data-model.ts'; // What: Conditional Record Type. Why: The pills are drawn from saved conditionals. How: This types the conObjArr prop.

// #endregion Imports



/**
 * conditional-pills.tsx = Conditional Pills
 *
 * @summary
 * The pills that attach a conditional to a picker, shared by the create-picker
 * form and a picker card's controls. Each caller draws the rail around them
 * and hands in its own module's classes, since the two style the same markup
 * differently.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type ClcProTyp = { claModObj : Record< string, string >, conObjArr : ConRcdTyp[], onPicConFun : ( conIdeStr : string ) => void, pinIdeStr : string | null | undefined }; // What: Conditional-Pill-Component Props Type. Why: Each caller names its own classes, chosen conditional, and pick handler. How: This types ConPilCom's props.

// #region ConPilCom

/**
 * ConPilCom = Conditional Pill Component
 *
 * @summary
 * Renders one pill button per conditional, showing its name and mode. The
 * pills read alphabetically, except the chosen one, which is pinned to the
 * front and marked as chosen. Each pill carries the key the shared reorder
 * animation tracks it by.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, which style the pills.
 * @param props.conObjArr   - Conditional Object Array: The conditionals to
 *                            draw.
 * @param props.onPicConFun - On Pick Conditional Function: Called with a
 *                            pill's conditional ID when it is pressed.
 * @param props.pinIdeStr   - Pinned Identifier String: The chosen
 *                            conditional's ID, if any.
 *
 * @returns The pills, with no wrapper of their own.
 *
 * @example
 * ```tsx
 * ConPilCom({ claModObj, conObjArr, onPicConFun, ... }) // => <ConPilCom />
 * ```
 *
*/

function ConPilCom ( { claModObj, conObjArr, onPicConFun, pinIdeStr } : ClcProTyp ) : React.JSX.Element {


	return (


		<>{ /* What: Conditional Pill Fragment. Why: The pills are siblings of whatever else the caller's rail holds. How: This groups them without adding a DOM node. */ }


			{ [ ...conObjArr ].sort( ( conOneObj, conTwoObj ) => { // What: Chosen-First Sort Comparator. Why: The rail pins the chosen conditional first, then lists the rest alphabetically. How: This sorts a copy of conObjArr with the rules below.


				if ( conOneObj.id === pinIdeStr ) return -1; // What: First Pinned Guard. Why: The chosen conditional sorts before everything else. How: This returns -1 whenever conOneObj is the chosen one.



				if ( conTwoObj.id === pinIdeStr ) return 1; // What: Second Pinned Guard. Why: Same reasoning as above, for the other comparison side. How: This returns 1 whenever conTwoObj is the chosen one.



				return conOneObj.name.localeCompare( conTwoObj.name ); // What: Alphabetical Fallback Return. Why: Every other pair sorts by plain alphabetical name. How: This delegates to String.localeCompare.


			} ).map( ( curConObj ) => ( // What: Conditional Pill Map. Why: Every sorted conditional renders as one pill. How: This maps the sorted list to one button each, keyed by its own ID.


				<button
					key={ curConObj.id }

					className={ claModObj.conPilBut }

					data-flip-item-key={ curConObj.id } // What: Flip Item Key Attribute. Why: The shared reorder animation slides each pill from its old spot to its new one. How: This gives useFliRaiFun the pill's own conditional ID to track it by.
					data-pill-select-active={ pinIdeStr === curConObj.id || undefined } // What: Pill Select Active Attribute. Why: The chosen conditional's pill should stand out. How: This sets the presence-only attribute while this pill is chosen.

					type='button'

					onClick={ () => onPicConFun( curConObj.id ) }
				>{ /* What: Conditional Pill Button Element. Why: Clicking a pill chooses that conditional. How: This hands curConObj.id to onPicConFun on click. */ }


					<span className={ claModObj.conNamSpa }>{ curConObj.name }</span>{ /* What: Conditional Name Span Element. Why: Every conditional pill needs its own visible name. How: This renders curConObj.name. */ }

					<span className={ claModObj.conModSpa }>{ SED_NAM_OBJ.modLabFun( curConObj.mode ) }</span>{ /* What: Conditional Mode Span Element. Why: Every conditional pill also shows its own mode label. How: This looks up curConObj's own mode in SED_NAM_OBJ.MOD_DEF_OBJ, falling back to the raw mode key. */ }


				</button>


			))}


		</>


	);


}

// #endregion ConPilCom

// #endregion Components



// #region Exports

export { ConPilCom }; // What: Named Export. Why: The pills are this file's one component. How: This exports ConPilCom by name at the end of the file.

// #endregion Exports


