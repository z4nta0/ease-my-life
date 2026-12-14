


// #region Imports

import cssModObj from './icon-block.module.css'; // What: CSS Module Object. Why: The icon blocks are styled from their own module. How: This maps each class name in icon-block.module.css to its hashed module class.


import { IcoSvgCom } from '../ui/icon.tsx'; // What: Icon SVG Component. Why: Each block's heading carries the real icon of the control it explains, so a reader can match the tip back to that control. How: This is rendered beside the bold label in every block.

// #endregion Imports



/**
 * icon-block.tsx = Icon Block
 *
 * @summary
 * The icon-and-label block help tips use to explain a control: IcoBloCom
 * draws the control's icon beside its bold name, with its description below.
 * Several of them stack inside one tip body to explain a row of related
 * controls under one badge.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type IbcProTyp = { bloDesStr : string, bloLabStr : string, icoNamStr : string }; // What: Icon-Block-Component Props Type. Why: A block shows a control's icon, its name, and what it does. How: This types IcoBloCom's props.

// #region IcoBloCom

/**
 * IcoBloCom = Icon Block Component
 *
 * @summary
 * One block of a help tip's body: the control's icon and bold name on one
 * line, and its description below. Adjacent blocks are spaced apart by this
 * file's module.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.bloDesStr - Block Description String: What the control does,
 *                          rendered as plain text.
 * @param props.bloLabStr - Block Label String: The control's name, rendered in
 *                          bold followed by a colon.
 * @param props.icoNamStr - Icon Name String: Which icon to draw, a key of
 *                          the icon table in ui/icon.tsx.
 *
 * @returns The block's own div.
 *
 * @example
 * ```tsx
 * IcoBloCom({ bloDesStr, bloLabStr, icoNamStr }) // => <IcoBloCom />
 * ```
 *
*/

function IcoBloCom ( { bloDesStr, bloLabStr, icoNamStr } : IbcProTyp ) : React.JSX.Element {


	return (


		<div className={ cssModObj.bloIteDiv }>{ /* What: Block Item Div Element. Why: Each control gets its own icon, name, and description block inside a tip. How: This renders the icon and name on one line, the description below. */ }


			<div className={ cssModObj.bloLabDiv }><IcoSvgCom className={ cssModObj.bloIcoSvg } icoNamStr={ icoNamStr } sizSteStr='bas' /><b>{ bloLabStr }:</b></div>{ /* What: Block Label Div Element. Why: The control's real icon next to its name lets a reader match this block to the real control. How: This renders IcoSvgCom with icoNamStr alongside bloLabStr in bold. */ }{ /* Vertical Rhythm Base ~= 14.572px */ }

			<p>{ bloDesStr }</p>{ /* What: Block Description Paragraph Element. Why: This is the explanatory text for this control. How: This renders bloDesStr as plain text. */ }


		</div>


	);


}

// #endregion IcoBloCom

// #endregion Components



// #region Exports

export { IcoBloCom }; // What: Named Export. Why: The block is this file's only public binding. How: This exports IcoBloCom by name.

// #endregion Exports


