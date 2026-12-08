


// #region Imports

import cssModObj from './section-parts.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in section-parts.module.css to its hashed module class.
import React     from 'react';                      // What: React. Why: The components here take React's own ref and node types. How: This is used for its types only.


import { IcoSvgCom } from '../../ui/icon.tsx';      // What: Icon SVG Component. Why: The chevrons and the add glyph need a recognizable icon. How: This is rendered inside each part.
import { InfTipCom } from '../../ui/info-tip.tsx';  // What: Info Tip Component. Why: A disabled add row still needs to explain why it can't be used yet. How: This wraps the disabled add row's label.

// #endregion Imports



/**
 * section-parts.tsx = Section Parts
 *
 * @summary
 * The parts every Data tab section shares: the section header with its
 * chevron, name, and count, the nested disclosure toggle under it, and the
 * add row above a list. Each section passes in its own wording, state, and
 * handlers, and these parts own the markup and the styles.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type CtcProTyp = { colValBoo : boolean, disValBoo? : boolean, kicTexStr : string, onClick : () => void, ref? : React.Ref< HTMLButtonElement >, sumTexStr : string, touValBoo? : boolean }; // What: Category-Toggle-Component Props Type. Why: Each nested disclosure names itself, shows whether it's collapsed, hints at what it hides, and can hand its button to the disclosure's focus handoff. How: This types CatTogCom's props.

// #region CatTogCom

/**
 * CatTogCom = Category Toggle Component
 *
 * @summary
 * Renders a nested disclosure's toggle: a chevron that points down while
 * the disclosure is open, its kicker, and, while it's collapsed, a short
 * summary of what it hides. A tour pointing at the toggle gives it its own
 * modifier, and it can be disabled.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.colValBoo - Collapsed Value Boolean: Whether the disclosure
 *                          is collapsed.
 * @param props.disValBoo - Disabled Value Boolean: Whether the toggle is
 *                          disabled, never when it's left out.
 * @param props.kicTexStr - Kicker Text String: The disclosure's own label.
 * @param props.onClick   - On Click: Called when the toggle is pressed.
 * @param props.ref       - Reference: The caller's own ref, attached to the
 *                          toggle button so the disclosure can hand focus
 *                          back to it.
 * @param props.sumTexStr - Summary Text String: The hint shown while
 *                          collapsed.
 * @param props.touValBoo - Tour Value Boolean: Whether a tour is pointing
 *                          at the toggle, never when it's left out.
 *
 * @returns The disclosure toggle button.
 *
 * @example
 * ```tsx
 * CatTogCom({ colValBoo, kicTexStr, onClick, ... }) // => <CatTogCom />
 * ```
 *
*/

function CatTogCom ( { colValBoo, disValBoo, kicTexStr, onClick, ref, sumTexStr, touValBoo } : CtcProTyp ) : React.JSX.Element {


	return (


		<button
			ref={ ref }

			className={` ${ cssModObj.catTogBut }   ${ touValBoo ? cssModObj.catTogButTour : '' } `}

			data-element-name-hook='catTogBut'

			disabled={ disValBoo }
			type='button'

			aria-expanded={ !colValBoo }

			onClick={ onClick }
		>{ /* What: Category Toggle Button Element. Why: A nested disclosure needs its own toggle. How: This calls onClick when pressed and is disabled while disValBoo is true. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<span className={ cssModObj.togLabSpa }>{ /* What: Toggle Label Span Element. Why: The chevron and the kicker read together as one unit. How: This wraps both spans below. */ }


				<span
					className={ cssModObj.chvDisSpa }

					data-chevron-open-active={ !colValBoo || undefined } // What: Chevron Open Active Attribute. Why: An open disclosure points its chevron down. How: This sets the presence-only attribute while colValBoo is false.
				>{ /* What: Chevron Disclosure Span Element. Why: The chevron's own rotation communicates whether the disclosure is currently open. How: This rotates via data-chevron-open-active while colValBoo is false. */ }


					<IcoSvgCom
						className={ cssModObj.chvDisSvg }

						icoNamStr='chvEle'
						sizSteStr='m01' // Vertical Rhythm Base Minus 1 = 11px
					/>{ /* What: Icon SVG Component. Why: A chevron glyph gives the disclosure a recognizable, rotating open/closed affordance. How: This renders the 'chvEle' icon at the m01 rhythm step. */ }


				</span>



				<span className={ cssModObj.togKicSpa }>{ kicTexStr }</span>{ /* What: Toggle Kicker Span Element. Why: This is the disclosure's own plain label. How: This renders kicTexStr. */ }


			</span>



			{ colValBoo && <span className={ cssModObj.togSumSpa }>{ sumTexStr }</span> }{ /* What: Toggle Summary Span Element. Why: A collapsed disclosure still needs a hint of how much content it's hiding. How: This renders sumTexStr only while colValBoo is true. */ }


		</button>


	);


}

// #endregion CatTogCom



type ChcProTyp = { butDisBoo? : boolean, children? : React.ReactNode, couOneNum : number, couTwoNum : number, namStr : string, onButFun : () => void, onHeaFun? : ( cliEveObj : React.MouseEvent< HTMLElement > ) => void, secOpeBoo : boolean }; // What: Category-Header-Component Props Type. Why: Each section's header names itself, counts its contents, toggles its section, and may hold more controls beside the toggle. How: This types CatHeaCom's props.

// #region CatHeaCom

/**
 * CatHeaCom = Category Header Component
 *
 * @summary
 * Renders a Data tab section's header: a button holding the chevron, the
 * section's name, and its "N of N" count, which toggles the section, with
 * any extra controls the caller passes in after it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.butDisBoo - Button Disabled Boolean: Whether the toggle is
 *                          disabled, never when it's left out.
 * @param props.children  - Children: Extra controls placed after the toggle.
 * @param props.couOneNum - Count One Number: The count before "of".
 * @param props.couTwoNum - Count Two Number: The count after "of".
 * @param props.namStr    - Name String: The section's visible name.
 * @param props.onButFun  - On Button Function: Called when the toggle is
 *                          pressed.
 * @param props.onHeaFun  - On Header Function: Called when the header is
 *                          clicked, none when it's left out.
 * @param props.secOpeBoo - Section Open Boolean: Whether the section is
 *                          open.
 *
 * @returns The section header.
 *
 * @example
 * ```tsx
 * CatHeaCom({ couOneNum, couTwoNum, namStr, ... }) // => <CatHeaCom />
 * ```
 *
*/

function CatHeaCom ( { butDisBoo, children, couOneNum, couTwoNum, namStr, onButFun, onHeaFun, secOpeBoo } : ChcProTyp ) : React.JSX.Element {


	return (


		<header
			className={ cssModObj.catHeaHed }

			data-element-name-hook='catHeaHed'

			onClick={ onHeaFun }
		>{ /* What: Category Header Header Element. Why: Every section shares the same header shape (chevron, name, and count). How: This wraps the toggle button and any extra controls, and calls onHeaFun when clicked. Its data-element-name-hook is read by help mode. */ }


			<button
				className={ cssModObj.catHeaBut }

				data-element-name-hook='catHeaBut'

				disabled={ butDisBoo }
				type='button'

				aria-expanded={ secOpeBoo }

				onClick={ onButFun }
			>{ /* What: Category Header Button Element. Why: This is the actual clickable control for expanding and collapsing the section. How: This calls onButFun when pressed and is disabled while butDisBoo is true. Its data-element-name-hook is read by the tours and the test suites. */ }


				<span
					className={ cssModObj.chvDisSpa }

					data-chevron-open-active={ secOpeBoo || undefined } // What: Chevron Open Active Attribute. Why: An open disclosure points its chevron down. How: This sets the presence-only attribute while secOpeBoo is true.
				>{ /* What: Chevron Disclosure Span Element. Why: The section's own open and closed state needs a visible directional indicator. How: This rotates via data-chevron-open-active while secOpeBoo is true. */ }


					<IcoSvgCom
						className={ cssModObj.chvDisSvg }

						icoNamStr='chvEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: A chevron glyph gives the section a recognizable, rotating open and closed affordance. How: This renders the 'chvEle' icon at the bas rhythm step. */ }


				</span>



				<span className={ cssModObj.catMaiSpa }>{ /* What: Category Main Span Element. Why: The section's name and count belong together. How: This wraps the heading and the count span below. */ }


					<h2 className={ cssModObj.catNamHea }>{ namStr }</h2>{ /* What: Category Name Heading Element. Why: Every section needs its own visible name. How: This renders namStr. */ }

					<span className={ cssModObj.catCouSpa }>{ /* What: Category Count Span Element. Why: The count needs 3 separate elements rather than one text run. How: This wraps the first count, the "of" separator, and the second count below. */ }


						<span>{ couOneNum }</span>{ /* What: Count One Span Element. Why: The count leads with its first number. How: This renders couOneNum. */ }

						<span>of</span>{ /* What: Count Of Span Element. Why: The two counts need a joining word between them. How: This renders the literal text "of". */ }

						<span>{ couTwoNum }</span>{ /* What: Count Two Span Element. Why: The count ends with its second number. How: This renders couTwoNum. */ }


					</span>


				</span>


			</button>



			{ children }{ /* What: Header Extras Slot. Why: A section can place more controls beside its toggle. How: This renders whatever the caller passes in. */ }


		</header>


	);


}

// #endregion CatHeaCom



type RacProTyp = { butRef? : React.Ref< HTMLButtonElement >, disValBoo? : boolean, labStr : string, onClick : () => void, tourDisBoo? : boolean, tutProBoo : boolean }; // What: Row-Add-Component Props Type. Why: Each list's add row shows its own label, starts its own add, and gives way to a disabled tip while the tutorials run. How: This types RowAddCom's props.

// #region RowAddCom

/**
 * RowAddCom = Row Add Component
 *
 * @summary
 * Renders the add row at the top of a Data tab list: a full-width button
 * with a plus glyph and the caller's label, or, while the Welcome Tour's
 * checklist is in progress, a disabled stand-in that explains why through
 * an info tip.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.butRef     - Button Reference: The caller's own ref, attached
 *                           to the real button so focus can return to it.
 * @param props.disValBoo  - Disabled Value Boolean: Whether the real button
 *                           is disabled, never when it's left out.
 * @param props.labStr     - Label String: The row's visible label, also the
 *                           action the disabled tip names.
 * @param props.onClick    - On Click: Called when the real button is pressed.
 * @param props.tourDisBoo - Tour Disabled Boolean: Whether the stand-in
 *                           carries the presence-only tour attribute, never
 *                           when it's left out.
 * @param props.tutProBoo  - Tutorials In Progress Boolean: Whether the
 *                           stand-in shows instead of the real button.
 *
 * @returns The add row.
 *
 * @example
 * ```tsx
 * RowAddCom({ labStr, onClick, tutProBoo, ... }) // => <RowAddCom />
 * ```
 *
*/

function RowAddCom ( { butRef, disValBoo, labStr, onClick, tourDisBoo, tutProBoo } : RacProTyp ) : React.JSX.Element {


	return (


		<React.Fragment>{ /* What: Row Add Fragment. Why: The stand-in and the real button are alternatives with no wrapper of their own. How: This groups whichever one renders without adding a DOM node. */ }


			{ tutProBoo ? ( // What: Tutorials In Progress Check. Why: The add control must stay disabled, with an explanatory tip, while the Welcome Tour's checklist is in progress. How: This renders a disabled InfTipCom-wrapped stand-in in that state, otherwise the real button.


				<InfTipCom
					className={ cssModObj.rowAddSpa }

					data-element-name-hook='rowAddSpa'
					data-tour-disabled-active={ tourDisBoo || undefined } // What: Tour Disabled Active Attribute. Why: A stand-in that only renders while the tutorials hold it disabled always reads dimmed. How: This sets the presence-only attribute while tourDisBoo is true, which InfTipCom forwards to its trigger.

					actNamStr={ labStr }
					labTexStr='This button is disabled until all tutorials are completed.'
				>{ /* What: Row Add Span Info Tip Component. Why: A disabled control still needs to explain why it can't be clicked yet. How: This wraps the same visible label and icon the real button uses. Its data-element-name-hook is read by help mode. */ }


					<IcoSvgCom
						icoNamStr='pluEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The disabled add control still needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } { labStr }


				</InfTipCom>


			) : ( // What: Add Button Branch. Why: Outside the guided checklist, the real working add control belongs here instead. How: This renders the else branch, taken while tutProBoo is false.


				<button
					ref={ butRef }

					className={ cssModObj.rowAddBut }

					data-element-name-hook='rowAddBut'

					disabled={ disValBoo }

					onClick={ onClick }
				>{ /* What: Row Add Button Element. Why: This is the real, clickable add entry point. How: This calls onClick when pressed and is disabled while disValBoo is true. Its data-element-name-hook is read by help mode and the test suites. */ }


					<IcoSvgCom
						className={ cssModObj.rowAddSvg }

						icoNamStr='pluEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The add control needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } { labStr }


				</button>


			) }


		</React.Fragment>


	);


}

// #endregion RowAddCom

// #endregion Components



// #region Exports

export { CatHeaCom, CatTogCom, RowAddCom }; // What: Named Exports. Why: These are this file's public parts. How: This exports each by name.

// #endregion Exports


