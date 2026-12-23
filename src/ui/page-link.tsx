


// #region Imports

import cssModObj from './page-link.module.css'; // What: CSS Module Object. Why: This file's button is styled from its own module. How: The className reads its class from this object.

// #endregion Imports



/**
 * page-link.tsx = Page Link
 *
 * @summary
 * The inline link a page header's intro paragraph uses to jump to another
 * tab: a button drawn as underlined accent text, so the sentence around it
 * reads as ordinary prose. It holds no state.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type PicProTyp = { children : React.ReactNode, onLinCliFun : () => void }; // What: Page-Link-Component Props Type. Why: The link needs its words and what a click does. How: This types PagLinCom's props.

// #region PagLinCom

/**
 * PagLinCom = Page Link Component
 *
 * @summary
 * Renders a text-styled button whose words are the caller's children, and
 * calls the caller's click function when pressed.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.children    - Children: The link's own words.
 * @param props.onLinCliFun - On Link Click Function: Called when the link is
 *                            pressed. The caller decides where it leads.
 *
 * @returns The link's button.
 *
 * @example
 * ```tsx
 * PagLinCom({ children, onLinCliFun }) // => <PagLinCom />
 * ```
 *
*/

function PagLinCom ( { children, onLinCliFun } : PicProTyp ) : React.JSX.Element {


	return (


		<button
			className={ cssModObj.pagLinBut }

			type='button'

			onClick={ onLinCliFun }
		>{ children }</button> // What: Page Link Button Element. Why: A sentence in a page header needs a working shortcut to another tab. How: This renders the caller's words inside a button that calls onLinCliFun when pressed.


	);


}

// #endregion PagLinCom

// #endregion Components



// #region Exports

export { PagLinCom }; // What: Named Export. Why: A page header's intro paragraph needs an inline link to another tab. How: This exports PagLinCom by name.

// #endregion Exports


