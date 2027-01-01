


// #region Imports

import cssModObj from './tour-runner.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in tour-runner.module.css to its hashed module class.
import React     from 'react';                    // What: React. Why: This is the UI library GuiTouCom and its supporting helpers are built on. How: This is used directly (React.useState, for one) throughout, instead of importing individual named hooks.


import { createPortal } from 'react-dom';              // What: Create Portal. Why: The dim layer, spotlight, and coach card must render into <body> so they clamp to the viewport instead of being clipped by an ancestor's own overflow. How: This is called with GuiTouCom's own JSX and document.body inside the porBodFun helper below.
import { durMilFun    } from '../utils/rhythm.ts';     // What: Duration Millisecond Function. Why: The overlay copy left behind at a tour's end needs a removal fallback that outlasts its leave animation. How: This returns a duration step's length in milliseconds, matching the stylesheet's own --dur-* tokens.
import { emlTouObj    } from '../state/tour-bus.ts';   // What: Ease-My-Life Tour Object. Why: This publishes the running tour's phase, step, and layout fields so other tabs can react without a context provider. How: This is written to via .set() at several points below and never read synchronously here.
import { finTarFun    } from '../ui/target-rects.ts';  // What: Find Targets Function. Why: A step's selector list resolves to its visible targets the same way help mode's items do. How: This is called with the step's own selector list, trying each alternative in turn.
import { firTarFun    } from '../ui/focus-handoff.ts'; // What: First Target Function. Why: An ended tour's focus has a first choice and a fallback. How: This builds the lookup.
import { InfTipCom    } from '../ui/info-tip.tsx';     // What: Info Tip Component. Why: A cirBoo step's disabled "Next" button needs a hover/tap hint explaining why it can't be clicked yet. How: This wraps that disabled button in the render output below.
import { latFocFun    } from '../ui/focus-handoff.ts'; // What: Later Focus Function. Why: The coach card unmounts with the tour, so no hook of its own is left to move focus. How: This is called once the tour ends.
import { resMaiFun    } from './scroll-reset.ts';      // What: Reset Main Function. Why: An ended tour lands at the top of the app's own scroller. How: This is called inside todTopFun.
import { rhyPixFun    } from '../utils/rhythm.ts';     // What: Rhythm Pixel Function. Why: Pixel layout math here needs the same step sizes the stylesheet uses. How: This returns a vertical rhythm step in pixels at the current root font size.
import { scrBehFun    } from '../utils/motion.ts';     // What: Scroll Behavior Function. Why: Script-driven scrolls here should jump instead of glide for a user who prefers reduced motion. How: This is called for the behavior of each scroll scrMovFun makes.
import { uniRecFun    } from '../ui/target-rects.ts';  // What: Union Rect Function. Why: A step's highlight and coach placement are measured against the one box enclosing every target, each clipped against its scrollable rows first. How: This is called with the step's matched elements.
import { useEmlTouFun } from '../state/tour-bus.ts';   // What: Use Ease-My-Life Tour Function. Why: GuiTouCom needs to know whether a drag gesture is in progress elsewhere in the app, so it can hide its own coach card during one. How: This is called once to subscribe to the shared tour bus and read its own draActBoo field.


import type { ActStoTyp } from '../state/store.ts';     // What: Action Store Type. Why: The tour records its progress through the store's actions. How: This types GtcProTyp's actStoObj.
import type { BoxRecTyp } from '../ui/target-rects.ts'; // What: Box Rect Type. Why: The tour measures, clips, and places rects by their edges and size. How: This types the rect the clamp helpers take.

// #endregion Imports



/**
 * tour-runner.tsx = Tour Runner
 *
 * @summary
 * A generic guided-tour engine: sequential single-spotlight steps with a coach
 * card ("Step N of N", "Skip"/"Back"/"Next"). Shared by the Welcome Tour
 * (onboarding/welcome-tour.tsx) and the per-feature mini-tours built on it.
 * This file owns none of any specific tour's content or business logic, only
 * the mechanics, such as spotlight positioning. This is not used by the
 * on-demand help mode (see help/mode.tsx): that is simultaneous
 * multi-highlight with no dimming that blocks clicks and no sequential coach,
 * a genuinely different engine.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type TouSteTyp = { // What: Tour Step Type. Why: Every guided tour is a list of steps GuiTouCom runs, each described in GuiTouCom's own summary. How: This describes one step.


	advCliStr? : string;          // What: Advance Click String. Why: A real click on the narrated control can count as "Next". How: A click on this selector advances like the primary button.
	advDelNum? : number;          // What: Advance Delay Number. Why: A clicked target can play a short confirmation first. How: A cirBoo step waits this many milliseconds before advancing.
	advSelStr? : string;          // What: Advance Selector String. Why: A click can start something whose result is the next step's target. How: A cirBoo step waits for this selector to appear before advancing.
	bacBoo?    : boolean;         // What: Back Boolean. Why: Some steps can be revisited. How: This shows the "Back" button.
	bodEle     : React.ReactNode; // What: Body Element. Why: The coach card explains the step. How: This is its body copy.
	catBoo?    : boolean;         // What: Coach-At-Top Boolean. Why: A target taller than the viewport can't have the coach reserve space beside it. How: This skips that reserve and scrolls the target to start below the coach.
	cirBoo?    : boolean;         // What: Click-Is-Required Boolean. Why: Some steps teach the real control rather than narrate it. How: "Next" is disabled and only a click on the target advances.
	cliSelStr? : string;          // What: Click Selector String. Why: A highlight can be wider than what should be clicked. How: This narrows what counts as an on-target click, defaulting to selStr.
	cptSelStr? : string;          // What: Click-Pass-Through Selector String. Why: A repeatable action inside a step must stay usable without advancing it. How: Clicks on this selector reach their own handler untouched.
	priStr     : string;          // What: Primary String. Why: The primary button's label changes on the last step. How: This is that label, with "Done" finishing the tour.
	pulSelStr? : string;          // What: Pulse Selector String. Why: The cirBoo pulse should stop once nothing is left to click. How: The pulse only plays while this selector matches.
	resBoo?    : boolean;         // What: Resumable Boolean. Why: A step whose target came from an unsaved earlier action can't be resumed after a reload. How: This is false on such a step, keeping it out of the resume checkpoint.
	rhsBoo?    : boolean;         // What: Row Horizontal Scroll Boolean. Why: A target in a horizontally scrolling row isn't reached by vertical scrolling. How: This scrolls it into view horizontally once found.
	runFun?    : () => void;      // What: Run Function. Why: A step can perform a real action as it advances. How: This runs when the primary button is clicked, before advancing.
	selStr     : string;          // What: Selector String. Why: Each step spotlights its target. How: This selector list names the element or elements to highlight.
	solBoo?    : boolean;         // What: Solo Boolean. Why: A standalone tip isn't part of a step sequence. How: This hides the step counter and the "Skip" and "Back" buttons.
	stbBoo?    : boolean;         // What: Scroll-To-Bottom Boolean. Why: A target near the page bottom should land there. How: This scrolls its scroller to the bottom instead of centering it.
	sttBoo?    : boolean;         // What: Scroll-To-Top Boolean. Why: A target at the very top of its page should land there. How: This scrolls its scroller to the top instead of centering it.
	tabStr?    : string;          // What: Tab String. Why: A step's target lives on one tab. How: The tour switches to this tab before showing the step.
	titStr     : string;          // What: Title String. Why: The coach card names the step. How: This is its heading.


};

// #endregion Types



// #region Constants

const COA_HEI_NUM = 220; // What: Coach Height Number. Why: This is a conservative estimate of the coach card's own height, good enough to decide whether it fits above/below a step's highlighted target; the real value depends on each step's body-text length, which is not measured. How: This seeds the reserve-space calculation and the coach's own initial placement below, both of which are corrected once the coach's real height is measured.

// #endregion Constants



// #region Helpers

// #region arrHorFun

/**
 * arrHorFun = Arrow Horizontal Function
 *
 * @summary
 * Where the coach card's own arrow sits along its edge, in pixels from the
 * coach's own left edge. The arrow points at the highlighted target's own
 * horizontal midpoint, clamped so it never slides into the coach's own rounded
 * corners (at least 18px in from the left, and 26px short of the right). A
 * pure function of its arguments, so the render function and plaTarFun can
 * share it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curRecObj - Current Rect Object: The clamped highlight rect the arrow
 *                    points at.
 * @param coaLefNum - Coach Left Number: The coach's own left edge, in px.
 * @param coaWidNum - Coach Width Number: The coach's own width, in px.
 *
 * @returns The arrow's own horizontal offset in px, written to the coach's
 *          --coa-arr-off custom property.
 *
 * @example
 * ```ts
 * arrHorFun(curRecObj, coaLefNum, coaWidNum) // => 142
 * ```
 *
*/

const arrHorFun = ( curRecObj : { left : number, width : number }, coaLefNum : number, coaWidNum : number ) : number => Math.max( 18, Math.min( curRecObj.left + curRecObj.width / 2 - coaLefNum, coaWidNum - 26 ) ); // What: Arrow Horizontal Function. Why: The coach's own arrow must stay centered on the target's own horizontal midpoint while never sliding into the coach's own rounded corners. How: This computes that midpoint relative to the coach's own left edge, clamped to a safe inset range.

// #endregion arrHorFun



// #region coaWidFun

/**
 * coaWidFun = Coach Width Function
 *
 * @summary
 * The coach card's width, sized the same way as help mode's tip: the small
 * text width at the card's base body font size, plus its side padding and side
 * border, each counted twice. On a viewport too narrow for that, it shrinks to
 * the viewport less a small-step margin on each side.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param vieWidNum - Viewport Width Number: The current viewport width, in px.
 *
 * @returns The coach card's width, in px.
 *
 * @example
 * ```ts
 * coaWidFun(1440) // => about 272.7 at an 11px root font size
 * ```
 *
*/

const coaWidFun = ( vieWidNum : number ) : number => Math.min( rhyPixFun( 'p10' ) + ( rhyPixFun( 'bas' ) + rhyPixFun( 'm12' ) ) * 2, vieWidNum - rhyPixFun( 'm01' ) * 2 ); // What: Coach Width Function. Why: The coach card should fit its body text like help mode's tip, without outgrowing a narrow viewport. How: This takes the smaller of the text width plus padding and borders, and the viewport less its edge margins. // Vertical Rhythm Base Plus 10 ~= 242.522px, Vertical Rhythm Base ~= 14.572px, Vertical Rhythm Base Minus 12 ~= 0.499px, Vertical Rhythm Base Minus 1 = 11px

// #endregion coaWidFun



// #region endFocFun

/**
 * endFocFun = End Focus Function
 *
 * @summary
 * Hands focus on once a tour ends, since its coach card goes away with the
 * focused button inside it. Focus goes to the control that started the tour
 * while that control is still on the page, drawn, and enabled, and otherwise
 * to the open tab's main area. It only moves focus from the page itself, and
 * it clears the recorded control from the tour bus.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * endFocFun() // => void
 * ```
 *
*/

const endFocFun = () : void => { // What: End Focus Function. Why: Focus must not fall to the page as a tour ends. How: This asks for focus on the starting control, else the main area.


	const opeCurEle = emlTouObj.get().staOpeEle; // What: Opener Current Element. Why: The control that started the tour is the first choice. How: This reads it from the tour bus.


	emlTouObj.set( { staOpeEle : null } ); // What: Start Opener Clear. Why: A later tour with no intro card must not inherit this one's control. How: This empties the bus field.



	latFocFun( firTarFun( // What: Focus Request Call. Why: The coach card is still in the page during this call. How: This retries for up to 600ms until a candidate can take focus.


		() => opeCurEle?.isConnected && opeCurEle.getClientRects().length > 0 ? opeCurEle : null, // What: Opener Lookup. Why: A control that left the page or is hidden can't take focus. How: This returns it while it is drawn.
		() => document.querySelector< HTMLElement >( '[data-element-name-hook~="appConMai"]' )    // What: Main Lookup. Why: The open tab is the fallback. How: This finds the main area.


	), 600 );


};

// #endregion endFocFun



// #region fitBelFun

/**
 * fitBelFun = Fits Below Function
 *
 * @summary
 * Whether the coach fits below a target: the viewport space under the target's
 * bottom edge must hold the coach's own height plus a base-step gap. The
 * coach's placement, the reserve prediction, and the reserve decision all ask
 * this same question.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param botEdgNum - Bottom Edge Number: The target's bottom edge, in px.
 * @param coaHeiNum - Coach Height Number: The coach's own latest
 *                    measured height, in px.
 * @param vieHeiNum - Viewport Height Number: The current viewport height, in
 *                    px.
 *
 * @returns Whether the coach fits below the target.
 *
 * @example
 * ```ts
 * fitBelFun(412, 180, 812) // => true
 * ```
 *
*/

const fitBelFun = ( botEdgNum : number, coaHeiNum : number, vieHeiNum : number ) : boolean => vieHeiNum - botEdgNum >= coaHeiNum + rhyPixFun( 'bas' ); // What: Fits Below Function. Why: Every below-placement check must measure the same gap. How: This compares the viewport space under botEdgNum against coaHeiNum plus a base step. // Vertical Rhythm Base ~= 14.572px

// #endregion fitBelFun



// #region isaCoaFun

/**
 * isaCoaFun = Is-A Coach Function
 *
 * @summary
 * Whether an event's target sits inside the coach card, which the tour's
 * guards leave alone.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarEveObj - Target Event Object: The event target to check.
 *
 * @returns Whether the target has an ancestor carrying the coaCarDiv hook.
 *
 * @example
 * ```ts
 * isaCoaFun(cliEveObj.target) // => true or false
 * ```
 *
*/

const isaCoaFun = ( tarEveObj : EventTarget | null ) : boolean => !!( tarEveObj as Element ).closest( '[data-element-name-hook~="coaCarDiv"]' ); // What: Is-A Coach Function. Why: Each tour guard lets the coach card through the same way. How: This looks for an ancestor carrying the coaCarDiv hook. // What: Type Assertion Note. Why: A click or focus move involves an element in the page, while an event types its target as any EventTarget. How: The as Element lets it be read as one.

// #endregion isaCoaFun



// #region isaDocFun

/**
 * isaDocFun = Is-A Document Function
 *
 * @summary
 * Whether a resolved scroller is the document's own scroller, which is
 * scrolled through window and measured through documentElement rather than
 * through the element itself.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curScrEle - Current Scroll Element: The scroller to check.
 *
 * @returns Whether curScrEle is the document's own scroller.
 *
 * @example
 * ```ts
 * isaDocFun(document.documentElement) // => true
 * ```
 *
*/

const isaDocFun = ( curScrEle : Element ) : boolean => curScrEle === document.scrollingElement || curScrEle === document.documentElement; // What: Is-A Document Function. Why: A step's scroller is scrolled and measured differently when it is the document's own scroller. How: This compares curScrEle against document.scrollingElement and documentElement.

// #endregion isaDocFun



// #region isaFinFun

/**
 * isaFinFun = Is-A Finish Function
 *
 * @summary
 * Whether a step's primary button ends the tour: a step labeled 'Done', or a
 * solo step, whose one button ends it whatever it says.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param steObj - Step Object: The tour step.
 *
 * @returns Whether the step finishes the tour.
 *
 * @example
 * ```ts
 * isaFinFun({ priStr : 'Done' }) // => true
 * ```
 *
*/

const isaFinFun = ( steObj : TouSteTyp ) : boolean => steObj.priStr === 'Done' || !!steObj.solBoo; // What: Is-A Finish Function. Why: The advance and the button label must agree on which step finishes. How: This is true for a 'Done' or solo step.

// #endregion isaFinFun



// #region resAmoFun

/**
 * resAmoFun = Reserve Amount Function
 *
 * @summary
 * How much top space a tour reserves when the coach fits neither above nor
 * below its target: the coach's own height plus a fixed gap, so the coach
 * has room.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param coaHeiNum - Coach Height Number: The coach's own latest
 *                    measured height, in px.
 *
 * @returns The space to reserve, in px.
 *
 * @example
 * ```ts
 * resAmoFun(180) // => 224.876
 * ```
 *
*/

const resAmoFun = ( coaHeiNum : number ) : number => coaHeiNum + rhyPixFun( 'p04' ); // What: Reserve Amount Function. Why: The predicted and the measured reserve decisions must reserve the same amount. How: This adds a p04 step to coaHeiNum. // Vertical Rhythm Base Plus 4 ~= 44.876px

// #endregion resAmoFun



// #region safBotFun

/**
 * safBotFun = Safe Bottom Function
 *
 * @summary
 * The highest screen-y a spotlight/coach can safely reach without landing
 * under the floating bottom tab bar (tabPlacement 'bottom' only; the other two
 * placements do not occupy this edge, so there is nothing to clamp against and
 * this returns the viewport height, i.e. no constraint). Mirrors safTopFun's
 * own job for the opposite edge.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The bottom tab bar's own top edge in px, or window.innerHeight when
 *          there is no bottom bar.
 *
 * @example
 * ```ts
 * safBotFun() // => 812
 * ```
 *
*/

const safBotFun = () : number => { // What: Safe Bottom Function. Why: A bottom-anchored tab bar is the one piece of chrome that clips from the bottom of the viewport instead of the top. How: This returns the bar's own top edge when present, otherwise the full viewport height.


	const barCurEle = document.querySelector( '[data-placement="bottom"] > [data-element-name-hook~="appTabNav"]' ); // What: Bar Current Element. Why: Only a bottom-placed tab bar occupies this edge at all. How: This looks up the bar element fresh on every call.



	return barCurEle ? barCurEle.getBoundingClientRect().top : window.innerHeight; // What: Safe Bottom Return. Why: The caller needs either the bar's own top edge or, when there is no bottom bar, the plain viewport height as a no-op constraint. How: This picks whichever applies.


};

// #endregion safBotFun



// #region safTopFun

/**
 * safTopFun = Safe Top Function
 *
 * @summary
 * The lowest screen-y a spotlight/target can safely sit without landing under
 * fixed/sticky Today-tab chrome: the sticky header, plus, on mobile, where the
 * groups rail flips from a side column to a horizontal pill bar stacked below
 * the header, that rail too, plus the Edit Mode banner (present whenever
 * editMode is on, at any width; see tab-today.tsx's ediBanDiv, which sits
 * sticky just below the header and, despite being in normal flow, does not
 * actually push .todLayDiv's content down to clear it). A target scrolled up
 * underneath any of these would be genuinely hidden (they are sticky, so they
 * keep painting on top of whatever scrolls beneath them), not just visually
 * crowded; this floor exists to stop that, and applies when placing a target
 * or spotlight.
 *
 * The coach card is a different story: it renders inside .touOveDiv, a z-index
 * 20 overlay well above any of this chrome (header, rail, and the Edit Mode
 * banner alike), so it can sit wherever it likes on screen without ever being
 * physically obscured by any of it. Passing forCoaBoo:true (all of the coach's
 * own placement math does) skips this whole exclusion zone entirely. Confirmed
 * live: on a short viewport (iPhone SE) with the header plus rail counted
 * against the coach too, several steps' tooltips had nowhere left to fit at
 * all; the Edit Mode step hits the identical problem once the banner is
 * showing.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.forCoaBoo - For Coach Boolean: True when the caller is placing
 *                          the coach card rather than a target, which returns
 *                          0. The whole options object defaults to {}, so
 *                          omitting it measures the chrome.
 *
 * @returns The lowest bottom edge in px among the sticky header, the mobile
 *          group rail, and the Edit Mode banner, or 0 for the coach.
 * @see {@link floBotNum}
 *
 * @example
 * ```ts
 * safTopFun({ forCoaBoo : true }) // => 0
 * ```
 *
*/

const safTopFun = ( { forCoaBoo } : { forCoaBoo? : boolean } = {} ) : number => { // What: Safe Top Function. Why: The clamp and scroll calculations below share one answer for how far down fixed chrome reaches. How: This returns 0 for the coach (forCoaBoo), otherwise the lowest bottom edge among the sticky header, the mobile group rail, and the Edit Mode banner.


	if ( forCoaBoo ) return 0; // What: Coach Exemption Guard. Why: The coach card floats in its own high z-index overlay, never physically under this chrome. How: This skips the whole exclusion zone and returns 0 whenever forCoaBoo is true.



	// #region Header And Rail Floor

	const heaCurEle = document.querySelector( '[data-element-name-hook~="todPagHed"]' ); // What: Header Current Element. Why: Today's own sticky header is the first piece of chrome to clamp against. How: This looks it up fresh on every call, since it may not exist outside the Today tab.
	const raiCurEle = document.querySelector( '[data-element-name-hook~="groRaiAsi"]' ); // What: Rail Current Element. Why: On mobile the group rail stacks below the header as its own row, so it needs folding into the same floor. How: This looks up the rail element fresh on every call.

	let floBotNum = heaCurEle ? heaCurEle.getBoundingClientRect().bottom : 0; // What: Floor Bottom Number. Why: This is the running "safe top" answer, widened below by whichever additional chrome is also present. How: This starts at the header's own bottom edge, or 0 when there is no header at all.


	if ( raiCurEle && getComputedStyle( raiCurEle ).flexDirection === 'row' ) { // What: Mobile Rail Guard. Why: The rail only occupies this floor when it has actually flipped to its horizontal, below-header layout. How: This checks the rail's own computed flex-direction rather than viewport width directly.


		floBotNum = Math.max( floBotNum, raiCurEle.getBoundingClientRect().bottom ); // What: Rail Bottom Fold. Why: The rail can sit lower than the header alone would suggest. How: This widens floBotNum to whichever is lower between the current value and the rail's own bottom edge.


	}

	// #endregion Header And Rail Floor



	// #region Banner Floor

	const banCurEle = document.querySelector( '[data-element-name-hook~="ediBanDiv"]' ); // What: Banner Current Element. Why: Edit Mode's own sticky banner is a third, independently-present piece of chrome. How: This looks up the banner element fresh on every call.


	if ( banCurEle ) floBotNum = Math.max( floBotNum, banCurEle.getBoundingClientRect().bottom ); // What: Banner Bottom Fold. Why: The banner can sit lower than the header/rail alone would suggest whenever Edit Mode is on. How: This widens floBotNum to whichever is lower between the current value and the banner's own bottom edge.

	// #endregion Banner Floor



	return floBotNum; // What: Safe Top Return. Why: The caller needs the single lowest chrome edge to clamp against. How: This returns the fully-folded floBotNum.


};

// #endregion safTopFun



// #region coaLayFun

/**
 * coaLayFun = Coach Layout Function
 *
 * @summary
 * Where the coach should sit relative to the (already clamped) highlight rect,
 * a pure function of its arguments so the render function and plaTarFun can
 * share it.
 *
 * Below the target is preferred whenever the coach's own height plus a
 * base-step gap fits there; otherwise the coach sits a base step above it,
 * never rising past the safe top floor.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curRecObj - Current Rect Object: The clamped highlight rect.
 * @param coaHeiNum - Coach Height Number: The coach's own latest measured
 *                    height, in px.
 * @param coaWidNum - Coach Width Number: The coach's own width, in px.
 * @param vieWidNum - Viewport Width Number: The current viewport width, in px.
 * @param vieHeiNum - Viewport Height Number: The current viewport height, in
 *                    px.
 *
 * @returns A { arrStr, left, top } layout: the arrow direction class
 *          (`coaCarDiv--up` when below the target, `coaCarDiv--down` when
 *          above it) and the coach's own screen position in px.
 *
 * @example
 * ```ts
 * coaLayFun(curRecObj, coaHeiNum, coaWidNum, vieWidNum, vieHeiNum)
 * // => { arrStr, left, top }
 * ```
 *
*/

const coaLayFun = ( curRecObj : { height : number, left : number, top : number }, coaHeiNum : number, coaWidNum : number, vieWidNum : number, vieHeiNum : number ) : { arrStr : string, left : number, top : number } => { // What: Coach Layout Function. Why: This is the one shared answer for where the coach sits relative to a clamped highlight rect. How: This prefers below the target, flipping above it only once there is no room below.


	const coaLefNum = Math.max( rhyPixFun( 'm01' ), Math.min( curRecObj.left, vieWidNum - coaWidNum - rhyPixFun( 'm01' ) ) ); // What: Coach Left Number. Why: The coach must never sit flush against either viewport edge. How: This clamps the target's own left edge between a small-step margin and the coach's own width from the right edge. // Vertical Rhythm Base Minus 1 = 11px
	const safTopNum = safTopFun( { forCoaBoo : true } ) + rhyPixFun( 'm01' );                                                 // What: Safe Top Number. Why: The "flip above" branch below must not let the coach rise above the coach's own exclusion floor. How: This calls safTopFun in coach mode (always 0) plus a fixed small-step margin. // Vertical Rhythm Base Minus 1 = 11px
	const aboTopNum = Math.max( curRecObj.top - rhyPixFun( 'bas' ) - coaHeiNum, safTopNum );                                  // What: Above Top Number. Why: The above placement needs its own top edge. How: This places the coach a base step above the target, with a top of at least safTopNum so it never rises past the safe floor. // Vertical Rhythm Base ~= 14.572px
	const belTopNum = curRecObj.top + curRecObj.height + rhyPixFun( 'bas' );                                                  // What: Below Top Number. Why: The below placement needs its own top edge. How: This places the coach a base step under the target's own bottom edge. // Vertical Rhythm Base ~= 14.572px



	if ( fitBelFun( curRecObj.top + curRecObj.height, coaHeiNum, vieHeiNum ) ) return { arrStr : 'coaCarDiv--up', left : coaLefNum, top : belTopNum }; // What: Below Placement Return. Why: Below is preferred whenever the coach's own height plus its base-step gap actually fits there. How: This returns the below layout with an upward-pointing arrow.



	return { arrStr : 'coaCarDiv--down', left : coaLefNum, top : aboTopNum }; // What: Above Placement Return. Why: This is the fallback once below does not fit. How: This returns the above layout with a downward-pointing arrow.


};

// #endregion coaLayFun



// #region desTopFun

/**
 * desTopFun = Desired Top Function
 *
 * @summary
 * Where a target's top edge should land when it is scrolled to sit below the
 * coach: the coach's own safe floor, a small-step margin, the coach's own
 * height, and a base-step gap, the same threshold fitAboFun measures.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param coaHeiNum - Coach Height Number: The coach's own latest
 *                    measured height, in px.
 *
 * @returns The target's desired top edge, in px.
 *
 * @example
 * ```ts
 * desTopFun(180) // => 205.572
 * ```
 *
*/

const desTopFun = ( coaHeiNum : number ) : number => safTopFun( { forCoaBoo : true } ) + rhyPixFun( 'm01' ) + coaHeiNum + rhyPixFun( 'bas' ); // What: Desired Top Function. Why: Both scroll placements must seat the target at the same spot. How: This adds the safe floor, a small-step margin, coaHeiNum, and a base step. // Vertical Rhythm Base Minus 1 = 11px, Vertical Rhythm Base ~= 14.572px

// #endregion desTopFun



// #region fitAboFun

/**
 * fitAboFun = Fits Above Function
 *
 * @summary
 * Whether the coach fits above a target: the space over the target's top edge
 * must hold the coach's own height plus a base-step gap, down to the coach's
 * own safe floor and its small-step margin.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param topEdgNum - Top Edge Number: The target's top edge, in px.
 * @param coaHeiNum - Coach Height Number: The coach's own latest
 *                    measured height, in px.
 *
 * @returns Whether the coach fits above the target.
 *
 * @example
 * ```ts
 * fitAboFun(412, 180) // => true
 * ```
 *
*/

const fitAboFun = ( topEdgNum : number, coaHeiNum : number ) : boolean => topEdgNum - rhyPixFun( 'bas' ) - coaHeiNum >= safTopFun( { forCoaBoo : true } ) + rhyPixFun( 'm01' ); // What: Fits Above Function. Why: Every above-placement check must measure the same gap. How: This compares topEdgNum minus a base step and coaHeiNum against the coach's own safe floor plus a small-step margin. // Vertical Rhythm Base ~= 14.572px, Vertical Rhythm Base Minus 1 = 11px

// #endregion fitAboFun



// #region scrHeiFun

/**
 * scrHeiFun = Scroll Height Function
 *
 * @summary
 * A scroller's full content height, read through documentElement for the
 * document's own scroller.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curScrEle - Current Scroll Element: The scroller to measure.
 *
 * @returns The content height in pixels.
 *
 * @example
 * ```ts
 * scrHeiFun(curScrEle) // => 2400
 * ```
 *
*/

const scrHeiFun = ( curScrEle : Element ) : number => ( isaDocFun( curScrEle ) ? document.documentElement : curScrEle ).scrollHeight; // What: Scroll Height Function. Why: A bottom scroll and the content-grew check measure the scroller the same way. How: This reads the scroll height of the document or the scroller.

// #endregion scrHeiFun



// #region spoBoxFun

/**
 * spoBoxFun = Spotlight Box Function
 *
 * @summary
 * The spotlight's box: a target rect grown by the step's padding on every
 * side.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curRecObj - Current Rect Object: The clamped target rect.
 * @param spoPadNum - Spotlight Pad Number: The padding on each side.
 *
 * @returns The box, keyed by CSS property name.
 *
 * @example
 * ```ts
 * spoBoxFun(curRecObj, 8) // => { height, left, top, width }
 * ```
 *
*/

const spoBoxFun = ( curRecObj : Pick< BoxRecTyp, 'height' | 'left' | 'top' | 'width' >, spoPadNum : number ) : { height : number, left : number, top : number, width : number } => ( { // What: Spotlight Box Function. Why: The imperative placement and the render draw the same padded box. How: This grows the rect by spoPadNum on every side.


	height : curRecObj.height + spoPadNum * 2, // What: Height. Why: The spot grows on the top and bottom. How: This adds spoPadNum twice.
	left   : curRecObj.left - spoPadNum,       // What: Left. Why: The spot sits spoPadNum outside the left edge. How: This subtracts spoPadNum.
	top    : curRecObj.top - spoPadNum,        // What: Top. Why: The spot sits spoPadNum outside the top edge. How: This subtracts spoPadNum.
	width  : curRecObj.width + spoPadNum * 2   // What: Width. Why: The spot grows on the left and right. How: This adds spoPadNum twice.


} );

// #endregion spoBoxFun



// #region spoPadFun

/**
 * spoPadFun = Spotlight Pad Function
 *
 * @summary
 * How far a step's spotlight reaches past its target on each side: none for
 * a cirBoo step, whose pulsing ring is drawn tight against the target, so
 * any padding would leave a visible gap between the target and its ring, and
 * the vertical rhythm's m02 step otherwise.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curSteObj - Current Step Object: {@link curSteObj}
 *
 * @returns The spotlight padding in pixels.
 *
 * @example
 * ```ts
 * spoPadFun(curSteObj) // => 8.304
 * ```
 *
*/

const spoPadFun = ( curSteObj : TouSteTyp ) : number => curSteObj.cirBoo ? 0 : rhyPixFun( 'm02' ); // What: Spotlight Pad Function. Why: The live spotlight and the render-time layout must pad a step's target alike. How: This is 0 for a cirBoo step, otherwise the m02 rhythm step in pixels. // Vertical Rhythm Base Minus 2 ~= 8.304px

// #endregion spoPadFun



// #region todTopFun

/**
 * todTopFun = Today Top Function
 *
 * @summary
 * Ends a tour on a pristine Today: it switches to the Today tab when another
 * is active, then scrolls the app's own scroller and the window to the top.
 * The scroll reset waits one animation frame, so the tab switch has committed
 * first.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param actIdeStr - Active Identifier String: The app's own currently active
 *                    tab ID.
 * @param selTabFun - Select Tab Function: Switches the app's own active tab.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * todTopFun(actIdeStr, selTabFun) // => void
 * ```
 *
*/

const todTopFun = ( actIdeStr : string, selTabFun : ( tabIdeStr : string ) => void ) : void => { // What: Today Top Function. Why: A tour that ends needs to land the user back on a pristine, top-scrolled Today. How: This switches to Today if needed, then scrolls both the app's own scroller and the window to 0.


	if ( actIdeStr !== 'today' ) selTabFun( 'today' ); // What: Today Switch Guard. Why: A tour can end from any tab, but the landing spot is always Today. How: This only calls selTabFun when the actIdeStr tab is not already Today.



	requestAnimationFrame( () => { // What: Scroll Reset Frame. Why: The tab switch above may not have committed its own layout yet on this same tick. How: This waits one animation frame before scrolling both the app's own scroller and the window.


		resMaiFun(); // What: Main Scroll Reset Call. Why: The app's own scroller needs resetting independently of the window. How: This calls resMaiFun.



		window.scrollTo( 0, 0 ); // What: Window Scroll Reset. Why: On layouts where the page itself (not the appConMai scroller) scrolls, that needs resetting too. How: This scrolls the window to the very top-left.


	} );


};

// #endregion todTopFun



// #region lanEndFun

/**
 * lanEndFun = Land End Function
 *
 * @summary
 * The landing every ended tour shares: it returns to a pristine Today through
 * todTopFun, then hands focus on through endFocFun, since the coach card and
 * its focused button are going away.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param actIdeStr - Active Identifier String: The app's own currently active
 *                    tab ID.
 * @param selTabFun - Select Tab Function: Switches the app's own active tab.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * lanEndFun(actIdeStr, selTabFun) // => void
 * ```
 *
*/

const lanEndFun = ( actIdeStr : string, selTabFun : ( tabIdeStr : string ) => void ) : void => { // What: Land End Function. Why: A finished and a skipped tour end the same way. How: This lands on Today, then hands focus on.


	todTopFun( actIdeStr, selTabFun ); // What: Today Landing. Why: A tour always ends on a pristine Today. How: This calls todTopFun with the current tab and selTabFun.

	endFocFun(); // What: End Focus Call. Why: The pressed button goes away with the card. How: This hands focus on.


};

// #endregion lanEndFun

// #endregion Helpers



// #region Components

type CacProTyp = { // What: Coach Card Component Props Type. Why: CoaCarCom is drawn twice, a hidden measurer and the real coach, so the differences between them are props. How: This types the card's class, style, step, and optional handlers.


	carClaStr    : string;                      // What: Card Class String. Why: The real coach adds its arrow direction classes to the base class. How: This is the finished class list for the card.
	carStyObj    : React.CSSProperties;         // What: Card Style Object. Why: The measurer sits off-screen and the real coach sits by its target. How: This is the card's own inline style.
	curSteNum    : number;                      // What: Current Step Number. Why: The progress line names the step's position. How: This is the zero-based step index.
	curSteObj    : TouSteTyp;                   // What: Current Step Object. Why: The card shows the step's own copy and flags. How: This is the step being shown.
	isaMeaBoo?   : boolean;                     // What: Is-A Measurer Boolean. Why: The hidden measurer must be inert and hidden from assistive technology. How: This hides the card from them and leaves its buttons plain.
	onBacCoaFun? : () => void;                  // What: On Back Coach Function. Why: The real "Back" button reverses the tour. How: This is its click handler, left out on the measurer.
	onPriCoaFun? : () => void;                  // What: On Primary Coach Function. Why: The real primary button advances the tour. How: This is its click handler, left out on the measurer.
	onSkiCoaFun? : () => void;                  // What: On Skip Coach Function. Why: The real "Skip" button ends the tour. How: This is its click handler, left out on the measurer.
	priLabStr    : string;                      // What: Primary Label String. Why: The measurer and the real card show the same label. How: This is the primary button's text.
	ref?         : React.Ref< HTMLDivElement >; // What: Reference. Why: The tour measures and positions the card. How: This is the card element's ref.
	totSteNum    : number;                      // What: Total Step Number. Why: The progress line names how many steps there are. How: This is the step count.


};

// #region CoaCarCom

/**
 * CoaCarCom = Coach Card Component
 *
 * @summary
 * The coach card's content: the progress line, the step's title and body,
 * and the "Skip", "Back", and primary buttons. GuiTouCom draws it twice from
 * the same step, as the hidden off-screen clone whose height is measured and
 * as the real coach, so the two can never differ in content. The clone has
 * its buttons left inert (and, for a cirBoo step, a plain disabled primary
 * button), while the real coach wires them up (and, for a cirBoo step, wraps
 * a disabled primary button in an info tip). A solo step hides the progress
 * line and the "Skip" and "Back" buttons.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.carClaStr   - Card Class String: The finished class list for
 *                            the card.
 * @param props.carStyObj   - Card Style Object: The card's own inline style.
 * @param props.curSteNum   - Current Step Number: The zero-based index of the
 *                            step shown.
 * @param props.curSteObj   - Current Step Object: {@link TouSteTyp}
 * @param props.isaMeaBoo   - Is-A Measurer Boolean: Whether this is the hidden
 *                            measurer, default false.
 * @param props.onBacCoaFun - On Back Coach Function: The "Back" button's click
 *                            handler, absent on the measurer.
 * @param props.onPriCoaFun - On Primary Coach Function: The primary button's
 *                            click handler, absent on the measurer.
 * @param props.onSkiCoaFun - On Skip Coach Function: The "Skip" button's click
 *                            handler, absent on the measurer.
 * @param props.priLabStr   - Primary Label String: The primary button's text.
 * @param props.ref         - Reference: The card element's ref.
 * @param props.totSteNum   - Total Step Number: The number of steps in the
 *                            tour.
 *
 * @returns The coach card element.
 *
 * @example
 * ```tsx
 * CoaCarCom({ carClaStr, curSteNum, curSteObj, ... }) // => <CoaCarCom />
 * ```
 *
*/

function CoaCarCom ( { carClaStr, carStyObj, curSteNum, curSteObj, isaMeaBoo, onBacCoaFun, onPriCoaFun, onSkiCoaFun, priLabStr, ref, totSteNum } : CacProTyp ) : React.JSX.Element {


	return (


		<div
			ref={ ref }

			className={ carClaStr }

			style={ carStyObj }

			data-element-name-hook='coaCarDiv'

			aria-hidden={ isaMeaBoo ? 'true' : undefined } // What: Measurer Hidden Attribute. Why: The hidden clone must stay out of the accessibility tree. How: This sets it only on the measurer.
		>{ /* What: Coach Card Div Element. Why: This is the card both the hidden measurer and the real coach draw. How: This holds the progress line, the step's copy, and the button row. Its data-element-name-hook is read by the tours and the test suites. */ }


			{ !curSteObj.solBoo && <p className={ cssModObj.coaProPar }>Step { curSteNum + 1 } of { totSteNum }</p> }{ /* What: Coach Progress Paragraph Element. Why: Every non-solo step shows its own position in the sequence. How: This renders only when curSteObj.solBoo is false. */ }

			<p className={ cssModObj.coaTitPar }>{ curSteObj.titStr }</p>{ /* What: Coach Title Paragraph Element. Why: Every step needs its own heading text. How: This renders curSteObj.titStr directly. */ }

			<p className={ cssModObj.coaBodPar }>{ curSteObj.bodEle }</p>{ /* What: Coach Body Paragraph Element. Why: Every step needs its own explanatory copy. How: This renders curSteObj.bodEle directly. */ }



			<div className={` ${ cssModObj.coaRowDiv }   ${ curSteObj.solBoo ? cssModObj.coaRowDivSolo : '' } `}>{ /* What: Coach Row Div Element. Why: This groups the "Skip"/"Back"/"Next" controls into one row, stretched full-width for a solo step. How: This adds the solo modifier class when curSteObj.solBoo is true. */ }


				{ !curSteObj.solBoo && ( // What: Left Nav Visibility Check. Why: A solo step hides the "Skip"/"Back" row entirely. How: This renders the left nav only for a non-solo step.


					<div className={ cssModObj.lefNavDiv }>{ /* What: Left Nav Div Element. Why: This groups "Skip" and the optional "Back" button together on the row's own left side. How: This is only rendered for a non-solo step. */ }


						<button
							className={ cssModObj.touSkiBut }

							onClick={ onSkiCoaFun }
						>Skip</button>{ /* What: Tour Skip Button Element. Why: This ends the tour as a non-completion on the real coach. How: This calls onSkiCoaFun on click, and has no handler on the measurer, which is never interactive. */ }

						{ curSteObj.bacBoo && ( // What: Back Visibility Check. Why: Only a step that opts in via `bacBoo` shows "Back". How: This renders the "Back" button only while curSteObj.bacBoo is true.


							<button
								className={ cssModObj.touBacBut }

								onClick={ onBacCoaFun }
							>‹ Back</button> // What: Tour Back Button Element. Why: "Back" reverses to the previous step on the real coach. How: This calls onBacCoaFun on click, and has no handler on the measurer.


						) }


					</div>


				) }



				{ curSteObj.cirBoo && !isaMeaBoo ? ( // What: Require-Click Check. Why: A cirBoo step on the real coach needs its "Next" button disabled and explained instead of the normal clickable one. How: This renders the InfTipCom-wrapped disabled button while curSteObj.cirBoo is true, except on the measurer, which keeps a plain button.


					<InfTipCom labTexStr='Please click the indicated element in order to advance.'>{ /* What: Info Tip Component. Why: A cirBoo step's "Next" button is disabled, and the user needs to be told why. How: This wraps the disabled button below with a hover/tap hint. */ }


						<button
							className={ cssModObj.touNexBut }

							disabled
						>{ priLabStr }</button>{ /* What: Tour Next Button Element. Why: The user must click the highlighted target itself to advance, not this button. How: This renders priLabStr, always disabled. */ }


					</InfTipCom>


				) : ( // What: Normal Next Branch. Why: A step without cirBoo just needs the plain clickable button, and the measurer needs the plain copy whatever the step. How: This renders the else branch.


					<button
						className={ cssModObj.touNexBut }

						disabled={ isaMeaBoo ? curSteObj.cirBoo : undefined } // What: Disabled Attribute. Why: The measurer's copy has to read as disabled exactly when the real coach would show a disabled primary button. How: This is curSteObj.cirBoo on the measurer and undefined on the real coach, where this branch's button is clickable.

						onClick={ onPriCoaFun }
					>{ priLabStr }</button> // What: Tour Next Button Element. Why: A step without cirBoo needs a real, clickable way to advance, and the measurer needs its own inert copy, disabled exactly when the real one would be. How: This renders priLabStr, calls onPriCoaFun on click, and disables itself on the measurer when curSteObj.cirBoo is true.


				) }


			</div>


		</div>


	);


}

// #endregion CoaCarCom



type TvcProTyp = { children : React.ReactNode }; // What: Tour Overlay Component Props Type. Why: TouOveCom takes only the layers it holds. How: This types its children.

// #region TouOveCom

/**
 * TouOveCom = Tour Overlay Component
 *
 * @summary
 * The overlay root every render branch of GuiTouCom portals onto the page:
 * a polite live region that holds the dim, the spotlight, and the coach.
 * Help mode and the test suites find it by its element name hook.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.children - Children: The layers this branch draws inside the
 *                         overlay.
 *
 * @returns The overlay element holding the given children.
 *
 * @example
 * ```tsx
 * TouOveCom({ children }) // => <TouOveCom />
 * ```
 *
*/

function TouOveCom ( { children } : TvcProTyp ) : React.JSX.Element {


	const oveEleRef = React.useRef< HTMLDivElement | null >( null ); // What: Overlay Element Reference. Why: The tour's end needs the overlay's own element to leave a fading copy of it behind. How: This is attached to the overlay div below.


	React.useLayoutEffect( () => { // What: Leave Copy Effect. Why: The tour's parent unmounts the overlay the moment the tour ends, so the dim, spotlight, and coach would vanish at once. How: This returns a cleanup that, as the overlay unmounts, puts an inert copy of it on the page, fades it out, and removes it when the fade ends.


		const oveEle = oveEleRef.current; // What: Overlay Element. Why: The cleanup must copy the element this effect saw mount, since the ref clears as it unmounts. How: This reads the ref once, as the overlay mounts.



		return () => { // What: Leave Copy Cleanup Return. Why: This runs as the overlay unmounts, while its element is still in the page. How: This builds the fading copy.


			if ( !oveEle ) return; // What: Missing Element Guard. Why: There is nothing to copy without the element. How: This returns whenever the ref was empty.



			const leaEle = oveEle.cloneNode( true ) as HTMLDivElement; // What: Leaving Overlay Element. Why: The copy keeps the overlay's look for the fade. How: This deep copies the overlay, its spotlight position and card text included. // What: Type Assertion Note. Why: cloneNode returns a plain Node, while the copy of a div is a div. How: The as HTMLDivElement lets it be read as one.


			leaEle.removeAttribute( 'aria-live' ); // What: Live Region Removal. Why: The copy must not announce the card's text a second time. How: This drops the live region attribute from the copy.

			leaEle.setAttribute( 'aria-hidden', 'true' );        // What: Hidden Attribute. Why: The copy is only a picture and must stay out of the accessibility tree. How: This hides it from assistive technology.
			leaEle.setAttribute( 'data-tour-leave-active', '' ); // What: Leave Active Attribute. Why: The module's leave rule plays on this presence-only attribute. How: This adds it to the copy.
			leaEle.setAttribute( 'inert', '' );                  // What: Inert Attribute. Why: The fading copy must take no click, focus, or Tab stop. How: This makes the copy and everything in it inert.

			leaEle.removeAttribute( 'data-element-name-hook' ); // What: Hook Removal. Why: Lookups by the overlay's hook must never find the copy. How: This drops the hook from the copy itself.

			leaEle.querySelectorAll( '[data-element-name-hook]' ).forEach( ( hooEle ) => hooEle.removeAttribute( 'data-element-name-hook' ) ); // What: Descendant Hook Removal. Why: Lookups by the coach card's hook must never find the copy's card either. How: This drops every hook from the copy's descendants.

			document.body.appendChild( leaEle ); // What: Copy Attach. Why: The copy has to be in the page for its fade to show. How: This appends it to the body, where the overlay's own portal sits.



			const remCopFun = () => leaEle.remove(); // What: Remove Copy Function. Why: The copy must go once its fade is over, however the end is noticed. How: This removes the copy from the page.


			leaEle.addEventListener( 'animationend', ( aniEveObj ) => { if ( aniEveObj.target === leaEle ) remCopFun(); } ); // What: Fade End Listener. Why: The copy is removed when its own fade ends, which still fires under reduced motion, not when a descendant's animation ends and bubbles up. How: This calls remCopFun on the copy's own animation end event.

			window.setTimeout( remCopFun, durMilFun( 'p03' ) ); // What: Removal Fallback Timer. Why: A fade that never ends, such as one in a hidden tab, must not leave the copy behind. How: This removes the copy a few duration steps after the fade's own length. // Duration Base Plus 3 ~= 366.9ms


		};


	}, [] ); // What: Effect Dependency Array. Why: The copy is made once, as the overlay unmounts. How: An empty array means nothing re-runs the effect.



	return (


		<div
			ref={ oveEleRef }

			className={ cssModObj.touOveDiv }

			data-element-name-hook='touOveDiv'

			aria-live='polite'
		>{ /* What: Tour Overlay Div Element. Why: This is the overlay root every render branch portals. How: This wraps the given children. Its data-element-name-hook is read by help mode and the test suites. */ }


			{ children }


		</div>


	);


}

// #endregion TouOveCom



type GtcProTyp = { actIdeStr : string, actStoObj : ActStoTyp, onBacTouFun? : ( claSteNum : number ) => void, onFinTouFun : () => void, onSkiTouFun? : () => void, resSteNum? : number, selTabFun : ( tabIdeStr : string ) => void, steObjArr : TouSteTyp[], touIdeStr : string }; // What: Guided-Tour-Component Props Type. Why: A tour runs its steps on the real app, switching tabs and reporting how it ended. How: This types GuiTouCom's props.

// #region GuiTouCom

/**
 * GuiTouCom = Guided Tour Component
 *
 * @summary
 * Renders the currently-running guided tour: a full-viewport dim with a single
 * spotlight box around the current step's target(s), darkening the page around
 * it, plus a coach card (title, body, "Skip"/"Back"/"Next") positioned
 * relative to it. Owns the tour mechanics this file's own header comment
 * describes, such as spotlight tracking; a specific tour's own content lives
 * entirely in its steObjArr prop, authored by a caller such as
 * onboarding/welcome-tour.tsx or one of the mini-tour modules beside it.
 *
 * Each step object in steObjArr carries these fields (every one optional
 * except bodEle, priStr, selStr, and titStr):
 *
 * - `advCliStr` (String): An optional CSS selector, independent of cirBoo:
 *   "Next" stays enabled and works as normal (this step narrates, it does not
 *   force the real interaction), but a real click landing on this selector is
 *   also treated as clicking "Next", the same priActFun call, runFun included.
 *   For a step whose body copy already tells the user "we'll do this for you,
 *   or do it yourself via the real button", the real button's own click should
 *   count as having advanced, not leave the user still needing to also click
 *   "Next" afterward. It should stay within (or be a subset of)
 *   selStr/cliSelStr so the generic guard does not block it as off-target.
 *
 * - `advDelNum` (Number): Optional milliseconds, only meaningful alongside
 *   cirBoo: this delays the advance by this many ms after a cirBoo step's
 *   target click, instead of the usual immediate (next-tick) advance. For a
 *   click that plays a brief, self-contained confirmation animation with a
 *   fixed duration and no lasting DOM trace to poll for (unlike advSelStr,
 *   which needs an actual target to appear), e.g. the Pickers tour's own "Add
 *   to Todo List" step, where "Send to Today" swaps its label to "Sent!" for a
 *   beat then reverts on its own; advancing immediately would cut that
 *   confirmation off before the user ever sees it.
 *
 * - `advSelStr` (String): An optional CSS selector, only meaningful alongside
 *   cirBoo: instead of advancing immediately after a cirBoo step's target
 *   click, this polls (every animation frame) until an element matching this
 *   selector actually appears, then advances. For a click that kicks off
 *   something async whose result is the next step's own target, e.g. the
 *   Pickers tour's "Manual Generation" step, where clicking "Pick One" starts
 *   a multi-second spin animation and the "Send to Today" button (the next
 *   step's target) does not exist until it resolves; advancing on the usual
 *   immediate timer would move the step index forward before that target
 *   exists, so the tour would render a bare dim with no coach at all for
 *   however long the wait takes.
 *
 * - `bacBoo` (Boolean): Whether to show the "Back" button.
 *
 * - `bodEle` (Element): The coach card's body copy.
 *
 * - `catBoo` (Boolean): True if this step's target can be taller than the
 *   viewport itself (e.g. a highlighted region that is most of a mobile
 *   screen's height). The normal reserve-space logic (decResFun) only solves
 *   "does the coach fit adjacent to the target": it pads the target further
 *   down the page to make room for the coach above it, which is exactly
 *   backwards when the target is already tall enough to fill the viewport,
 *   since the padding pushes its own bottom edge past the fold instead of
 *   helping. This skips decResFun entirely and gives briTarFun a precise
 *   initial scroll target (the target starts right below where the coach will
 *   land) instead of the general pad/padBotNum math, which does not reliably
 *   land a too-tall target anywhere useful on the very first frame. The
 *   coach's own ongoing position needs no special case at all beyond that: the
 *   normal below/above placement logic already reacts to the tracked rect
 *   (clamped to the safe viewport area, not the target's full height), so it
 *   naturally sits above the target while most of it is still below the fold,
 *   and flips to sit below it, arrow up, once the user has scrolled far enough
 *   that the target's real bottom edge comes into view with room to spare.
 *
 * - `cirBoo` (Boolean): True if this step teaches the real interface rather
 *   than narrating it: "Next" is disabled (with a hover/tap hint) and the step
 *   only advances when the user clicks the highlighted target itself, the same
 *   click-guard exemption that already lets a target's own click through now
 *   also triggers the primary action (runFun, then advance) instead of a
 *   no-op.
 *
 * - `cliSelStr` (String): An optional override for what counts as "on
 *   target" for the click-guard/cirBoo logic specifically (the spotlight
 *   tracking and scroll-into-view still key off selStr). It defaults to
 *   selStr, and is only needed when a step highlights a bigger box than what
 *   it actually wants clicked, e.g. the whole picker stage plus actions area
 *   with multiple buttons in it, only one of which should count. Without this,
 *   any click landing anywhere inside selStr (a disabled sibling button
 *   included, since a disabled element with pointer-events:none passes its
 *   click through to whatever is underneath, typically the highlighted
 *   container itself) would satisfy cirBoo, which is almost never what a step
 *   author actually wants from a highlight wider than its real target.
 *
 * - `cptSelStr` (String): An optional CSS selector naming element(s) whose
 *   click should reach their own real handler untouched: neither blocked by
 *   the click-guard nor treated as satisfying cirBoo/advCliStr, unlike
 *   cliSelStr (which also counts as the step's own advancing click). For a
 *   real, repeatable action inside a cirBoo step that must stay genuinely
 *   usable without also counting as "the" advancing click, e.g. "Re-Roll"
 *   inside the Pickers tour's Manual Generation step.
 *
 * - `priStr` (String): The primary button's label; "Done" finishes the tour
 *   instead of advancing.
 *
 * - `pulSelStr` (String): Optional; when set, the cirBoo pulse (the
 *   .touSpoDiv--pulse CSS) only plays while this selector currently matches.
 *   Used by a selStr with a fallback alternative (e.g. a button that widens to
 *   its whole surrounding window once clicked, see the Pickers tour's own
 *   Manual Generation step) so the pulse stops the moment there is nothing
 *   left to click, instead of continuing to ping around the now-bigger,
 *   no-longer-actionable highlight. When unset, the pulse matches
 *   curSteObj.cirBoo exactly (always pulses); every other cirBoo step is
 *   unaffected.
 *
 * - `resBoo` (Boolean): Defaults to true (a step whose target is already
 *   rendered and durable qualifies). Set false on a step
 *   whose target only exists because an earlier step's un-persisted side
 *   effect put it there (e.g. a form opened by a previous click): a reload
 *   wipes that side effect, so resuming directly into such a step would
 *   highlight nothing and just trip the not-found watchdog a few seconds
 *   later. The persisted resume checkpoint (see the Resume Persist Effect)
 *   only ever advances to a resBoo step, so a tour with a long non-resBoo tail
 *   still resumes at its last safe step instead of being knocked all the way
 *   back to the intro.
 *
 * - `rhsBoo` (Boolean): True if this step's target lives in a row that scrolls
 *   horizontally (e.g. a tab strip), rather than being reachable through the
 *   normal vertical scroll the rest of briTarFun's own math handles (that
 *   math, and getScrFun, which only ever looks for a vertically-overflowing
 *   ancestor, has no horizontal equivalent, so a target sitting off the
 *   scrollable end of such a row would otherwise never actually come into
 *   view). This is a native scrollIntoView({ inline : 'end' }) run at the
 *   start of each briTarFun call, once the target is found. It is not
 *   currently used by any step (the picker mini-tour's own "Add New Picker"
 *   step used to need this, see buiNewFun's own comment in
 *   onboarding/picker-tours.tsx for why moving that tab to the front of its
 *   strip retired it), but the flag
 *   itself stays generic for the next horizontally-scrolling row a step needs
 *   to reach into.
 *
 * - `runFun` (Function): An optional side effect fired when the primary button
 *   is clicked, before advancing/finishing (e.g. running the real generator).
 *   It is a pure side effect: which step/tab comes next is handled
 *   generically, not by runFun itself.
 *
 * - `selStr` (String): The CSS selector(s) for the element(s) to highlight
 *   (comma-separated fallbacks honored in order: finTarFun tries each in turn
 *   and uses the first that matches anything).
 *
 * - `solBoo` (Boolean): A standalone single-message tip, not a step in a
 *   sequence: this hides the "Step N of N" progress line and the "Skip"/"Back"
 *   row, and stretches the one remaining button (whatever priStr says, e.g.
 *   "Dismiss") to the full width of that row instead of pairing it against
 *   "Skip"/"Back". Its click always finishes the tour outright regardless of
 *   the button's own label, see advSteFun's own comment for why relying on
 *   priStr === 'Done' would not work here. Built for the App Features intro
 *   tip (onboarding/app-features.tsx), but generic: any tour can use a solo
 *   step anywhere in its sequence, not just as a single-step tour.
 *
 * - `stbBoo` (Boolean): The same idea as sttBoo, inverted: true if this step's
 *   target always sits at the very bottom of its page/form (e.g. a footer
 *   button), so landing on it scrolls all the way to the end instead of
 *   nudging. This is more reliable than the pad-based nudge when the
 *   surrounding content just changed shape (a form switching sub-steps) and
 *   the carried-over scroll position no longer means anything.
 *
 * - `sttBoo` (Boolean): True if this step's target starts right at the top of
 *   the page anyway (e.g. a full-list review step), so landing on it scrolls
 *   all the way to 0 instead of just nudging the target into view.
 *
 * - `tabStr` (String): Which app tab this step's target lives on. The tour
 *   switches there automatically when a step opens on a different tab than
 *   the active one: this covers ordinary advancing and a resume (there is no
 *   "previous step" to have navigated there on a resume), plus going back, so
 *   step authors never call selTabFun themselves.
 *
 * - `titStr` (String): The coach card's heading copy.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actIdeStr   - Active Identifier String: The app's own currently
 *                            active tab ID, the same app plumbing every tab
 *                            already gets.
 * @param props.actStoObj   - Action Store Object: The shared app actions
 *                            object, the same app plumbing every tab already
 *                            gets.
 * @param props.onBacTouFun - On Back Tour Function: Optional (claSteNum)
 *                            => void, side effects to run before navigating
 *                            back to a given step (e.g. undoing something a
 *                            later step did). It is called before the step
 *                            actually changes.
 * @param props.onFinTouFun - On Finish Tour Function: Called on genuine
 *                            completion (the primary button on a step whose
 *                            priStr is 'Done', or a solo step's one button),
 *                            after the persisted activeTour checkpoint has
 *                            been cleared, and also for every skip when
 *                            onSkiTouFun is omitted.
 * @param props.onSkiTouFun - On Skip Tour Function: Called for everything else
 *                            the tour can end from: the "Skip" button, a
 *                            target that never resolves (the not-found
 *                            watchdog), or a resumed/advanced step index past
 *                            the end of steObjArr. Optional; omit it to route
 *                            all of these through onFinTouFun instead, for a
 *                            tour with nothing tracking the distinction (e.g.
 *                            the Welcome Tour).
 * @param props.resSteNum   - Resume Step Number: The initial step index. The
 *                            caller decides whether/what to resume (e.g.
 *                            gating on its own intro-modal state); this
 *                            component never reads activeTour itself, only
 *                            writes it going forward.
 * @param props.selTabFun   - Select Tab Function: Switches the app's own
 *                            active tab, the same app plumbing every tab
 *                            already gets.
 * @param props.steObjArr   - Step Object Array: The tour's own steps, each
 *                            shaped as described above.
 * @param props.touIdeStr   - Tour Identifier String: This tour's slot key in
 *                            state.onboarding.activeTour, e.g. 'welcome'; it
 *                            labels the tour for persistence.
 *
 * @returns The tour's own dim/spotlight/coach overlay, portaled onto
 *          document.body.
 *
 * @example
 * ```tsx
 * GuiTouCom({ actIdeStr, actStoObj, onBacTouFun, onFinTouFun, ... })
 * // => <GuiTouCom />
 * ```
 *
*/

function GuiTouCom ( { actIdeStr, actStoObj, onBacTouFun, onFinTouFun, onSkiTouFun, resSteNum, selTabFun, steObjArr, touIdeStr } : GtcProTyp ) : React.ReactPortal | null {


	// #region State, Refs And Coach Height Tracking

	const { draActBoo }               = useEmlTouFun();                                                                                    // What: Drag Active Boolean. Why: The coach card can sit right over whatever is being dragged, so a reorder gesture's flag on the bus hides it. How: This reads the shared bus's own draActBoo field; only the coach hides while it is true, and the spotlight keeps its border but drops its dimming shadow (data-spot-drag-active), so the page underneath stays visible to drop onto.
	const [ curSteNum, setCurSteNum ] = React.useState( resSteNum || 0 );                                                                  // What: Current Step Number And Setter. Why: This is the tour's own live position in `steObjArr`. How: This starts at resSteNum (or 0), then only setCurSteNum ever advances/rewinds it.
	const [ curRecObj, setCurRecObj ] = React.useState< { height : number, left : number, top : number, width : number } | null >( null ); // What: Current Rect Object And Setter. Why: The render function needs the current step's own clamped highlight rect to position the spotlight and coach. How: This starts null (nothing to show yet) and is written by the position-tracking effect below.
	const [ resTopNum, setResTopNum ] = React.useState( 0 );                                                                               // What: Reserve Top Number And Setter. Why: Extra top-space (px) reserved above the Today list when the current step's highlight is too tall for the coach to fit above or below it. How: This is published on the bus (see the effect below) so the active tab can push its content down by this amount instead of the coach card overlaying part of what is highlighted; it is driven by rect/viewport math rather than any specific step.
	const [ coaHeiNum, setCoaHeiNum ] = React.useState( COA_HEI_NUM );                                                                     // What: Coach Height Number And Setter. Why: COA_HEI_NUM is only a rough estimate; a step with longer body text renders taller than it, and using the stale estimate for the "place above" branch made a long step's coach overlap the top of its own target instead of sitting flush above it. How: This starts at the rough estimate and is corrected once the real coach has been measured by the layout effect below.

	const spoEleRef = React.useRef< HTMLDivElement | null >( null ); // What: Spotlight Element Reference. Why: The spotlight is positioned imperatively every frame (no React lag) rather than through React state alone. How: This is attached to the rendered touSpoDiv div below.
	const meaCoaRef = React.useRef< HTMLDivElement | null >( null ); // What: Measure Coach Reference. Why: A hidden, off-screen coach clone needs a handle so its real rendered height can be measured. How: This is attached to the hidden measurer JSX below.
	const reaCoaRef = React.useRef< HTMLDivElement | null >( null ); // What: Real Coach Reference. Why: The real, visible coach is also positioned imperatively every frame, same as the spotlight. How: This is attached to the rendered .coaCarDiv div below and written to by plaTarFun.
	const coaHeiRef = React.useRef( coaHeiNum );                     // What: Coach Height Reference. Why: The position-tracking effect below reads this ref rather than coaHeiNum directly, since that effect's own deps are [curSelStr, curSteNum]: whenever React re-renders without those changing (exactly what happens right after the layout effect below corrects coaHeiNum for a step whose coach differs in height from the one before it), React reuses that effect's original closure rather than the fresher one, permanently freezing whatever coaHeiNum was still stale at that render. How: This is written to on every render, so decResFun always reads the latest measured height regardless of which closure is still live; most visible navigating "Back" into a step whose coach is taller than the one it is coming from.


	coaHeiRef.current = coaHeiNum; // What: Coach Height Reference Sync. Why: This must happen on every render, not just inside an effect, so the very next synchronous read (even before any effect runs) already sees the latest value. How: This assigns coaHeiNum straight into coaHeiRef.current.



	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: The hidden coach clone's height can change on any render, not only when coaHeiNum does, so this measures after every render. How: It only sets state when the measured height differs, so a matching render stops the chain.
	React.useLayoutEffect( () => { // What: Coach Measure Effect. Why: The hidden measurer's real rendered height is only known after paint, and only needs feeding back into state when it actually changed. How: This runs after every render (no deps) but only calls setCoaHeiNum when the measured height differs, so it settles instead of looping.


		const meaHeiNum = meaCoaRef.current && meaCoaRef.current.offsetHeight; // What: Measured Height Number. Why: The hidden clone's own offsetHeight is the real, current height for whatever step is now showing. How: This reads meaCoaRef.current's own offsetHeight, or a falsy value when the ref is not yet attached.


		if ( meaHeiNum && meaHeiNum !== coaHeiNum ) setCoaHeiNum( meaHeiNum ); // What: Coach Height Commit. Why: Only a genuine change should trigger another render. How: This calls setCoaHeiNum only when meaHeiNum is truthy and differs from the current coaHeiNum.


	} );

	// #endregion State, Refs And Coach Height Tracking



	// #region Bus And Resume Publishing Effects

	React.useEffect( () => { // What: Bus Phase Effect. Why: Other tabs read bus.touPhaStr === 'tour' to know a guided tour of some kind is active, without caring which one (e.g. the Today tab's empty states stay hidden while it is). How: This is published for the duration this component is mounted and cleared back to 'off' on unmount, however that happens.


		emlTouObj.set( { touPhaStr : 'tour' } ); // What: Phase Publish. Why: Other modules gating on "is any tour running" need this flipped on the instant this component mounts. How: This writes touPhaStr : 'tour' onto the shared bus.



		return () => { emlTouObj.set( { resTopNum : 0, touPhaStr : 'off' } ); }; // What: Phase Cleanup Return. Why: resTopNum is republished whenever it changes while mounted (see the effect below), but nothing else clears it on unmount, so the last step's value would otherwise linger on the bus, padding Today's list even after the tour is over. How: This resets both touPhaStr and resTopNum back to their off/idle values.


	}, [] ); // What: Effect Dependency Array. Why: This mount/unmount publish should only ever run once for this component's own lifetime. How: An empty array means there is no dependency that could ever change to trigger a re-run.



	React.useEffect( () => { emlTouObj.set( { touSteNum : curSteNum } ); }, [ curSteNum ] ); // What: Step Publish Effect. Why: Other modules read bus.touSteNum to gate behavior on a specific step index (e.g. the Data tab's disabled-control gates). How: This republishes the touSteNum field whenever curSteNum changes. // What: Effect Dependency Array. Why: This must re-run whenever curSteNum itself changes. How: curSteNum is the exact value being published.
	React.useEffect( () => { emlTouObj.set( { touIdeStr : touIdeStr } ); }, [ touIdeStr ] ); // What: Tour Identifier Publish Effect. Why: This lets a consumer that acts only during one tour's specific step tell tours apart, e.g. the Pickers page tour's "Add New Picker" button gate. How: This is never cleared on unmount, like `touSteNum` itself, since touPhaStr, which is cleared, tells a reader whether any tour is up. // What: Effect Dependency Array. Why: This must re-run whenever the touIdeStr prop itself changes. How: touIdeStr is the exact value being published.
	React.useEffect( () => { emlTouObj.set( { resTopNum : resTopNum } ); }, [ resTopNum ] ); // What: Reserve Top Publish Effect. Why: This is published on the bus so the active tab (which owns the actual scrollable content) can apply it, since this component only overlays the page and does not own that layout. How: resTopNum itself is set by the position-tracking effect below, decided once per step rather than continuously, see the comment on decResFun there for why. // What: Effect Dependency Array. Why: This must re-run whenever resTopNum itself changes. How: resTopNum is the exact value being published.



	React.useEffect( () => { // What: Resume Persist Effect. Why: A reload should be able to resume this tour from wherever it left off; this effect writes the checkpoint that resSteNum later restores, and expects a single mounted tour. How: This only actually persists a step marked resBoo (default true, see that field's own doc comment above), so a reload always resumes at the latest safe step rather than a step whose target only exists because of an earlier, un-persisted side effect.


		if ( steObjArr[ curSteNum ] && steObjArr[ curSteNum ].resBoo === false ) return; // What: Non-Resumable Guard. Why: Landing on a non-resBoo step, forward or back, must leave the last persisted checkpoint alone. How: This bails out before writing anything whenever the current step explicitly opts out.



		actStoObj.setOnbFun( { activeTour : { id : touIdeStr, step : curSteNum } } ); // What: Checkpoint Write. Why: This is the actual persisted resume checkpoint a future mount reads back as resSteNum. How: This writes the tour's own ID alongside the literal step field, both required by the shared activeTour shape.


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: A checkpoint should be written only when the step moves, while a caller can rebuild steObjArr every render. How: The step array, actStoObj, and touIdeStr are read from the render where the step changed.
	}, [ curSteNum ] ); // What: Effect Dependency Array. Why: A new checkpoint only needs writing when the step index itself has actually moved. How: curSteNum is the value gating whether this step should be persisted at all.

	// #endregion Bus And Resume Publishing Effects



	React.useEffect( () => { // What: Touring Body Attribute Effect. Why: While a tour runs, the scrollable content needs padding so bottom-anchored targets can scroll clear of the floating tab bar. How: This sets a body attribute on mount and removes it on unmount.


		document.body.setAttribute( 'data-tour-active', '' ); // What: Tour Active Attribute Set. Why: The global stylesheet sets the tabs' bottom padding property under this attribute. How: This adds the presence-only data-tour-active attribute to document.body.



		return () => document.body.removeAttribute( 'data-tour-active' ); // What: Tour Active Cleanup Return. Why: The padding must not linger once the tour is over, however it ends. How: This returns a cleanup that removes the same attribute.


	}, [] ); // What: Effect Dependency Array. Why: This attribute should only ever be set once for this component's own mounted lifetime. How: An empty array means there is no dependency that could ever change to trigger a re-run.



	// #region Current Step Sync

	const curSteObj = steObjArr[ curSteNum ] || null; // What: Current Step Object. Why: A resumed step index that no longer exists (e.g. a stale activeTour left over from before this tour's step count changed) must read as null rather than throw, and the position-tracking effect below bails out to skiTouFun the moment it sees a falsy value here. How: This reads steObjArr at curSteNum, falling back to null.


	React.useEffect( () => { // What: Tab Sync Effect. Why: Whichever tab a step's target lives on is load-bearing for a resume (there is no previous step to have navigated there) and, since steps never call selTabFun themselves, this is the only thing that switches to a step's tab, forward, back, or resuming alike. How: This switches to the step's own tabStr when a new step opens on a different tab than the active one.


		if ( curSteObj && curSteObj.tabStr && actIdeStr !== curSteObj.tabStr ) selTabFun( curSteObj.tabStr ); // What: Tab Switch. Why: The step's own target may live on a different tab than whatever is currently active. How: This only calls selTabFun when the current step names a tab and it does not already match.


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: The tour should switch tabs only when a new step needs it, never pull the user back whenever they change tabs themselves. How: The active tab, the step, and selTabFun are read from the render where the step changed.
	}, [ curSteNum ] ); // What: Effect Dependency Array. Why: This should re-check whenever the step index moves, since a different step can name a different tab. How: curSteNum is what curSteObj itself is derived from.



	React.useEffect( () => { // What: Rail Open Publish Effect. Why: On tabPlacement 'side', the rail collapses to an off-canvas drawer on small screens (App owns the actual open/close state via its own subscription to this same field), and a step targeting a nav button would otherwise never find it there. How: This publishes wanRaiBoo on the tour bus, true whenever the step's selector targets a nav tab.


		emlTouObj.set( { wanRaiBoo : !!( curSteObj && curSteObj.selStr.includes( '[data-tab-button-key=' ) ) } ); // What: Rail Open Publish. Why: This is published unconditionally, not just when opening, so it also closes the drawer again once the tour moves to a step that does not need it, rather than leaving it open to cover a content target. How: This is a no-op at desktop widths, where the rail is never collapsed to begin with, and is keyed off the selector string itself (not resolved elements), since resolving would need the rail already open, which is exactly what this is for.


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: The rail state should be republished only when the step moves, while curSteObj gets a new identity whenever the caller rebuilds its step array. How: The step is read from the render where the step changed.
	}, [ curSteNum ] ); // What: Effect Dependency Array. Why: This should republish whenever the step index moves, since a different step's own selector decides the answer. How: curSteNum is what curSteObj itself is derived from.

	// #endregion Current Step Sync



	// #region Step And Action Refs

	const curSteRef = React.useRef( curSteObj ); // What: Current Step Reference. Why: Blocking an off-target click during a tour needs a listener that only needs to exist for as long as this component is mounted, without re-attaching per step. How: This is read fresh on every click rather than closed over stale, since curSteObj is re-evaluated fresh on every render.


	curSteRef.current = curSteObj; // What: Current Step Reference Sync. Why: The click-guard effect below reads this ref on every real click, so it must always reflect the latest render's curSteObj, not a stale closure. How: This assigns curSteObj into curSteRef.current on every render.



	const steNumRef = React.useRef( curSteNum ); // What: Step Number Reference. Why: This mirrors curSteRef, but for the raw step number rather than the step object, used by priActFun's own advSelStr poll below, which needs to notice a step change made for some other reason ("Back", "Skip") while it was still waiting. How: curSteObj itself is not reliable for that same check, since steps are rebuilt as fresh objects on every render, so curSteRef.current would read as "changed" on the very next unrelated re-render even when the step index never actually moved.


	steNumRef.current = curSteNum; // What: Step Number Reference Sync. Why: This must always reflect the latest render's curSteNum. How: This assigns curSteNum into steNumRef.current on every render.



	const mouStaRef = React.useRef( true ); // What: Mounted State Reference. Why: This lets the advSelStr poll (and anything else scheduling a callback beyond this render's own lifetime) notice this component has actually unmounted and stop, rather than firing a state update into the void. How: This starts true and is flipped false by the unmount effect right below.


	React.useEffect( () => () => { mouStaRef.current = false; }, [] ); // What: Mounted State Cleanup Effect. Why: The flip must happen exactly once, on this component's own real unmount. How: This returns a cleanup closure with no dependency that could ever re-run it early.



	const priActRef = React.useRef( () => {} ); // What: Primary Action Reference. Why: This follows the same lazy-ref pattern as curSteRef: priActFun below closes over curSteNum, curSteObj, and finTouFun, which change as the tour advances or rerenders, but the click-guard effect below is only ever set up once. How: This starts as a no-op and is overwritten with the latest priActFun on every render.
	const supGuaRef = React.useRef( false );    // What: Suppress Guard Reference. Why: This lets the synthetic clicks a step's runFun or the caller's onBacTouFun, onSkiTouFun, or onFinTouFun make click through the guard below, e.g. a picker mini-tour's onBacTouFun simulating a click on the create-form's own "Details" step tab to undo a later step's "Add Items" click. How: That synthetic click is not the step's own target (curSteRef still points at the step being left, since onBacTouFun runs before the step index actually changes), so without this the guard would block onBacTouFun from doing anything at all; the exact clicks meant to fix the page up before navigating back are the ones most likely to look like "not the current target" to it.

	// #endregion Step And Action Refs



	// #region Click Guard Machinery

	// #region tarHitFun

	/**
	 * tarHitFun = Target Hit Function
	 *
	 * @summary
	 * Reports whether a node sits inside any element a step selector currently
	 * matches, resolved through finTarFun, so its fallbacks and hidden-element
	 * filtering apply. The guards below use it to tell an event on a step's
	 * own target from one anywhere else.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param selLisStr - Selector List String: The step selector to match.
	 * @param tarNodObj - Target Node Object: The node an event landed on.
	 *
	 * @returns True when a matched element contains tarNodObj.
	 *
	 * @example
	 * ```ts
	 * tarHitFun(livSteObj.selStr, cliEveObj.target as Node) // => true
	 * ```
	 *
	*/

	const tarHitFun = ( selLisStr : string, tarNodObj : Node ) => finTarFun( selLisStr ).some( ( curIteEle ) => curIteEle.contains( tarNodObj ) ); // What: Target Hit Function. Why: The click and focus guards each ask whether an event landed on a step's own target. How: This checks every element finTarFun matches for one containing tarNodObj.

	// #endregion tarHitFun



	// #region isaPasFun

	/**
	 * isaPasFun = Is-A Pass-Through Function
	 *
	 * @summary
	 * Reports whether a click lands on the skip link, or on one of the current
	 * step's own cptSelStr elements. A pass-through click reaches its own
	 * real handler untouched: the click-guard neither blocks it nor treats it
	 * as the step's advancing click, unlike cliSelStr. Built for App
	 * Features' own manual-pick tour, where "Re-Roll" must stay genuinely
	 * usable without also counting as the step's own click.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param cliEveObj - Click Event Object: The mousedown or click event
	 *                    being guarded.
	 *
	 * @returns True when the event's target sits inside the skip link, or when
	 *          the live step names a cptSelStr and one of its elements
	 *          contains the event's own target.
	 *
	 * @example
	 * ```ts
	 * isaPasFun(cliEveObj) // => false
	 * ```
	 *
	*/

	const isaPasFun = ( cliEveObj : MouseEvent ) => { // What: Is-A Pass-Through Function. Why: A step's optional cptSelStr names element(s) that should reach their own real click handler normally, unlike cliSelStr (which also satisfies cirBoo and advances the tour): a pass-through click does neither, it is neither blocked nor treated as "the" action. How: This returns true for a click inside the skip link, otherwise it checks whether cliEveObj's own target sits inside any element matched by the current step's own cptSelStr; built for App Features' own manual-pick tour, where "Re-Roll" needs to stay genuinely usable (a real re-roll, its own animation) without also counting as the step's advancing click the way clicking "Send to Today" does.


		const livSteObj = curSteRef.current; // What: Live Step Object. Why: The freshest step object must be read off the ref, not a stale render closure. How: This reads curSteRef.current directly.



		if ( ( cliEveObj.target as Element ).closest( '[data-element-name-hook~="skiLinAnc"]' ) ) return true; // What: Skip Link Pass-Through Guard. Why: The skip link has to keep working during a tour, for a keyboard user's Enter as much as a click, and its own handler only moves focus to the main area, which can't desync the tour. How: This returns true whenever the event's own target sits inside the skip link, so the guards leave it alone. // What: Type Assertion Note. Why: A click always involves an element in the page, while the event types its target as any EventTarget. How: The as Element lets it be read as one.



		return !!( livSteObj && livSteObj.cptSelStr && tarHitFun( livSteObj.cptSelStr, cliEveObj.target as Node ) ); // What: Pass-Through Check Return. Why: The caller needs a plain boolean answer. How: This checks that a live step exists, that it names a cptSelStr, and that one of its matched elements contains the event's own target. // What: Type Assertion Note. Why: A click always involves a node in the page, while the event types its target as any EventTarget. How: The as Node lets it be read as one.


	};

	// #endregion isaPasFun



	const tarSelFun = ( curSteObj : TouSteTyp ) => curSteObj.cliSelStr || curSteObj.selStr; // What: Target Selector Function. Why: The three guard listeners must agree on what counts as on target. How: This returns cliSelStr when the step names one, otherwise selStr.



	// #region isaOffFun

	/**
	 * isaOffFun = Is-An Off Function
	 *
	 * @summary
	 * Reports whether a mousedown or click lands off the current step's own
	 * target, the check both of those guard listeners share. A click is never
	 * off-target while the guard is suppressed for a caller's own synthetic
	 * clicks, when it lands inside the coach card, or when it is a
	 * pass-through click (see isaPasFun); otherwise it is off-target unless it
	 * lands inside an element the step's own cliSelStr (or selStr) matches.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param cliEveObj - Click Event Object: The mousedown or click event
	 *                    being guarded.
	 *
	 * @returns True when the event should be blocked as off-target.
	 *
	 * @example
	 * ```ts
	 * isaOffFun(cliEveObj) // => true
	 * ```
	 *
	*/

	const isaOffFun = ( cliEveObj : MouseEvent ) => { // What: Is-An Off Function. Why: This is the off-target check shared by both the mousedown and click capture listeners below. How: This exempts the suppressed state, a click inside the coach card itself, and a pass-through click, then checks the current step's own cliSelStr (or selStr) for everything else.


		if ( supGuaRef.current ) return false; // What: Suppression Guard. Why: A caller-driven synthetic click must never itself be read as off-target. How: This returns false immediately whenever supGuaRef.current is true.



		if ( isaCoaFun( cliEveObj.target ) ) return false; // What: Coach Exemption Guard. Why: A click anywhere inside the coach card ("Skip"/"Back"/"Next", or just its own body text) is always legitimate. How: This returns false whenever isaCoaFun finds the event's own target inside the coach card.



		if ( isaPasFun( cliEveObj ) ) return false; // What: Pass-Through Exemption Guard. Why: A pass-through click is neither blocked nor treated as the step's own action. How: This defers to isaPasFun's own check.



		const livSteObj = curSteRef.current; // What: Live Step Object. Why: The freshest step object must be read off the ref, not a stale render closure. How: This reads curSteRef.current directly.



		return !( livSteObj && tarHitFun( tarSelFun( livSteObj ), cliEveObj.target as Node ) ); // What: Off-Target Check Return. Why: The caller needs a plain boolean answer. How: This is true whenever there is no live step, or the event's own target does not sit inside any element the step's own cliSelStr/selStr currently matches. // What: Type Assertion Note. Why: A click always involves a node in the page, while the event types its target as any EventTarget. How: The as Node lets it be read as one.


	};

	// #endregion isaOffFun



	React.useEffect( () => { // What: Click Guard Setup Effect. Why: Every click during a tour must be blocked except the coach card, the skip link, a pass-through element, or the step's highlighted targets, otherwise the user could click straight through the dim to whatever is actually underneath (delete a picker, jump to an unrelated tab, etc.) and desync the tour from the real app state. How: This attaches 3 capture-phase document listeners once for this component's own mounted lifetime and tears them down on unmount.


		// #region Guard Handlers

		const dowGuaFun = ( dowEveObj : MouseEvent ) => { // What: Down Guard Function. Why: A focused input blurs when mousedown lands elsewhere, and that blur can run app handlers (e.g. GroHeaCom committing a rename) that remove the step's target. How: This calls preventDefault on mousedown, which keeps the browser from moving focus, and stopPropagation, for the same off-target elements the click guard blocks, so an in-progress edit stays open until the user interacts with the step's own target.


			if ( !isaOffFun( dowEveObj ) ) return; // What: On-Target Guard. Why: A click landing on the legitimate target/coach must never be interfered with. How: This bails out whenever isaOffFun reports false.



			dowEveObj.preventDefault(); // What: Default Prevention. Why: This is what actually stops the browser's own focus transfer. How: This calls preventDefault on the mousedown event.

			dowEveObj.stopPropagation(); // What: Propagation Stop. Why: The mousedown itself must also be kept from reaching whatever it landed on. How: This calls stopPropagation on the mousedown event.


		};



		const cliGuaFun = ( cliEveObj : MouseEvent ) => { // What: Click Guard Function. Why: This is the real click-guard: it lets advCliStr/cliSelStr/cirBoo clicks through to trigger the tour's own advance, lets a pass-through click through untouched, and blocks everything else. How: This lets coach card, advCliStr, and target clicks through in turn, and prevents and stops any other click that isn't a pass-through.


			// #region Early Exemptions

			if ( supGuaRef.current ) return; // What: Suppression Guard. Why: A caller-driven synthetic click must never be intercepted by this guard at all. How: This returns immediately whenever supGuaRef.current is true.



			const livSteObj = curSteRef.current; // What: Live Step Object. Why: The freshest step object must be read off the ref, not a stale render closure. How: This reads curSteRef.current directly.



			if ( isaCoaFun( cliEveObj.target ) ) return; // What: Coach Exemption Guard. Why: A click anywhere inside the coach card is always legitimate and needs no further handling here. How: This returns whenever isaCoaFun finds the event's own target inside the coach card.

			// #endregion Early Exemptions



			// #region Target Click Checks

			if ( livSteObj && livSteObj.advCliStr && tarHitFun( livSteObj.advCliStr, cliEveObj.target as Node ) ) { // What: Advance-On Check. Why: See advCliStr's own doc comment in GuiTouCom's own JSDoc above, an optional real-action shortcut, not a cirBoo step ("Next" keeps working normally too): the real target's click just also counts as clicking "Next". How: This runs the primary action when the click lands inside an advCliStr match, then returns. // What: Type Assertion Note. Why: A click always involves a node in the page, while the event types its target as any EventTarget. How: The as Node lets it be read as one.


				priActRef.current(); // What: Primary Action Trigger. Why: An advCliStr click must run the exact same priActFun logic a real "Next" click would. How: This calls the latest priActFun via its own ref.



				return; // What: Advance-On Early Return. Why: Nothing else in this handler applies once advCliStr has already fired. How: This exits before the cliSelStr/cirBoo branch below.


			}



			if ( livSteObj && tarHitFun( tarSelFun( livSteObj ), cliEveObj.target as Node ) ) { // What: Target Click Check. Why: A cirBoo step's target click is its primary action, since the "Next" button is disabled, so this is the only way forward. How: This runs the primary action for a cirBoo step, then returns so the target click itself goes through. // What: Type Assertion Note. Why: A click always involves a node in the page, while the event types its target as any EventTarget. How: The as Node lets it be read as one.


				if ( livSteObj.cirBoo ) priActRef.current(); // What: Require-Click Trigger. Why: Only a cirBoo step treats its own target click as the advancing action. How: This calls the latest priActFun only when the live step actually requires it.



				return; // What: Target Click Early Return. Why: A non-cirBoo step's own target click needs no further handling here, it is real UI reacting to itself. How: This exits before the pass-through/block logic below.


			}



			if ( isaPasFun( cliEveObj ) ) return; // What: Pass-Through Exemption Guard. Why: See isaPasFun's own comment above, this reaches its real handler untouched, neither blocked nor treated as this step's own click. How: This returns whenever isaPasFun reports true.

			// #endregion Target Click Checks



			// #region Click Blocking

			cliEveObj.preventDefault(); // What: Default Prevention. Why: An off-target click must never be allowed to do whatever it would normally do underneath the dim. How: This calls preventDefault on the click event.

			cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The click must also be kept from bubbling to any other listener on the page. How: This calls stopPropagation on the click event.

			// #endregion Click Blocking


		};



		const focGuaFun = ( focEveObj : FocusEvent ) => { // What: Focusout Guard Function. Why: The mousedown guard above only covers focus loss caused by a press elsewhere on the page; the target can also lose focus with no press behind it, and React then calls the target's own onBlur, e.g. GroHeaCom's own cmtEdiFun, which closes the rename input and makes the step's target vanish. How: This stops propagation of the native 'focusout' in capture phase at the document, above React's delegated onBlur listener at the root, so the target's own onBlur never runs. A focus move into the coach (focEveObj.relatedTarget), e.g. Tab-ing to the "Next"/"Done" button, is exempt, since it is a deliberate way to leave the target, the same as a click on the coach is under isaOffFun's own coaCarDiv hook exemption.


			// #region Early Exemptions

			if ( supGuaRef.current ) return; // What: Suppression Guard. Why: A caller-driven synthetic focus change must never be intercepted here. How: This returns immediately whenever supGuaRef.current is true.



			const livSteObj = curSteRef.current; // What: Live Step Object. Why: The freshest step object must be read off the ref, not a stale render closure. How: This reads curSteRef.current directly.


			if ( !livSteObj ) return; // What: No Step Guard. Why: There is nothing to protect once there is no live step at all. How: This returns whenever livSteObj is falsy.

			// #endregion Early Exemptions



			// #region Target Checks

			if ( focEveObj.relatedTarget && isaCoaFun( focEveObj.relatedTarget ) ) return; // What: Coach Move Exemption. Why: A focus move into the coach card is a legitimate, deliberate way to leave the target. How: This returns whenever isaCoaFun finds the event's own relatedTarget inside the coach card.



			if ( !tarHitFun( tarSelFun( livSteObj ), focEveObj.target as Node ) ) return; // What: On-Target Guard. Why: Only a focus loss from the current step's own target needs protecting. How: This returns whenever the event's own target does not sit inside any element the step's own cliSelStr/selStr currently matches. // What: Type Assertion Note. Why: A focus move always involves a node in the page, while the event types its target as any EventTarget. How: The as Node lets it be read as one.

			// #endregion Target Checks



			focEveObj.stopPropagation(); // What: Propagation Stop. Why: This is what actually keeps React's own delegated onBlur listener from ever seeing this event. How: This calls stopPropagation on the focusout event.


		};

		// #endregion Guard Handlers



		// #region Listener Registration

		document.addEventListener( 'mousedown', dowGuaFun, true ); // What: Mousedown Listener Add. Why: The guard needs to see every mousedown before the browser's own default focus-transfer runs. How: This adds dowGuaFun in capture phase at the document.
		document.addEventListener( 'click', cliGuaFun, true );     // What: Click Listener Add. Why: The guard needs to see every click before it reaches whatever it landed on. How: This adds cliGuaFun in capture phase at the document.
		document.addEventListener( 'focusout', focGuaFun, true );  // What: Focusout Listener Add. Why: The guard needs to see every focus loss before React's own delegated onBlur listener does. How: This adds focGuaFun in capture phase at the document.

		// #endregion Listener Registration



		return () => { // What: Listener Cleanup Return. Why: All 3 listeners must be torn down together once this component unmounts. How: This removes each of the 3 listeners added above, matching their own capture-phase flag.


			document.removeEventListener( 'mousedown', dowGuaFun, true ); // What: Mousedown Listener Remove. Why: This specific listener must stop firing once this component unmounts. How: This removes dowGuaFun in capture phase.
			document.removeEventListener( 'click', cliGuaFun, true );     // What: Click Listener Remove. Why: This specific listener must stop firing once this component unmounts. How: This removes cliGuaFun in capture phase.
			document.removeEventListener( 'focusout', focGuaFun, true );  // What: Focusout Listener Remove. Why: This specific listener must stop firing once this component unmounts. How: This removes focGuaFun in capture phase.


		};


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: The three document listeners are registered once, and tarHitFun, isaOffFun, and isaPasFun read only refs, one another, and the imported finTarFun, so the mount-time copies stay current. How: Listing the three would re-register every listener on every render.
	}, [] ); // What: Effect Dependency Array. Why: This listener setup should only ever run once for this component's own mounted lifetime; every closure inside reads live state via refs instead of depending on it directly. How: An empty array means there is no dependency that could ever change to trigger a re-run.

	// #endregion Click Guard Machinery



	// #region supRunFun

	/**
	 * supRunFun = Suppressed Run Function
	 *
	 * @summary
	 * Runs a callback with the click-guard suppressed, so the synthetic
	 * clicks the callback makes aren't blocked as off-target. The guard is
	 * back on once the callback returns.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param runCalFun - Run Callback Function: The callback to run while the
	 *                    guard is suppressed.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * supRunFun(runCalFun) // => void
	 * ```
	 *
	*/

	const supRunFun = ( runCalFun : () => void ) => { // What: Suppressed Run Function. Why: The guard would otherwise block a caller-driven synthetic click, since curSteRef still points at the current step. How: This flips supGuaRef on, calls runCalFun, and flips it back off.


		supGuaRef.current = true; // What: Guard Suppression. Why: runCalFun's own synthetic clicks must not be blocked by the guard, see supGuaRef's own comment above. How: This flips supGuaRef.current on.


		runCalFun(); // What: Suppressed Callback. Why: The caller's work runs while the guard is off. How: This calls runCalFun with no arguments.


		supGuaRef.current = false; // What: Guard Suppression Release. Why: The suppression must only cover the callback's own synthetic clicks, not any real click made afterward. How: This flips supGuaRef.current back off.


	};

	// #endregion supRunFun



	// #region Tour Completion Actions

	// #region finTouFun

	/**
	 * finTouFun = Finish Tour Function
	 *
	 * @summary
	 * Ends the tour as a genuine completion: the primary button on a step
	 * whose priStr is 'Done', or the one button of a solo step. It clears the
	 * persisted activeTour checkpoint, calls the caller's own onFinTouFun,
	 * then lands back on a pristine, top-scrolled Today and hands focus on
	 * through lanEndFun, so a caller's last step never needs to also be sttBoo
	 * just to stick the landing.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * finTouFun() // => void
	 * ```
	 *
	*/

	const finTouFun = React.useCallback( () => { // What: Finish Tour Function. Why: This is genuine completion only, the primary button on a step whose `priStr` is 'Done'. How: This clears activeTour, calls the caller's own onFinTouFun, then lands back on a pristine, scrolled-to-top Today the same way skiTouFun below does, so a caller's last step does not need to remember to also be sttBoo just to stick the landing.


		actStoObj.setOnbFun( { activeTour : null } ); // What: Active Tour Clear. Why: A finished tour must not still look resBoo to a future mount. How: This overwrites the persisted checkpoint with null.

		onFinTouFun(); // What: Finish Callback. Why: The caller needs its own completion hook to fire before this component tears itself down. How: This calls the onFinTouFun prop with no arguments.

		lanEndFun( actIdeStr, selTabFun ); // What: Land End Call. Why: A finished tour should always end on a pristine Today, and the pressed "Done" goes away with the card. How: This calls lanEndFun.


	}, [ actIdeStr, actStoObj, onFinTouFun, selTabFun ] ); // What: Callback Dependency Array. Why: This callback must re-close over a fresh onFinTouFun whenever the prop itself changes, and over fresh actIdeStr/selTabFun so the landing logic always targets the current tab state. How: actStoObj clears the checkpoint and never changes identity, onFinTouFun is the completion hook being called, actIdeStr is read to decide whether a tab switch is needed, and selTabFun is the function that performs it.

	// #endregion finTouFun



	// #region skiTouFun

	/**
	 * skiTouFun = Skip Tour Function
	 *
	 * @summary
	 * Ends the tour as anything other than a genuine completion: the "Skip"
	 * button, the not-found watchdog, or a step index past the end of
	 * steObjArr. It clears the persisted activeTour checkpoint, calls the
	 * caller's own onSkiTouFun (or onFinTouFun when onSkiTouFun was omitted)
	 * with the click-guard suppressed so that callback's own synthetic clicks
	 * go through, then lands back on a pristine Today and hands focus on
	 * through lanEndFun.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * skiTouFun() // => void
	 * ```
	 *
	*/

	const skiTouFun = () => { // What: Skip Tour Function. Why: Everything that is not genuine completion (the "Skip" button, but also the not-found watchdog and a resumed/advanced step index past the end of `steObjArr`) funnels through here instead of onFinTouFun, since none of these mean the tour's content was actually finished. How: This clears activeTour, calls the caller's own onSkiTouFun (or onFinTouFun when onSkiTouFun was omitted), then lands back on a pristine Today.


		actStoObj.setOnbFun( { activeTour : null } ); // What: Active Tour Clear. Why: A skipped tour must not still look resBoo to a future mount. How: This overwrites the persisted checkpoint with null.


		supRunFun( () => ( onSkiTouFun || onFinTouFun )() ); // What: Skip Or Finish Callback. Why: onSkiTouFun is optional; a caller that does not need the distinction (e.g. a tour with nothing to clean up on a "Skip") can omit it and everything still funnels through onFinTouFun. A caller's own onSkiTouFun can drive real synthetic clicks to undo in-progress state (e.g. clicking Edit Mode's real "Cancel" button), so it runs with the click-guard suppressed. How: This calls whichever of the two is actually present through supRunFun.


		lanEndFun( actIdeStr, selTabFun ); // What: Land End Call. Why: A skipped tour should always end on a pristine Today too, and the pressed "Skip" goes away with the card. How: This calls lanEndFun.


	};

	// #endregion skiTouFun

	// #endregion Tour Completion Actions



	// #region Step Navigation Actions

	const navSteFun = ( tarSteNum : number ) => setCurSteNum( tarSteNum ); // What: Navigate Step Function. Why: Every place that moves the tour to a specific step index should funnel through one named function rather than calling setCurSteNum directly. How: This just forwards tarSteNum straight into setCurSteNum.



	// #region bacSteFun

	/**
	 * bacSteFun = Back Step Function
	 *
	 * @summary
	 * The "Back" button's handler. It moves the tour one step back, never
	 * below the first step, and before the step index changes it calls the
	 * caller's own onBacTouFun (when given) with the destination step, with
	 * the click-guard suppressed so that callback's own synthetic clicks go
	 * through.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * bacSteFun() // => void
	 * ```
	 *
	*/

	const bacSteFun = () => { // What: Back Step Function. Why: "Back" reverses navigation so the previous target exists again. How: Any tour-specific side effects (undoing something a later step did) are the caller's job via onBacTouFun, called with the destination step before it actually changes, with the click-guard suppressed for its duration, see supGuaRef's own comment for why.


		const claSteNum = Math.max( 0, curSteNum - 1 ); // What: Clamp Step Number. Why: "Back" can never go below the first step. How: This clamps curSteNum - 1 to a floor of 0.


		if ( onBacTouFun ) { // What: On-Go-Back Guard. Why: Not every caller supplies undo side effects. How: This only runs the suppressed onBacTouFun call when the prop is actually present.


			supRunFun( () => onBacTouFun( claSteNum ) ); // What: On-Go-Back Callback. Why: The caller's own undo side effects must run before the step index actually changes, and their synthetic clicks must not be blocked by the click-guard. How: This calls onBacTouFun with the destination step number through supRunFun.


		}



		navSteFun( claSteNum ); // What: Step Navigation. Why: The actual step change must happen after onBacTouFun's own side effects have already run. How: This calls navSteFun with the computed destination step number.


	};

	// #endregion bacSteFun



	// #region priActFun

	/**
	 * priActFun = Primary Action Function
	 *
	 * @summary
	 * Runs the current step's primary action: the "Next"/"Done" button, a
	 * cirBoo step's target click, or an advCliStr click. The step's own runFun
	 * side effect runs first, synchronously and with the click-guard
	 * suppressed, then the tour either finishes or advances through advSteFun.
	 *
	 * How it advances depends on the step: a cirBoo step with advSelStr polls
	 * every frame until that selector matches, one with advDelNum waits that
	 * many milliseconds, and any other cirBoo step waits a single tick so the
	 * target's own native click handler runs before the tour moves on; a step
	 * without cirBoo advances immediately. The poll and the delay each bail
	 * out if the component unmounts or the step changes in the meantime.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * priActFun() // => void
	 * ```
	 *
	*/

	const priActFun = () => { // What: Primary Action Function. Why: The primary button's side effect (if any) runs first, then either finishes the tour ('Done') or advances to the next step; step authors never call navSteFun/selTabFun themselves, keeping runFun() a pure side effect and navigation fully generic. How: For a cirBoo step, this fires from the click-guard's capture-phase handling of the real target's click, the same event as the target's own native (bubble-phase) handler, which has not run yet; runFun() has to stay synchronous here (some steps' own prefill staging depends on landing before that native handler reads it), but advancing/finishing must not, since a 'Done' step's finTouFun calls selTabFun away and unmounts this tour, and doing that synchronously here can remove the target from the DOM before its own bubble-phase handler ever fires, observed concretely on the Picker tour's "Create Picker" step, where the real submit() got skipped entirely because finTouFun tore down the page mid-click; deferring the advance/finish by a tick lets the browser finish dispatching the native click (including the target's own handler) first, since a cirBoo step's target is real UI the user just interacted with, so nothing in `steObjArr` should be reading tour curSteNum synchronously off this same click.


		if ( curSteObj.runFun ) { // What: Run Side Effect Guard. Why: Not every step supplies a side effect. How: This only runs the suppressed curSteObj.runFun() call when the current step actually names one.


			supRunFun( () => curSteObj.runFun!() ); // What: Run Callback. Why: The step's own declared side effect must run, and a runFun() that drives a real click outside the step's own target (e.g. staging the next step's target) would otherwise be blocked by the click-guard before the target's own handler ran. How: This calls curSteObj.runFun() with no arguments through supRunFun. // What: Non-Null Note. Why: The guard above found runFun present, and TypeScript can't carry that into the callback. How: The ! asserts it.


		}



		// #region advSteFun

		/**
		 * advSteFun = Advance Step Function
		 *
		 * @summary
		 * Moves the tour past the current step: a 'Done' step or a solo step
		 * finishes the tour through finTouFun, and every other step moves to
		 * the next step index. Solo steps finish whatever their button says,
		 * since their label (e.g. "Dismiss") need not be 'Done'.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param void - This function takes no parameters.
		 *
		 * @returns This function does not return anything.
		 *
		 * @example
		 * ```ts
		 * advSteFun() // => void
		 * ```
		 *
		*/

		const advSteFun = () => { // What: Advance Step Function. Why: Solo steps (see their own doc comment in GuiTouCom's own JSDoc above) always finish on their one button regardless of its label, since a solo step's one button ends the tour whatever it says, so relying on priStr === 'Done' (every other step's own signal) would send it past the end of the array on a step whose button reads something else, like "Dismiss". How: This calls finTouFun for a 'Done' or solo step, otherwise moves to the next step index.


			if ( isaFinFun( curSteObj ) ) finTouFun(); // What: Finish Branch. Why: A 'Done'-labeled or solo step ends the tour instead of advancing further. How: This calls finTouFun with no arguments.

			else navSteFun( curSteNum + 1 ); // What: Advance Branch. Why: Every other step just moves to the next index in sequence. How: This calls navSteFun with curSteNum + 1.


		};

		// #endregion advSteFun



		const isaOldFun = ( begSteNum : number ) => !mouStaRef.current || steNumRef.current !== begSteNum; // What: Is-An Old Function. Why: A poll or timer must not fire a stale advance. How: This is true once the component unmounted or the live step left begSteNum.



		if ( curSteObj.cirBoo && curSteObj.advSelStr ) { // What: Advance-Selector Poll Guard. Why: The real click just kicked off something async whose result is the next step's own target, e.g. the Pickers tour's "Manual Generation" step, where clicking "Pick One" starts a multi-second spin animation and the "Send to Today" button (the next step's target) does not exist until it resolves. How: Advancing on the usual immediate timer would move the step index forward before that target exists, and the position-tracking effect's own "target not found yet" fallback would render a bare dim with no coach at all for however long that takes, reading as the tour blanking out mid-click; polling here instead means this step's own already-resolved coach and highlight just keep sitting there, unbothered, for the whole wait, and the jump to the next step only happens once its target is actually ready to be found immediately.


			const begSteNum = curSteNum; // What: Began Step Number. Why: The poll below checks the live step number (via steNumRef, not this closure's own curSteNum) on each frame, so if the user goes "Back"/"Skip" in the meantime this can notice and bail out instead of firing a stale advance() later. How: This snapshots curSteNum at the moment the poll starts.


			const polTarFun = () => { // What: Poll Target Function. Why: Each frame needs to check whether the async work has produced its own next-step target yet, without ever running past this component's own unmount or a step change made for some other reason. How: This bails out via mouStaRef/steNumRef, otherwise checks finTarFun(curSteObj.advSelStr) and either advances or schedules another frame.


				if ( isaOldFun( begSteNum ) ) return; // What: Staleness Guard. Why: This poll must stop the instant it becomes stale, whether from unmount or from the user having navigated away in the meantime. How: This returns whenever the component is no longer mounted or the live step number no longer matches begSteNum.



				if ( finTarFun( curSteObj.advSelStr! ).length ) advSteFun(); // What: Target Found Advance. Why: The async work's own result is now ready to become the tour's new spotlight. How: This advances once finTarFun actually matches something for the step's own advSelStr selector. // What: Non-Null Note. Why: This poll only starts once the guard above found advSelStr on this same step. How: The ! tells TypeScript the selector is set inside the poll.

				else requestAnimationFrame( polTarFun ); // What: Poll Reschedule. Why: The target is not ready yet. How: This schedules another check on the next animation frame.


			};


			requestAnimationFrame( polTarFun ); // What: Poll Start. Why: The very first check should also wait a frame, consistent with every later one. How: This schedules the first call to polTarFun.


		}

		else if ( curSteObj.cirBoo && curSteObj.advDelNum ) { // What: Advance-Delay Timer Guard. Why: The real click plays a self-contained confirmation animation with a fixed duration and no lasting DOM trace to poll for, e.g. the Pickers tour's own "Add to Todo List" step, where "Send to Today" swaps its label to "Sent!" for a beat then reverts on its own. How: advSelStr above cannot express "wait for this animation", only "wait for a target to exist"; advancing on the usual immediate timer would cut that confirmation off before the user ever sees it.


			const begSteNum = curSteNum; // What: Began Step Number. Why: Same staleness guard as advSelStr's own poll above, for the same reason (a "Back"/"Skip" during the wait should not fire a stale advance() once the timer finally elapses). How: This snapshots curSteNum at the moment the timer starts.


			setTimeout( () => { // What: Advance Delay Timer. Why: The confirmation animation's own fixed duration must actually elapse before advancing. How: This waits curSteObj.advDelNum milliseconds, then checks staleness before calling advSteFun.


				if ( isaOldFun( begSteNum ) ) return; // What: Staleness Guard. Why: This timer must not fire a stale advance once the component has unmounted or the user has navigated away. How: This returns whenever the component is no longer mounted or the live step number no longer matches begSteNum.



				advSteFun(); // What: Delayed Advance. Why: The confirmation animation has now had its own full duration to play. How: This calls advSteFun.


			}, curSteObj.advDelNum ); // What: Advance Delay Argument. Why: The timer must wait out the step's own confirmation animation. How: This passes curSteObj.advDelNum as the timeout's delay in milliseconds.


		}

		else if ( curSteObj.cirBoo ) setTimeout( advSteFun, 0 ); // What: Deferred Advance. Why: See this function's own header comment above for why a cirBoo step's advance must be deferred by a tick rather than run synchronously. How: This schedules advSteFun on the next tick via a 0ms timeout.

		else advSteFun(); // What: Immediate Advance. Why: A step that is neither polling nor delaying can advance right away. How: This calls advSteFun synchronously.


	};

	// #endregion priActFun


	priActRef.current = priActFun; // What: Primary Action Reference Sync. Why: The click-guard effect above only ever reads priActRef.current, never priActFun directly, so this must stay current every render. How: This assigns the freshly-closed-over priActFun into priActRef.current.

	// #endregion Step Navigation Actions



	// #region Position Tracking

	const curSelStr = curSteObj && curSteObj.selStr; // What: Current Selector String. Why: The position tracking effect below re-runs when the current step's selector changes, and a dependency array needs a plain value to compare. How: This reads the current step's selStr, or null without a step.


	React.useEffect( () => { // What: Position Tracking Effect. Why: This follows the target every frame while a step is up: scrolling it into view once, clamping the spotlight/coach against chrome, deciding reserve space, and watchdog-skipping a step whose target never resolves. How: This resets the previous step's rect and reserve, then runs a requestAnimationFrame loop that brings the target into view and repositions everything each frame.


		// #region Step Reset

		setCurRecObj( null ); // What: Rect Reset. Why: The previous step's own position must not paint under new text. How: This drops curRecObj back to null the instant the step changes.

		setResTopNum( 0 ); // What: Reserve Reset. Why: The previous step's own reserve need (computed below from fresh measurements) may well be different, and starting from zero avoids the new target's very first measurement already reflecting stale leftover padding. How: This drops resTopNum back to 0 the instant the step changes.

		// #endregion Step Reset



		if ( !curSteObj ) { // What: No Step Guard. Why: See the clamp on curSteObj above; there is no valid step to track at all. How: This bails out cleanly rather than leave a permanent dim with nothing to click, calling skiTouFun (not finTouFun, see its own comment) since this is not a genuine completion.


			skiTouFun(); // What: Skip Call. Why: A missing step is never genuine completion. How: This calls skiTouFun directly.



			return; // What: Effect Early Return. Why: Nothing below this point has a valid step to work against. How: This exits before setting up the frame loop/scroll listener.


		}



		// #region Tracking Flags

		let isaCanBoo = false; // What: Is-A Cancelled Boolean. Why: This is the flag the frame loop and the bring retry check before doing anything. How: This starts false and is only ever written inside this effect's own closures.
		let resDecBoo = false; // What: Reserve Decided Boolean. Why: Whether this step's target needs top-space reserved above it is declared here (not down by decResFun's own definition, where it conceptually belongs) because briTarFun now needs to read/set it on its very first call, before decResFun's own code further down has even run. How: See decResFun's own comment for the full reasoning on what this tracks and why the decision only ever happens once per step.
		let resAmoNum = 0;     // What: Reserve Amount Number. Why: Same reasoning as resDecBoo above, hoisted here so briTarFun can read/set it before decResFun's own code has run. How: See decResFun's own comment for the full reasoning on what this tracks.

		let rafIdeNum : number; // What: Request-Animation-Frame Identifier Number. Why: This holds the current requestAnimationFrame handle so the cleanup below can cancel it. How: This starts uninitialized and is only ever written inside this effect's own closures.

		// #endregion Tracking Flags



		// #region resCmtFun

		/**
		 * resCmtFun = Reserve Commit Function
		 *
		 * @summary
		 * Reserves top space for a coach that fits neither above nor below
		 * its target. It stores the amount in resAmoNum, where the later
		 * scroll math reads it, and publishes it to React state so the
		 * active tab pads its content by it.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param coaHeiNum - Coach Height Number: The coach's own latest
		 *                    measured height, in px.
		 *
		 * @returns This function does not return anything.
		 *
		 * @example
		 * ```ts
		 * resCmtFun(coaHeiNum) // => void
		 * ```
		 *
		*/

		const resCmtFun = ( coaHeiNum : number ) => { // What: Reserve Commit Function. Why: The predicted and the measured reserve decisions must commit the reserve the same way. How: This sets resAmoNum from resAmoFun and publishes it into React state.


			resAmoNum = resAmoFun( coaHeiNum ); // What: Reserve Amount Commit. Why: The reserved space must be generous enough to fit the coach's own full height plus a comfortable gap. How: This sets resAmoNum from resAmoFun, the coach's own height plus a fixed gap.


			setResTopNum( resAmoNum ); // What: Reserve Top Commit. Why: The active tab reads this off the bus to pad its own content. How: This publishes resAmoNum into React state, which the Reserve Top Publish Effect forwards onto the bus.


		};

		// #endregion resCmtFun



		// #region Scroll Helpers

		// #region getScrFun

		/**
		 * getScrFun = Get Scroller Function
		 *
		 * @summary
		 * Finds the element that actually scrolls a target vertically: the
		 * nearest ancestor whose overflow-y allows scrolling and whose content
		 * genuinely overflows it. It resolves the scroller per target,
		 * falling back to the document's own scroller when no ancestor
		 * qualifies, since a target can sit in an inner panel that scrolls
		 * instead of the appConMai scroller, and a hardcoded appConMai would
		 * leave it below the fold.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param curTarEle - Current Target Element: The element whose
		 *                    scroller is needed.
		 *
		 * @returns The nearest scrolling ancestor, or the document's own
		 *          scrolling element when none qualifies.
		 * @see {@link ancCurEle}
		 *
		 * @example
		 * ```ts
		 * getScrFun(curEleArr[ 0 ]) // => scroller element
		 * ```
		 *
		*/

		const getScrFun = ( curTarEle : Element ) => { // What: Get Scroller Function. Why: The actual scrolling ancestor of the target must be resolved, since the target's scroller is not always the appConMai element (an inner panel can scroll instead, or nothing overflows and the page itself is the scroller), and a hardcoded appConMai would leave the target below the fold with the coach and spot off-screen, the dim-only "no highlight" state. How: This walks up from the target's parent to the first ancestor that actually scrolls, falling back to the document's own scroller.


			let ancCurEle = curTarEle && curTarEle.parentElement; // What: Ancestor Current Element And Walker. Why: The walk needs to start from the target's own parent. How: This starts at curTarEle's own parentElement, or at curTarEle's own falsy value when it is missing.


			while ( ancCurEle && ancCurEle !== document.body ) { // What: Ancestor Walk Loop. Why: Every ancestor between the target and the document body is a candidate scroller. How: This walks upward one parentElement at a time until it reaches document.body or runs out of ancestors.


				const oveYcoStr = getComputedStyle( ancCurEle ).overflowY; // What: Overflow Y-Coordinate String. Why: Only a genuinely vertically-scrollable ancestor counts as a real scroller. How: This reads ancCurEle's own computed overflow-y style.

				const heiOveBoo = ancCurEle.scrollHeight > ancCurEle.clientHeight + 2; // What: Height Overflow Boolean. Why: An ancestor whose content fits has nothing to scroll. How: This is true when ancCurEle's content is taller than its box.
				const oveAutBoo = oveYcoStr === 'auto';                                // What: Overflow Auto Boolean. Why: An auto overflow lets the ancestor scroll. How: This checks oveYcoStr.
				const oveScrBoo = oveYcoStr === 'scroll';                              // What: Overflow Scroll Boolean. Why: A scroll overflow lets the ancestor scroll. How: This checks oveYcoStr.

				const reaScrBoo = ( oveAutBoo || oveScrBoo ) && heiOveBoo; // What: Real Scroller Boolean. Why: Only an ancestor that can scroll and overflows is a real scroller. How: This combines both overflow styles with the height check.


				if ( reaScrBoo ) return ancCurEle; // What: Real Scroller Return. Why: An ancestor whose own content does not actually overflow is not a real scroller even if its CSS allows scrolling. How: This returns ancCurEle once both its overflow-y style and its actual scrollHeight/clientHeight gap qualify it.



				ancCurEle = ancCurEle.parentElement; // What: Ancestor Advance. Why: The walk must keep climbing toward the document body. How: This reassigns ancCurEle to its own parentElement for the next loop iteration.


			}



			return document.scrollingElement || document.documentElement; // What: Document Scroller Fallback Return. Why: No scrollable ancestor was found, so the page itself is what actually scrolls. How: This returns the document's own scrolling element, or documentElement as a last resort.


		};

		// #endregion getScrFun



		// #region scrMovFun

		/**
		 * scrMovFun = Scroll Move Function
		 *
		 * @summary
		 * Scrolls a scroller, smoothly unless the user prefers reduced motion,
		 * so a step that jumps to a different part of the page reads as the
		 * tour visibly navigating there. The mode picks the move: `by` scrolls
		 * by a vertical amount, `top` scrolls to the very top, and `bottom`
		 * scrolls to the very bottom. The document's own scroller is scrolled
		 * through window, and any other scroller directly.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param curScrEle - Current Scroll Element: The scroller getScrFun
		 *                    resolved for the target.
		 * @param movModStr - Move Mode String: Which move to make, `by`,
		 *                    `top`, or `bottom`.
		 * @param delYcoNum - Delta Y-Coordinate Number: How far to scroll, in
		 *                    px; positive scrolls down. Only `by` reads it.
		 *                    Defaults to 0.
		 *
		 * @returns This function does not return anything.
		 *
		 * @example
		 * ```ts
		 * scrMovFun(curScrEle, 'by', 120) // => void
		 * ```
		 *
		*/

		const scrMovFun = ( curScrEle : Element, movModStr : 'bottom' | 'by' | 'top', delYcoNum = 0 ) => { // What: Scroll Move Function. Why: A scroll this function makes should read as the tour visibly navigating rather than an unexplained cut, and should be addressed to the right scroller. How: This scrolls the window or the scroller by delYcoNum or to its top or bottom, smoothly unless the user prefers reduced motion.


			const curBehStr = scrBehFun();            // What: Current Behavior String. Why: The scroll should be instant for a user who prefers reduced motion. How: This resolves the reduced-motion preference once.
			const isaDocBoo = isaDocFun( curScrEle ); // What: Is-A Document Boolean. Why: The document's own scroller is addressed through window and measured through documentElement, not the element itself. How: This asks isaDocFun whether curScrEle is the document's own scroller.

			const topCurNum = { // What: Top Current Number. Why: The scroll below needs one vertical value whichever move was asked for. How: This reads the full scroll height for `bottom`, delYcoNum for `by`, and 0 for `top`.


				bottom : scrHeiFun( curScrEle ), // What: Bottom Height Number. Why: A move to the bottom scrolls to the full height. How: This reads it from scrHeiFun.
				by     : delYcoNum,              // What: By Offset Number. Why: A relative move scrolls by the given amount. How: This reads delYcoNum.
				top    : 0                       // What: Top Zero Number. Why: A move to the top scrolls to zero. How: This is 0.


			}[ movModStr ];

			const scrOwnObj : Element | Window = isaDocBoo ? window : curScrEle; // What: Scroll Owner Object. Why: The document's own scroller is scrolled through window, and any other scroller directly. How: This picks window for the document's own scroller, otherwise curScrEle.


			if ( movModStr === 'by' ) scrOwnObj.scrollBy( { behavior : curBehStr, top : topCurNum } ); // What: Scroll By. Why: A `by` move shifts the scroller from where it is. How: This calls scrollBy on the owner with the behavior and the amount.

			else scrOwnObj.scrollTo( { behavior : curBehStr, top : topCurNum } ); // What: Scroll To. Why: A `top` or `bottom` move goes to an absolute position. How: This calls scrollTo on the owner with the behavior and the position.


		};

		// #endregion scrMovFun

		// #endregion Scroll Helpers



		// #region Bring Target Into View

		// #region briTarFun

		/**
		 * briTarFun = Bring Target Function
		 *
		 * @summary
		 * Scrolls the current step's target into a comfortable spot on screen.
		 * Depending on the step's own flags it reveals a horizontally scrolled
		 * target (rhsBoo), scrolls all the way to the top (sttBoo) or bottom
		 * (stbBoo), or lands the target right below the coach (catBoo);
		 * otherwise it nudges the target just inside a padded window below the
		 * sticky chrome.
		 *
		 * Before that nudge it predicts where the target will land, and when
		 * neither the below nor the above coach placement would fit there, it
		 * reserves top space for the coach, then retries itself on the next
		 * frame once that padding has rendered. It does nothing once the
		 * effect has been cancelled or while the target is not found.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param void - This function takes no parameters.
		 *
		 * @returns This function does not return anything.
		 *
		 * @example
		 * ```ts
		 * briTarFun() // => void
		 * ```
		 *
		*/

		const briTarFun = () => { // What: Bring Target Function. Why: This brings the target(s) into view when the step opens and again when the layout settles at a new size or the pulse target stops matching. How: This finds the step's targets, then scrolls their scroller by the step's own flags, or by just enough to fit the target and the coach.


			// #region Target Lookup

			if ( isaCanBoo ) return; // What: Cancelled Guard. Why: This guards the recursive requestAnimationFrame(() => briTarFun()) call below (the reserve-space retry), which fires on its own timer, outside this effect's own frame loop, so the ordinary isaCanBoo check further down never gets a chance to catch it if the step/tour has already moved on by the time it fires. How: This returns immediately whenever isaCanBoo is already true.



			const curEleArr = finTarFun( curSteObj.selStr ); // What: Current Element Array. Why: Nothing below can run without knowing which elements the current step actually targets. How: This resolves curSteObj.selStr via finTarFun.


			if ( !curEleArr.length ) return; // What: No Targets Guard. Why: There is nothing to bring into view yet. How: This returns whenever finTarFun matched nothing.

			// #endregion Target Lookup



			if ( curSteObj.rhsBoo ) curEleArr[ 0 ].scrollIntoView( { block : 'nearest', inline : 'end' } ); // What: Horizontal Reveal. Why: See rhsBoo's own doc comment in GuiTouCom's own JSDoc above, a native reveal for a target sitting off the end of a horizontally-scrolling row, independent of (and before) all the vertical handling below, which has no idea this axis exists at all. How: This calls scrollIntoView on the first matched element with inline:'end', each time briTarFun runs.



			const curScrEle = getScrFun( curEleArr[ 0 ] ); // What: Current Scroll Element. Why: Every branch below needs to know which element actually scrolls. How: This resolves the first matched element's own scroller via getScrFun.



			// #region Edge Scrolls

			if ( curSteObj.sttBoo ) { // What: Scroll-To-Top Guard. Why: A step whose target starts right at the top of the page anyway (e.g. a full-list review step) should scroll all the way up rather than just nudging it into view, keeping everything visible from the top instead of opening mid-scroll. How: This scrolls the target's scroller, or the window, to the very top, then returns.


				scrMovFun( curScrEle, 'top' ); // What: Scroll To Top. Why: A step whose target sits at the very top of its scroller needs the scroller moved there, not nudged. How: This calls scrMovFun in top mode on the target's own scroller.



				return; // What: Scroll-To-Top Early Return. Why: Nothing below applies once this branch has already handled the scroll. How: This exits before the stbBoo/catBoo/pad branches.


			}



			if ( curSteObj.stbBoo ) { // What: Scroll-To-Bottom Guard. Why: The symmetric case: a step whose target always sits at the very bottom of its page/form (e.g. a footer "Add Items" button), where scrolling by pad math alone can undershoot after the surrounding content just changed shape (e.g. a form switching back from a longer sub-step to a shorter one), landing short of the target instead of reaching it. How: This scrolls the target's scroller, or the window, to the very bottom, then returns.


				scrMovFun( curScrEle, 'bottom' ); // What: Scroll To Bottom. Why: A step whose target sits at the very bottom of its scroller needs the scroller moved there, not nudged. How: This calls scrMovFun in bottom mode on the target's own scroller.



				return; // What: Scroll-To-Bottom Early Return. Why: Nothing below applies once this branch has already handled the scroll. How: This exits before the catBoo/pad branches.


			}

			// #endregion Edge Scrolls



			// #region Target Measurements

			const isaDocBoo = isaDocFun( curScrEle );                                                                   // What: Is-A Document Boolean. Why: The scroller's visible bounds below depend on whether the resolved scroller is the document itself. How: This compares curScrEle against both document.scrollingElement and document.documentElement.
			const tarRecObj = uniRecFun( curEleArr );                                                                   // What: Target Rect Object. Why: Every branch below needs the target's own current union rect. How: This unions every matched element via uniRecFun.
			const scrRecObj = isaDocBoo ? { bottom : window.innerHeight, top : 0 } : curScrEle.getBoundingClientRect(); // What: Scroller Rect Object. Why: The pad math below needs the scroller's own visible bounds. How: This uses the viewport bounds for the document scroller, otherwise curScrEle's own bounding rect.

			// #endregion Target Measurements



			if ( curSteObj.catBoo ) { // What: Coach-At-Top Guard. Why: See catBoo's own doc comment in GuiTouCom's own JSDoc above, scrolls so the target starts right where the coach (pinned to safTopNum) leaves off, instead of trying to fit the target's whole height within the normal pad/padBotNum window below, which a too-tall target cannot do. How: This scrolls by the distance between the target's top and the spot just below the coach, then returns.


				const desTopNum = desTopFun( coaHeiRef.current ); // What: Desired Top Number. Why: This is exactly where the target's own top edge should land. How: This calls desTopFun with the coach's own current measured height.


				scrMovFun( curScrEle, 'by', tarRecObj.top - desTopNum ); // What: Scroll By Desired Delta. Why: The scroller needs to move by exactly the gap between the target's own current top and its desired top. How: This calls scrMovFun in by mode with that difference.



				return; // What: Coach-At-Top Early Return. Why: Nothing below applies once this branch has already handled the scroll. How: This exits before the pad-based branch.


			}



			// #region Reserve Prediction

			const padTopNum = rhyPixFun( 'p06' );                                                      // What: Pad Top Number. Why: This is the ordinary top breathing-room margin used by the pad-based branch below. How: This is the vertical rhythm's p06 step in pixels at the current root font size, so it scales with the page's text size. // Vertical Rhythm Base Plus 6 ~= 78.751px
			const padBotNum = rhyPixFun( 'p08' );                                                      // What: Pad Bottom Number. Why: Same reasoning as padTopNum above, for the bottom margin. How: This is the vertical rhythm's p08 step in pixels at the current root font size, so it scales with the page's text size. // Vertical Rhythm Base Plus 8 ~= 138.199px
			const minTopNum = Math.max( scrRecObj.top + padTopNum, safTopFun() + rhyPixFun( 'm01' ) ); // What: Minimum Top Number. Why: The top boundary also cannot sit above safTopFun(), since a fixed pad alone assumes Today's own sticky header (plus, when present, the Edit Mode banner) is shorter than it actually is, which on a short enough viewport (or once the banner adds its own height) lets a target that "fits" by the pad's math alone still land partly behind that chrome, with briTarFun then seeing no need to scroll further. How: This takes whichever floor is higher between the plain pad math and the safe-chrome floor. // Vertical Rhythm Base Minus 1 = 11px

			let prdTopNum = null; // What: Predicted Top Number. Why: A target too tall to fit alongside the coach no matter where it is scrolled to needs reserve space, decided here using a predicted landing position (wherever the branch just below is about to place it) rather than an observed post-scroll one, so it can be applied before this step's very first scroll instead of discovered only after that scroll already settled. How: prdTopNum mirrors whichever of the two branches below will actually fire; null (no scroll needed at all) is deliberately left unhandled, since a target that already fits without scrolling was never going to need reserve either.


			if ( tarRecObj.top < minTopNum ) prdTopNum = minTopNum; // What: Predicted Top From Above. Why: A target starting above the safe floor will be scrolled down to exactly minTopNum. How: This sets prdTopNum to minTopNum whenever the target's own top sits above it.

			else if ( tarRecObj.bottom > scrRecObj.bottom - padBotNum ) prdTopNum = ( scrRecObj.bottom - padBotNum ) - tarRecObj.height; // What: Predicted Top From Below. Why: A target overflowing the bottom pad boundary will be scrolled up until its own bottom lands exactly there. How: This derives the resulting top from that landing bottom minus the target's own height.



			const hasPrdBoo = prdTopNum != null; // What: Has Predicted Boolean. Why: Only a target that is about to be scrolled has a predicted landing position to check. How: This checks prdTopNum is not null.
			const notCatBoo = !curSteObj.catBoo; // What: Not Coach-At-Top Boolean. Why: A coach-at-top step never reserves space. How: This negates curSteObj's own catBoo flag.
			const notDecBoo = !resDecBoo;        // What: Not Decided Boolean. Why: The reserve decision must only ever happen once per step. How: This negates resDecBoo.

			const resPrdBoo = notCatBoo && notDecBoo && hasPrdBoo; // What: Reserve Predict Boolean. Why: The reserve prediction below only applies when all 3 checks above hold. How: This ANDs the 3 checks above.


			if ( resPrdBoo ) { // What: Reserve Prediction Guard. Why: This plugs the predicted landing position into the same fits-below/fits-above checks decResFun uses below, deciding proactively instead of reactively: decResFun alone used to decide this, which meant a visibly separate second "jump then re-scroll" once it found the overlap, reproduced live as jank when a target overlapped the coach at its settled position. How: This reserves top space at the head of the page content for the coach when the coach would fit neither below nor above its predicted landing position.


				const vieHeiNum = window.innerHeight;                                               // What: Viewport Height Number. Why: The fit checks below need the current viewport height. How: This is read fresh from window.innerHeight.
				const coaHeiNum = coaHeiRef.current;                                                // What: Coach Height Number. Why: The fit checks below need the coach's own latest measured height. How: This is read fresh from coaHeiRef.current.
				const fitBelBoo = fitBelFun( prdTopNum! + tarRecObj.height, coaHeiNum, vieHeiNum ); // What: Fits Below Boolean. Why: The below placement only works if the coach's own height plus its base-step gap actually fits under the predicted landing position. How: This calls fitBelFun with the predicted bottom edge, coaHeiNum, and the viewport height. // What: Non-Null Note. Why: This branch only runs once hasPrdBoo found a predicted top. How: The ! tells TypeScript prdTopNum is set here.
				const fitAboBoo = fitAboFun( prdTopNum!, coaHeiNum );                               // What: Fits Above Boolean. Why: The above placement only works if the coach's own height plus its base-step gap actually fits above the predicted top edge, down to the coach's own safe floor. How: This calls fitAboFun with the predicted top edge and coaHeiNum. // What: Non-Null Note. Why: This branch only runs once hasPrdBoo found a predicted top. How: The ! tells TypeScript prdTopNum is set here.


				if ( !fitBelBoo && !fitAboBoo ) { // What: No Fit Guard. Why: Reserve space is only ever needed once neither the below nor the above placement actually fits. How: This only enters the reserve branch when both fit checks failed.


					resDecBoo = true; // What: Reserve Decided Commit. Why: This decision must only ever happen once per step. How: This flips resDecBoo to true so neither this branch nor decResFun's own later check re-decides it.


					resCmtFun( coaHeiNum ); // What: Reserve Commit Call. Why: Neither placement fits, so the reserve must be committed before the retry measures again. How: This reserves the coach's own height plus a fixed gap and publishes it.

					requestAnimationFrame( () => briTarFun() ); // What: Reserve Retry. Why: The padding has not rendered yet (React has not re-committed), so the retry must wait a real frame to measure the actual, already-reserved layout instead of guessing at it. How: This re-calls briTarFun on the next animation frame.



					return; // What: Reserve Early Return. Why: The scroll below must wait for the retry above instead of running against a stale layout. How: This exits before the plain scroll-by calls.


				}


			}

			// #endregion Reserve Prediction



			if ( tarRecObj.top < minTopNum ) scrMovFun( curScrEle, 'by', -( minTopNum - tarRecObj.top ) ); // What: Scroll Up To Minimum Top. Why: A target above the safe floor must be brought down to it by scrolling the scroller up. How: This calls scrMovFun in by mode with the negative gap between minTopNum and the target's own top.

			else if ( tarRecObj.bottom > scrRecObj.bottom - padBotNum ) scrMovFun( curScrEle, 'by', tarRecObj.bottom - ( scrRecObj.bottom - padBotNum ) ); // What: Scroll Down To Pad Bottom. Why: A target overflowing the bottom pad boundary must be brought up to it by scrolling the scroller down. How: This calls scrMovFun in by mode with the gap between the target's own bottom and the pad boundary.


		};

		// #endregion briTarFun


		briTarFun(); // What: Initial Bring Call. Why: The target needs bringing into view once as soon as the step opens. How: This calls briTarFun for the first time; later calls come from the per-frame loop below and from briTarFun's own reserve retry.

		// #endregion Bring Target Into View



		// #region Chrome Clamping And Imperative Placement

		const spoPadNum = spoPadFun( curSteObj ); // What: Spotlight Pad Number. Why: cirBoo steps get a pulsing ring drawn tight against the target (see the .touSpoDiv--pulse CSS); any padding here would leave a visible gap between the target's real edge and the pulse, which reads as the highlight being for some larger, vaguer area instead of the exact element to click. How: This is 0 for a cirBoo step, otherwise the normal m02 step.



		// #region claChrFun

		/**
		 * claChrFun = Clamp Chrome Function
		 *
		 * @summary
		 * Clamps the drawn highlight rect so the spotlight stops short of
		 * Today's own sticky chrome at the top or a bottom-placed tab bar,
		 * both of which sit below this overlay and would otherwise show
		 * through the spotlight's clear box as if they were part of the
		 * target. Only the drawn rect is clamped, never the one briTarFun
		 * scrolls by. A target that lives inside the tab bar, the group rail,
		 * or Today's own header is returned unclamped, since clamping it
		 * against its own container would squash the highlight.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param curRecObj - Current Rect Object: The unioned target rect from
		 *                    uniRecFun.
		 * @param curEleArr - Current Element Array: The matched elements,
		 *                    checked for chrome membership.
		 *
		 * @returns The rect with its top, bottom, and height clamped to the
		 *          safe area, or curRecObj unchanged for a target inside the
		 *          chrome.
		 *
		 * @example
		 * ```ts
		 * claChrFun(uniRecFun(curEleArr), curEleArr) // => rect
		 * ```
		 *
		*/

		const claChrFun = ( curRecObj : BoxRecTyp, curEleArr : Element[] ) => { // What: Clamp Chrome Function. Why: Today's own sticky header (and, on mobile, the groups rail stacked below it) plus a floating bottom tab bar (tabPlacement 'bottom') both sit at a higher z-index than the surrounding content but a lower one than this tour overlay, so a highlighted rect reaching past either one's edge would expose it through the spotlight's cutout (a box-shadow "hole") instead of dimming it, reading as if that chrome were part of the highlighted target. How: This clamps the rect actually drawn (not the one briTarFun scrolls by, which needs the real position) so the spotlight stops short of either safe zone; targets that live inside the nav bar, the group rail, or Today's own header are exempt, since clamping those against their own containing chrome can squash the highlight down to a sliver sitting below/past the actual target instead of on it.


			if ( curEleArr.some( ( curIteEle ) => curIteEle.closest( '[data-element-name-hook~="appTabNav"], [data-element-name-hook~="groRaiAsi"], [data-element-name-hook~="todPagHed"]' ) ) ) return curRecObj; // What: Chrome Membership Exemption. Why: A target that is itself part of the nav bar, the group rail, or Today's own header must never be clamped against that same chrome. How: This returns curRecObj untouched whenever any matched element sits inside one of those 3 containers, matched with one selector list.



			const minTopNum = safTopFun() + spoPadNum;                 // What: Minimum Top Number. Why: The clamp needs to account for the spot's own padding too, so the padded box drawn below never overlaps that chrome even by that margin. How: This adds spoPadNum onto the safe-top floor.
			const maxBotNum = safBotFun() - spoPadNum;                 // What: Maximum Bottom Number. Why: Same reasoning as minTopNum, but for the opposite edge. How: This subtracts spoPadNum from the safe-bottom ceiling.
			const claTopNum = Math.max( curRecObj.top, minTopNum );    // What: Clamp Top Number. Why: The rect's own top edge must never rise above minTopNum. How: This takes whichever is lower between curRecObj.top and minTopNum.
			const claBotNum = Math.min( curRecObj.bottom, maxBotNum ); // What: Clamp Bottom Number. Why: The rect's own bottom edge must never sink below maxBotNum. How: This takes whichever is higher between curRecObj.bottom and maxBotNum.
			const claHeiNum = claBotNum - claTopNum;                   // What: Clamp Height Number. Why: The clamped rect's own height must match its clamped edges. How: This subtracts claTopNum from claBotNum.



			return { ...curRecObj, bottom : claBotNum, height : claHeiNum, top : claTopNum }; // What: Clamped Rect Return. Why: The caller needs the fully clamped rect back, height recomputed to match. How: This spreads curRecObj, then overwrites bottom/height/top with the clamped values.


		};

		// #endregion claChrFun



		// #region claHorFun

		/**
		 * claHorFun = Clamp Horizontal Function
		 *
		 * @summary
		 * Pulls the drawn highlight rect in from the viewport's left and right
		 * edges by the spotlight's own padding, so the padded spotlight never
		 * runs off screen. A full-width target, such as the group rail on a
		 * phone, would otherwise push the spotlight past the screen edge by
		 * its padding and cut off its rounded corners. Unlike claChrFun this
		 * applies to every target, chrome included, since the screen edge
		 * clips everything alike.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param curRecObj - Current Rect Object: The rect returned by
		 *                    claChrFun.
		 *
		 * @returns The rect with its left, right, and width clamped to the
		 *          viewport, inset by spoPadNum.
		 *
		 * @example
		 * ```ts
		 * claHorFun(claChrFun(uniRecFun(curEleArr), curEleArr)) // => rect
		 * ```
		 *
		*/

		const claHorFun = ( curRecObj : BoxRecTyp ) => { // What: Clamp Horizontal Function. Why: A full-width target would push the padded spotlight past the screen edge. How: This clamps the rect's left and right edges inside the viewport by spoPadNum.


			const claLefNum = Math.max( curRecObj.left, spoPadNum );                      // What: Clamp Left Number. Why: The padded spot must not start left of the screen. How: This keeps the rect's left edge at least spoPadNum from the viewport's left edge.
			const claRigNum = Math.min( curRecObj.right, window.innerWidth - spoPadNum ); // What: Clamp Right Number. Why: The padded spot must not end past the screen. How: This keeps the rect's right edge at least spoPadNum from the viewport's right edge.
			const claWidNum = Math.max( 0, claRigNum - claLefNum );                       // What: Clamp Width Number. Why: The clamped rect's own width must match its clamped edges, and never go negative for a target narrower than the padding. How: This subtracts claLefNum from claRigNum, floored at 0.



			return { ...curRecObj, left : claLefNum, right : claRigNum, width : claWidNum }; // What: Clamped Rect Return. Why: The caller needs the clamped rect back, width recomputed to match. How: This spreads curRecObj, then overwrites left/right/width with the clamped values.


		};

		// #endregion claHorFun



		// #region plaTarFun

		/**
		 * plaTarFun = Place Target Function
		 *
		 * @summary
		 * Positions the spotlight and the real coach imperatively, writing
		 * their inline styles straight to the DOM on every call, so neither
		 * one lags behind a smooth scroll the way React state alone would. The
		 * coach's own position and arrow come from the same coaLayFun and
		 * arrHorFun math the render uses.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param curEleArr - Current Element Array: The elements finTarFun
		 *                    matched for the current step.
		 *
		 * @returns The clamped rect it placed, for the caller to commit to
		 *          React state.
		 * @see {@link tarRecObj}
		 *
		 * @example
		 * ```ts
		 * plaTarFun(curEleArr) // => rect
		 * ```
		 *
		*/

		const plaTarFun = ( curEleArr : HTMLElement[] ) => { // What: Place Target Function. Why: This positions both the spotlight and the real coach imperatively, every frame, so neither one visibly lags behind a smooth scroll the way pure React state would. How: This writes the clipped target rect onto the spotlight's style, then places the coach beside it from the same rect.


			const tarRecObj = claHorFun( claChrFun( uniRecFun( curEleArr ), curEleArr ) ); // What: Target Rect Object. Why: Both the spotlight and the coach below need the same clamped, unioned rect. How: This unions curEleArr, then clamps the result against chrome and the screen's side edges.


			if ( spoEleRef.current ) { // What: Spotlight Ref Guard. Why: The spotlight element may not be mounted yet on the very first call. How: This only writes to spoEleRef.current when it is actually present.


				const spoStyObj = spoEleRef.current.style; // What: Spotlight Style Object. Why: The values below must actually be written onto the real DOM element. How: This reads spoEleRef.current's own live CSSStyleDeclaration.


				const boxStyObj = spoBoxFun( tarRecObj, spoPadNum ); // What: Box Style Object. Why: The spot is the target grown by the step's padding. How: This calls spoBoxFun.


				spoStyObj.height = boxStyObj.height + 'px'; // What: Spotlight Height Write. Why: The spot takes the padded box's height. How: This writes the inline height directly.
				spoStyObj.left   = boxStyObj.left + 'px';   // What: Spotlight Left Write. Why: The spot takes the padded box's left edge. How: This writes the inline left directly.
				spoStyObj.top    = boxStyObj.top + 'px';    // What: Spotlight Top Write. Why: The spot takes the padded box's top edge. How: This writes the inline top directly.
				spoStyObj.width  = boxStyObj.width + 'px';  // What: Spotlight Width Write. Why: The spot takes the padded box's width. How: This writes the inline width directly.

			}



			if ( reaCoaRef.current ) { // What: Real Coach Ref Guard. Why: Same reasoning as the render function's own coach position: during briTarFun's (now smooth) scroll, the render function's own coach position (driven by the curRecObj React state set below, once per animation frame) lags a render/commit cycle behind the browser's own scroll animation and visibly stutters instead of gliding. How: Writing directly to the DOM here keeps the coach locked to the highlight, frame for frame; the render function still computes the same layout as a fallback for the coach's first paint each step (before this has run at all) and as the eventual React-driven value once it catches up.


				const vieWidNum = window.innerWidth;                                                          // What: Viewport Width Number. Why: The layout math below needs the current viewport width. How: This is read fresh from window on every call.
				const vieHeiNum = window.innerHeight;                                                         // What: Viewport Height Number. Why: The layout math below needs the current viewport height. How: This is read fresh from window on every call.
				const coaWidNum = coaWidFun( vieWidNum );                                                     // What: Coach Width Number. Why: The coach card should fit its body text like help mode's tip, within a narrow viewport. How: This asks coaWidFun for the text-based width, capped to the viewport.
				const coaLayObj = coaLayFun( tarRecObj, coaHeiRef.current, coaWidNum, vieWidNum, vieHeiNum ); // What: Coach Layout Object. Why: This is the single shared placement math also used by the render function's own first-paint fallback. How: This calls coaLayFun with the current target rect, the coach's own latest measured height, and the current viewport/coach sizes.
				const coaStyObj = reaCoaRef.current.style;                                                    // What: Coach Style Object. Why: The layout above must actually be written onto the real DOM element. How: This reads reaCoaRef.current's own live CSSStyleDeclaration.


				coaStyObj.left = coaLayObj.left + 'px'; // What: Coach Left Write. Why: The coach must move to exactly where coaLayFun decided. How: This writes the inline left directly.
				coaStyObj.top  = coaLayObj.top + 'px';  // What: Coach Top Write. Why: The coach must move to exactly where coaLayFun decided. How: This writes the inline top directly.


				coaStyObj.setProperty( '--coa-arr-off', arrHorFun( tarRecObj, coaLayObj.left, coaWidNum ) + 'px' ); // What: Arrow X Custom Property Write. Why: The coach's own CSS arrow reads this custom property to stay centered on the target. How: This sets --coa-arr-off to the freshly computed arrow offset.

				reaCoaRef.current.classList.toggle( cssModObj.coaCarDivUp, coaLayObj.arrStr === 'coaCarDiv--up' );     // What: Arrow Up Class Toggle. Why: The coach's own arrow direction must match whichever side coaLayFun picked. How: This toggles the module's upward-arrow class based on coaLayObj.arrStr.
				reaCoaRef.current.classList.toggle( cssModObj.coaCarDivDown, coaLayObj.arrStr === 'coaCarDiv--down' ); // What: Arrow Down Class Toggle. Why: Same reasoning as the up-class toggle, for the opposite direction. How: This toggles the module's downward-arrow class based on coaLayObj.arrStr.


			}



			return tarRecObj; // What: Placed Rect Return. Why: The caller (the loop below) needs the placed rect back to feed into React state too. How: This returns the same tarRecObj just placed.


		};

		// #endregion plaTarFun

		// #endregion Chrome Clamping And Imperative Placement



		// #region Reserve-Space Decision

		let staFraNum = 0; // What: Stable Frame Number. Why: Both lasTopNum and lasHeiNum need a shared counter of how many consecutive frames have read as unchanged, before decResFun below trusts the geometry as settled. How: This starts at 0 and is incremented/reset by the stability check further down.

		let lasTopNum : number | null = null; // What: Last Top Number. Why: The target can still be settling in two different ways (mid-CSS-transition, or briTarFun's own scroll adjustment not having fully landed yet), and deciding off a transient top reading would wrongly conclude "fits" and skip the reserve the final, settled geometry actually needs. How: This tracks the target's own top across consecutive frames so decResFun below can wait for it to stop changing before locking in its decision, the same idea as coaHeiNum's own stabilize-then-use pattern above, just for the other side of the same math.
		let lasHeiNum : number | null = null; // What: Last Height Number. Why: Same reasoning as lasTopNum above, for the target's own height instead of its top. How: This tracks the target's own height across consecutive frames so decResFun below can wait for it to stop changing too.



		// #region decResFun

		/**
		 * decResFun = Decide Reserve Function
		 *
		 * @summary
		 * Decides once per step, as soon as the target's geometry has held
		 * still for 2 frames, whether the target needs top space reserved so
		 * the coach fits beside it. When neither the below nor the above
		 * placement fits, it publishes the reserve and, a frame later, scrolls
		 * the target to sit just below where the coach will land. Deciding
		 * once keeps the layout from jumping under the user mid-scroll on
		 * shorter pages. It does nothing for a catBoo step or once the
		 * decision has been made.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param curEleArr - Current Element Array: The elements the step
		 *                    highlights.
		 *
		 * @returns This function does not return anything.
		 *
		 * @example
		 * ```ts
		 * decResFun(curEleArr) // => void
		 * ```
		 *
		*/

		const decResFun = ( curEleArr : HTMLElement[] ) => { // What: Decide Reserve Function. Why: This decides how much top-space (if any) this step's target needs reserved above it, once, the very first time the target's own geometry has settled, rather than continuously on every frame. How: A continuous decision looks right on Today (its highlight is tall enough that scrolling never changes the verdict) but flips mid-scroll on shorter pages like Pickers, where scrolling the header over the target can cross the "fits above" threshold while the user is still scrolling, jumping the layout under them; deciding once and locking it for the step's duration reads like a person who sized up the space up front, not one who keeps rearranging things as you scroll.


			// #region Decision Guards

			if ( curSteObj.catBoo ) { resDecBoo = true; return; } // What: Coach-At-Top Skip. Why: catBoo steps never reserve, see that flag's own doc comment in GuiTouCom's own JSDoc above; resTopNum stays at its already-0 default. How: This marks the decision as made without ever setting a nonzero reserve.



			if ( resDecBoo ) return; // What: Already Decided Guard. Why: This decision must only ever happen once per step. How: This returns immediately once resDecBoo is already true.

			// #endregion Decision Guards



			// #region Stability Check

			const tarRecObj = uniRecFun( curEleArr ); // What: Target Rect Object. Why: The stability check below needs the target's own current union rect. How: This unions curEleArr via uniRecFun.

			const hasLasBoo = lasHeiNum != null;                                     // What: Has Last Boolean. Why: The very first frame has no previous geometry to compare against. How: This checks lasHeiNum is not null.
			const heiStaBoo = Math.abs( tarRecObj.height - ( lasHeiNum ?? 0 ) ) < 1; // What: Height Stable Boolean. Why: The target's own height must be unchanged from the previous frame. How: This checks the height delta is under 1px, reading a missing last height as 0 the way plain arithmetic would, since hasLasBoo discards that first frame anyway.
			const topStaBoo = Math.abs( tarRecObj.top - ( lasTopNum ?? 0 ) ) < 1;    // What: Top Stable Boolean. Why: The target's own top must be unchanged from the previous frame. How: This checks the top delta is under 1px, reading a missing last top as 0 the way plain arithmetic would, since hasLasBoo discards that first frame anyway.

			const tarStaBoo = hasLasBoo && heiStaBoo && topStaBoo; // What: Target Stable Boolean. Why: A frame only counts as settled when there is a previous frame and both deltas are under 1px. How: This ANDs the 3 checks above.


			if ( tarStaBoo ) staFraNum++; // What: Stable Frame Increment. Why: Both the target's own top and height must be unchanged from the previous frame for it to count as settled. How: This increments staFraNum only when both deltas are under 1px.

			else staFraNum = 0; // What: Stable Frame Reset. Why: Any real movement restarts the settle count from scratch. How: This resets staFraNum to 0 whenever the stability check above failed.



			lasTopNum = tarRecObj.top;    // What: Last Top Commit. Why: The next frame's own stability check needs this frame's own top value to compare against. How: This overwrites lasTopNum with tarRecObj.top.
			lasHeiNum = tarRecObj.height; // What: Last Height Commit. Why: Same reasoning as the top commit, for height. How: This overwrites lasHeiNum with tarRecObj.height.

			// #endregion Stability Check



			if ( staFraNum < 2 ) return; // What: Not Yet Stable Guard. Why: 2 consecutive stable frames are required before trusting the geometry. How: This returns whenever staFraNum has not yet reached 2.



			resDecBoo = true; // What: Reserve Decided Commit. Why: This decision must only ever happen once per step. How: This flips resDecBoo to true.



			// #region Fit Checks

			const vieHeiNum = window.innerHeight; // What: Viewport Height Number. Why: The fit checks below need the current viewport height. How: This reads window.innerHeight fresh.
			const coaHeiNum = coaHeiRef.current;  // What: Coach Height Number. Why: This must read coaHeiRef.current, not a closed-over value, since a narrower coach (small/mobile screens) wraps the same body text over more lines and renders taller, so the fixed COA_HEI_NUM guess under-reserved there specifically, this step fitting "above" by the estimate but not in reality, with the coach ending up overlapping the highlight's top edge anyway. How: This reads the ref's own current value fresh.


			if ( fitBelFun( tarRecObj.top + tarRecObj.height, coaHeiNum, vieHeiNum ) ) return; // What: Fits Below Return. Why: No reserve is needed once the coach's own height plus its base-step gap already fits below the target. How: This returns whenever that check passes, leaving resTopNum at its already-0 default.



			if ( fitAboFun( tarRecObj.top, coaHeiNum ) ) return; // What: Fits Above Return. Why: No reserve is needed once the coach's own height plus its base-step gap already fits above the target either. How: This returns whenever that check passes, leaving resTopNum at its already-0 default.

			// #endregion Fit Checks



			// #region Reserve Commit

			resCmtFun( coaHeiNum ); // What: Reserve Commit Call. Why: Neither side fits, so the active tab must pad its content by the reserve. How: This reserves the coach's own height plus a fixed gap and publishes it.



			const resEleArr = finTarFun( curSteObj.selStr ); // What: Reserve Element Array. Why: The scroll compensation below needs to re-resolve the target's own elements now that the reserve padding above has just been committed. How: This calls finTarFun again for the current step's own selStr.


			if ( resEleArr.length ) { // What: Re-Resolved Guard. Why: The target must still exist for the scroll compensation below to make sense. How: This only proceeds when resEleArr is non-empty.


				requestAnimationFrame( () => { // What: Scroll Compensation Frame. Why: The padding needs to have actually landed in the DOM first, so this re-measures the target after a frame rather than computing from tarRecObj, which is now stale. How: This recomputes the scroller and desired top freshly below, rather than reusing a scroller resolved before the frame, which may be stale by the time this runs.


					// #region Fresh Lookup

					const freEleArr = finTarFun( curSteObj.selStr ); // What: Fresh Element Array. Why: The target's own geometry must be read again, now that the reserve padding has actually rendered. How: This calls finTarFun once more for the current step's own selStr.


					if ( !freEleArr.length ) return; // What: Fresh Target Guard. Why: The target may have disappeared in the meantime. How: This returns whenever freEleArr is empty.

					// #endregion Fresh Lookup



					// #region Scroll Compensation

					const freScrEle = getScrFun( freEleArr[ 0 ] ); // What: Fresh Scroll Element. Why: The scroller itself may have changed too, now that the reserve padding has actually rendered, so this must be re-resolved fresh rather than reusing one resolved before the frame. How: This resolves the first fresh element's own scroller via getScrFun.
					const freTopNum = uniRecFun( freEleArr ).top;  // What: Fresh Top Number. Why: This is the target's own real, post-padding top edge. How: This unions freEleArr and reads its own top.
					const desTopNum = desTopFun( coaHeiNum );      // What: Desired Top Number. Why: This scrolls so the target lands the coach's own height plus a base step and a small-step margin below the safe floor, the same threshold the "fits above" check above uses, and what the coach's own render-time placement needs to seat it flush above the target instead of overlapping it. How: This calls desTopFun with the coach's own height.


					scrMovFun( freScrEle, 'by', freTopNum - desTopNum ); // What: Scroll By Desired Delta. Why: This is deliberately not a scroll that compensates for the padding just added (e.g. scrolling by +resAmoNum), since that would fully cancel the reserve's own effect, undoing the room it just opened up and leaving the coach exactly as short on space as before any reserve existed. How: This calls scrMovFun in by mode with the gap between the target's own fresh top and its desired top.

					// #endregion Scroll Compensation


				} );


			}

			// #endregion Reserve Commit


		};

		// #endregion decResFun

		// #endregion Reserve-Space Decision



		// #region Live Position And Watchdog Loop

		const scrPosFun = () => { // What: Scroll Position Function. Why: This repositions as each scroll event fires so the highlight does not trail the content. How: This resolves the target fresh and, when found, repositions it via plaTarFun; the scroll listener added below registers it in capture phase so it fires for whichever element scrolls.


			const curEleArr = finTarFun( curSteObj.selStr ); // What: Current Element Array. Why: The reposition below needs the target's own current elements. How: This resolves curSteObj.selStr fresh on every scroll event.


			if ( curEleArr.length ) plaTarFun( curEleArr ); // What: Reposition Call. Why: A target that is not currently found has nothing to reposition. How: This calls plaTarFun only when curEleArr is non-empty.


		};


		window.addEventListener( 'scroll', scrPosFun, { capture : true, passive : true } ); // What: Scroll Listener Add. Why: This is what actually keeps the highlight in sync during a manual scroll, not just briTarFun's own programmatic one. How: This adds scrPosFun in capture phase, passively, at the window.



		const nftValNum = 4000; // What: Not-Found-Timeout Value Number. Why: A step whose target never resolves (normally just the tab-sync effect's own selTabFun() still settling) would otherwise sit as a permanent dim with nothing to click, most likely on a resume, where a stale activeTour survived some app change that moved or removed the target. How: This is generous enough not to fire during ordinary mounting.

		let pulPriBoo = true; // What: Pulse Primary Boolean. Why: This tracks pulSelStr's own on/off transition (see its own doc comment in GuiTouCom's own JSDoc above) so falling back to the wider, no-longer-pulsing highlight also brings it into view, since the wider box can extend well past what the tight button-only highlight needed. How: This starts true so a step that never had a pulSelStr primary target at all (pulSelStr unset) never spuriously fires this on its first frame.
		let scrStaNum = 0;    // What: Scroll Stable Number. Why: Re-bringing mid-animation measured a half-grown layout every frame and queued one smooth scroll per frame, and the last one could overshoot the target right off screen. How: This counts consecutive frames whose scroll height held still, and the content-grew re-bring waits for 2 of them.

		let broScrNum : number | null = null;  // What: Brought Scroll Number. Why: The content-grew check below compares against the scroll height the target was last brought at, not just the previous frame's, so an expand animation growing a little each frame still adds up to one re-bring. How: This is set to the scroll height on the first bring and again after every content-grew re-bring.
		let hasBroBoo : boolean       = false; // What: Has Brought Boolean. Why: briTarFun above should only run once as soon as the target actually exists, not on every frame; the loop below flips this once that first call has happened. How: This starts false and is set true the first time the target is found inside the loop.
		let notFouNum : number | null = null;  // What: Not Found Number. Why: The watchdog below needs to track how long the target has been missing, not just whether it currently is. How: This starts null (never yet missing) and is set to a timestamp the first time the loop below finds nothing.
		let preScrNum : number | null = null;  // What: Previous Scroll Number. Why: This tracks the scrollable content's total height so a step whose target stays put (no tab/step change) but whose surrounding content grows or shrinks, e.g. the user does the step's own action themselves without ever clicking the coach's "Next", can still get nudged back into view. How: Ordinary scrolling never changes this value, so it does not fight the user scrolling around on purpose; only an actual content-size change re-triggers briTarFun; measured with resAmoNum subtracted out, otherwise decResFun's own CSS padding (added specifically to make room for the coach above a highlight too tall to fit either way) reads as "content grew", re-triggers briTarFun, and briTarFun scrolls the target right back up to its usual pad-from-top position, undoing the reserve and putting the coach right back on top of it.



		const briHeiFun = ( scrHeiNum : number ) => { // What: Bring Height Function. Why: Both bring branches record the height they brought the target at, then bring it. How: This writes broScrNum, then calls briTarFun.


			broScrNum = scrHeiNum; // What: Brought Scroll Commit. Why: The content-grew check measures growth from the height the target was brought at. How: This records the given scroll height.


			briTarFun(); // What: Bring Call. Why: The target needs bringing into view. How: This calls briTarFun.


		};



		// #region perFraFun

		/**
		 * perFraFun = Per Frame Function
		 *
		 * @summary
		 * The per-frame heartbeat of the position-tracking effect. While the
		 * target exists it brings it into view the first time, re-brings it
		 * once the page content settles at a new size or a pulSelStr target
		 * stops matching, settles the reserve decision, places the spotlight
		 * and coach, and commits the rect to React state. While the target is
		 * missing it clears the rect and, after nftValNum milliseconds, skips
		 * the tour. It reschedules itself every frame until the effect is
		 * cancelled.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param void - This function takes no parameters.
		 *
		 * @returns This function does not return anything.
		 *
		 * @example
		 * ```ts
		 * perFraFun() // => void
		 * ```
		 *
		*/

		const perFraFun = () => { // What: Per Frame Function. Why: This is the per-frame heartbeat: it re-resolves the target, positions it, decides reserve, tracks the not-found watchdog, and reschedules itself. How: This resolves the step's targets and either repositions everything or runs the not-found watchdog, then schedules the next frame.


			if ( isaCanBoo ) return; // What: Cancelled Guard. Why: A cancelled effect must never schedule another frame. How: This returns immediately whenever isaCanBoo is already true.



			const curEleArr = finTarFun( curSteObj.selStr ); // What: Current Element Array. Why: Every branch below needs to know whether the target currently exists. How: This resolves curSteObj.selStr fresh on every frame.


			if ( curEleArr.length ) { // What: Target Found Branch. Why: The target currently exists, so this positions it and clears the not-found watchdog. How: This runs the full per-frame bookkeeping below.


				notFouNum = null; // What: Not-Found Reset. Why: The watchdog must reset the instant the target reappears. How: This clears notFouNum back to null.


				const curScrEle = getScrFun( curEleArr[ 0 ] ); // What: Current Scroll Element. Why: The content-grew check below needs to know which element actually scrolls. How: This resolves the first matched element's own scroller.
				const rawHeiNum = scrHeiFun( curScrEle );      // What: Raw Height Number. Why: The content-grew check needs the scrollable content's own total height. How: This reads it from scrHeiFun.
				const scrHeiNum = rawHeiNum - resAmoNum;       // What: Scroll Height Number. Why: The scroll stable check compares this against preScrNum, and the content-grew check against broScrNum. How: This subtracts resAmoNum from rawHeiNum (see preScrNum's own doc comment above for why).


				if ( preScrNum != null && Math.abs( scrHeiNum - preScrNum ) < 1 ) scrStaNum++; // What: Scroll Stable Increment. Why: The content-grew re-bring must wait until the page has stopped changing size. How: This adds a stable frame whenever the scroll height matches the previous frame's.

				else scrStaNum = 0; // What: Scroll Stable Reset. Why: Any size change restarts the settle count. How: This resets scrStaNum to 0 whenever the scroll height moved.



				if ( !hasBroBoo ) { // What: First Bring Check. Why: The target must be brought into view exactly once, the first time it actually exists. How: This only enters on that first frame.


					hasBroBoo = true; // What: Has Brought Commit. Why: Every later frame must skip this branch. How: This flips hasBroBoo to true.

					briHeiFun( scrHeiNum ); // What: First Bring Call. Why: The target has just been found for the first time. How: This calls briHeiFun.


				}

				else if ( scrStaNum >= 2 && Math.abs( scrHeiNum - broScrNum! ) > 40 ) { // What: Content Grew Re-Bring. Why: See preScrNum's own doc comment above, the surrounding content changing size mid-step should re-trigger the bring. How: This re-calls briTarFun once the scroll height has settled more than a 40px tolerance away from where it was last brought. // What: Non-Null Note. Why: This branch only runs once the first bring has recorded broScrNum. How: The ! tells TypeScript the brought height is set here.


					briHeiFun( scrHeiNum ); // What: Content Grew Bring Call. Why: The settled layout may have pushed the target out of view. How: This calls briHeiFun, recording the settled height.


				}

				else if ( curSteObj.pulSelStr ) { // What: Pulse Transition Check. Why: A pulSelStr step's own primary target can stop matching mid-step (e.g. a button widening to its whole surrounding window once clicked), and the wider fallback highlight needs bringing into view too. How: This brings the target back into view on the frame the primary pulse target stops matching, then records whether it matches.


					const isaPriBoo = !!document.querySelector( curSteObj.pulSelStr ); // What: Is-A Primary Boolean. Why: This is the live answer to whether the tight, pulsing target still matches. How: This checks curSteObj.pulSelStr directly against the document.


					if ( pulPriBoo && !isaPriBoo ) briTarFun(); // What: Pulse Transition Bring. Why: The wider fallback box can extend well past what the tight target needed. How: This re-calls briTarFun exactly on the frame the primary target stops matching.



					pulPriBoo = isaPriBoo; // What: Pulse Primary Commit. Why: The next frame's own check needs this frame's own answer to compare against. How: This overwrites pulPriBoo with isaPriBoo.


				}



				preScrNum = scrHeiNum; // What: Last Scroll Height Commit. Why: The next frame's own scroll stable check needs this frame's own scroll height to compare against. How: This overwrites preScrNum with scrHeiNum.



				decResFun( curEleArr ); // What: Reserve Decision Call. Why: Each frame with a found target gets a chance to settle the once-per-step reserve decision. How: This calls decResFun with the currently-resolved elements.


				const tarRecObj = plaTarFun( curEleArr ); // What: Target Rect Object. Why: The spotlight/coach must actually be positioned every frame. How: This calls plaTarFun, which both writes the DOM directly and returns the placed rect.


				setCurRecObj( ( preRecObj ) => { // What: Rect State Commit. Why: React state should only actually change when the placement moved by a meaningful amount, avoiding a render storm from sub-pixel jitter. How: This keeps the previous state object when every field is within tolerance, otherwise commits a fresh { height, left, top, width } snapshot.


					const tarSnaObj = { height : tarRecObj.height, left : tarRecObj.left, top : tarRecObj.top, width : tarRecObj.width }; // What: Target Snapshot Object. Why: React state should hold a plain copy of the placed rect, not the live rect object itself. How: This copies tarRecObj's own four placement fields.



					if ( !preRecObj ) return tarSnaObj; // What: First Rect Guard. Why: There is no previous rect to compare against yet. How: This commits the fresh snapshot straight away.



					const heiSamBoo = preRecObj.height === tarRecObj.height;             // What: Height Same Boolean. Why: A height change always counts as a real move. How: This compares both heights exactly.
					const lefSamBoo = Math.abs( preRecObj.left - tarRecObj.left ) < 0.5; // What: Left Same Boolean. Why: Sub-pixel jitter on the left edge should not count as a move. How: This allows under half a pixel of difference.
					const topSamBoo = Math.abs( preRecObj.top - tarRecObj.top ) < 0.5;   // What: Top Same Boolean. Why: Sub-pixel jitter on the top edge should not count as a move. How: This allows under half a pixel of difference.
					const widSamBoo = preRecObj.width === tarRecObj.width;               // What: Width Same Boolean. Why: A width change always counts as a real move. How: This compares both widths exactly.

					const samRecBoo = heiSamBoo && lefSamBoo && topSamBoo && widSamBoo; // What: Same Rect Boolean. Why: Only a rect unchanged on every field can keep the previous state object. How: This combines the four field checks above.



					return samRecBoo ? preRecObj : tarSnaObj; // What: Rect State Return. Why: Returning the same object tells React nothing changed, so no render follows. How: This keeps preRecObj when the rect is the same, otherwise returns the fresh snapshot.


				} );


			}

			else { // What: Target Not Found Branch. Why: The target currently does not exist, so this drives the not-found watchdog instead. How: This clears the highlight and starts or checks the not-found timer, skipping the tour once it runs out.


				setCurRecObj( null ); // What: Rect Clear. Why: Nothing should render as highlighted while the target is missing. How: This clears the React rect state back to null.



				if ( notFouNum == null ) notFouNum = performance.now(); // What: Not-Found Start. Why: The watchdog needs a timestamp to measure how long the target has been missing. How: This records the current time the first frame the target is missing.

				else if ( performance.now() - notFouNum > nftValNum ) { // What: Not-Found Timeout Check. Why: A target that never resolves within nftValNum must not leave a permanent, unclickable dim on screen. How: This enters once the missing duration exceeds nftValNum.


					isaCanBoo = true; // What: Loop Cancel. Why: No further frame may run once the tour is being skipped. How: This flips isaCanBoo to true.


					skiTouFun(); // What: Not-Found Skip Call. Why: A missing target is never genuine completion. How: This ends the tour through skiTouFun.



					return; // What: Not-Found Early Return. Why: The frame must not reschedule itself below. How: This exits before the requestAnimationFrame call.


				}


			}



			rafIdeNum = requestAnimationFrame( perFraFun ); // What: Frame Reschedule. Why: This heartbeat must keep running for as long as the step is up. How: This schedules the next call to perFraFun on the next animation frame.


		};

		// #endregion perFraFun


		rafIdeNum = requestAnimationFrame( perFraFun ); // What: Loop Start. Why: The very first frame should also go through requestAnimationFrame, consistent with every later one. How: This schedules the first call to perFraFun.



		return () => { // What: Effect Cleanup Return. Why: The loop, any queued frame, and the scroll listener must all stop once the step changes or this component unmounts. How: This cancels, then removes each of them.


			isaCanBoo = true; // What: Cancel Flag Set. Why: The frame loop and the bring retry check this before doing anything once the step changes or this component unmounts. How: This flips isaCanBoo to true so any already-queued frame becomes a no-op.


			cancelAnimationFrame( rafIdeNum ); // What: Frame Cancel Call. Why: A frame that hasn't fired yet must not fire after cleanup either. How: This cancels whatever frame rafIdeNum currently holds.

			window.removeEventListener( 'scroll', scrPosFun, { capture : true } ); // What: Scroll Listener Remove. Why: The scroll listener must stop firing once this effect cleans up. How: This removes the same scrPosFun reference, matching the capture-phase flag used when it was added.


		};

		// #endregion Live Position And Watchdog Loop


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: curSteObj and skiTouFun both get new identities on every render, so listing them would restart the frame loop and the not-found watchdog every render. How: Each is read from the render where the step or its selector changed.
	}, [ curSelStr, curSteNum ] ); // What: Effect Dependency Array. Why: This must re-run whenever the step index moves (a genuinely new step to track) or, for the very same step, whenever its own selStr changes (steps are rebuilt as fresh objects on every render, so this watches the one field that actually decides what to track). How: curSteNum is the step position itself, and curSelStr is the selector that drives everything inside this effect.

	// #endregion Position Tracking



	const porBodFun = ( porNodEle : React.ReactNode ) => createPortal( porNodEle, document.body ); // What: Portal Body Function. Why: Every branch of this component's own render needs to portal its JSX onto document.body rather than wherever GuiTouCom happens to be mounted in the tree. How: This forwards porNodEle straight into React's own createPortal.


	const dimDivEle = <div className={ cssModObj.touDimDiv } />; // What: Dim Div Element. Why: A render with no coach to show still dims the page. How: This is the plain dim layer, rendered by both such branches below.


	if ( !curSteObj ) { // What: No Step Render Guard. Why: A step index advanced past the end of a `steObjArr` array whose last entry is not priStr:'Done' yet (most likely mid-content-authoring) is caught by the position-tracking effect above, which already calls skiTouFun the moment it sees this, but that is a separate effect firing after this render commits, so this render still needs to not crash reading off a null curSteObj in the meantime. How: This portals only the dim layer, like the 'target not found yet' case below but without its hidden measurer.


		return porBodFun( // What: Dim Only Portal Return. Why: There is no step to show, so only the dim belongs on screen. How: This portals the dim-only overlay onto document.body.


			<TouOveCom>{ /* What: Tour Overlay Component. Why: This is the overlay root every render branch portals. How: This wraps the dim alone here. */ }


				{ dimDivEle }{ /* What: Dim Element Render. Why: The page stays dimmed until the coach can be shown, or the tour skips itself. How: This renders dimDivEle unchanged. */ }


			</TouOveCom>


		);


	}



	// #region Render Values

	const totSteNum = steObjArr.length;                                                                                           // What: Total Step Number. Why: The progress line below needs the total step count. How: This reads steObjArr.length once per render.
	const vieWidNum = window.innerWidth;                                                                                          // What: Viewport Width Number. Why: The coach's own sizing below needs the current viewport width. How: This is read fresh from window on every render.
	const vieHeiNum = window.innerHeight;                                                                                         // What: Viewport Height Number. Why: The coach's own sizing below needs the current viewport height. How: This is read fresh from window on every render.
	const coaWidNum = coaWidFun( vieWidNum );                                                                                     // What: Coach Width Number. Why: The coach card should fit its body text like help mode's tip, within a narrow viewport. How: This asks coaWidFun for the text-based width, capped to the viewport.
	const priLabStr = curSteObj.priStr + ( isaFinFun( curSteObj ) ? '' : ' ›' );                                                  // What: Primary Label String. Why: The measurer and both real "Next" buttons render the same label. How: This appends a trailing arrow glyph to curSteObj.priStr unless the step is 'Done' or solo.
	const shoPulBoo = Boolean( curSteObj.cirBoo && ( !curSteObj.pulSelStr || !!document.querySelector( curSteObj.pulSelStr ) ) ); // What: Should Pulse Boolean. Why: See pulSelStr's own doc comment in GuiTouCom's own JSDoc above, this defaults to matching cirBoo exactly when unset, so every other cirBoo step pulses for its whole duration same as before. How: This is true whenever the step requires a click and either names no pulSelStr at all, or its own pulSelStr currently matches something.

	const meaCoaEle = ( // What: Measure Coach Element. Why: This is a hidden clone of the coach, rendered off-screen the moment a step's content is known, before its target (and so curRecObj) resolves, unlike the real coach below; its only job is to give meaCoaRef's own layout effect something to measure early enough for decResFun (which runs inside the position-tracking effect, as soon as the target is first found, before the real coach exists in the DOM at all) to see this step's real height instead of a stale one measured off whatever the previous, possibly shorter, step happened to be. How: This renders a coach card holding the step's content fixed off-screen, so its measured height is ready before the real coach appears.


		<CoaCarCom
			ref={ meaCoaRef }

			carClaStr={ cssModObj.coaCarDiv }
			carStyObj={{ // What: Card Style Object. Why: The measurer has to lay out at the coach's real size without being seen. How: This parks the card off screen, hidden and unclickable.
				left          : -9999,
				pointerEvents : 'none',
				position      : 'fixed',
				top           : 0,
				visibility    : 'hidden',
				width         : coaWidNum
			}}
			curSteNum={ curSteNum }
			curSteObj={ curSteObj }
			isaMeaBoo
			priLabStr={ priLabStr }
			totSteNum={ totSteNum }
		/> // What: Coach Card Component. Why: This is the hidden clone described above, a second coach card. How: This renders the same content as the real coach below, through the same component, but off-screen and pointer-events:none, with inert buttons.


	);

	// #endregion Render Values



	if ( !curRecObj ) { // What: No Rect Render Guard. Why: The target has not resolved yet (mid-navigation). How: This shows only the dim; the visible coach appears once its target resolves, so no stale/centered flash, but the hidden measurer still needs to be here so its height is ready by the time the target is found.


		return porBodFun( // What: Dim And Measurer Portal Return. Why: Until the target resolves, the page stays dimmed while the hidden measurer sizes the coach. How: This portals the dim and meaCoaEle onto document.body.


			<TouOveCom>{ /* What: Tour Overlay Component. Why: This is the overlay root every render branch portals. How: This wraps the dim and the hidden measurer here. */ }


				{ dimDivEle }{ /* What: Dim Element Render. Why: The page stays dimmed until the coach can be shown, or the tour skips itself. How: This renders dimDivEle unchanged. */ }



				{ meaCoaEle }{ /* What: Measure Coach Element Render. Why: The measurer must already be mounted so its height is ready once the target is found. How: This renders meaCoaEle unchanged. */ }


			</TouOveCom>


		);


	}



	// #region Coach Layout Values

	const spoPadNum = spoPadFun( curSteObj );                                             // What: Spotlight Pad Number. Why: See the position-tracking effect's own spoPadNum comment above, this is the render-time twin of that same value. How: This is 0 for a cirBoo step, otherwise the normal m02 step.
	const coaLayObj = coaLayFun( curRecObj, coaHeiNum, coaWidNum, vieWidNum, vieHeiNum ); // What: Coach Layout Object. Why: This is the same shared math plaTarFun uses imperatively every frame, kept here too as the coach's own first-paint value each step and the eventual React-driven fallback once it catches up. How: This calls coaLayFun with the current curRecObj, coaHeiNum, and the current viewport/coach sizes; catBoo needs no special branch here at all any more, letting it fall through to the exact same below/above logic every other step already uses is what lets the coach flip to sit below the target (arrow up) once there is room, instead of only ever attaching above it, since catBoo's own remaining job is upstream of this (skipping decResFun's own padding and giving briTarFun a precise initial scroll target).
	const arrHorNum = arrHorFun( curRecObj, coaLayObj.left, coaWidNum );                  // What: Arrow Horizontal Number. Why: The real, visible coach's own render-time arrow position needs the same math plaTarFun uses imperatively. How: This calls arrHorFun with the current curRecObj and coaLayObj's own left.

	// #endregion Coach Layout Values



	return porBodFun( // What: Tour Overlay Portal Return. Why: The overlay must render onto document.body so it clamps to the viewport instead of being clipped by an ancestor's own overflow. How: This portals the measurer, the spotlight, and the real coach together.


		<TouOveCom>{ /* What: Tour Overlay Component. Why: This is the overlay root every render branch portals. How: This wraps the hidden measurer, the spot, and the coach together. */ }


			{ meaCoaEle }{ /* What: Measure Coach Element Render. Why: The hidden measurer must stay mounted for every render this branch produces, not just the early pre-resolve branch above, so meaCoaRef's own layout effect keeps measuring the step's real, current height. How: This renders the same meaCoaEle already built above, unchanged in this branch. */ }



			<div
				ref={ spoEleRef }

				className={` ${ cssModObj.touSpoDiv }   ${ shoPulBoo ? cssModObj.touSpoDivPulse : '' } `}

				style={{
					...spoBoxFun( curRecObj, spoPadNum ), // What: Spotlight Box Spread. Why: The render draws the same padded box plaTarFun writes. How: This spreads spoBoxFun's box into the style.

					transition : 'none'
				}}

				data-spot-drag-active={ draActBoo || undefined } // What: Spot Drag Active Attribute. Why: The spotlight drops its dimming shadow while a group or item is dragged, so the page underneath stays visible. How: This sets the presence-only attribute while draActBoo is true and removes it otherwise, since undefined leaves it off.
			/>{ /* What: Tour Spotlight Div Element. Why: This is the actual highlight box drawn around the target. How: This pads curRecObj outward by spoPadNum on every side, disables any CSS transition since plaTarFun already moves it imperatively every frame, and marks its drag state with data-spot-drag-active and its pulse with a module class. */ }{ /* The highlight border itself stays during a drag (still marks the section being dragged); only its box-shadow, which is what dims the rest of the page (the touSpoDiv trick: a giant shadow darkens everything outside its own bounds), drops out, via the data-spot-drag-active override. Otherwise the darkened background would make it hard to see exactly where the group is landing. */ }



			{ !draActBoo && ( // What: Coach Visibility Check. Why: The coach card must hide entirely during a drag gesture, per draActBoo's own doc comment above. How: This renders the coach only while no drag is in progress.


				<CoaCarCom
					ref={ reaCoaRef }

					carClaStr={` ${ cssModObj.coaCarDiv }   ${ coaLayObj.arrStr === 'coaCarDiv--up' ? cssModObj.coaCarDivUp : '' }   ${ coaLayObj.arrStr === 'coaCarDiv--down' ? cssModObj.coaCarDivDown : '' } `}
					carStyObj={{ // What: Card Style Object. Why: The coach has to sit beside its target with its arrow pointing at it. How: This places the card from the measured layout and hands the arrow its offset through a custom property.
						'--coa-arr-off' : arrHorNum + 'px',
						left            : coaLayObj.left,
						top             : coaLayObj.top,
						width           : coaWidNum
					}}
					curSteNum={ curSteNum }
					curSteObj={ curSteObj }
					priLabStr={ priLabStr }
					totSteNum={ totSteNum }

					onBacCoaFun={ bacSteFun }
					onPriCoaFun={ priActFun }
					onSkiCoaFun={ skiTouFun }
				/> // What: Coach Card Component. Why: This is the real, visible, interactive coach card. How: This positions itself from coaLayObj, coaWidNum, and arrHorNum, renders its own arrow direction class, and wires its buttons to the tour's own handlers.


			) }


		</TouOveCom>


	);


}

// #endregion GuiTouCom

// #endregion Components



// #region Exports

export { GuiTouCom, todTopFun, type TouSteTyp }; // What: Named Exports. Why: GuiTouCom is the shared tour engine, TouSteTyp types its steps, and todTopFun returns a finished tour to a top-scrolled Today. How: This exports all three by name.

// #endregion Exports


