


// #region Imports

import cssModObj from './tutorial-card.module.css'; // What: CSS Module Object. Why: The tutorial card is styled from its own module. How: This maps each class name in tutorial-card.module.css to its hashed module class.
import React     from 'react';                      // What: React. Why: TutCarCom is built directly on React's own APIs. How: This is used directly (React.Fragment, for one) instead of importing individual named hooks.


import { froActFun    } from './actions-strip.ts';        // What: From Actions Function. Why: A click inside the card's actions strip is left to its own buttons. How: This reports whether a click landed in that strip, so the row click handler can return early.
import { IcoSvgCom    } from '../../ui/icon.tsx';         // What: Icon SVG Component. Why: The card's buttons show small glyphs, such as Play's. How: This is rendered inside those buttons.
import { InfTipCom    } from '../../ui/info-tip.tsx';     // What: Info Tip Component. Why: A blocked tutorial's Play button needs to explain why it is disabled. How: This wraps that button with the blocked reason as its tip.
import { undTarFun    } from '../../ui/focus-handoff.ts'; // What: Undo Target Function. Why: A cancelled tutorial card's own Cancel button unmounts, and focus must land on what takes its place. How: This is called with the Cancel button when it is pressed, and the lookup it returns is passed to the focus request.
import { useFocHanFun } from '../../ui/focus-handoff.ts'; // What: Use Focus Handoff Function. Why: A cancelled tutorial card's Cancel button takes its focus with it, and focus must land on a control that stays. How: This is called once in the card to get the request function.
import { useLeaMouFun } from '../../ui/leave-mount.ts';   // What: Use Leave Mount Function. Why: An unchecked tutorial's checkmark stays through its own leave. How: This is called with whether the tutorial is resolved.

// #endregion Imports



/**
 * tutorial-card.tsx = Tutorial Card
 *
 * @summary
 * The Today tab's tutorial launcher card, which the Today tab's tutorial
 * launchers share (an App Features card, for one): a persistent
 * checklist-style row that starts one tutorial, with Play, uncheck, and
 * "Cancel" controls and an explanation when the tutorial is blocked. Each
 * caller supplies its own wording, handlers, and blocked reason.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type TacProTyp = { bloReaStr : string | null, cheExiBoo? : boolean, claModObj? : Record< string, string >, extClaStr? : string, hooNamStr? : string, metClaStr? : string, metLabStr : string, neeAttBoo? : boolean, onCanCarFun : () => void, onPlaCarFun : () => void, onUncCarFun : () => void, timEstStr : string, tutDonBoo : boolean, tutKinStr : string, tutLabStr : string, tutNamEle : React.ReactNode }; // What: Tutorial-Card-Component Props Type. Why: A tutorial launcher card shows one tutorial's wording and state and reports Play, uncheck, and Cancel presses, and a caller that styles it from its own module names its classes. How: This types TutCarCom's props, with the caller's classes, extra class, hook, meta label class, checklist-exiting flag, and needs-attention flag optional.

// #region TutCarCom

/**
 * TutCarCom = Tutorial Card Component
 *
 * @summary
 * A tutorial launcher card: it shows one tutorial's check, label, and meta
 * line, calls onPlaCarFun, onUncCarFun, or onCanCarFun for its Play,
 * uncheck, and "Cancel" presses and for a click on the card itself, and
 * explains why the tutorial can't start while bloReaStr holds a reason.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.bloReaStr   - Blocked Reason String: The reason the tutorial
 *                            can't start yet, or null when it can.
 * @param props.cheExiBoo   - Checklist Exiting Boolean: Whether the card is
 *                            sliding out of the list. Defaults to undefined.
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, which style the card. Defaults to this
 *                            file's own.
 * @param props.extClaStr   - Extra Class String: The classes the caller adds
 *                            beside the card's own, replacing the removing
 *                            modifier choice, or undefined for none.
 * @param props.hooNamStr   - Hook Name String: The article's element name
 *                            hook. Defaults to the tutorial card hooks.
 * @param props.metClaStr   - Meta Class String: The class of the meta label
 *                            span, or undefined for none.
 * @param props.metLabStr   - Meta Label String: The first text of the meta
 *                            line.
 * @param props.neeAttBoo   - Needs Attention Boolean: Whether the card takes
 *                            the needs-attention tint, which defaults to
 *                            whether it is blocked.
 * @param props.onCanCarFun - On Cancel Card Function: Marks the tutorial
 *                            cancelled.
 * @param props.onPlaCarFun - On Play Card Function: Starts the tutorial.
 * @param props.onUncCarFun - On Uncheck Card Function: Un-resolves the
 *                            tutorial.
 * @param props.timEstStr   - Time Estimate String: The time estimate, or an
 *                            empty string.
 * @param props.tutDonBoo   - Tutorial Done Boolean: Whether it is resolved.
 * @param props.tutKinStr   - Tutorial Kind String: The word that ends the
 *                            check buttons' names, such as "tour".
 * @param props.tutLabStr   - Tutorial Label String: The tutorial's own label.
 * @param props.tutNamEle   - Tutorial Name Element: The card's main display
 *                            text.
 *
 * @returns This card's own article element.
 *
 * @example
 * ```tsx
 * TutCarCom({ bloReaStr, onPlaCarFun, tutDonBoo, ... }) // => <TutCarCom />
 * ```
 *
*/

function TutCarCom ( { bloReaStr, cheExiBoo, claModObj = cssModObj, extClaStr, hooNamStr = 'todCarArt tutCarArt', metClaStr, metLabStr, neeAttBoo, onCanCarFun, onPlaCarFun, onUncCarFun, timEstStr, tutDonBoo, tutKinStr, tutLabStr, tutNamEle } : TacProTyp ) : React.JSX.Element {


	const reqFocFun = useFocHanFun(); // What: Request Focus Function. Why: A cancelled tutorial card's Cancel button unmounts with its actions area, and focus must land on what takes its place. How: This is called by the Cancel button, naming the card's own undo check or the nearest control that stays.



	const cheMouObj = useLeaMouFun< boolean >( tutDonBoo ? true : null ); // What: Check Mount Object. Why: The checkmark must stay mounted while it leaves. How: This holds it until its leave animation ends.



	const onRowCliFun = ( cliEveObj : React.MouseEvent ) => { // What: On Row Click Function. Why: A click on the card itself, outside its own buttons, should start or un-resolve this tutorial, unless it is currently blocked. How: This checks the actions-area exclusion and the blocked guard first, then dispatches to onUncCarFun or onPlaCarFun based on tutDonBoo.


		if ( froActFun( cliEveObj ) ) return; // What: Actions Area Guard. Why: A click on the card's own action buttons is handled by those buttons, not the row. How: This bails out when froActFun reports the click landed inside carActDiv.



		if ( bloReaStr ) return; // What: Blocked Guard. Why: A feature whose tutorial can't run yet must not start from a row click. How: This bails out while bloReaStr holds a reason.



		if ( tutDonBoo ) onUncCarFun(); // What: Done Dispatch Branch. Why: A finished tutorial card's row click un-resolves it. How: This calls onUncCarFun.

		else onPlaCarFun(); // What: Not-Done Dispatch Branch. Why: An unfinished tutorial card's row click starts it. How: This calls onPlaCarFun.


	};



	return (


		<article
			className={ extClaStr === undefined ? ( cheExiBoo ? ` ${ claModObj.todCarArt }   ${ claModObj.todCarArtRemoving } ` : claModObj.todCarArt ) : ` ${ claModObj.todCarArt }   ${ extClaStr } ` } // What: Today Card Article Class. Why: A card leaving the list takes the removing modifier, which slides it out and collapses it, and a caller styling it from its own module hands in the extra classes it needs. How: This uses the caller's extra classes when extClaStr is given, otherwise adds the removing class only while cheExiBoo is true.

			data-card-blocked-active={ !!bloReaStr || undefined } // What: Card Blocked Active Attribute. Why: A tutorial that can't run yet ignores a click, so its card takes no hover look from its module. How: This sets the presence-only attribute while bloReaStr holds a reason and removes it otherwise.
			data-card-done-active={ tutDonBoo || undefined } // What: Card Done Active Attribute. Why: A resolved tutorial's card dims, fills its check, and strikes its text through from its module. How: This sets the presence-only attribute while tutDonBoo is true and removes it otherwise.
			data-card-needed-active={ ( neeAttBoo ?? !!bloReaStr ) || undefined } // What: Card Needed Active Attribute. Why: A tutorial that can't run yet, or one a caller marks as needing attention, takes the warm needs-attention tint from its module. How: This sets the presence-only attribute while neeAttBoo is true, or while it is omitted and bloReaStr holds a reason, and removes it otherwise.
			data-element-name-hook={ hooNamStr }

			onClick={ onRowCliFun }
		>{ /* What: Today Card Article Element. Why: This is TutCarCom's own root, which also carries the tutCarArt hook. How: This renders a Play/Undo/blocked check button, the meta/name body, and (while unresolved) a Cancel action, and its removing modifier slides it out and collapses it once the card leaves the list. Its data-element-name-hook is read by help mode, the ripple and drag-to-reorder code, and the test suites. */ }


			{ tutDonBoo ? ( // What: Tutorial Done Check. Why: A resolved tutorial card's checkbox behaves differently from a pending one. How: This renders the undo-check button while tutDonBoo is true, otherwise one of the 2 branches below.


				<button
					className={ claModObj.carCheBut }

					data-element-name-hook='carCheBut'

					type='button'

					aria-label={ `Undo ${ tutLabStr } ${ tutKinStr }` }
					aria-pressed='true'

					onClick={ ( cliEveObj ) => { // What: On Click. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


						cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

						onUncCarFun(); // What: Uncheck Call. Why: This tutorial card should go back to unresolved. How: This calls onUncCarFun.


					} }
				>{ /* What: Card Check Button Element. Why: A resolved tutorial card can be un-resolved directly from its own check button, unlike a pending one. How: This calls onUncCarFun. Its data-element-name-hook is read by help mode and the test suites. */ }


					<span
						className={ claModObj.cheRipSpa }

						aria-hidden='true'
					/>{ /* What: Check Ripple Span Element. Why: A completed check carries the same ripple layer as the other Today cards' done checks. How: This is a purely decorative, empty span. */ }



					<IcoSvgCom
						className={ claModObj.cheIcoSvg }

						icoNamStr='cheEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Check Icon SVG Component. Why: A resolved card needs a checkmark glyph. How: This renders the 'cheEle' icon at a fixed size. */ }


				</button>


			) : bloReaStr ? ( // What: Blocked Feature Check. Why: A pending, blocked feature needs an explained disabled control instead of a working one. How: This renders the disabled InfTipCom while bloReaStr holds a reason, the real play-check button otherwise.


				<InfTipCom
					className={ claModObj.carCheSpa }

					data-element-name-hook='carCheSpa'

					actNamStr={ `Start the ${ tutLabStr } ${ tutKinStr }` }
					labTexStr={ bloReaStr }
				>{ /* What: Card Check Span Info Tip Component. Why: A blocked feature's own disabled check button still needs to explain why it is blocked. How: This wraps a disabled-looking play icon with bloReaStr. Its data-element-name-hook is read by help mode. */ }


					<IcoSvgCom
						icoNamStr='plaEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The disabled check button still needs its own recognizable play glyph. How: This renders the 'plaEle' icon at a fixed size. */ }


				</InfTipCom>


			) : ( // What: Play Check Branch. Why: A pending, unblocked feature needs its own real play-to-start checkbox instead. How: This renders the else branch, taken while bloReaStr is falsy.


				<button
					className={ claModObj.carCheBut }

					data-element-name-hook='carCheBut'

					type='button'

					aria-label={ `Start the ${ tutLabStr } ${ tutKinStr }` }

					onClick={ ( cliEveObj ) => { // What: On Click. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


						cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

						onPlaCarFun(); // What: Play Tutorial Call. Why: This card's own tutorial should start playing. How: This calls onPlaCarFun.


					} }
				>{ /* What: Card Check Button Element. Why: A pending, unblocked tutorial card's own check button starts its tutorial instead of toggling done. How: This calls onPlaCarFun. Its data-element-name-hook is read by help mode and the test suites. */ }


					<IcoSvgCom
						className={ claModObj.plaIcoSvg }

						icoNamStr='plaEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: A pending card needs a play glyph inviting the user to start its tutorial. How: This renders the 'plaEle' icon at a fixed size. */ }



					{ cheMouObj.cloBoo && ( // What: Leaving Check Mark Check. Why: An unchecked tutorial's checkmark leaves rather than vanishing. How: This draws it over the Play glyph until its leave ends.


						<IcoSvgCom
							className={ ` ${ claModObj.cheIcoSvg }   ${ claModObj.cheIcoSvgLeaving } ` }

							icoNamStr='cheEle'
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px

							onAnimationEnd={ cheMouObj.onLeaEndFun } // What: On Animation End. Why: The checkmark unmounts once its leave ends. How: This hands the end event to the leave hook.
						/> // What: Icon SVG Component. Why: The leaving mark is the same glyph the resolved card showed. How: This renders the 'cheEle' icon while the mark is leaving.


					) }


				</button>


			) }



			<div className={ claModObj.carBodDiv }>{ /* What: Card Body Div Element. Why: The meta row and name row read as one grouped block. How: This wraps the meta row and the name div below. */ }


				<div className={ claModObj.carMetDiv }>{ /* What: Card Meta Div Element. Why: The card's own meta label and its optional time estimate sit together. How: This wraps the meta label span and, when one exists, the time estimate. */ }


					<span className={ metClaStr }>{ metLabStr }</span>{ /* What: Meta Label Span Element. Why: The user needs to see what this card offers, such as its page or tour. How: This renders metLabStr. */ }

					{ timEstStr && ( // What: Time Estimate Check. Why: Not every tutorial card has a manually-timed estimate. How: This renders the dot/time pair only while timEstStr is set.


						<React.Fragment>{ /* What: Time Estimate Fragment. Why: The separator dot and the time text are true siblings with no shared wrapper of their own. How: This groups both spans without adding an extra DOM node. */ }


							<span className={ claModObj.metDotSpa }>·</span>{ /* What: Meta Dot Span Element. Why: The meta label and the time estimate need a small visual separator between them. How: This renders a literal middle-dot character. */ }

							<span>{ timEstStr }</span>{ /* What: Meta Time Span Element. Why: A time estimate helps the user judge how long this tutorial takes. How: This renders timEstStr. */ }


						</React.Fragment>


					) }


				</div>


				<div className={ claModObj.carNamDiv }>{ tutNamEle }</div>{ /* What: Card Name Div Element. Why: This is the card's own main display text. How: This renders tutNamEle directly. */ }


			</div>



			{ !tutDonBoo && ( // What: Cancel Action Visibility Check. Why: A resolved card has nothing left to cancel. How: This renders the "Cancel" action only while tutDonBoo is false.


				<div
					className={ claModObj.carActDiv }

					data-element-name-hook='carActDiv'
				>{ /* What: Card Actions Div Element. Why: A pending card offers a "Cancel" action distinct from resolving it. How: This wraps the single "Cancel" icon-button below. Its data-element-name-hook is read by help mode and the card click handlers. */ }


					<button
						className={ claModObj.actIcoBut }

						aria-label='Cancel tutorial'
						title='Cancel'

						onClick={ ( cliEveObj ) => { // What: On Click. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


							cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

							reqFocFun( undTarFun( cliEveObj.currentTarget ) ); // What: Focus Request Call. Why: The Cancel button unmounts with its actions area once the card turns cancelled, so focus would fall to the page. How: This asks for focus on the card's undo check, else the nearest control that stays, before the card is cancelled.

							onCanCarFun(); // What: Cancel Call. Why: The user is dismissing this tutorial card entirely. How: This calls onCanCarFun, which marks the tutorial cancelled.


						} }
					>{ /* What: Action Icon Button Element. Why: Cancelling marks this card resolved without actually finishing its tutorial. How: This calls onCanCarFun, which marks the tutorial cancelled. */ }


						<IcoSvgCom
							className={ claModObj.actIcoSvg }

							icoNamStr='croEle'
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
						/>{ /* What: Icon SVG Component. Why: The Cancel action needs a recognizable dismiss glyph. How: This renders the 'croEle' icon at a fixed size. */ }


					</button>


				</div>


			) }


		</article>


	);


}

// #endregion TutCarCom

// #endregion Components



// #region Exports

export { TutCarCom }; // What: Named Export. Why: The tutorial card is this file's one public binding. How: This exports TutCarCom by name.

// #endregion Exports


