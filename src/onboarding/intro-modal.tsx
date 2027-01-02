


// #region Imports

import cssModObj from './intro-modal.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in intro-modal.module.css to its hashed module class.
import React     from 'react';                    // What: React. Why: This is the UI library IntModCom is built on. How: This is used directly (React.useRef, for one) inside the component below.


import { createPortal } from 'react-dom';              // What: Create Portal. Why: The modal must render into <body> so it lays over the whole app instead of being clipped by an ancestor's own overflow/stacking context. How: This is called with the modal's own JSX and document.body inside IntModCom's return.
import { emlTouObj    } from '../state/tour-bus.ts';   // What: Ease-My-Life Tour Object. Why: A started tour has to learn which control opened its card. How: This is written when the primary button is pressed.
import { firTarFun    } from '../ui/focus-handoff.ts'; // What: First Target Function. Why: A skipped card's focus has a first choice and fallbacks. How: This builds the opener lookup.
import { latFocFun    } from '../ui/focus-handoff.ts'; // What: Later Focus Function. Why: The modal unmounts on a choice, so no hook of its own is left to move focus. How: This is called after each button's handler.
import { redMotFun    } from '../utils/motion.ts';     // What: Reduced Motion Function. Why: A user who prefers reduced motion should not see the card's own slide-in entrance animation. How: This is called below to decide whether the rise entrance modifier class is applied.
import { useModIneFun } from '../ui/modal-inert.ts';   // What: Use Modal Inert Function. Why: Tab must not leave the open modal for the page behind it. How: This is called with the primary button's ref, making everything outside the modal inert while it's open.

// #endregion Imports



/**
 * intro-modal.tsx = Intro Modal
 *
 * @summary
 * A single-component file: IntModCom, the generic intro modal shown before a
 * guided tour. See IntModCom's own function-declaration comment right below
 * for its full signature and design notes.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type ImcProTyp = { begLabStr? : string, butOnlBoo? : boolean, focMaiBoo? : boolean, icoTopEle : React.ReactNode, onBegTouFun : () => void, onRetUsrFun? : () => void, onSkiTouFun : () => void, parEleArr : React.ReactNode[], pilLabArr? : string[], retLabStr? : string, skiLabStr? : string, titHeaStr : string }; // What: Intro-Modal-Component Props Type. Why: Every tour opens with the same intro modal, filled with its own icon, heading, paragraphs, pills, and button labels. How: This types IntModCom's props.

// #region IntModCom

/**
 * IntModCom = Intro Modal Component
 *
 * @summary
 * This is the generic intro modal shown before a guided tour. It renders an
 * icon, a title, one or more body paragraphs, and up to a few small pills,
 * then a primary start action above a secondary skip one, and,
 * when the caller asks, a quieter third action for someone returning.
 * The icon, heading, paragraphs, and pills are passed in by the caller, and
 * the button labels fall back to defaults; only the structure and the two
 * buttons' own styling are meant to stay identical across every tour that uses
 * this component. Each button label has a default, such as "Get started",
 * which a caller can replace. Escape and a tap of the dimmed backdrop act as
 * the skip button does, unless the caller keeps the modal to its buttons.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.begLabStr   - Begin Label String: The primary button's own
 *                            visible text; defaults to "Get started".
 * @param props.butOnlBoo   - Button Only Boolean: True keeps the modal to its
 *                            buttons, ignoring Escape and backdrop taps;
 *                            defaults to false.
 * @param props.focMaiBoo   - Focus Main Boolean: True sends focus to the main
 *                            area after a skip, for a card no control
 *                            opened; defaults to false, which returns it
 *                            to the opener.
 * @param props.icoTopEle   - Icon Top Element: The icon or glyph node rendered
 *                            above the title, typically an <IcoSvgCom /> or an
 *                            inline <svg>.
 * @param props.onBegTouFun - On Begin Tour Function: Called when the primary
 *                            action button is activated.
 * @param props.onRetUsrFun - On Returning User Function: Called when the
 *                            returning-user text button is activated; without
 *                            it, that button isn't shown.
 * @param props.onSkiTouFun - On Skip Tour Function: Called when the secondary,
 *                            skip action button is activated.
 * @param props.parEleArr   - Paragraph Element Array: The body paragraphs
 *                            shown under the title, in order; each entry may
 *                            be a plain string or a JSX fragment.
 * @param props.pilLabArr   - Pills Label Array: An optional array of short
 *                            label strings rendered as small chips below the
 *                            paragraphs; omitted or empty renders no chip row
 *                            at all.
 * @param props.retLabStr   - Returning Label String: The returning-user
 *                            button's own visible text; defaults to "I've
 *                            used Ease My Life before".
 * @param props.skiLabStr   - Skip Label String: The secondary button's own
 *                            visible text; defaults to "Skip".
 * @param props.titHeaStr   - Title Heading String: The modal's own heading
 *                            text, used as both the visible <h2> and the
 *                            dialog's own aria-label.
 *
 * @returns The modal's own scrim-and-card markup, portaled into document.body.
 *
 * @example
 * ```tsx
 * IntModCom({ begLabStr, icoTopEle, onBegTouFun, ... }) // => <IntModCom />
 * ```
 *
*/

function IntModCom ( { begLabStr = 'Get started', butOnlBoo = false, focMaiBoo = false, icoTopEle, onBegTouFun, onRetUsrFun, onSkiTouFun, parEleArr, pilLabArr, retLabStr = 'I’ve used Ease My Life before', skiLabStr = 'Skip', titHeaStr } : ImcProTyp ) : React.ReactPortal {


	const redMotBoo = redMotFun(); // What: Reduced Motion Boolean. Why: The card's own slide-in entrance animation should be skipped when the user prefers reduced motion. How: This calls the shared redMotFun() check once per render.



	const [ leaFunObj, setLeaFunObj ] = React.useState< { runFun : () => void } | null >( null ); // What: Leave Function Object And Setter. Why: A chosen button must let the modal play its leave before the caller's own handler unmounts it. How: This holds the chosen button's handler while the leave plays, null otherwise, and is run by the scrim's animation end below.



	// #region Opener Capture

	const [ opeCurEle ] = React.useState( () => document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null ); // What: Opener Current Element. Why: A skipped tour hands focus back to the control that opened its card. How: This reads the focused control on the first render, before the primary button takes focus.
	const [ artCurEle ] = React.useState( () => opeCurEle?.closest( 'article' ) ?? null );                                                                                  // What: Article Current Element. Why: A cancelled card swaps its start control for an undo check in the same card. How: This reads the card holding the opener.

	// #endregion Opener Capture



	const scrPreRef = React.useRef( false ); // What: Scrim Press Reference. Why: A drag that starts on the card and ends on the backdrop sends a click to the backdrop, and isn't a tap on it. How: This records whether the latest press started on the backdrop itself.



	// #region Open Focus

	const priButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Primary Button Reference. Why: The primary action button needs a stable handle so it can be focused on mount. How: This starts null and is attached to the primary button's own ref prop below.


	React.useEffect( () => { if ( priButRef.current ) priButRef.current.focus( { preventScroll : true } ); }, [] ); // What: Primary Focus Effect. Why: The primary button should be focused on mount so pressing Enter starts the tour right away, without scrolling the modal down to it. How: This focuses priButRef's current button with preventScroll, once, on mount only, guarded so it no-ops if the ref isn't attached yet.

	useModIneFun( priButRef, true ); // What: Modal Inert Call. Why: Tab must stay inside the modal instead of reaching the app behind it. How: This makes everything outside the modal inert for as long as it's mounted, which is only while it's open.

	// #endregion Open Focus



	// #region Focus Handoff

	const maiTarFun = () => document.querySelector< HTMLElement >( '[data-element-name-hook~="appConMai"]' ); // What: Main Target Function. Why: A closed card with no opener to return to lands on the open tab. How: This finds the main area.

	const opeTarFun = firTarFun( // What: Opener Target Function. Why: The opener may be gone or swapped once the card closes. How: This tries the opener, the card's undo check, then the main area.


		() => opeCurEle?.isConnected ? opeCurEle : null,                                          // What: Opener Lookup. Why: The control that opened the card is the first choice. How: This returns it while it's still in the page.
		() => artCurEle?.querySelector< HTMLElement >( 'button[aria-label^="Undo "]' ) ?? null,   // What: Undo Check Lookup. Why: A cancelled card may mount an undo check in place of its start control. How: This finds a button named "Undo ..." in the card.
		maiTarFun // What: Main Target Function. Why: It's the last fallback, the open tab's main area. How: This is tried after the others.


	);

	const coaTarFun = () => { // What: Coach Target Function. Why: A started tour's next control sits on its coach card. How: This returns the last enabled button on the visible card, its primary button when that's enabled.


		const butEleArr = document.querySelectorAll< HTMLElement >( '[data-element-name-hook~="coaCarDiv"]:not([aria-hidden="true"]) button:not(:disabled)' ); // What: Button Element Array. Why: The hidden measurer's copy must be left out. How: This lists the real card's enabled buttons.



		return butEleArr[ butEleArr.length - 1 ] ?? null; // What: Last Button Return. Why: The primary button comes last on the card. How: This returns it, or null before the card mounts.


	};

	// #endregion Focus Handoff



	const staLeaFun = ( aftLeaFun : () => void ) => () => { if ( !leaFunObj ) setLeaFunObj( { runFun : aftLeaFun } ); }; // What: Start Leave Function. Why: Each button must start the leave first and hand its own handler on once the leave ends, and a second press during the leave must not queue another. How: This returns a click handler that stores aftLeaFun in leaFunObj only while no leave is already playing.



	// #region Skip Handling

	const skiLeaFun = staLeaFun( () => { onSkiTouFun(); latFocFun( focMaiBoo ? maiTarFun : opeTarFun, 600 ); } ); // What: Skip Leave Function. Why: The skip button, Escape, and a backdrop tap all decline the tour the same way, and a skipped card must hand focus on rather than drop it to the page. How: This starts the leave, then runs onSkiTouFun and focuses the opener, or the main area when focMaiBoo asks.


	React.useEffect( () => { // What: Escape Skip Effect. Why: A modal closes on Escape, unless the caller keeps it to its buttons. How: This listens for keys on the document, subscribing again on each render so it calls the latest skiLeaFun.


		if ( butOnlBoo ) return; // What: Button Only Guard. Why: A button-only modal ignores Escape. How: This skips the listener.



		const escKeyFun = ( keyDowObj : KeyboardEvent ) => { // What: Escape Key Function. Why: Escape declines the tour, and no other layer should act on the same press. How: This marks an Escape handled and runs skiLeaFun.


			if ( keyDowObj.key !== 'Escape' ) return; // What: Non Escape Guard. Why: Escape is the one key this handler acts on. How: This ignores every other key.



			keyDowObj.preventDefault(); // What: Handled Mark Call. Why: A listener that checks for a handled Escape, such as the inline editors' shared one, must leave this press alone. How: This prevents the key's default action.

			skiLeaFun(); // What: Skip Call. Why: Escape acts as the skip button does. How: This calls skiLeaFun.


		};


		document.addEventListener( 'keydown', escKeyFun, true ); // What: Escape Listener Add. Why: The press must be marked before a bubble phase listener reads it. How: This registers escKeyFun in the capture phase.



		return () => document.removeEventListener( 'keydown', escKeyFun, true ); // What: Escape Listener Cleanup. Why: The listener must not outlive the modal or go stale. How: This removes the same function.


	} );

	// #endregion Skip Handling



	return createPortal( // What: Modal Portal Return. Why: The modal must lay over the whole app rather than render inside whichever tab mounted it. How: This portals the scrim and its card onto document.body.


		<div
			className={ cssModObj.intScrDiv }

			data-element-name-hook='intScrDiv'
			data-modal-leave-active={ leaFunObj ? true : undefined }

			aria-label={ titHeaStr }
			aria-modal='true'
			role='dialog'

			onAnimationEnd={ ( aniEveObj ) => { if ( leaFunObj && aniEveObj.target === aniEveObj.currentTarget ) leaFunObj.runFun(); } } // What: On Animation End. Why: The chosen button's handler must wait for the scrim's own leave to finish, not a child's animation ending. How: This runs the stored handler once, only when the animation that ended is the scrim's own and a leave is playing.
			onClick={ ( cliEveObj ) => { if ( !butOnlBoo && scrPreRef.current && cliEveObj.target === cliEveObj.currentTarget ) skiLeaFun(); } } // What: On Click. Why: A tap of the dimmed backdrop declines the tour. How: This runs skiLeaFun when the press and the click both landed on the backdrop itself and the modal isn't button-only.
			onPointerDown={ ( poiEveObj ) => { scrPreRef.current = poiEveObj.target === poiEveObj.currentTarget; } } // What: On Pointer Down. Why: The click handler needs to know where the press started. How: This records whether it started on the backdrop itself.
		>{ /* What: Intro Scrim Div Element. Why: This is the modal's own full-viewport, scrollable backdrop. How: This wraps the intro card below, marks itself as an accessible dialog named by titHeaStr, and takes a tap on itself as a skip unless butOnlBoo is set. Its data-element-name-hook is read by the Escape-key handler and the test suites. */ }


			<div
				className={` ${ cssModObj.intCarDiv }   ${ redMotBoo ? '' : cssModObj.intCarDivRise } `}

				data-modal-leave-active={ leaFunObj ? true : undefined }
			>{ /* What: Intro Card Div Element. Why: This is the actual visible card, separate from the scrim so only it plays the slide-in entrance animation. How: This applies the rise entrance modifier class unless redMotBoo reports the user prefers reduced motion, and flags the leave while one plays. */ }


				<div className={ cssModObj.icoMarDiv }>{ icoTopEle }</div>{ /* What: Icon Mark Div Element. Why: Every intro modal shows a recognizable glyph above its own title. How: This renders whatever icon node the caller passed in. */ }

				<h2 className={ cssModObj.intTitHea }>{ titHeaStr }</h2>{ /* What: Intro Title Heading Element. Why: Every intro modal needs one visible, accessible heading. How: This renders the titHeaStr prop as an h2. */ }

				{ parEleArr.map( ( parIteEle, parIndNum ) => ( // What: Paragraph Map. Why: Each entry in parEleArr needs to become its own rendered paragraph tag. How: This maps every paragraph entry to a <p>, keyed by its own index since paragraph text can repeat.


					<p
						key={ parIndNum }

						className={ cssModObj.intBodPar }
					>{ parIteEle }</p> // What: Intro Body Paragraph Element. Why: This renders one paragraph of the modal's own body copy. How: This wraps parIteEle, which may be a plain string or a JSX fragment, directly as the tag's own children.


				))}

				{ pilLabArr && pilLabArr.length > 0 && ( // What: Pills Visibility Check. Why: Not every intro modal has pills to show. How: This renders the chip row only while pilLabArr holds at least one entry.


					<div className={ cssModObj.chiRowDiv }>{ /* What: Chip Row Div Element. Why: This groups every pill chip together below the paragraphs. How: This renders one span per pilLabArr entry below, in a centered row that wraps onto two lines at about 440px wide and below for its longest label. */ }


						{ pilLabArr.map( ( pilValStr ) => ( // What: Pill Map. Why: One chip is needed per entry in pilLabArr. How: This maps every pilLabArr entry to its own span, keyed by its own text.


							<span
								key={ pilValStr }

								className={ cssModObj.topPilSpa }
							>{ pilValStr }</span> // What: Topic Pill Span Element. Why: This is one small chip labeling a topic the tour touches on. How: This renders pilValStr as the chip's own visible text.


						))}


					</div>


				) }

				<div className={ cssModObj.actStaDiv }>{ /* What: Action Stack Div Element. Why: This groups the modal's own primary/secondary action pair in one stack. How: This renders the primary start button, the secondary skip button, and, when onRetUsrFun is passed, the returning-user button below. */ }


					<button
						ref={ priButRef }

						className={` ${ cssModObj.intActBut }   ${ cssModObj.intActButPrimary } `}

						onClick={ staLeaFun( () => { // What: On Click. Why: Every intro card button unmounts the card, so focus moves into the tour it starts, and the tour's end needs to know which control opened it. How: This starts the leave, then records the opener, runs onBegTouFun, and waits for the coach card.


							emlTouObj.set( { staOpeEle : opeCurEle } ); // What: Start Opener Publish. Why: The tour outlives this card. How: This puts the opener on the tour bus.

							onBegTouFun(); // What: Begin Tour Call. Why: The press starts the tour. How: This calls onBegTouFun.

							latFocFun( coaTarFun, 3000 ); // What: Coach Focus Call. Why: The pressed button unmounts with the card. How: This waits for the coach card and focuses it.


						} ) }
					>{ begLabStr }</button>{ /* What: Intro Action Button Element. Why: This is the tour's own main call to action, styled as the primary button. How: This is focused on mount via priButRef and calls onBegTouFun once the leave ends after a click, then moves focus into the tour. */ }

					<button
						className={` ${ cssModObj.intActBut }   ${ cssModObj.intActButGhost } `}

						onClick={ skiLeaFun }
					>{ skiLabStr }</button>{ /* What: Intro Action Button Element. Why: A user must always be able to decline a tour instead of taking it, so this is styled as the quieter ghost button. How: This calls onSkiTouFun once the leave ends after a click. */ }

					{ onRetUsrFun && ( // What: Returning User Check. Why: Not every intro modal offers a way past onboarding for someone who has used the app before. How: This shows the text button when the caller passes its handler.


						<button
							className={ cssModObj.intRetBut }

							data-element-name-hook='intRetBut'

							onClick={ staLeaFun( () => { onRetUsrFun(); latFocFun( maiTarFun, 600 ); } ) } // What: On Click. Why: The returning-user path leaves for Settings, so focus moves to the open tab. How: This starts the leave, then runs onRetUsrFun and focuses the main area.
						>{ retLabStr }</button> // What: Intro Return Button Element. Why: Someone restoring a backup or signing in to sync doesn't need onboarding. How: This calls onRetUsrFun once the leave ends after a click. Its data-element-name-hook is read by the test suites.


					) }


				</div>


			</div>


		</div>,

		document.body // What: Document Body Target. Why: The modal must render outside the app's own DOM subtree so ancestor overflow/stacking never clips or buries it. How: This is createPortal's own target container argument.


	);


}

// #endregion IntModCom

// #endregion Components



// #region Exports

export { IntModCom }; // What: Named Export. Why: The intro modal is this file's one public binding. How: This exports IntModCom by name.

// #endregion Exports


