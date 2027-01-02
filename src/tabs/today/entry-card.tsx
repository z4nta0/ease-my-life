


// #region Imports

import cssModObj from './entry-card.module.css'; // What: CSS Module Object. Why: Every Today entry card variant is styled from its own module. How: This maps each class name in entry-card.module.css to its hashed module class.
import React     from 'react';                   // What: React. Why: The pick card remembers whether it has been edited or been in Edit Mode. How: This is used for its useState calls.


import { CheButCom   } from './check-button.tsx';                  // What: Check Button Component. Why: The card's done-toggle checkbox is drawn by the shared check button. How: This is rendered with this module's classes.
import { CON_NAM_OBJ } from '../../core/conditionals.ts';          // What: Conditionals Namespace Object. Why: The day-off card's fallback title is a shared default. How: This is read for DEF_CAR_STR.
import { froActFun   } from './actions-strip.ts';                  // What: From Actions Function. Why: A click inside the card's actions strip is left to its own buttons. How: This reports whether a click landed in that strip, so the row click handler can return early.
import { IcoSvgCom   } from '../../ui/icon.tsx';                   // What: Icon SVG Component. Why: The card's grip and action buttons show small glyphs. How: This is rendered inside those controls.
import { InfTipCom   } from '../../ui/info-tip.tsx';               // What: Info Tip Component. Why: Disabled actions and several card states need an inline explanation. How: This wraps those controls with their explanatory tips.
import { ONB_CHE_OBJ } from '../../state/onboarding-checklist.ts'; // What: Onboarding Checklist Object. Why: A tutorial card needs attention while no real picker exists yet. How: This is called via ONB_CHE_OBJ.reaPicFun.
import { ONB_PCT_OBJ } from '../../state/onboarding-seed-data.ts'; // What: Onboarding Picker-Card-Time Object. Why: A sample picker's tutorial card shows an estimated time. How: This is looked up by the card's picker ID.
import { PIC_NAM_OBJ } from '../../core/pickers.ts';               // What: Pickers Namespace Object. Why: An ease-up card's "Re-Roll" is only offered while another item is charged. How: This is called via PIC_NAM_OBJ.easEliFun to count the eligible items.
import { TutCarCom   } from './tutorial-card.tsx';                 // What: Tutorial Card Component. Why: A mini-tour launcher card renders through the shared tutorial card. How: This renders the card with this module's classes and the sample's own wording and handlers.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The card changes state through the store's actions. How: This types EccProTyp's actStoObj.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The card reads its item and picker details from the app state. How: This types EccProTyp's staAppObj.
import type { TodRowTyp } from './group-entries.ts';       // What: Today Row Type. Why: A card renders one grouped Today row. How: This types EccProTyp's entry and picker.

// #endregion Imports



/**
 * entry-card.tsx = Entry Card
 *
 * @summary
 * One row in the Today list: a real picked item, a mini-tour launcher card, a
 * day-off card, or a charging card, chosen by the entry's kind. A real picked
 * item's row carries the done toggle, "Re-Roll" and "Skip" actions, Edit Mode
 * grip, and an "Edit" toggle with its inline name field, while a day-off or
 * charging card shows the actions that don't apply to it as disabled ones.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const NON_ELI_STR = 'No eligible items for today'; // What: None Eligible String. Why: A charging card and a settled charging loader slot must read the same. How: This is the words both show.

// #endregion Constants



// #region Helpers

// #region isaFreFun

/**
 * isaFreFun = Is-A Fresh Function
 *
 * @summary
 * Whether a row's brief "fresh" cue plays: only a row that was the one just
 * checked, and is done, plays it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param jusCheStr - Just Checked String: The ID of the row just checked, or
 *                    null.
 * @param entRcdObj - Entry Record Object: The row's own entry.
 *
 * @returns True while the row's cue should play.
 *
 * @example
 * ```ts
 * isaFreFun(jusCheStr, entRcdObj) // => true
 * ```
 *
*/

const isaFreFun = ( jusCheStr : string | null, entRcdObj : TodRowTyp[ 'entRcdObj' ] ) => Boolean( jusCheStr === entRcdObj.eid && entRcdObj.done ); // What: Is-A Fresh Function. Why: A row's own brief "fresh" cue only plays right after it specifically was just checked done. How: This compares jusCheStr against entRcdObj's own eid, and requires done to already be true.

// #endregion isaFreFun

// #endregion Helpers



// #region Components

type DacProTyp = { actNamStr : string, icoNamStr : string, labTexStr : string }; // What: Disabled-Action-Component Props Type. Why: Each disabled action names itself, its glyph, and why it can't be used. How: This types DisActCom's props.

// #region DisActCom

/**
 * DisActCom = Disabled Action Component
 *
 * @summary
 * Renders one card action that can't be used on this row: its glyph,
 * wrapped in a tip that stands in for the disabled action and explains why
 * it's unavailable.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actNamStr - Action Name String: The action the tip stands in
 *                          for.
 * @param props.icoNamStr - Icon Name String: The action's own glyph.
 * @param props.labTexStr - Label Text String: Why the action is unavailable.
 *
 * @returns The disabled action tip.
 *
 * @example
 * ```tsx
 * DisActCom({ actNamStr, icoNamStr, labTexStr }) // => <DisActCom />
 * ```
 *
*/

function DisActCom ( { actNamStr, icoNamStr, labTexStr } : DacProTyp ) : React.JSX.Element {


	return (


		<InfTipCom
			className={ cssModObj.actIcoSpa }

			actNamStr={ actNamStr }
			labTexStr={ labTexStr }
		>{ /* What: Info Tip Component. Why: An action that doesn't apply to this row is explained rather than removed. How: This wraps the action's disabled-looking glyph with labTexStr. */ }


			<IcoSvgCom
				icoNamStr={ icoNamStr }
				sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
			/>{ /* What: Icon SVG Component. Why: The disabled action still needs its own recognizable glyph. How: This renders icoNamStr at a fixed size. */ }


		</InfTipCom>


	);


}

// #endregion DisActCom



type LocProTyp = { ariSubStr : string, ediModBoo : boolean, entRcdObj : TodRowTyp[ 'entRcdObj' ], onGriDowFun : ( poiEveObj : React.PointerEvent< HTMLElement > ) => void, onTogDonFun : ( entRcdObj : TodRowTyp[ 'entRcdObj' ] ) => void }; // What: Lead-Control-Component Props Type. Why: A card's leading control drags it in Edit Mode and checks it off otherwise, naming what it marks. How: This types LeaConCom's props.

// #region LeaConCom

/**
 * LeaConCom = Lead Control Component
 *
 * @summary
 * Renders a card's leading control: a drag grip that forwards its pointer
 * down while Edit Mode is on, and otherwise a check button that toggles the
 * row's done state without also clicking the card, showing a checkmark once
 * the row is done.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariSubStr   - ARIA Subject String: What the check button
 *                            marks complete, in its accessible name.
 * @param props.ediModBoo   - Edit Mode Boolean: {@link ediModBoo}
 * @param props.entRcdObj   - Entry Record Object: The row's own entry.
 * @param props.onGriDowFun - On Grip Down Function: Called with the grip's
 *                            pointer down.
 * @param props.onTogDonFun - On Toggle Done Function: {@link hanCheFun}
 *
 * @returns The grip or the check button.
 *
 * @example
 * ```tsx
 * LeaConCom({ ariSubStr, ediModBoo, entRcdObj, ... }) // => <LeaConCom />
 * ```
 *
*/

function LeaConCom ( { ariSubStr, ediModBoo, entRcdObj, onGriDowFun, onTogDonFun } : LocProTyp ) : React.JSX.Element {


	return (


		<>{ /* What: Lead Control Fragment. Why: The grip or the check button sits straight inside its card. How: This holds whichever one shows without a wrapper of its own. */ }


			{ ediModBoo ? ( // What: Edit Mode Check. Why: The row's own leading control swaps between a drag grip and a check button depending on whether Edit Mode is active. How: This renders the grip handle while ediModBoo is true, the check button otherwise.


				<span
					className={ cssModObj.carGriSpa }

					data-element-name-hook='carGriSpa'

					draggable={ false }

					aria-label='Drag to reorder'
					role='button'
					tabIndex={ 0 }

					onDragStart={ ( draEveObj ) => draEveObj.preventDefault() } // What: On Drag Start. Why: Reordering runs on pointer events, so the browser's own drag gesture is not wanted. How: This calls preventDefault on dragstart.
					onPointerDown={ ( poiEveObj ) => onGriDowFun( poiEveObj ) }
				>{ /* What: Card Grip Span Element. Why: This is the actual pointer-drag handle for reordering this row within its group. How: This forwards its own pointerdown to onGriDowFun and blocks the native HTML5 drag gesture entirely. Its data-element-name-hook is read by help mode and the test suites. */ }


					<IcoSvgCom
						className={ cssModObj.carGriSvg }

						icoNamStr='griEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: The grip handle needs a recognizable drag-affordance glyph. How: This renders the 'griEle' icon at a fixed size. */ }


				</span>


			) : ( // What: Check Button Branch. Why: Outside Edit Mode, the row needs its own working done-toggle checkbox instead. How: This renders the else branch, taken while ediModBoo is false.


				<CheButCom
					ariSubStr={ ariSubStr }
					claModObj={ cssModObj }
					isaDonBoo={ !!entRcdObj.done }

					onTogCheFun={ () => onTogDonFun( entRcdObj ) } // What: On Toggle Check Function. Why: This button toggles the row's own done state. How: This calls onTogDonFun with the row's own entry.
				/> // What: Check Button Component. Why: Outside Edit Mode, the row needs its own working done-toggle checkbox. How: This renders the shared check button with this module's classes.


			) }


		</>


	);


}

// #endregion LeaConCom



type EacProTyp = { ariSubStr : string, artClaStr : string, children : React.ReactNode, ediModBoo : boolean, edmRetBoo : boolean, entRcdObj : TodRowTyp[ 'entRcdObj' ], hooNamStr : string, metClaStr : string, metRowEle : React.ReactNode, namTexStr : string, onGriDowFun : ( poiEveObj : React.PointerEvent< HTMLElement > ) => void, onPlaCliFun : ( cliEveObj : React.MouseEvent ) => void, onTogDonFun : ( entRcdObj : TodRowTyp[ 'entRcdObj' ] ) => void }; // What: Empty-Article-Component Props Type. Why: A day-off and a charging card share one frame and differ in their class, meta, text, and actions. How: This types EmpArtCom's props.

// #region EmpArtCom

/**
 * EmpArtCom = Empty Article Component
 *
 * @summary
 * Renders the frame a day-off card and a charging card share: the article
 * with the row's done and Edit Mode attributes, its leading control, its
 * body of a meta row over a line of text, and, outside Edit Mode, an actions
 * strip holding whatever its caller passes as children.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariSubStr   - ARIA Subject String: What the check button
 *                            marks complete, in its accessible name.
 * @param props.artClaStr   - Article Class String: The card's classes, its
 *                            variant, fresh, and removing ones included.
 * @param props.children    - Children: The actions strip's buttons.
 * @param props.ediModBoo   - Edit Mode Boolean: {@link ediModBoo}
 * @param props.edmRetBoo   - Edit-Mode Returned Boolean: {@link edmRetBoo}
 * @param props.entRcdObj   - Entry Record Object: The row's own entry.
 * @param props.hooNamStr   - Hook Name String: The article's identity hook
 *                            names.
 * @param props.metClaStr   - Meta Class String: The meta row's classes.
 * @param props.metRowEle   - Meta Row Element: The meta row's content.
 * @param props.namTexStr   - Name Text String: The body's line of text.
 * @param props.onGriDowFun - On Grip Down Function: Called with the grip's
 *                            pointer down.
 * @param props.onPlaCliFun - On Placeholder Click Function: The card's own
 *                            click handler.
 * @param props.onTogDonFun - On Toggle Done Function: {@link hanCheFun}
 *
 * @returns The card's article.
 *
 * @example
 * ```tsx
 * EmpArtCom({ ariSubStr, artClaStr, children, ... }) // => <EmpArtCom />
 * ```
 *
*/

function EmpArtCom ( { ariSubStr, artClaStr, children, ediModBoo, edmRetBoo, entRcdObj, hooNamStr, metClaStr, metRowEle, namTexStr, onGriDowFun, onPlaCliFun, onTogDonFun } : EacProTyp ) : React.JSX.Element {


	return (


		<article
			className={ artClaStr }

			data-card-done-active={ entRcdObj.done || undefined } // What: Card Done Active Attribute. Why: A done card is shaded, its checkbox filled, and its name struck through by its module. How: This sets the presence-only attribute while the entry is done.
			data-card-reorder-active={ ediModBoo || undefined } // What: Card Reorder Active Attribute. Why: In Edit Mode the card turns into a dashed, draggable outline. How: This sets the presence-only attribute while ediModBoo is true.
			data-card-return-active={ edmRetBoo || undefined } // What: Card Return Active Attribute. Why: The check button and actions that come back as Edit Mode ends ease in. How: This sets the presence-only attribute while edmRetBoo is true.
			data-element-name-hook={ hooNamStr }

			onClick={ onPlaCliFun }
		>{ /* What: Today Card Article Element. Why: This is the shared root of a day-off row and a charging row, each adding its own variant class. How: This renders a grip (Edit Mode) or check button, the meta/name body, and (outside Edit Mode) the actions strip. */ }


			<LeaConCom
				ariSubStr={ ariSubStr }
				ediModBoo={ ediModBoo }
				entRcdObj={ entRcdObj }

				onGriDowFun={ onGriDowFun }
				onTogDonFun={ onTogDonFun }
			/>{ /* What: Lead Control Component. Why: The row's own leading control swaps between a drag grip and a check button depending on whether Edit Mode is active. How: This renders the grip handle while ediModBoo is true, the check button otherwise. */ }



			<div className={ cssModObj.carBodDiv }>{ /* What: Card Body Div Element. Why: The meta row and name row read as one grouped block. How: This wraps the meta row and the name div below. */ }


				<div className={ metClaStr }>{ /* What: Card Meta Div Element. Why: A day-off row's title and a charging row's picker name each sit in the meta row, the day-off one with its own modifier class. How: This wraps metRowEle. */ }


					{ metRowEle }


				</div>



				<div className={ cssModObj.carNamDiv }>{ namTexStr }</div>{ /* What: Card Name Div Element. Why: This is the card's own main display text. How: This renders namTexStr. */ }


			</div>



			{ !ediModBoo && ( // What: Card Actions Visibility Check. Why: Edit Mode makes the card draggable by its grip instead of acting through its buttons, so the actions strip has nothing to show. How: This renders the actions strip only while ediModBoo is false.


				<div
					className={ cssModObj.carActDiv }

					data-element-name-hook='carActDiv'
				>{ /* What: Card Actions Div Element. Why: A day-off or charging row still shows the full 3-icon action strip for layout parity, with the actions that don't apply disabled. How: This wraps the buttons its caller passes as children. Its data-element-name-hook is read by help mode and the actions strip code. */ }


					{ children }


				</div>


			) }


		</article>


	);


}

// #endregion EmpArtCom



type SbcProTyp = { entIdeStr : string, onSkiEntFun : ( entIdeStr : string ) => void }; // What: Skip-Button-Component Props Type. Why: The "Skip" button skips its own row. How: This types SkiButCom's props.

// #region SkiButCom

/**
 * SkiButCom = Skip Button Component
 *
 * @summary
 * Renders a card's working "Skip" action, which skips the row without also
 * clicking the card.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.entIdeStr   - Entry Identifier String: The row's own eid.
 * @param props.onSkiEntFun - On Skip Entry Function: {@link hanSkiFun}
 *
 * @returns The "Skip" button.
 *
 * @example
 * ```tsx
 * SkiButCom({ entIdeStr, onSkiEntFun }) // => <SkiButCom />
 * ```
 *
*/

function SkiButCom ( { entIdeStr, onSkiEntFun } : SbcProTyp ) : React.JSX.Element {


	return (


		<button
			className={ cssModObj.actIcoBut }

			aria-label='Skip'
			title='Skip'

			onClick={ ( cliEveObj ) => { // What: On Click. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


				cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own row click handler would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

				onSkiEntFun( entIdeStr ); // What: Skip Call. Why: This button skips the row entirely. How: This calls onSkiEntFun with the row's own eid.


			} }
		>{ /* What: Action Icon Button Element. Why: This is the row's own working skip control, an action icon button. How: This calls onSkiEntFun with entIdeStr. */ }


			<IcoSvgCom
				className={ cssModObj.actIcoSvg }

				icoNamStr='skiEle'
				sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
			/>{ /* What: Icon SVG Component. Why: The "Skip" action needs a recognizable glyph. How: This renders the 'skiEle' icon at a fixed size. */ }


		</button>


	);


}

// #endregion SkiButCom



type EccProTyp = { actStoObj : ActStoTyp, cheExiBoo : boolean, draNamStr? : string, ediCalRef? : ( curRefEle : HTMLElement | null ) => void, ediModBoo : boolean, entRcdObj : TodRowTyp[ 'entRcdObj' ], isaEdiBoo : boolean, isaRmvBoo : boolean, isaRolBoo : boolean, jusCheStr : string | null, onGriDowFun : ( poiEveObj : React.PointerEvent< HTMLElement > ) => void, onPlaTutFun : ( touKinStr : string, touIdeStr : string ) => void, onRenIteFun : ( curNamStr : string ) => void, onRerEntFun : ( entRcdObj : TodRowTyp[ 'entRcdObj' ], picRcdObj : TodRowTyp[ 'picRcdObj' ] ) => void, onSkiEntFun : ( entIdeStr : string ) => void, onTogDonFun : ( entRcdObj : TodRowTyp[ 'entRcdObj' ] ) => void, onTogEdiFun : () => void, onUncTutFun : ( touIdeStr : string ) => void, picRcdObj : TodRowTyp[ 'picRcdObj' ], staAppObj : StaAppTyp }; // What: Entry-Card-Component Props Type. Why: An entry card renders one Today row, a pick, day-off, charging, or tutorial card, with its check, skip, reroll, rename, and drag actions. How: This types EntCarCom's props, its entry and picker taken from the grouped row they come from.

// #region EntCarCom

/**
 * EntCarCom = Entry Card Component
 *
 * @summary
 * Renders one row in the Today list: a real picked item, a mini-tour
 * launcher card (a hidden sample picker still offering its own
 * tutorial), a day-off card (a triggered conditional suppressing its
 * dependent pickers), or a charging card (an ease-up picker with
 * nothing charged to its own threshold today). Which one renders is
 * decided by entRcdObj.kind, checked as tutorial, day-off, and charging,
 * and any other row is a real pick.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.cheExiBoo   - Checklist Exiting Boolean: {@link cheExiBoo}
 * @param props.draNamStr   - Draft Name String: The open editor's draft name,
 *                            shown in the name input instead of the real one,
 *                            or undefined when this row isn't being edited.
 * @param props.ediCalRef   - Edit Callback Reference: The callback ref that
 *                            keeps this row's "Edit" button findable, so
 *                            focus can return to it when its editor closes.
 * @param props.ediModBoo   - Edit Mode Boolean: {@link ediModBoo}
 * @param props.entRcdObj   - Entry Record Object: The entry (or synthetic
 *                            tutorial/day-off/charging row) this card renders.
 * @param props.isaEdiBoo   - Is-An Editing Boolean: Whether this row's own
 *                            inline editor is open.
 * @param props.isaRmvBoo   - Is-A Removing Boolean: Whether this row is
 *                            mid-removal animation.
 * @param props.isaRolBoo   - Is-A Rolling Boolean: Whether this row is
 *                            mid-reroll animation.
 * @param props.jusCheStr   - Just Checked String: {@link jusCheStr}
 * @param props.onGriDowFun - On Grip Down Function: Starts a within-group drag
 *                            from this row's own grip handle.
 * @param props.onPlaTutFun - On Play Tutorial Function: {@link staTouFun}
 * @param props.onRenIteFun - On Rename Item Function: Writes a typed name
 *                            into the open editor's draft.
 * @param props.onRerEntFun - On Reroll Entry Function: {@link hanRerFun}
 * @param props.onSkiEntFun - On Skip Entry Function: {@link hanSkiFun}
 * @param props.onTogDonFun - On Toggle Done Function: {@link hanCheFun}
 * @param props.onTogEdiFun - On Toggle Editor Function: Toggles this row's own
 *                            inline editor.
 * @param props.onUncTutFun - On Uncheck Tutorial Function: {@link uncTutFun}
 * @param props.picRcdObj   - Picker Record Object: The entry's own resolved
 *                            picker (or a picker-shaped stand-in for a day-off
 *                            row).
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns Exactly one of the tutorial/day-off/charging/real-pick article
 *          elements, chosen by entRcdObj.kind, or null when the row's own item
 *          can no longer be found at all.
 *
 * @example
 * ```tsx
 * EntCarCom({ actStoObj, cheExiBoo, draNamStr, ... }) // => <EntCarCom />
 * ```
 *
*/

function EntCarCom ( { actStoObj, cheExiBoo, draNamStr, ediCalRef, ediModBoo, entRcdObj, isaEdiBoo, isaRmvBoo, isaRolBoo, jusCheStr, onGriDowFun, onPlaTutFun, onRenIteFun, onRerEntFun, onSkiEntFun, onTogDonFun, onTogEdiFun, onUncTutFun, picRcdObj, staAppObj } : EccProTyp ) : React.JSX.Element | null {


	// #region Return Fade Tracking

	const [ hasEdiBoo, setHasEdiBoo ] = React.useState( false ); // What: Had Editing Boolean And Setter. Why: The name fades back in after an edit, but not each time a card mounts. How: This turns true once the row has been edited.
	const [ hasEdmBoo, setHasEdmBoo ] = React.useState( false ); // What: Had Edit-Mode Boolean And Setter. Why: The card's controls fade back in after Edit Mode, but not each time a card mounts. How: This turns true once the card has been in Edit Mode.



	if ( isaEdiBoo && !hasEdiBoo ) setHasEdiBoo( true ); // What: Edit Seen Guard. Why: The fade back needs to know an edit happened. How: This records it while rendering, which React applies before painting.



	if ( ediModBoo && !hasEdmBoo ) setHasEdmBoo( true ); // What: Edit Mode Seen Guard. Why: The controls' fade back needs to know Edit Mode happened. How: This records it while rendering, which React applies before painting.



	const edmRetBoo = hasEdmBoo && !ediModBoo; // What: Edit-Mode Returned Boolean. Why: Only controls coming back after Edit Mode should ease in. How: This is true once the card has left Edit Mode.

	// #endregion Return Fade Tracking



	const disTipStr = 'This action is disabled for this type of item.'; // What: Disabled Tip String. Why: Every disabled action icon on a day-off or charging row shares the exact same explanation. How: This is passed as the labTexStr of each of those rows' DisActCom actions below.



	// #region Row Click Handling

	const togRowFun = ( cliEveObj : React.MouseEvent ) => { // What: Toggle Row Function. Why: Both row click handlers end the same way once their own busy guards pass. How: This ignores a click inside the card's own actions area, and otherwise toggles the row's done state through onTogDonFun.


		if ( froActFun( cliEveObj ) ) return; // What: Actions Area Guard. Why: A click on the card's own action buttons is handled by those buttons, not the row. How: This bails out when froActFun reports the click landed inside carActDiv.



		onTogDonFun( entRcdObj ); // What: Check Toggle Call. Why: A plain row click toggles the row's own done state. How: This calls onTogDonFun with the row's own entry.


	};



	const onPlaCliFun = ( cliEveObj : React.MouseEvent ) => { // What: On Placeholder Click Function. Why: Clicking anywhere on a day-off or charging row (other than its own actions area) should toggle done, but only outside Edit Mode and while not mid-removal. How: This checks the busy flags and the actions area first, then calls onTogDonFun.


		if ( ediModBoo || isaRmvBoo ) return; // What: Busy Row Guard. Why: A row being dragged in Edit Mode, or already animating out, must not toggle. How: This bails out while ediModBoo or isaRmvBoo is true.



		togRowFun( cliEveObj ); // What: Row Toggle Call. Why: Once the row is idle, a click on it toggles the row. How: This hands cliEveObj to togRowFun.


	};

	// #endregion Row Click Handling



	if ( entRcdObj.kind === 'tutorial' ) { // What: Tutorial Branch. Why: A mini-tour launcher card renders entirely differently from a real pick, with no item/reroll/skip of its own. How: This returns a dedicated article and skips every other branch below.


		const tutDonBoo = Boolean( entRcdObj.done );                              // What: Tutorial Done Boolean. Why: A resolved tutorial card renders/behaves differently from a pending one. How: This coerces entRcdObj's own done flag to a boolean.
		const neeAttBoo = !tutDonBoo && ONB_CHE_OBJ.reaPicFun( staAppObj ) === 0; // What: Needs Attention Boolean. Why: A tutorial card should ask for attention while no real picker exists yet. How: This is true only while this card is unresolved and no real picker exists yet.



		return (


			<TutCarCom
				bloReaStr={ null }
				cheExiBoo={ cheExiBoo }
				claModObj={ cssModObj }
				extClaStr={` ${ cssModObj.todCarArtTutorial }   ${ cheExiBoo ? cssModObj.todCarArtRemoving : '' } `}
				metLabStr={ picRcdObj.name! } // What: Meta Label String. Why: The card's meta line names the sample picker it teaches. How: This passes the picker's name. // What: Non-Null Note. Why: A sample picker's own card always carries its name. How: This asserts picRcdObj.name is defined.
				neeAttBoo={ neeAttBoo }
				timEstStr={ ONB_PCT_OBJ[ picRcdObj.id ] || '' } // What: Time Estimate String. Why: Not every sample picker card has a manually-timed estimate. How: This reads the estimate for picRcdObj's own ID, or an empty string when there is none.
				tutDonBoo={ tutDonBoo }
				tutKinStr='tutorial'
				tutLabStr={ picRcdObj.name! } // What: Tutorial Label String. Why: The tutorial card is titled by the sample picker it teaches. How: This passes the picker's name. // What: Non-Null Note. Why: A sample picker's own card always carries its name. How: This asserts picRcdObj.name is defined.
				tutNamEle={ <>Set up a { picRcdObj.name } picker</> } // What: Tutorial Name Element. Why: The card's title names the sample picker it teaches. How: This passes "Set up a ... picker" with the picker's name.

				onCanCarFun={ () => actStoObj.setCarFun( picRcdObj.id, { status : 'cancelled' } ) } // What: On Cancel Card Function. Why: The user is dismissing this tutorial card entirely. How: This marks the checklist entry cancelled via actStoObj.setCarFun.
				onPlaCarFun={ () => onPlaTutFun( 'picker', picRcdObj.id ) } // What: On Play Card Function. Why: This card's own tutorial should start playing. How: This calls onPlaTutFun with the picker kind and ID.
				onUncCarFun={ () => onUncTutFun( picRcdObj.id ) } // What: On Uncheck Card Function. Why: This card's own tutorial should go back to unresolved. How: This calls onUncTutFun with the card's own ID.
			/> // What: Tutorial Card Component. Why: A mini-tour launcher card renders through the shared tutorial card, with no item, re-roll, or skip of its own. How: This renders TutCarCom with this module's classes and the sample picker's own wording and handlers.


		);


	}



	if ( entRcdObj.kind === 'dayoff' ) { // What: Day-Off Branch. Why: A triggered conditional's own day-off card renders like a completable row, but with no item, no re-roll, and no editable name. How: This returns a dedicated article and skips every other branch below.


		const daoFreBoo = isaFreFun( jusCheStr, entRcdObj );                                                                    // What: Day-Off Fresh Boolean. Why: This row's own brief "fresh" cue only plays right after it specifically was just checked done. How: This calls isaFreFun with jusCheStr and entRcdObj.
		const daoTitStr = entRcdObj.pickerName ? `${ entRcdObj.pickerName }, ${ entRcdObj.condName || CON_NAM_OBJ.DEF_CAR_STR }` : CON_NAM_OBJ.DEF_CAR_STR; // What: Day-Off Title String. Why: The truncatable title's tooltip and its screen-reader name need the full "{picker}, {conditional}" text even when the visible row itself wraps or truncates it. How: This combines entRcdObj's own pickerName and condName with a comma rather than the visible middle dot, falling back to a plain "Day off" when no picker name is recorded.



		return (


			<EmpArtCom
				ariSubStr='day off'
				artClaStr={` ${ cssModObj.todCarArt }   ${ cssModObj.todCarArtDayoff }   ${ daoFreBoo ? cssModObj.todCarArtFresh : '' }   ${ isaRmvBoo ? cssModObj.todCarArtRemoving : '' } `}
				ediModBoo={ ediModBoo }
				edmRetBoo={ edmRetBoo }
				entRcdObj={ entRcdObj }
				hooNamStr='todCarArt daoCarArt'
				metClaStr={` ${ cssModObj.carMetDiv }   ${ cssModObj.carMetDivDayoff } `}

				metRowEle={ // What: Meta Row Element. Why: A day-off row's meta slot holds its own truncatable title. How: This wraps the title in an InfTipCom that shows its tooltip only when the text is truncated.


					<InfTipCom
						className={ cssModObj.daoTitSpa }

						labTexStr={ daoTitStr }
						trnOnlBoo
					>{ /* What: Info Tip Component. Why: A visually-truncated title still needs its own full text reachable on hover/tap. How: This wraps the visible title text, only ever showing its own tooltip when the text is actually truncated (trnOnlBoo). */ }


						{ entRcdObj.pickerName ? <>{ entRcdObj.pickerName } · <strong className={ cssModObj.daoConStr }>{ entRcdObj.condName || CON_NAM_OBJ.DEF_CAR_STR }</strong></> : CON_NAM_OBJ.DEF_CAR_STR }{ /* What: Day-Off Title Expression. Why: The title names both the suppressed picker and its conditional when the entry carries them. How: This renders the picker name and bold conditional name, or a plain "Day off". */ }


					</InfTipCom>


				}

				namTexStr={ entRcdObj.cardText || 'Enjoy your day off' } // What: Name Text String. Why: A day-off card may carry its own text. How: This passes the entry's cardText, or "Enjoy your day off" when it has none.

				onGriDowFun={ onGriDowFun }
				onPlaCliFun={ onPlaCliFun }
				onTogDonFun={ onTogDonFun }
			>{ /* What: Empty Article Component. Why: A day-off row shares its frame with a charging row. How: This renders EmpArtCom with the day-off class, hook, title, and text, and the actions below as children. */ }


				<DisActCom
					actNamStr='Re-Roll'
					icoNamStr='refEle'
					labTexStr={ disTipStr }
				/>{ /* What: Disabled Action Component. Why: A day-off card has no items to re-roll between, so this action is explained rather than removed. How: This renders the disabled-looking "Re-Roll" glyph with disTipStr. */ }



				<SkiButCom
					entIdeStr={ entRcdObj.eid }

					onSkiEntFun={ onSkiEntFun }
				/>{ /* What: Skip Button Component. Why: "Skip" is the one action that does still apply to a day-off row. How: This calls onSkiEntFun with entRcdObj's own eid. */ }



				<DisActCom
					actNamStr='Edit'
					icoNamStr='ediEle'
					labTexStr={ disTipStr }
				/>{ /* What: Disabled Action Component. Why: A day-off card has no editable name of its own, so this action is explained rather than removed. How: This renders the disabled-looking "Edit" glyph with disTipStr. */ }


			</EmpArtCom>


		);


	}



	if ( entRcdObj.kind === 'charging' ) { // What: Charging Branch. Why: An ease-up picker with nothing charged to its own threshold today still needs a completable placeholder row that applies the day's drift once checked. How: This returns a dedicated article and skips the real-pick branch below.


		const chrFreBoo = isaFreFun( jusCheStr, entRcdObj ); // What: Charging Fresh Boolean. Why: This row's own brief "fresh" cue only plays right after it specifically was just checked done. How: This calls isaFreFun with jusCheStr and entRcdObj.



		return (


			<EmpArtCom
				ariSubStr={ `${ picRcdObj.name } charging card` }
				artClaStr={` ${ cssModObj.todCarArt }   ${ cssModObj.todCarArtCharging }   ${ chrFreBoo ? cssModObj.todCarArtFresh : '' }   ${ isaRmvBoo ? cssModObj.todCarArtRemoving : '' } `}
				ediModBoo={ ediModBoo }
				edmRetBoo={ edmRetBoo }
				entRcdObj={ entRcdObj }
				hooNamStr='todCarArt chrCarArt'
				metClaStr={ cssModObj.carMetDiv }
				metRowEle={ <span>{ picRcdObj.name }</span> } // What: Meta Row Element. Why: The user needs to see which picker this charging card belongs to. How: This renders picRcdObj's own name.
				namTexStr={ NON_ELI_STR }

				onGriDowFun={ onGriDowFun }
				onPlaCliFun={ onPlaCliFun }
				onTogDonFun={ onTogDonFun }
			>{ /* What: Empty Article Component. Why: A charging row shares its frame with a day-off row. How: This renders EmpArtCom with the charging class, hook, picker name, and fixed text, and its three disabled actions as children. */ }


				<DisActCom
					actNamStr='Re-Roll'
					icoNamStr='refEle'
					labTexStr={ disTipStr }
				/>{ /* What: Disabled Action Component. Why: A charging card has no items to re-roll between yet. How: This renders the disabled-looking "Re-Roll" glyph with disTipStr. */ }



				<DisActCom
					actNamStr='Skip'
					icoNamStr='skiEle'
					labTexStr={ disTipStr }
				/>{ /* What: Disabled Action Component. Why: Skipping a charging card would discard the day's own staged drift instead of applying it. How: This renders the disabled-looking "Skip" glyph with disTipStr. */ }



				<DisActCom
					actNamStr='Edit'
					icoNamStr='ediEle'
					labTexStr={ disTipStr }
				/>{ /* What: Disabled Action Component. Why: A charging card has no item of its own yet to edit. How: This renders the disabled-looking "Edit" glyph with disTipStr. */ }


			</EmpArtCom>


		);


	}



	const curIteObj = staAppObj.items.find( ( pooIteObj ) => pooIteObj.id === entRcdObj.itemId ); // What: Current Item Object. Why: A real pick row needs its own live item resolved before anything else in this branch can render. How: This finds the item matching entRcdObj's own itemId.


	if ( !curIteObj ) return null; // What: Missing Item Guard. Why: An item deleted out from under a still-listed entry has nothing left to render. How: This returns null early when curIteObj cannot be found at all.



	const isaFreBoo = isaFreFun( jusCheStr, entRcdObj ); // What: Is-A Fresh Boolean. Why: This row's own brief "fresh" cue only plays right after it specifically was just checked done. How: This calls isaFreFun with jusCheStr and entRcdObj.



	// #region Reroll Eligibility

	/**
	 * entry-card.tsx = Reroll Eligibility
	 *
	 * @summary
	 * Re-roll needs at least two candidates to land on a different item;
	 * with only one, the button is disabled and shows a tip (hover on
	 * desktop, tap on mobile). What counts as a candidate is per-mode:
	 * ease-up cycles items charged to the threshold, every other mode
	 * draws from the picker's own active (non-vacation) items.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	*/

	const rerPooArr = staAppObj.items.filter( ( pooIteObj ) => pooIteObj.pickerId === picRcdObj.id && !pooIteObj.vacation ); // What: Reroll Pool Array. Why: See the doc comment just above. How: This filters staAppObj.items down to this picker's own active items.

	const eliCouNum = picRcdObj.mode === 'ease-up' // What: Eligible Count Number. Why: This is the actual number of candidates re-roll could land on. How: This counts only threshold-eligible items for ease-up, or the whole active pool for every other mode.
		? rerPooArr.filter( ( pooIteObj ) => PIC_NAM_OBJ.easEliFun( pooIteObj, picRcdObj.threshold! ) ).length // What: Ease-Up Count Branch. Why: Ease-up only re-rolls between items charged to the threshold. How: This counts rerPooArr's own eligible items. // What: Non-Null Note. Why: Only an ease-up picker reaches this branch, and an ease-up picker has a threshold. How: The ! tells TypeScript the threshold is set.
		: rerPooArr.length;                                                                                    // What: Active Pool Count Branch. Why: Every other mode can land on any active item. How: This counts the whole rerPooArr.

	// #endregion Reroll Eligibility



	// #region Completed Row Lockout

	/**
	 * entry-card.tsx = Completed Row Lockout
	 *
	 * @summary
	 * A completed entry can't be rolled away or skipped: re-roll would
	 * silently revoke the completion and revert the drift/boost mutation
	 * it applied (and leave a log row that is both done and rejected),
	 * and skip would discard the completion outright. Both are
	 * expressible without the footgun (push another item manually, or
	 * uncheck first), so the buttons explain rather than act.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	*/

	const entDonBoo = !!entRcdObj.done;                                                                              // What: Entry Done Boolean. Why: See the doc comment just above. How: This reads entRcdObj's own done flag.
	const canRerBoo = eliCouNum >= 2 && !entDonBoo;                                                                  // What: Can Reroll Boolean. Why: Re-roll is only ever a live control when both enough candidates exist and the row is not already completed. How: This combines eliCouNum's own floor with the negation of entDonBoo.
	const donRerStr = 'Item is completed and cannot be rolled away. If you want another item added, use the Pickers tab to manually push another item here.'; // What: Done Reroll String. Why: A completed row's own disabled re-roll needs its own specific explanation. How: This is passed as the InfTipCom's own label when entDonBoo blocks re-roll.
	const donSkiStr = 'Item is completed and cannot be skipped. If you want to remove this item, uncheck it first.'; // What: Done Skip String. Why: A completed row's own disabled skip needs its own specific explanation. How: This is passed as the InfTipCom's own label when entDonBoo blocks skip.

	const rerTipStr = picRcdObj.mode === 'ease-up' // What: Reroll Tip String. Why: A not-yet-completed row with too few candidates still needs an explanation, phrased differently per mode. How: This picks the ease-up-specific wording or the general "only one active item" wording.
		? 'Only one item is charged and ready, so there’s nothing to re-roll to. Another item becomes available once it reaches full charge.'         // What: Ease-Up Tip Branch. Why: Ease-up's candidates are only the items charged to the threshold. How: This explains waiting for another item to charge.
		: 'This picker has only one active item, so there’s nothing to re-roll to. Add or activate another item for this picker to enable re-rolls.'; // What: Active Pool Tip Branch. Why: Every other mode's candidates are its active items. How: This explains adding or activating another item.

	const actRerStr = entDonBoo ? donRerStr : rerTipStr; // What: Active Reroll String. Why: Completion takes precedence over the plain candidate-count explanation, since it applies regardless of how many candidates actually exist. How: This picks donRerStr once entDonBoo is true, otherwise rerTipStr.

	// #endregion Completed Row Lockout



	const onRowCliFun = ( cliEveObj : React.MouseEvent ) => { // What: On Row Click Function. Why: Clicking anywhere on the card (other than its own actions area) should toggle done, but only outside Edit Mode, while its name is not being edited, and while not mid-removal/mid-reroll. How: This checks the busy flags and the editing flag, then the actions area, then calls onTogDonFun.


		if ( ediModBoo || isaEdiBoo || isaRmvBoo || isaRolBoo ) return; // What: Busy Row Guard. Why: A row being dragged in Edit Mode, having its name edited, or mid removal or reroll animation, must not toggle. How: This bails out while any of those four flags is true.



		togRowFun( cliEveObj ); // What: Row Toggle Call. Why: Once the row is idle, a click on it toggles the row. How: This hands cliEveObj to togRowFun.


	};



	return (


		<article
			className={` ${ cssModObj.todCarArt }   ${ isaFreBoo ? cssModObj.todCarArtFresh : '' }   ${ isaRmvBoo ? cssModObj.todCarArtRemoving : '' }   ${ isaRolBoo ? cssModObj.todCarArtRolling : '' } `}

			data-card-done-active={ entRcdObj.done || undefined } // What: Card Done Active Attribute. Why: A done card is shaded, its checkbox filled, and its name struck through by its module. How: This sets the presence-only attribute while entRcdObj.done is true.
			data-card-edit-active={ isaEdiBoo || undefined } // What: Card Edit Active Attribute. Why: While its editor is open, the card stops looking clickable. How: This sets the presence-only attribute while isaEdiBoo is true.
			data-card-reorder-active={ ediModBoo || undefined } // What: Card Reorder Active Attribute. Why: In Edit Mode the card turns into a dashed, draggable outline. How: This sets the presence-only attribute while ediModBoo is true.
			data-card-return-active={ edmRetBoo || undefined } // What: Card Return Active Attribute. Why: The check button and actions that come back as Edit Mode ends ease in. How: This sets the presence-only attribute while edmRetBoo is true.
			data-element-name-hook='todCarArt'

			onClick={ onRowCliFun }
		>{ /* What: Today Card Article Element. Why: This is EntCarCom's own root for an ordinary picked-item row, which carries no variant class. How: This renders a grip (Edit Mode) or check button, the meta/name body (a text field while editing), and (outside Edit Mode) the re-roll/skip/edit actions. Its fresh, removing, and rolling modifiers play its check ripple, its slide-out, and its re-roll tumble. Its data-element-name-hook is read by help mode, the ripple and drag-to-reorder code, and the test suites. */ }


			<LeaConCom
				ariSubStr={ curIteObj.name }
				ediModBoo={ ediModBoo }
				entRcdObj={ entRcdObj }

				onGriDowFun={ onGriDowFun }
				onTogDonFun={ onTogDonFun }
			/>{ /* What: Lead Control Component. Why: The row's own leading control swaps between a drag grip and a check button depending on whether Edit Mode is active. How: This renders the grip handle while ediModBoo is true, the check button otherwise. */ }



			<div className={ cssModObj.carBodDiv }>{ /* What: Card Body Div Element. Why: The meta row and name row (or its editable field) read as one grouped block. How: This wraps the meta row and either the name field or the plain name div below. */ }


				<div className={ cssModObj.carMetDiv }>{ /* What: Card Meta Div Element. Why: The picker's own name needs a consistent meta-row slot. How: This wraps the picker-name span below. */ }


					<span>{ picRcdObj.name }</span>{ /* What: Meta Picker Span Element. Why: The user needs to see which picker produced this item. How: This renders picRcdObj's own name. */ }


				</div>

				{ isaEdiBoo ? ( // What: Name Editing Check. Why: The name area swaps between a live input and plain text depending on whether the row is being renamed. How: This renders the input while isaEdiBoo is true, the plain name div otherwise.


					<input
						className={ cssModObj.entNamInp }

						data-element-name-hook='entNamInp'

						autoComplete='off'
						autoFocus
						maxLength={ 60 }
						placeholder='Vacuum'
						type='text'
						value={ draNamStr ?? curIteObj.name } // What: Value. Why: The name being typed lives in the editor's draft until "Save". How: This shows the draft's name, falling back to the real one.

						aria-label='Item name'

						onChange={ ( chaEveObj ) => onRenIteFun( chaEveObj.target.value ) }
						onClick={ ( cliEveObj ) => cliEveObj.stopPropagation() } // What: On Click. Why: A click into the name field must not also reach the card's own row click. How: This stops the click's propagation.
					/> // What: Entry Name Input Element. Why: This is the actual editable field for renaming the item in place. How: This writes every change into the editor's draft through onRenIteFun, and keeps focus on Enter. Its data-element-name-hook is read by help mode and the test suites.


				) : ( // What: Plain Name Branch. Why: Outside editing, the plain non-editable name div belongs here instead. How: This renders the else branch, taken while isaEdiBoo is false.


					<div className={ hasEdiBoo ? ` ${ cssModObj.carNamDiv }   ${ cssModObj.carNamDivReturning } ` : cssModObj.carNamDiv }>{ curIteObj.name }</div> // What: Card Name Div Element. Why: Outside the inline rename field, the item's own name just displays plainly, fading back in after an edit. How: This renders curIteObj's own name, with the returning modifier once the row has been edited.


				) }


			</div>



			{ !ediModBoo && ( // What: Card Actions Visibility Check. Why: Edit Mode makes the card draggable by its grip instead of acting through its buttons, so the actions strip has nothing to show. How: This renders the actions strip only while ediModBoo is false.


				<div
					className={ cssModObj.carActDiv }

					data-element-name-hook='carActDiv'
				>{ /* What: Card Actions Div Element. Why: An ordinary pick row's own re-roll/skip/edit controls sit together. How: This wraps a working-or-disabled "Re-Roll", a working-or-disabled "Skip", and an always-working "Edit" toggle. Its data-element-name-hook is read by help mode and the card click handlers. */ }


					{ canRerBoo ? ( // What: Reroll Availability Check. Why: "Re-Roll"'s own working control only makes sense while canRerBoo actually allows it. How: This renders the working button while canRerBoo is true, an explained disabled one otherwise.


						<button
							className={` ${ cssModObj.actIcoBut }   ${ isaRolBoo ? cssModObj.actIcoButSpinning : '' } `}

							aria-label='Re-Roll'
							title='Re-Roll'

							onClick={ ( cliEveObj ) => { // What: On Click. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


								cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

								onRerEntFun( entRcdObj, picRcdObj ); // What: Re-Roll Call. Why: This button swaps the row to a different item. How: This calls onRerEntFun with the row's own entry and picker.


							} }
						>{ /* What: Action Icon Button Element. Why: This is the actual working re-roll control, available whenever canRerBoo allows it. How: This calls onRerEntFun, and its spinning modifier class turns its own icon while isaRolBoo is true. */ }


							<IcoSvgCom
								className={` ${ cssModObj.actIcoSvg }   ${ cssModObj.rolIcoSvg } `}

								icoNamStr='refEle'
								sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
							/>{ /* What: Icon SVG Component. Why: The "Re-Roll" action needs a recognizable glyph. How: This renders the 'refEle' icon at a fixed size. */ }


						</button>


					) : ( // What: Disabled Reroll Branch. Why: A blocked re-roll needs an explained disabled control instead. How: This renders the else branch, taken while canRerBoo is false.


						<DisActCom
							actNamStr='Re-Roll'
							icoNamStr='refEle'
							labTexStr={ actRerStr }
						/> // What: Disabled Action Component. Why: A blocked re-roll (too few candidates, or already completed) still needs to explain itself. How: This renders the disabled-looking "Re-Roll" glyph with actRerStr.


					) }



					{ entDonBoo ? ( // What: Entry Done Check. Why: "Skip" only makes sense while the row isn't already completed. How: This renders an explained disabled "Skip" while entDonBoo is true, the working button otherwise.


						<DisActCom
							actNamStr='Skip'
							icoNamStr='skiEle'
							labTexStr={ donSkiStr }
						/> // What: Disabled Action Component. Why: A completed row's own skip is explained rather than removed, matching re-roll's own lockout above. How: This renders the disabled-looking "Skip" glyph with donSkiStr.


					) : ( // What: Working Skip Branch. Why: An uncompleted row needs its own real, working "Skip" control instead. How: This renders the else branch, taken while entDonBoo is false.


						<SkiButCom
							entIdeStr={ entRcdObj.eid }

							onSkiEntFun={ onSkiEntFun }
						/> // What: Skip Button Component. Why: This is the actual working skip control, available whenever the row is not yet completed. How: This calls onSkiEntFun with entRcdObj's own eid.


					) }



					<button
						ref={ ediCalRef }

						className={ cssModObj.actIcoBut }

						aria-expanded={ isaEdiBoo }
						aria-label='Edit'
						title='Edit'

						onClick={ ( cliEveObj ) => { // What: On Click. Why: This button's own action must not also trigger the card's own row click. How: This stops the click's propagation, then runs the button's own action.


							cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The card's own onRowCliFun would otherwise also fire for this click. How: This stops the event from bubbling up to the article.

							onTogEdiFun(); // What: Edit Toggle Call. Why: This button opens or closes the row's own inline editor. How: This calls onTogEdiFun.


						} }
					>{ /* What: Action Icon Button Element. Why: "Edit" always works, regardless of completion, unlike re-roll/skip. How: This calls onTogEdiFun, toggling isaEdiBoo. */ }


						<IcoSvgCom
							className={ cssModObj.actIcoSvg }

							icoNamStr='ediEle'
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
						/>{ /* What: Icon SVG Component. Why: The "Edit" action needs a recognizable glyph. How: This renders the 'ediEle' icon at a fixed size. */ }


					</button>


				</div>


			) }


		</article>


	);


}

// #endregion EntCarCom

// #endregion Components



// #region Exports

export { EntCarCom, NON_ELI_STR }; // What: Named Exports. Why: The entry card and its charging words are this file's public bindings. How: This exports EntCarCom and NON_ELI_STR by name.

// #endregion Exports


