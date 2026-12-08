


// #region Imports

import cssModObj from './app-feature-card.module.css'; // What: CSS Module Object. Why: The App Feature card is styled from its own module. How: This maps each class name in app-feature-card.module.css to its hashed module class.
import React     from 'react';                         // What: React. Why: AppFeaCom is built directly on React's own APIs. How: This is used directly (React.Fragment) instead of importing individual named hooks.


import { bloReaFun    } from '../../onboarding/app-features.tsx'; // What: Blocked Reason Function. Why: An app-feature tour can require an earlier one first, and its card must explain why it can't start yet. How: This is called with the card's feature ID.
import { IcoSvgCom    } from '../../ui/icon.tsx';                 // What: Icon SVG Component. Why: The card's buttons show small glyphs, such as Play's. How: This is rendered inside those buttons.
import { InfTipCom    } from '../../ui/info-tip.tsx';             // What: Info Tip Component. Why: A blocked tour's Play button needs to explain why it is disabled. How: This wraps that button with the blocked reason as its tip.
import { PAG_LAB_OBJ  } from '../../onboarding/app-features.tsx'; // What: Page Label Object. Why: The card's meta row names the page its feature lives on. How: This is looked up by the feature's page.
import { undTarFun    } from '../../ui/focus-handoff.ts';         // What: Undo Target Function. Why: A cancelled tutorial card's own Cancel button unmounts, and focus must land on what takes its place. How: This is passed to the focus request when Cancel is pressed.
import { useFocHanFun } from '../../ui/focus-handoff.ts';         // What: Use Focus Handoff Function. Why: A cancelled tutorial card's Cancel button takes its focus with it, and focus must land on a control that stays. How: This is called once in the card to get the request function.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The card changes state through the store's actions. How: This types AfcProTyp's actStoObj.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The card reads whether its tutorial is done. How: This types AfcProTyp's staAppObj.

// #endregion Imports



/**
 * app-feature-card.tsx = App Feature Card
 *
 * @summary
 * The Today tab's App Features launcher card: a persistent checklist-style row
 * that starts one app-feature tour, backed by the onboarding appFeatures map,
 * with Play and uncheck controls and an explanation when the tour is blocked.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type AfcProTyp = { actStoObj : ActStoTyp, feaRcdObj : { ideStr : string, labStr : string, pagStr : string, timStr : string }, onPlaTutFun : ( touKinStr : string, touIdeStr : string ) => void, onUncFeaFun : ( feaIdeStr : string ) => void, staAppObj : StaAppTyp }; // What: App-Feature-Component Props Type. Why: An App Features launcher card starts or un-resolves its tutorial and reads whether it's done. How: This types AppFeaCom's props.

// #region AppFeaCom

/**
 * AppFeaCom = App Feature Component
 *
 * @summary
 * An App Features launcher card: it starts one app-feature tour through
 * onPlaTutFun, reads whether that tour is done from the onboarding appFeatures
 * map in staAppObj, offers Play and uncheck controls, and shows an explanation
 * when the tour is blocked.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.feaRcdObj   - Feature Record Object: The App Features manifest
 *                            entry this card offers.
 * @param props.onPlaTutFun - On Play Tutorial Function: {@link staTouFun}
 * @param props.onUncFeaFun - On Uncheck Feature Function: {@link uncFeaFun}
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns This card's own article element.
 *
 * @example
 * ```tsx
 * AppFeaCom({ actStoObj, feaRcdObj, onPlaTutFun, ... }) // => <AppFeaCom />
 * ```
 *
*/

function AppFeaCom ( { actStoObj, feaRcdObj, onPlaTutFun, onUncFeaFun, staAppObj } : AfcProTyp ) : React.JSX.Element {


	const reqFocFun = useFocHanFun(); // What: Request Focus Function. Why: A cancelled tutorial card's Cancel button unmounts with its actions area, and focus must land on what takes its place. How: This is called by the Cancel button, naming the card's own undo check or the nearest control that stays.



	const tutDonBoo = !!( staAppObj.onboarding.appFeatures && staAppObj.onboarding.appFeatures[ feaRcdObj.ideStr ] ); // What: Tutorial Done Boolean. Why: A resolved App Feature card renders/behaves differently from a pending one. How: This reads staAppObj's own onboarding.appFeatures map for feaRcdObj's own ideStr.
	const bloReaStr = !tutDonBoo ? bloReaFun( feaRcdObj.ideStr, staAppObj ) : null;                                   // What: Blocked Reason String. Why: A still-pending card can require an earlier one first, and needs its own explanation string when it does. How: This calls bloReaFun only while tutDonBoo is false, otherwise null.


	const onRowCliFun = ( cliEveObj : React.MouseEvent ) => { // What: On Row Click Function. Why: A click on the card itself, outside its own buttons, should start or un-resolve this feature, unless it is currently blocked. How: This checks the actions-area exclusion and the blocked guard first, then dispatches to onUncFeaFun or onPlaTutFun based on tutDonBoo.


		if ( ( cliEveObj.target as Element ).closest( '[data-element-name-hook~="carActDiv"]' ) ) return; // What: Actions Area Guard. Why: A click on the card's own action buttons is handled by those buttons, not the row. How: This bails out when the click landed inside carActDiv. // What: Type Assertion Note. Why: An event's target is typed as a plain EventTarget. How: It's read as an element here, since the target of a click on this card is the card or an element inside it.



		if ( bloReaStr ) return; // What: Blocked Guard. Why: A feature whose tutorial can't run yet must not start from a row click. How: This bails out while bloReaStr holds a reason.



		if ( tutDonBoo ) onUncFeaFun( feaRcdObj.ideStr ); // What: Done Dispatch Branch. Why: A finished App Features card's row click un-resolves it. How: This calls onUncFeaFun with the feature's own ID.

		else onPlaTutFun( 'appFeature', feaRcdObj.ideStr ); // What: Not-Done Dispatch Branch. Why: An unfinished App Features card's row click starts its tutorial. How: This calls onPlaTutFun with the appFeature kind and ID.


	};



	return (


		<article
			className={ cssModObj.todCarArt }

			data-card-done-active={ tutDonBoo || undefined } // What: Card Done Active Attribute. Why: A resolved tutorial's card dims, fills its check, and strikes its text through from its module. How: This sets the presence-only attribute while tutDonBoo is true and removes it otherwise.
			data-card-needed-active={ !!bloReaStr || undefined } // What: Card Needed Active Attribute. Why: A tutorial that can't run yet takes the warm needs-attention tint from its module. How: This sets the presence-only attribute while bloReaStr holds a reason and removes it otherwise.
			data-element-name-hook='todCarArt tutCarArt'

			onClick={ onRowCliFun }
		>{ /* What: Today Card Article Element. Why: This is AppFeaCom's own root, which also carries the tutCarArt hook. How: This renders a Play/Undo/blocked check button, the meta/name body, and (while unresolved) a Cancel action. Its data-element-name-hook is read by help mode, the ripple and drag-to-reorder code, and the test suites. */ }


			{ tutDonBoo ? ( // What: Tutorial Done Check. Why: A resolved App Feature card's checkbox behaves differently from a pending one. How: This renders the undo-check button while tutDonBoo is true, otherwise one of the 2 branches below.


				<button
					className={ cssModObj.carCheBut }

					data-element-name-hook='carCheBut'

					type='button'

					aria-label={ `Undo ${ feaRcdObj.labStr } tutorial` }
					aria-pressed='true'

					onClick={ ( cliEveObj ) => { // What: Click Handler. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


						cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

						onUncFeaFun( feaRcdObj.ideStr ); // What: Uncheck Feature Call. Why: This App Features card should go back to unresolved. How: This calls onUncFeaFun with the feature's own ID.


					} }
				>{ /* What: Card Check Button Element. Why: A resolved App Feature card can be un-resolved directly from its own check button, unlike a pending one. How: This calls onUncFeaFun. Its data-element-name-hook is read by help mode and the test suites. */ }


					<span
						className={ cssModObj.cheRipSpa }

						aria-hidden='true'
					/>{ /* What: Check Ripple Span Element. Why: A completed check carries the same ripple layer as the other Today cards' done checks. How: This is a purely decorative, empty span. */ }



					<IcoSvgCom
						className={ cssModObj.cheIcoSvg }

						icoNamStr='cheEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Check Icon SVG Component. Why: A resolved card needs a checkmark glyph. How: This renders the 'cheEle' icon at a fixed size. */ }


				</button>


			) : bloReaStr ? ( // What: Blocked Feature Check. Why: A pending, blocked feature needs an explained disabled control instead of a working one. How: This renders the disabled InfTipCom while bloReaStr holds a reason, the real play-check button otherwise.


				<InfTipCom
					className={ cssModObj.carCheSpa }

					data-element-name-hook='carCheSpa'

					actNamStr={ `Start the ${ feaRcdObj.labStr } tutorial` }
					labTexStr={ bloReaStr }
				>{ /* What: Card Check Span Info Tip Component. Why: A blocked feature's own disabled check button still needs to explain why it is blocked. How: This wraps a disabled-looking play icon with bloReaStr. Its data-element-name-hook is read by help mode. */ }


					<IcoSvgCom
						icoNamStr='plaEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The disabled check button still needs its own recognizable play glyph. How: This renders the 'plaEle' icon at a fixed size. */ }


				</InfTipCom>


			) : ( // What: Play Check Branch. Why: A pending, unblocked feature needs its own real play-to-start checkbox instead. How: This renders the else branch, taken while bloReaStr is falsy.


				<button
					className={ cssModObj.carCheBut }

					data-element-name-hook='carCheBut'

					type='button'

					aria-label={ `Start the ${ feaRcdObj.labStr } tutorial` }

					onClick={ ( cliEveObj ) => { // What: Click Handler. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


						cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

						onPlaTutFun( 'appFeature', feaRcdObj.ideStr ); // What: Play Tutorial Call. Why: This card's own tutorial should start playing. How: This calls onPlaTutFun with the tutorial kind and ID.


					} }
				>{ /* What: Card Check Button Element. Why: A pending, unblocked App Feature card's own check button starts its tutorial instead of toggling done. How: This calls onPlaTutFun, scoped to 'appFeature'. Its data-element-name-hook is read by help mode and the test suites. */ }


					<IcoSvgCom
						className={ cssModObj.plaIcoSvg }

						icoNamStr='plaEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: A pending card needs a play glyph inviting the user to start its tutorial. How: This renders the 'plaEle' icon at a fixed size. */ }


				</button>


			) }



			<div className={ cssModObj.carBodDiv }>{ /* What: Card Body Div Element. Why: The meta row and name row read as one grouped block. How: This wraps the meta row and the name div below. */ }


				<div className={ cssModObj.carMetDiv }>{ /* What: Card Meta Div Element. Why: The feature's own page label and its optional time estimate sit together. How: This wraps the page-label span and, when one exists, the time estimate. */ }


					<span>{ PAG_LAB_OBJ[ feaRcdObj.pagStr ] }</span>{ /* What: Page Label Span Element. Why: The user needs to see which page this App Feature lives on. How: This looks up feaRcdObj's own pagStr in PAG_LAB_OBJ. */ }

					{ feaRcdObj.timStr && ( // What: Time Estimate Check. Why: Not every App Feature card has a manually-timed estimate. How: This renders the dot/time pair only while feaRcdObj's own timStr is set.


						<React.Fragment>{ /* What: Time Estimate Fragment. Why: The separator dot and the time text are true siblings with no shared wrapper of their own. How: This groups both spans without adding an extra DOM node. */ }


							<span className={ cssModObj.metDotSpa }>·</span>{ /* What: Meta Dot Span Element. Why: The page label and the time estimate need a small visual separator between them. How: This renders a literal middle-dot character. */ }

							<span>{ feaRcdObj.timStr }</span>{ /* What: Meta Time Span Element. Why: A time estimate helps the user judge how long this tutorial takes. How: This renders feaRcdObj's own time. */ }


						</React.Fragment>


					) }


				</div>


				<div className={ cssModObj.carNamDiv }>{ feaRcdObj.labStr }</div>{ /* What: Card Name Div Element. Why: This is the card's own main display text. How: This renders feaRcdObj's own label directly. */ }


			</div>



			{ !tutDonBoo && ( // What: Cancel Action Visibility Check. Why: A resolved card has nothing left to cancel. How: This renders the "Cancel" action only while tutDonBoo is false.


				<div
					className={ cssModObj.carActDiv }

					data-element-name-hook='carActDiv'
				>{ /* What: Card Actions Div Element. Why: A pending card offers a "Cancel" action distinct from resolving it. How: This wraps the single "Cancel" icon-button below. Its data-element-name-hook is read by help mode and the card click handlers. */ }


					<button
						className={ cssModObj.actIcoBut }

						aria-label='Cancel tutorial'
						title='Cancel'

						onClick={ ( cliEveObj ) => { // What: Click Handler. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


							cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

							reqFocFun( undTarFun( cliEveObj.currentTarget ) ); // What: Focus Request Call. Why: The Cancel button unmounts with its actions area once the card turns cancelled, so focus would fall to the page. How: This asks for focus on the card's undo check, else the nearest control that stays, before the card is cancelled.

							actStoObj.setFeaFun( feaRcdObj.ideStr, { status : 'cancelled' } ); // What: Cancel Feature Call. Why: The user is dismissing this App Features card entirely. How: This marks the feature cancelled via actStoObj.setFeaFun.


						} }
					>{ /* What: Action Icon Button Element. Why: Cancelling marks this card resolved without actually finishing its tutorial. How: This calls actStoObj.setFeaFun with a 'cancelled' status. */ }


						<IcoSvgCom
							className={ cssModObj.actIcoSvg }

							icoNamStr='croEle'
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
						/>{ /* What: Icon SVG Component. Why: The Cancel action needs a recognizable dismiss glyph. How: This renders the 'croEle' icon at a fixed size. */ }


					</button>


				</div>


			) }


		</article>


	);


}

// #endregion AppFeaCom

// #endregion Components



// #region Exports

export { AppFeaCom }; // What: Named Export. Why: The app feature card is this file's one public binding. How: This exports AppFeaCom by name.

// #endregion Exports


