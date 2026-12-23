


// #region Imports

import cssModObj from './page-header.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: Each className reads its class from this object.


import { BraMarCom } from './brand-mark-icon.tsx'; // What: Brand Mark Component. Why: The header draws the logo mark beside the title. How: This renders it with the caller's clip ID.

// #endregion Imports



/**
 * page-header.tsx = Page Header
 *
 * @summary
 * The header at the top of the Pickers, Stats, Data, and Settings tabs, which
 * all open the same way: a kicker label with the help toggle beside it, the
 * brand mark as a button back to Today, the page title with one accent word,
 * and the intro paragraphs. Each tab passes what differs, and the markup and
 * its styles live once here. It holds no state.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type PecProTyp = { cliIdeStr : string, helButNod : React.ReactNode, intNodArr : React.ReactNode[], isaTigBoo? : boolean, kicTexStr : string, onNavHomFun? : () => void, titAccStr : string, titPosStr : string, titPreStr : string }; // What: Page-Header-Component Props Type. Why: Each tab's header differs in its kicker, title, intro, help toggle, and logo clip ID. How: This types PagHeaCom's props.

// #region PagHeaCom

/**
 * PagHeaCom = Page Header Component
 *
 * @summary
 * Renders the page header: the kicker row with the caller's help toggle, the
 * brand mark button, the title built from the words before, in, and after its
 * accent, and one paragraph for each of the caller's intro nodes. The brand
 * mark button calls the caller's home function when it has one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.cliIdeStr   - Clip Identifier String: The brand mark's clip
 *                            path ID, which must be unique in the document,
 *                            so each tab gives its own.
 * @param props.helButNod   - Help Button Node: The tab's own help toggle,
 *                            drawn beside the kicker.
 * @param props.intNodArr   - Intro Node Array: One entry for each intro
 *                            paragraph, in order, each holding that
 *                            paragraph's own content.
 * @param props.isaTigBoo   - Is-A Tight Boolean: Whether the intro paragraphs
 *                            drop their top margin, since the header's own
 *                            gap already spaces them; defaults to false.
 * @param props.kicTexStr   - Kicker Text String: The small label above the
 *                            title.
 * @param props.onNavHomFun - On Navigate Home Function: Called when the brand
 *                            mark is pressed; omitted for no action.
 * @param props.titAccStr   - Title Accent String: The title's accent word,
 *                            drawn in the accent color.
 * @param props.titPosStr   - Title Post String: The title's words after the
 *                            accent.
 * @param props.titPreStr   - Title Pre String: The title's words before the
 *                            accent.
 *
 * @returns The page header.
 *
 * @example
 * ```tsx
 * PagHeaCom({ cliIdeStr, helButNod, intNodArr, kicTexStr, ... }) // => <PagHeaCom />
 * ```
 *
*/

function PagHeaCom ( { cliIdeStr, helButNod, intNodArr, isaTigBoo, kicTexStr, onNavHomFun, titAccStr, titPosStr, titPreStr } : PecProTyp ) : React.JSX.Element {


	return (


		<header className={ cssModObj.pagHeaHed }>{ /* What: Page Header Header Element. Why: The kicker row, the brand lead, and the intro paragraphs form one page header. How: This wraps those three pieces. */ }


			<div className={ cssModObj.kicRowDiv }>{ /* What: Kicker Row Div Element. Why: The page kicker and the help toggle sit side by side. How: This wraps the kicker div and the caller's help toggle. */ }


				<div className={ cssModObj.pagKicDiv }>{ kicTexStr }</div>{ /* What: Page Kicker Div Element. Why: A small eyebrow label orients the reader before the page's own heading below. How: This renders the caller's kicker text. */ }



				{ helButNod }{ /* What: Help Button Node. Why: The user needs a way to toggle this page's own help mode. How: This renders the help toggle the tab passed in. */ }


			</div>



			<div
				className={ cssModObj.heaLeaDiv }

				data-element-name-hook='heaLeaDiv'
			>{ /* What: Header Lead Div Element. Why: The brand mark and the page's own main heading sit side by side. How: This wraps those two pieces. Its data-element-name-hook is read by help mode. */ }


				<button
					className={ cssModObj.braMarBut }

					data-element-name-hook='braMarBut'

					type='button'

					aria-label='Ease My Life, go to the Today page'

					onClick={ onNavHomFun }
				>{ /* What: Brand Mark Button Element. Why: The logo also works as a shortcut back to the Today tab. How: This wraps the logo SVG and calls onNavHomFun on click. Its data-element-name-hook is read by help mode. */ }


					<BraMarCom
						claNamStr={ cssModObj.braMarSvg }
						cliIdeStr={ cliIdeStr }
						isaHidBoo
					/>{ /* What: Brand Mark Component. Why: This draws the small square "Ease My Life" logo mark. How: This renders the shared logo mark with its own class and the caller's clip ID, hidden from screen readers. */ }


				</button>



				<div className={ cssModObj.heaTitDiv }>{ /* What: Header Title Div Element. Why: The page's own main heading needs its own wrapper for layout. How: This wraps pagTitHea. */ }


					<h1 className={ cssModObj.pagTitHea }>{ titPreStr }<span className={ cssModObj.titAccSpa }>{ titAccStr }</span>{ titPosStr }</h1>{ /* What: Page Title Heading Element. Why: Every tab needs its own main heading. How: This renders the words before the accent, the accent word in its own accent-colored span, and the words after it. */ }


				</div>


			</div>



			{ intNodArr.map( ( intNodEle, intIndNum ) => ( // What: Intro Paragraph Loop. Why: A header explains its page in one or more paragraphs. How: This renders one paragraph for each entry in intNodArr, keyed by position since the list never reorders.


				<p
					key={ intIndNum }

					className={` ${ cssModObj.pagSubPar }   ${ isaTigBoo ? cssModObj.pagSubParTight : '' } `}
				>{ intNodEle }</p> // What: Page Sub Paragraph Element. Why: Each intro paragraph explains the page under its title. How: This wraps the caller's content for that paragraph.


			) ) }


		</header>


	);


}

// #endregion PagHeaCom

// #endregion Components



// #region Exports

export { PagHeaCom }; // What: Named Export. Why: Each of four tabs needs the same page header. How: This exports PagHeaCom by name.

// #endregion Exports


