


// #region Imports

import cssModObj from './section-parts.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in section-parts.module.css to its hashed module class.
import React     from 'react';                      // What: React. Why: The components here are built on React's own hooks, components, and types. How: This is used directly (React.useState, for one).


import { IcoSvgCom    } from '../../ui/icon.tsx';       // What: Icon SVG Component. Why: The chevrons and the add glyph need a recognizable icon. How: This is rendered inside each part.
import { InfTipCom    } from '../../ui/info-tip.tsx';   // What: Info Tip Component. Why: A disabled add row still needs to explain why it can't be used yet. How: This wraps the disabled add row's label.
import { useLeaMouFun } from '../../ui/leave-mount.ts'; // What: Use Leave Mount Function. Why: A disclosure's summary stays mounted through its fade out. How: This holds it until its leave ends.

// #endregion Imports



/**
 * section-parts.tsx = Section Parts
 *
 * @summary
 * The parts every Data tab section shares: the section header with its
 * chevron, name, and count, the nested disclosure toggle under it, the add
 * row above a list, and each list row's header. Each section passes in its
 * own wording, state, and handlers. These parts own the markup, and all the
 * styles but the row header's, which each list's own module supplies.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type CicProTyp = { chvSvgBoo? : boolean, chvTurBoo? : boolean, claModObj : Record< string, string >, isaOpeBoo : boolean, sizSteStr? : string }; // What: Chevron-Disclosure-Component Props Type. Why: The rotating chevron span needs the caller's module classes and whether it reads as open. How: This types ChvDisCom's props.

// #region ChvDisCom

/**
 * ChvDisCom = Chevron Disclosure Component
 *
 * @summary
 * Renders a rotating chevron: a span around the shared chevron icon that turns
 * a quarter turn while it reads as open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.chvSvgBoo - Chevron SVG Boolean: Whether the icon takes the
 *                          caller's chvDisSvg class, false by default.
 * @param props.chvTurBoo - Chevron Turn Boolean: Whether the chevron turns
 *                          into place as it mounts, false by default.
 * @param props.claModObj - Class Module Object: The caller's own module
 *                          classes.
 * @param props.isaOpeBoo - Is-An Open Boolean: Whether the span reads as open
 *                          and points down.
 * @param props.sizSteStr - Size Step String: The rhythm step the icon is
 *                          drawn at, bas by default.
 *
 * @returns The rotating chevron span.
 *
 * @example
 * ```tsx
 * ChvDisCom({ chvSvgBoo, claModObj, isaOpeBoo, ... }) // => <ChvDisCom />
 * ```
 *
*/

function ChvDisCom ( { chvSvgBoo = false, chvTurBoo = false, claModObj, isaOpeBoo, sizSteStr = 'bas' } : CicProTyp ) : React.JSX.Element { // Vertical Rhythm Base ~= 14.572px


	return (


		<span
			className={ claModObj.chvDisSpa }

			data-chevron-open-active={ isaOpeBoo || undefined } // What: Chevron Open Active Attribute. Why: An open disclosure points its chevron down. How: This sets the presence-only attribute while isaOpeBoo is true.
			data-chevron-turn-active={ chvTurBoo || undefined } // What: Chevron Turn Active Attribute. Why: A chevron that mounts because its row was toggled should turn into place. How: This sets the presence-only attribute while chvTurBoo is true.
		>{ /* What: Chevron Disclosure Span Element. Why: The disclosure's own open or closed state needs a visible directional indicator. How: This rotates via data-chevron-open-active and renders the shared chevron icon. */ }


			<IcoSvgCom
				className={ chvSvgBoo ? claModObj.chvDisSvg : undefined } // What: Class Name. Why: Only some callers' icons take the chevron icon class. How: This sets chvDisSvg while chvSvgBoo is true.

				icoNamStr='chvEle'
				sizSteStr={ sizSteStr } // What: Size Step String. Why: The caller picks how large the chevron is drawn. How: This passes the rhythm step, bas unless the caller names another.
			/>{ /* What: Icon SVG Component. Why: The chevron span needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at the caller's rhythm step. */ }


		</span>


	);


}

// #endregion ChvDisCom



type ChcProTyp = { butDisBoo? : boolean, children? : React.ReactNode, couOneNum : number, couTwoNum : number, onCatButFun : () => void, onCatHeaFun? : ( cliEveObj : React.MouseEvent< HTMLElement > ) => void, secNamStr : string, secOpeBoo : boolean }; // What: Category-Header-Component Props Type. Why: Each section's header names itself, counts its contents, toggles its section, and may hold more controls beside the toggle. How: This types CatHeaCom's props.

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
 * @param props.butDisBoo   - Button Disabled Boolean: Whether the toggle is
 *                            disabled, never when it's left out.
 * @param props.children    - Children: Extra controls placed after the toggle.
 * @param props.couOneNum   - Count One Number: The count before "of".
 * @param props.couTwoNum   - Count Two Number: The count after "of".
 * @param props.onCatButFun - On Category Button Function: Called when the
 *                            toggle is pressed.
 * @param props.onCatHeaFun - On Category Header Function: Called when the
 *                            header is clicked, none when it's left out.
 * @param props.secNamStr   - Section Name String: The section's visible name.
 * @param props.secOpeBoo   - Section Open Boolean: Whether the section is
 *                            open.
 *
 * @returns The section header.
 *
 * @example
 * ```tsx
 * CatHeaCom({ couOneNum, couTwoNum, secNamStr, ... }) // => <CatHeaCom />
 * ```
 *
*/

function CatHeaCom ( { butDisBoo, children, couOneNum, couTwoNum, onCatButFun, onCatHeaFun, secNamStr, secOpeBoo } : ChcProTyp ) : React.JSX.Element {


	return (


		<header
			className={ cssModObj.catHeaHed }

			data-element-name-hook='catHeaHed'
			data-header-toggle-active={ ( !!onCatHeaFun && !butDisBoo ) || undefined } // What: Header Toggle Active Attribute. Why: Only a header whose click toggles its section may answer a hover or a press. How: This sets the presence-only attribute while the caller handles header clicks and the toggle isn't disabled.

			onClick={ onCatHeaFun }
		>{ /* What: Category Header Header Element. Why: Every section shares the same header shape (chevron, name, and count). How: This wraps the toggle button and any extra controls, and calls onCatHeaFun when clicked. Its header toggle attribute gives it a hover and press look. Its data-element-name-hook is read by help mode. */ }


			<button
				className={ cssModObj.catHeaBut }

				data-element-name-hook='catHeaBut'

				disabled={ butDisBoo }
				type='button'

				aria-expanded={ secOpeBoo }

				onClick={ onCatButFun }
			>{ /* What: Category Header Button Element. Why: This is the actual clickable control for expanding and collapsing the section. How: This calls onCatButFun when pressed and is disabled while butDisBoo is true. Its data-element-name-hook is read by the tours, the Data tab's focus code, and the test suites. */ }


				<ChvDisCom
					chvSvgBoo={ true }
					claModObj={ cssModObj }
					isaOpeBoo={ secOpeBoo }
					sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
				/>{ /* What: Chevron Disclosure Component. Why: The section's own open and closed state needs a visible directional indicator. How: This renders the rotating chevron span with the chevron icon class, open while secOpeBoo is true. */ }



				<span className={ cssModObj.catMaiSpa }>{ /* What: Category Main Span Element. Why: The section's name and count belong together. How: This wraps the heading and the count span below. */ }


					<h2 className={ cssModObj.catNamHea }>{ secNamStr }</h2>{ /* What: Category Name Heading Element. Why: Every section needs its own visible name. How: This renders secNamStr. */ }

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



type CtcProTyp = { colValBoo : boolean, disValBoo? : boolean, kicTexStr : string, onTogCatFun : () => void, ref? : React.Ref< HTMLButtonElement >, sumTexStr : string, touValBoo? : boolean }; // What: Category-Toggle-Component Props Type. Why: Each nested disclosure names itself, shows whether it's collapsed, hints at what it hides, and can hand its button to the disclosure's focus handoff. How: This types CatTogCom's props.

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
 * @param props.colValBoo   - Collapsed Value Boolean: Whether the disclosure
 *                            is collapsed.
 * @param props.disValBoo   - Disabled Value Boolean: Whether the toggle is
 *                            disabled, never when it's left out.
 * @param props.kicTexStr   - Kicker Text String: The disclosure's own label.
 * @param props.onTogCatFun - On Toggle Category Function: Called when the
 *                            toggle is pressed.
 * @param props.ref         - Reference: The caller's own ref, attached to the
 *                            toggle button so the disclosure can hand focus
 *                            back to it.
 * @param props.sumTexStr   - Summary Text String: The hint shown while
 *                            collapsed.
 * @param props.touValBoo   - Tour Value Boolean: Whether a tour is pointing at
 *                            the toggle, never when it's left out.
 *
 * @returns The disclosure toggle button.
 *
 * @example
 * ```tsx
 * CatTogCom({ colValBoo, kicTexStr, onTogCatFun, ... }) // => <CatTogCom />
 * ```
 *
*/

function CatTogCom ( { colValBoo, disValBoo, kicTexStr, onTogCatFun, ref, sumTexStr, touValBoo } : CtcProTyp ) : React.JSX.Element {


	const sumLeaObj = useLeaMouFun( colValBoo ? sumTexStr : null ); // What: Summary Leave Object. Why: The summary stays mounted through its fade out as the disclosure opens. How: This holds the last summary until its leave animation's end event, then gives null.



	return (


		<button
			ref={ ref }

			className={` ${ cssModObj.catTogBut }   ${ touValBoo ? cssModObj.catTogButTour : '' } `}

			data-element-name-hook='catTogBut'

			disabled={ disValBoo }
			type='button'

			aria-expanded={ !colValBoo }

			onClick={ onTogCatFun }
		>{ /* What: Category Toggle Button Element. Why: A nested disclosure needs its own toggle. How: This calls onTogCatFun when pressed and is disabled while disValBoo is true. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<span className={ cssModObj.togLabSpa }>{ /* What: Toggle Label Span Element. Why: The chevron and the kicker read together as one unit. How: This wraps both spans below. */ }


				<ChvDisCom
					chvSvgBoo={ true }
					claModObj={ cssModObj }
					isaOpeBoo={ !colValBoo }
					sizSteStr='m01' // Vertical Rhythm Base Minus 1 = 11px
				/>{ /* What: Chevron Disclosure Component. Why: The disclosure's own open state needs a visible directional indicator. How: This renders the rotating chevron span with the chevron icon class, open while colValBoo is false. */ }



				<span className={ cssModObj.togKicSpa }>{ kicTexStr }</span>{ /* What: Toggle Kicker Span Element. Why: This is the disclosure's own plain label. How: This renders kicTexStr. */ }


			</span>



			{ sumLeaObj.valAny !== null && ( // What: Summary Presence Check. Why: A summary exists only while the disclosure is collapsed or the summary is fading out. How: This draws the span while the leave hook holds a summary.


				<span
					className={ cssModObj.togSumSpa }

					data-summary-leave-active={ sumLeaObj.cloBoo || undefined } // What: Summary Leave Active Attribute. Why: The summary eases away once the disclosure opens. How: This sets the presence-only attribute while the leave plays.

					onAnimationEnd={ sumLeaObj.onLeaEndFun } // What: On Animation End. Why: The summary unmounts once its own leave has ended. How: This hands the end event to the leave, which acts only on the span's own.
				>{ sumLeaObj.valAny }</span> // What: Toggle Summary Span Element. Why: A collapsed disclosure still needs a hint of how much content it's hiding. How: This renders the summary, fading in on mount and out through the leave.


			) }


		</button>


	);


}

// #endregion CatTogCom



type RdcProTyp = { addButRef? : React.Ref< HTMLButtonElement >, addIdlBoo? : boolean, addLabStr : string, disValBoo? : boolean, onAddRowFun : () => void, touDisBoo? : boolean, tutProBoo : boolean }; // What: Row-Add-Component Props Type. Why: Each list's add row shows its own label, starts its own add, and gives way to a disabled tip while the tutorials run. How: This types RowAddCom's props.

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
 * @param props.addButRef   - Add Button Reference: The caller's own ref,
 *                            attached to the real button so focus can return
 *                            to it.
 * @param props.addIdlBoo   - Add Idle Boolean: Whether a press on the real
 *                            button does nothing for now, so it takes no
 *                            hover look, never when it's left out.
 * @param props.addLabStr   - Add Label String: The row's visible label, also
 *                            the action the disabled tip names.
 * @param props.disValBoo   - Disabled Value Boolean: Whether the real button
 *                            is disabled, never when it's left out.
 * @param props.onAddRowFun - On Add Row Function: Called when the real button
 *                            is pressed.
 * @param props.touDisBoo   - Tour Disabled Boolean: Whether the stand-in
 *                            carries the presence-only tour attribute, never
 *                            when it's left out.
 * @param props.tutProBoo   - Tutorial Progress Boolean: Whether tutorials are
 *                            in progress, so the stand-in shows instead of the
 *                            real button.
 *
 * @returns The add row.
 *
 * @example
 * ```tsx
 * RowAddCom({ addLabStr, onAddRowFun, tutProBoo, ... }) // => <RowAddCom />
 * ```
 *
*/

function RowAddCom ( { addButRef, addIdlBoo, addLabStr, disValBoo, onAddRowFun, touDisBoo, tutProBoo } : RdcProTyp ) : React.JSX.Element {


	return (


		<React.Fragment>{ /* What: Row Add Fragment. Why: The stand-in and the real button are alternatives with no wrapper of their own. How: This groups whichever one renders without adding a DOM node. */ }


			{ tutProBoo ? ( // What: Tutorials In Progress Check. Why: The add control must stay disabled, with an explanatory tip, while the Welcome Tour's checklist is in progress. How: This renders a disabled InfTipCom-wrapped stand-in in that state, otherwise the real button.


				<InfTipCom
					className={ cssModObj.rowAddSpa }

					data-element-name-hook='rowAddSpa'
					data-tour-disabled-active={ touDisBoo || undefined } // What: Data Tour Disabled Active Attribute. Why: A stand-in that only renders while the tutorials hold it disabled always reads dimmed. How: This sets the presence-only attribute while touDisBoo is true, which InfTipCom forwards to its trigger.

					actNamStr={ addLabStr }
					labTexStr='This button is disabled until all tutorials are completed.'
				>{ /* What: Row Add Span Info Tip Component. Why: A disabled control still needs to explain why it can't be clicked yet. How: This wraps the same visible label and icon the real button uses. Its data-element-name-hook is read by help mode and the test suites. */ }


					<IcoSvgCom
						icoNamStr='pluEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The disabled add control still needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } { addLabStr }


				</InfTipCom>


			) : ( // What: Add Button Branch. Why: Outside the guided checklist, the real working add control belongs here instead. How: This renders the else branch, taken while tutProBoo is false.


				<button
					ref={ addButRef }

					className={ cssModObj.rowAddBut }

					data-element-name-hook='rowAddBut'
					data-row-add-idle-active={ addIdlBoo || undefined } // What: Row Add Idle Active Attribute. Why: A button a press can't use for now must not promise one on hover. How: This sets the presence-only attribute while addIdlBoo is true.

					disabled={ disValBoo }

					onClick={ onAddRowFun }
				>{ /* What: Row Add Button Element. Why: This is the real, clickable add entry point. How: This calls onAddRowFun when pressed and is disabled while disValBoo is true. Its data-element-name-hook is read by help mode and the test suites. */ }


					<IcoSvgCom
						className={ cssModObj.rowAddSvg }

						icoNamStr='pluEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The add control needs a recognizable "add" glyph beside its own label. How: This renders the 'pluEle' icon at a fixed size. */ } { addLabStr }


				</button>


			) }


		</React.Fragment>


	);


}

// #endregion RowAddCom



type RecProTyp = { ariDesStr? : string, ariExpBoo : boolean, ariInvBoo? : boolean, ariLabStr : string, chvNesBoo? : boolean, chvSvgBoo? : boolean, claModObj : Record< string, string >, focInpRef : React.RefObject< HTMLInputElement | null >, inpMaxNum : number, inpPlaStr : string, inpValStr : string, isaEdiBoo : boolean, onChvCliFun : () => void, onNamBluFun? : () => void, onNamChaFun : ( namValStr : string ) => void, onRowCliFun : () => void, rowButRef : ( curRefEle : HTMLElement | null ) => void, rowNamStr : string, rowSumEle : React.ReactNode, selNewFun : () => boolean, typIcoEle? : React.ReactNode }; // What: Row-Header-Component Props Type. Why: Each list row's header shows a live name input while it is edited and a plain toggle button otherwise, and each list hands it that row's own text, hooks, handlers, and chevron shape. How: This types RowHeaCom's props.

// #region RowHeaCom

/**
 * RowHeaCom = Row Header Component
 *
 * @summary
 * Renders the header of one Data tab list row. While the row is edited it is
 * a plain div holding the row's icon, a live name input that focuses itself
 * once, and a separate "Collapse" chevron button, since a button can't
 * legally hold the input. Otherwise it is one button that opens the row,
 * holding the icon, the name, the row's summary, and a decorative chevron.
 * The chevron is either one icon in the button or span, or, when the caller
 * asks for the nested shape, a rotating span around the icon.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariDesStr   - ARIA Described-By String: The ID of the element
 *                            that describes the name input, omitted when
 *                            nothing does.
 * @param props.ariExpBoo   - ARIA Expanded Boolean: Whether the row reads as
 *                            expanded, on the toggle button and the nested
 *                            chevron.
 * @param props.ariInvBoo   - ARIA Invalid Boolean: Whether the name input
 *                            reads as invalid, omitted when it never does.
 * @param props.ariLabStr   - ARIA Label String: The name input's accessible
 *                            name.
 * @param props.chvNesBoo   - Chevron Nested Boolean: Whether the chevron is
 *                            a rotating span around its icon, defaulting to
 *                            a single icon.
 * @param props.chvSvgBoo   - Chevron SVG Boolean: Whether the toggle button's
 *                            icon takes the chevron icon class, defaulting to
 *                            no class.
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes.
 * @param props.focInpRef   - Focused Input Reference: Remembers the input
 *                            that already took focus, so a re-render doesn't
 *                            focus it again.
 * @param props.inpMaxNum   - Input Maximum Number: The name input's length
 *                            limit.
 * @param props.inpPlaStr   - Input Placeholder String: The name input's
 *                            placeholder.
 * @param props.inpValStr   - Input Value String: The name input's text.
 * @param props.isaEdiBoo   - Is-An Editing Boolean: Whether the header
 *                            shows the live name input instead of the toggle
 *                            button.
 * @param props.onChvCliFun - On Chevron Click Function: Called when the
 *                            "Collapse" chevron button is pressed.
 * @param props.onNamBluFun - On Name Blur Function: Called when the name
 *                            input loses focus or Enter is pressed in it,
 *                            omitted when nothing settles there.
 * @param props.onNamChaFun - On Name Change Function: Called with the typed
 *                            name on every keystroke.
 * @param props.onRowCliFun - On Row Click Function: Called when the toggle
 *                            button is pressed.
 * @param props.rowButRef   - Row Button Reference: The toggle button's
 *                            callback ref, which lets focus return to it.
 * @param props.rowNamStr   - Row Name String: The name the toggle button
 *                            shows.
 * @param props.rowSumEle   - Row Summary Element: What the toggle button's
 *                            summary line holds.
 * @param props.selNewFun   - Select New Function: Returns whether the name
 *                            input selects its text as it first takes focus.
 * @param props.typIcoEle   - Type Icon Element: The row's type icon, omitted
 *                            when the row has none.
 *
 * @returns The row header: the editing div or the toggle button.
 *
 * @example
 * ```tsx
 * RowHeaCom({ ariExpBoo, ariLabStr, rowButRef, ... }) // => <RowHeaCom />
 * ```
 *
*/

function RowHeaCom ( { ariDesStr, ariExpBoo, ariInvBoo, ariLabStr, chvNesBoo, chvSvgBoo, claModObj, focInpRef, inpMaxNum, inpPlaStr, inpValStr, isaEdiBoo, onChvCliFun, onNamBluFun, onNamChaFun, onRowCliFun, rowButRef, rowNamStr, rowSumEle, selNewFun, typIcoEle } : RecProTyp ) : React.JSX.Element {


	const [ hasOpeBoo, setHasOpeBoo ] = React.useState( false ); // What: Has Opened Boolean And Setter. Why: A closed row's chevron turns back only after the row has been open, not as the list first draws. How: This turns true once the row has been edited.


	React.useEffect( () => { if ( isaEdiBoo ) setHasOpeBoo( true ); }, [ isaEdiBoo ] ); // What: Opened Seen Effect. Why: The closed chevron needs to know the row was open before it. How: This records that the row was edited. // What: Effect Dependency Array. Why: This effect only needs to re-run when the row opens or closes. How: isaEdiBoo is read directly inside the effect.



	if ( isaEdiBoo ) { // What: Editing Branch. Why: The open row swaps its toggle button for a live name input, since a real button can't legally contain that input. How: This returns the editing div instead of falling through to the toggle button below.


		return (


			<div
				className={ claModObj.lisRowDiv }

				data-element-name-hook='lisRowDiv'
			>{ /* What: List Row Div Element. Why: While editing, this is a plain div rather than a button, since a button can't legally contain the input below it (interactive-in-interactive). How: This renders the type icon when given, the live name input, and a real, separate collapse-chevron button. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


				{ typIcoEle }



				<span className={ claModObj.rowMaiSpa }>{ /* What: Row Main Span Element. Why: The live name input needs its own wrapper matching the closed row's own layout. How: This wraps the single input below. */ }


					<input
						ref={ ( inpCurEle ) => { // What: Focus Ref Callback. Why: The input should take focus once when it mounts. How: This focuses a newly attached input with preventScroll and remembers it.


							if ( inpCurEle && focInpRef.current !== inpCurEle ) { // What: New Input Guard. Why: Re-renders call this ref again, but focus should only happen once per input. How: This runs only for a real node not already focused.


								inpCurEle.focus( { preventScroll : true } ); // What: Quiet Focus Call. Why: Focusing the name field must not also scroll the page. How: This focuses without scrolling.


								if ( selNewFun() ) inpCurEle.select(); // What: New Row Select Check. Why: A brand-new row opens with a default name that typing should replace outright, while an existing row's name is edited in place. How: This selects the whole name only when selNewFun says the row is new.



								focInpRef.current = inpCurEle; // What: Focused Input Mark. Why: The guard above must skip this node next time. How: This stores it in focInpRef.


							}


						} }

						className={ claModObj.rowNamInp }

						data-element-name-hook='rowNamInp'

						maxLength={ inpMaxNum }
						placeholder={ inpPlaStr }
						type='text'
						value={ inpValStr }

						aria-describedby={ ariDesStr }
						aria-invalid={ ariInvBoo }
						aria-label={ ariLabStr }

						onBlur={ onNamBluFun }
						onChange={ ( chaEveObj ) => onNamChaFun( chaEveObj.target.value ) }
						onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) onNamBluFun?.(); } } // What: On Key Down. Why: Enter should settle the name while the field keeps focus. How: This calls the caller's own blur handling on Enter, where one is given.
					/>{ /* What: Row Name Input Element. Why: This is the row's own live-editable name field. How: This reports every keystroke through onNamChaFun. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


				</span>



				<button
					className={ chvNesBoo ? claModObj.rowChvBut : ` ${ claModObj.rowChvBut }   ${ claModObj.chvDisBut } ` } // What: Row Chevron Class. Why: Only the single-icon chevron takes the shared disclosure chevron look on its button, since the nested one turns its own span. How: This adds chvDisBut unless chvNesBoo is true.

					data-chevron-open-active={ chvNesBoo ? undefined : true } // What: Chevron Open Active Attribute. Why: This chevron only renders on an open row, so a single-icon one always points down. How: This sets the presence-only attribute unless the nested span carries it instead.
					data-chevron-turn-active={ chvNesBoo ? undefined : true } // What: Chevron Turn Active Attribute. Why: This chevron mounts as its row opens, so it should turn down into place. How: This sets the presence-only attribute unless the nested span carries it instead.

					type='button'

					aria-label='Collapse'

					onClick={ onChvCliFun }
				>{ /* What: Row Chevron Button Element. Why: This is the row's own real, separate close affordance (see the row-editing div's own comment above for why it can't be the button itself). How: This calls onChvCliFun when pressed. */ }


					{ chvNesBoo ? ( // What: Nested Chevron Check. Why: A nested chevron turns its own span around the icon, while the single-icon one is turned by its button. How: This renders the rotating span when chvNesBoo is true, otherwise the bare icon.


						<ChvDisCom
							chvTurBoo={ true } // What: Chevron Turn Boolean. Why: This chevron mounts as its row opens, so it should turn down into place. How: This passes true unconditionally.
							claModObj={ claModObj }
							isaOpeBoo={ true } // What: Is-An Open Boolean. Why: This chevron only renders on an open row, so it always points down. How: This passes true unconditionally.
						/> // What: Chevron Disclosure Component. Why: The disclosure's own open state needs a visible directional indicator. How: This renders the rotating chevron span, always open.


					) : ( // What: Bare Icon Branch. Why: A single-icon chevron needs no span of its own, since its button turns it. How: This renders the else branch, taken while chvNesBoo is false.


						<IcoSvgCom
							className={ claModObj.rowChvSvg }

							icoNamStr='chvEle'
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
						/> // What: Icon SVG Component. Why: A chevron glyph gives the open row a recognizable close affordance. How: This renders the 'chvEle' icon at the bas rhythm step.


					) }


				</button>


			</div>


		);


	}



	return (


		<button
			ref={ rowButRef }

			className={ claModObj.lisRowBut }

			data-element-name-hook='lisRowBut'

			type='button'

			aria-expanded={ ariExpBoo }

			onClick={ onRowCliFun }
		>{ /* What: List Row Button Element. Why: A closed row is a plain clickable control that opens its own editor. How: This calls onRowCliFun when pressed. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			{ typIcoEle }



			<span className={ claModObj.rowMaiSpa }>{ /* What: Row Main Span Element. Why: The name and its own summary line belong together. How: This wraps the name and summary spans below. */ }


				<span
					className={ claModObj.rowNamSpa }

					data-element-name-hook='rowNamSpa'
				>{ rowNamStr }</span>{ /* What: Row Name Span Element. Why: Every row needs its own visible name. How: This renders rowNamStr. Its data-element-name-hook is read by help mode. */ }

				<span className={ claModObj.rowSumSpa }>{ rowSumEle }</span>{ /* What: Row Summary Span Element. Why: The closed row's summary line says what the row holds. How: This renders rowSumEle. */ }


			</span>



			{ chvNesBoo ? ( // What: Nested Chevron Check. Why: A nested chevron turns its own span inside the row's fixed-width slot, while the single-icon one is one span. How: This renders the slot with the rotating span when chvNesBoo is true, otherwise the single span.


				<span className={ claModObj.rowChvSpa }>{ /* What: Row Chevron Span Element. Why: The row's chevron needs its own fixed-width slot at the row's end. How: This wraps the rotating chevron span. */ }


					<ChvDisCom
						chvTurBoo={ hasOpeBoo } // What: Chevron Turn Boolean. Why: A closing row's chevron should turn back into place. How: This passes true once the row has been open.
						claModObj={ claModObj }
						isaOpeBoo={ ariExpBoo }
					/>{ /* What: Chevron Disclosure Component. Why: The closed row's own open or closed state needs a visible directional indicator. How: This renders the rotating chevron span, open while ariExpBoo is true. */ }


				</span>


			) : ( // What: Single Chevron Span Branch. Why: A closed row without the nested shape shows one decorative span carrying the shared chevron look. How: This renders the else branch, taken while chvNesBoo is false.


				<span
					className={` ${ claModObj.rowChvSpa }   ${ claModObj.chvDisSpa } `}

					data-chevron-turn-active={ hasOpeBoo || undefined } // What: Chevron Turn Active Attribute. Why: A closing row's chevron should turn back into place. How: This sets the presence-only attribute once the row has been open.

					aria-hidden='true'
				>{ /* What: Row Chevron Span Element. Why: A closed row shows a decorative chevron at its end, since the whole row is already the real toggle. How: This is hidden from screen readers and wraps the chevron icon. It also carries chvDisSpa, the shared disclosure chevron look. */ }


					<IcoSvgCom
						className={ chvSvgBoo ? claModObj.chvDisSvg : undefined } // What: Class Name. Why: Only some lists' icons take the chevron icon class. How: This sets chvDisSvg while chvSvgBoo is true.

						icoNamStr='chvEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The chevron span needs its own recognizable directional glyph. How: This renders the 'chvEle' icon at the bas rhythm step. */ }


				</span>


			) }


		</button>


	);


}

// #endregion RowHeaCom

// #endregion Components



// #region Exports

export { CatHeaCom, CatTogCom, RowAddCom, RowHeaCom }; // What: Named Exports. Why: These are this file's public parts. How: This exports each by name.

// #endregion Exports


