


// #region Imports

import { COA_CAR_STR } from '../support/app.ts';     // What: Coach Card String. Why: Most steps are read and advanced through the coach card. How: This selects the visible card.
import { expect      } from '@playwright/test';      // What: Expect. Why: The run asserts how the launcher and App Features tours ended and that no page errors were logged. How: This makes the assertions.
import { FIX_DAY_STR } from '../support/app.ts';     // What: Fixture Day String. Why: Tours run on the suites' fixed day. How: This is that Chicago date.
import { insClcFun   } from '../support/clock.ts';   // What: Install Clock Function. Why: Tours run on a fixed day. How: This installs the fake clock.
import { INT_MOD_STR } from '../support/app.ts';     // What: Intro Modal String. Why: The Welcome tour and each launcher's tour open from an intro modal. How: This selects it.
import { SCA_WID_ARR } from '../support/app.ts';     // What: Scan Width Array. Why: The whole onboarding runs at a phone and a desktop width. How: This lists the two viewport widths.
import { selTabFun   } from '../support/app.ts';     // What: Select Tab Function. Why: Replay starts from Settings. How: This switches tabs.
import { sizPagFun   } from '../support/app.ts';     // What: Size Page Function. Why: Each test runs at one width with a height that suits it. How: This sizes the viewport.
import { test        } from '@playwright/test';      // What: Test. Why: Each width runs the whole onboarding as one test. How: This declares them.
import { waiStaFun   } from '../support/storage.ts'; // What: Wait State Function. Why: Tour outcomes land a moment after each tour. How: This waits for them.
import { watErrFun   } from '../support/watch.ts';   // What: Watch Errors Function. Why: A tour fails on any page error. How: This collects them.


import type { Page } from '@playwright/test'; // What: Page. Why: The driver steers the page. How: This types the page parameters.

// #endregion Imports



/**
 * tours.spec.ts = Tours Spec
 *
 * @summary
 * Runs the whole new-user onboarding from an empty install, at a phone and a
 * desktop width, through every kind of tour it offers, such as the Welcome
 * tour from its intro modal, ending with Replay from Settings, which brings
 * the Welcome tour back. Each tour must finish rather than skip itself, which
 * the saved checklist and App Features records confirm, and the whole run must
 * log no page or console errors.
 *
 * One driver walks every tour. A tour is running while the body carries
 * data-tour-active or an intro modal is open, and its coach card hides for a
 * moment between steps (while the tour switches tabs or finds the next
 * target), so a missing card only means the tour ended once neither is left.
 * Each step's card either has an enabled "Next", "Done", or "Dismiss" button,
 * which the driver clicks, or wants the highlighted element itself clicked.
 * The tour's dim ignores the pointer and its click guard blocks clicks off
 * the target, so the driver waits for the spotlight to stop moving, then
 * clicks its center, then each clickable element showing inside it, until the
 * step advances. A step that never advances fails the test with its text.
 *
 * Shorter tests check what a person can do besides finishing, such as going
 * back a step.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const BAC_POS_OBJ = { x : 4, y : 4 };                                                                                        // What: Backdrop Position Object. Why: Backdrop taps and drags need a spot outside every intro card. How: This is the scrim's top left corner.
const CLI_SEL_STR = 'button, [role="button"], a[href], summary';                                                             // What: Clickable Selector String. Why: A click step's target is one of the page's clickable elements. How: This matches each kind.
const FEA_BUT_STR = '[data-element-name-hook~="appFeaSec"] [data-element-name-hook~="carCheBut"][aria-label^="Start the "]'; // What: Feature Button String. Why: Each unplayed App Features card offers Start. How: This selects those buttons.
const LAU_BUT_STR = '[data-element-name-hook~="tutCarArt"] [data-element-name-hook~="carCheBut"][aria-label^="Start the "]'; // What: Launcher Button String. Why: Each unplayed checklist launcher offers Start. How: This selects those buttons.
const TOD_TAB_STR = '[data-element-name-hook~="todTabDiv"]';                                                                 // What: Today Tab String. Why: Every launcher's tour returns to Today when it ends. How: This selects the Today tab's root.

// #endregion Constants



// #region Helpers

// #region begModFun

/**
 * begModFun = Begin Modal Function
 *
 * @summary
 * Starts the tour behind an intro modal by clicking its primary button, the
 * first in the dialog. Each launcher's tour and the Welcome tour open on one,
 * so the modal not opening within fifteen seconds fails the test.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page showing the modal.
 *
 * @returns A promise that settles once the button is clicked, with no value.
 *
 * @example
 * ```ts
 * await begModFun(curPagObj) // => Promise<void>
 * ```
 *
*/

const begModFun = async ( curPagObj : Page ) : Promise< void > => { // What: Begin Modal Function. Why: The Welcome tour and each launcher's tour start from their intro modals. How: This waits for the modal and clicks its primary button.


	await curPagObj.locator( INT_MOD_STR ).waitFor( { timeout : 15000 } ); // What: Modal Wait. Why: The modal opens a moment after the launcher. How: This waits for it.

	await curPagObj.locator( INT_MOD_STR ).getByRole( 'button' ).first().click(); // What: Begin Click Call. Why: The primary button starts the tour. How: This clicks the dialog's first button.


};

// #endregion begModFun



// #region canCheFun

/**
 * canCheFun = Cancel Check Function
 *
 * @summary
 * Checks that a declined tutorial's intro modal has closed, then waits until
 * the saved checklist holds a given number of cancelled entries.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page that showed the modal.
 * @param canCouNum - Cancel Count Number: How many entries must be
 *                    cancelled.
 * @param waiLabStr - Wait Label String: Names the wait in a failure.
 *
 * @returns A promise that settles once the entries are saved, with no value.
 *
 * @example
 * ```ts
 * await canCheFun(curPagObj, 1, 'tap cancelled the tutorial')
 * // => Promise<void>
 * ```
 *
*/

const canCheFun = async ( curPagObj : Page, canCouNum : number, waiLabStr : string ) : Promise< void > => { // What: Cancel Check Function. Why: A backdrop tap and Escape must each record what the skip button does. How: This checks the modal is gone and waits for the saved count.


	await expect( curPagObj.locator( INT_MOD_STR ) ).toHaveCount( 0 ); // What: Closed Assertion. Why: The press closes the card. How: This expects it gone.

	await waiStaFun( curPagObj, ( staAppObj ) => Object.values( staAppObj.onboarding.checklist ).filter( ( cheEntObj ) => cheEntObj.status === 'cancelled' ).length === canCouNum, waiLabStr ); // What: Cancel Saved Wait. Why: The decline must reach storage. How: This waits for the count of cancelled entries.


};

// #endregion canCheFun



// #region chaWaiFun

/**
 * chaWaiFun = Change Wait Function
 *
 * @summary
 * Waits for the coach card's text to differ from an earlier reading,
 * including the card hiding or the tour ending, which both read as empty.
 * The tour moves on asynchronously after a click, sometimes after an
 * animation or a target appearing, so each try waits a given time before
 * giving up. Returns whether the text changed in time.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the tour.
 * @param preKeyStr - Previous Key String: The card's text before the try.
 * @param waiMilNum - Wait Milliseconds Number: How long to wait for a
 *                    change.
 *
 * @returns A promise that resolves with whether the card's text changed in
 *          time.
 *
 * @example
 * ```ts
 * await chaWaiFun(curPagObj, preKeyStr, 1500) // => true
 * ```
 *
*/

const chaWaiFun = async ( curPagObj : Page, preKeyStr : string, waiMilNum : number ) : Promise< boolean > => curPagObj.waitForFunction( ( [ coaSelStr, oldKeyStr ] ) => ( document.querySelector< HTMLElement >( coaSelStr )?.innerText.slice( 0, 200 ) || '' ) !== oldKeyStr, [ COA_CAR_STR, preKeyStr ], { timeout : waiMilNum } ).then( () => true, () => false ); // What: Change Wait Function. Why: Each try waits for the card to change. How: This polls the card's text in the page and turns a timeout into false.

// #endregion chaWaiFun



// #region coaKeyFun

/**
 * coaKeyFun = Coach Key Function
 *
 * @summary
 * Reads the visible coach card's text, cut to its first 200 characters, as a
 * key that changes once a step advances. Returns an empty string when no card
 * shows.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the tour.
 *
 * @returns A promise that resolves with the card's text key, or an empty
 *          string.
 *
 * @example
 * ```ts
 * await coaKeyFun(curPagObj) // => 'Welcome to ...'
 * ```
 *
*/

const coaKeyFun = async ( curPagObj : Page ) : Promise< string > => curPagObj.evaluate( ( coaSelStr ) => document.querySelector< HTMLElement >( coaSelStr )?.innerText.slice( 0, 200 ) || '', COA_CAR_STR ); // What: Coach Key Function. Why: A step has advanced once its card's text changes. How: This reads the visible card's text, or empty when there's none.

// #endregion coaKeyFun



type RecBoxTyp = { height : number, width : number, x : number, y : number }; // What: Rect Box Type. Why: The driver clicks the middle of rects measured in the page. How: This describes a measured rect's position and size.

// #region advSteFun

/**
 * advSteFun = Advance Step Function
 *
 * @summary
 * Tries to move the current step on: an enabled "Next", "Done", or "Dismiss"
 * button first, then the spotlight's center, then the center of each clickable
 * element showing inside the spotlight, skipping any covered by something
 * else, such as the coach card. The spotlight follows its target every frame,
 * which can still be moving as a step begins (a form shrinking while an editor
 * collapses), so the rects are measured once the spotlight has held still for
 * three frames with no animation playing, or after two seconds. The button and
 * the center get five seconds each, since a click step can wait on an
 * animation or a new target before advancing, and each further element gets a
 * second and a half. Off-target clicks are blocked by the tour's own click
 * guard, so a wrong guess does nothing. Returns whether the step advanced.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the tour.
 *
 * @returns A promise that resolves with whether the step advanced.
 *
 * @example
 * ```ts
 * await advSteFun(curPagObj) // => true
 * ```
 *
*/

const advSteFun = async ( curPagObj : Page ) : Promise< boolean > => { // What: Advance Step Function. Why: Every step advances by its button or by clicking its target. How: This tries each way until the card changes.


	const preKeyStr = await coaKeyFun( curPagObj ); // What: Previous Key String. Why: An advance changes the card. How: This reads the card first.



	// #region Next Button Try

	const nexButLoc = curPagObj.locator( COA_CAR_STR ).getByRole( 'button', { name : /^(Next ›|Done|Dismiss)$/ } ); // What: Next Button Locator. Why: Most steps advance by their primary button. How: This finds it by label.


	if ( await nexButLoc.count() && await nexButLoc.first().isEnabled() ) { // What: Next Try Check. Why: An enabled primary button advances the step, while a click step disables it. How: This clicks it when it's enabled.


		await nexButLoc.first().click(); // What: Next Click Call. Why: The primary button moves the tour on. How: This clicks it.



		if ( await chaWaiFun( curPagObj, preKeyStr, 5000 ) ) return true; // What: Next Advance Return. Why: The click usually advances the step. How: This returns once the card changes.


	}

	// #endregion Next Button Try



	// #region Target Click Try

	const tarRecArr = await curPagObj.evaluate( async ( cliSelStr ) => { // What: Target Rect Array. Why: A click step advances on a click on its target, which lies under the spotlight. How: This waits for the spotlight to settle, then measures it and every clickable element showing inside it.


		const spoDomEle = Array.from( document.querySelectorAll( '[data-element-name-hook~="touOveDiv"] div' ) ).find( ( curDomEle ) => /touSpoDiv/.test( curDomEle.className ) ); // What: Spotlight DOM Element. Why: The spotlight sits over the target and carries no hook of its own. How: This finds it by its module class inside the tour overlay.


		if ( !spoDomEle ) return []; // What: No Spotlight Return. Why: Some steps highlight nothing. How: This returns no targets.



		// #region Spotlight Settling

		let preRecStr = ''; // What: Previous Rect String. Why: A still spotlight reads the same rect frame after frame. How: This holds the last frame's rect as JSON, starting empty so the first read never matches.
		let staCouNum = 0;  // What: Stable Count Number. Why: One matching pair of frames can fall between two steps of a slow animation. How: This counts the frames in a row whose rect matched the one before.

		const begTimNum = performance.now(); // What: Begin Time Number. Why: A spotlight that never holds still mustn't stall the step. How: This records when the wait began, for its two second cap.


		while ( staCouNum < 3 && performance.now() - begTimNum < 2000 ) { // What: Spotlight Settle Loop. Why: A step can begin while its target is still moving, such as a form shrinking as an editor collapses, and a click measured mid-move lands on the dim. How: This reads the spotlight's rect each frame until three frames in a row match with no animation playing, or two seconds pass.


			await new Promise( ( resProFun ) => requestAnimationFrame( resProFun ) ); // What: Frame Wait Call. Why: The spotlight moves once per frame. How: This resolves on the next animation frame.


			const curRecStr = JSON.stringify( spoDomEle.getBoundingClientRect() );                                                                                          // What: Current Rect String. Why: Two rects compare most simply as text. How: This reads the spotlight's rect as JSON.
			const finAniBoo = document.getAnimations().some( ( curAniObj ) => curAniObj.playState === 'running' && curAniObj.effect?.getTiming().iterations !== Infinity ); // What: Finite Animation Boolean. Why: The spotlight can hold still for a few frames before a collapse moving its target gets going. How: This checks for any running animation or transition that will end, leaving out endless ones such as the spotlight's pulse.


			staCouNum = curRecStr === preRecStr && !finAniBoo ? staCouNum + 1 : 0; // What: Stable Count Assignment. Why: Any movement, or an animation still playing, restarts the count. How: This adds one for a still frame and resets to zero otherwise.

			preRecStr = curRecStr; // What: Previous Rect Assignment. Why: The next frame compares against this one. How: This stores the rect just read.


		}

		// #endregion Spotlight Settling



		// #region Target Measuring

		const spoRecObj = spoDomEle.getBoundingClientRect(); // What: Spotlight Rect Object. Why: The target lies under it. How: This measures it.


		const insEleArr = Array.from( document.querySelectorAll( cliSelStr ) ).filter( ( curDomEle ) => { // What: Inside Element Array. Why: Only elements showing inside the spotlight can be the target. How: This keeps those whose center sits inside it and isn't covered.


			const curRecObj = curDomEle.getBoundingClientRect();                 // What: Current Rect Object. Why: An element counts as inside by its center. How: This measures it.
			const cenXcoNum = curRecObj.left + curRecObj.width / 2;              // What: Center X-Coordinate Number. Why: The click lands on the center. How: This finds its horizontal center.
			const cenYcoNum = curRecObj.top + curRecObj.height / 2;              // What: Center Y-Coordinate Number. Why: The click lands on the center. How: This finds its vertical center.
			const hitDomEle = document.elementFromPoint( cenXcoNum, cenYcoNum ); // What: Hit DOM Element. Why: A covered element, such as one under the coach card, can't be clicked. How: This finds what a click there would hit.

			const insXcoBoo = cenXcoNum > spoRecObj.left && cenXcoNum < spoRecObj.right; // What: Inside X-Coordinate Boolean. Why: The center must sit between the spotlight's sides. How: This compares it with both.
			const insYcoBoo = cenYcoNum > spoRecObj.top && cenYcoNum < spoRecObj.bottom; // What: Inside Y-Coordinate Boolean. Why: The center must sit between the spotlight's top and bottom. How: This compares it with both.
			const visHitBoo = !!hitDomEle && curDomEle.contains( hitDomEle );            // What: Visible Hit Boolean. Why: A click must reach the element itself. How: This checks the hit lands on it or inside it.



			return insXcoBoo && insYcoBoo && visHitBoo; // What: Inside Return. Why: The element is a candidate only when all three hold. How: This combines them.


		} );

		// #endregion Target Measuring



		return [ spoRecObj, ...insEleArr.map( ( curDomEle ) => curDomEle.getBoundingClientRect() ) ].map( ( curRecObj ) => curRecObj.toJSON() as RecBoxTyp ); // What: Target Rects Return. Why: The caller clicks the spotlight's center first, then each candidate. How: This returns their plain rects in that order. // What: Type Assertion Note. Why: A DOMRect's toJSON is typed as any, but it always holds a plain copy of the rect. How: The as tells TypeScript it's a RecBoxTyp.


	}, CLI_SEL_STR ); // What: Clickable Selector Argument. Why: The page function needs the clickable selector, which lives in Node. How: This passes CLI_SEL_STR in.


	for ( const [ recIndNum, curRecObj ] of tarRecArr.entries() ) { // What: Target Loop. Why: The spotlight's center often lands on the target, and otherwise one of the elements inside it is the target. How: This clicks each in turn.


		await curPagObj.mouse.click( curRecObj.x + curRecObj.width / 2, curRecObj.y + curRecObj.height / 2 ); // What: Target Click Call. Why: A real click passes through the dim to what's under it. How: This clicks the rect's center.



		if ( await chaWaiFun( curPagObj, preKeyStr, recIndNum ? 1500 : 5000 ) ) return true; // What: Target Advance Return. Why: The right click advances the step, and the spotlight's center gets longer since it usually is the target. How: This returns once the card changes.


	}

	// #endregion Target Click Try



	return false; // What: Stuck Return. Why: Nothing advanced the step. How: This reports it.


};

// #endregion advSteFun



// #region modStaFun

/**
 * modStaFun = Modal Stays Function
 *
 * @summary
 * Checks that the open intro modal is still showing, after giving a wrong
 * close half a second to happen.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page showing the modal.
 * @param actNamStr - Action Name String: Names the press in a failure.
 *
 * @returns A promise that settles once the modal is checked, with no value.
 *
 * @example
 * ```ts
 * await modStaFun(curPagObj, 'Escape') // => Promise<void>
 * ```
 *
*/

const modStaFun = async ( curPagObj : Page, actNamStr : string ) : Promise< void > => { // What: Modal Stays Function. Why: Some presses must leave the modal open. How: This waits, then checks the modal.


	await curPagObj.waitForTimeout( 500 ); // What: Leave Wait. Why: A wrong close would take a moment to show. How: This gives it half a second.

	await expect( curPagObj.locator( INT_MOD_STR ), `${ actNamStr } leaves the modal open` ).toBeVisible(); // What: Modal Open Assertion. Why: The press must not close the modal. How: This expects it showing.


};

// #endregion modStaFun



// #region opeEmpFun

/**
 * opeEmpFun = Open Empty Function
 *
 * @summary
 * Opens the app as an empty install on the suites' fixed day: sizes the page
 * to a width, installs the fake clock, and loads the app.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the app in.
 * @param vieWidNum - Viewport Width Number: The width to size the page to.
 *
 * @returns A promise that settles once the app has loaded, with no value.
 *
 * @example
 * ```ts
 * await opeEmpFun(curPagObj, 375) // => Promise<void>
 * ```
 *
*/

const opeEmpFun = async ( curPagObj : Page, vieWidNum : number ) : Promise< void > => { // What: Open Empty Function. Why: Each test starts from an empty install. How: This sizes the page, installs the clock, and loads the app.


	await sizPagFun( curPagObj, vieWidNum ); // What: Page Size Call. Why: Each test runs at one width. How: This sizes the page, phone-tall below tablet width.

	await insClcFun( curPagObj, FIX_DAY_STR, 10 ); // What: Clock Install Call. Why: Tours run on a fixed day. How: This installs the fake clock.

	await curPagObj.goto( '/' ); // What: App Load Call. Why: An empty install shows the Welcome modal. How: This opens the app.


};

// #endregion opeEmpFun



// #region runTouFun

/**
 * runTouFun = Run Tour Function
 *
 * @summary
 * Walks the running tour to its end. Before each step it waits for the
 * coach card to show, or for the tour to stop running, since the card hides
 * for a moment between steps. The tour has ended once the body has lost
 * data-tour-active, no intro modal is open, and no card returns within two
 * seconds, since the tour can drop the attribute for a moment as it
 * remounts. Throws with the stuck step's text when a step won't advance,
 * when the card never comes back while the tour is still running, or after
 * 40 steps.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the tour.
 * @param touNamStr - Tour Name String: Names the tour in a failure.
 *
 * @returns A promise that settles once the tour has ended, with no value.
 *
 * @example
 * ```ts
 * await runTouFun(curPagObj, 'welcome') // => Promise<void>
 * ```
 *
*/

const runTouFun = async ( curPagObj : Page, touNamStr : string ) : Promise< void > => { // What: Run Tour Function. Why: Every tour is walked the same way. How: This advances steps until the tour stops running.


	await curPagObj.locator( COA_CAR_STR ).first().waitFor( { timeout : 15000 } ); // What: Coach Wait. Why: The tour starts once its card shows. How: This waits for it.



	for ( let steIndNum = 0; steIndNum < 40; steIndNum++ ) { // What: Step Loop. Why: Each step is advanced in turn. How: This runs until the tour ends.


		await curPagObj.waitForFunction( ( [ coaSelStr, intSelStr ] ) => { // What: Settle Wait. Why: The card hides for a moment between steps. How: This waits until a card shows or the tour has stopped running, and fails when neither happens.


			const coaShoBoo = !!document.querySelector( coaSelStr );             // What: Coach Shown Boolean. Why: A showing card means the step has settled. How: This looks for the card.
			const intGonBoo = !document.querySelector( intSelStr );              // What: Intro Gone Boolean. Why: An intro modal still up means the tour is between parts. How: This is true without one.
			const touEndBoo = !document.body.hasAttribute( 'data-tour-active' ); // What: Tour Ended Boolean. Why: A stopped tour shows no more cards. How: This checks the body mark.

			const setDonBoo = coaShoBoo || ( touEndBoo && intGonBoo ); // What: Settle Done Boolean. Why: The wait ends on a card or a finished tour. How: This combines the three checks.



			return setDonBoo; // What: Settle Done Return. Why: The wait polls for this. How: This returns the combined check.


		}, [ COA_CAR_STR, INT_MOD_STR ], { timeout : 15000 } ).catch( () => { throw new Error( `${ touNamStr } tour is running with no coach card` ); } ); // What: No Card Catch. Why: A running tour with no coach card is a failure the report should name. How: This replaces the wait's timeout with an error naming the tour.



		if ( !await curPagObj.locator( COA_CAR_STR ).count() && !await chaWaiFun( curPagObj, '', 2000 ) ) return; // What: Ended Return. Why: The tour can drop data-tour-active for a moment as it remounts, so it has ended only once no card comes back. How: This gives a missing card two seconds to return and stops when none does.



		const steKeyStr = await coaKeyFun( curPagObj ); // What: Step Key String. Why: A stuck step is reported by its text. How: This reads it.



		if ( !await advSteFun( curPagObj ) ) throw new Error( `${ touNamStr } tour stuck on: ${ steKeyStr }` ); // What: Stuck Guard. Why: A step that won't advance is a failure. How: This throws with the step's text.


	}



	throw new Error( `${ touNamStr } tour never ended` ); // What: Endless Error. Why: A tour still running after 40 steps hasn't ended. How: This throws.


};

// #endregion runTouFun



// #region lauRunFun

/**
 * lauRunFun = Launcher Run Function
 *
 * @summary
 * Plays the first unplayed launcher card matching a selector: clicks its
 * Start button, begins the tour from its intro modal, walks the tour to its
 * end, and waits for Today, where every launcher's tour returns. Checklist
 * launchers and App Features cards both work this way.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page showing the launchers.
 * @param butSelStr - Button Selector String: Matches the unplayed
 *                    launchers' Start buttons.
 *
 * @returns A promise that settles once the tour has ended back on Today, with
 *          no value.
 *
 * @example
 * ```ts
 * await lauRunFun(curPagObj, LAU_BUT_STR) // => Promise<void>
 * ```
 *
*/

const lauRunFun = async ( curPagObj : Page, butSelStr : string ) : Promise< void > => { // What: Launcher Run Function. Why: Every launcher card plays its tour the same way. How: This starts the first unplayed one and walks its tour.


	// #region Launcher Lookup

	const lauButLoc = curPagObj.locator( butSelStr ).first();                 // What: Launcher Button Locator. Why: The cards are played in order. How: This finds the first unplayed one.
	const lauLabStr = ( await lauButLoc.getAttribute( 'aria-label' ) ) || ''; // What: Launcher Label String. Why: A failure names the tour. How: This reads the launcher's label.

	// #endregion Launcher Lookup



	// #region Tour Play

	await lauButLoc.click(); // What: Launcher Click Call. Why: The launcher opens its tour's modal. How: This clicks it.

	await begModFun( curPagObj ); // What: Tour Begin Call. Why: Each tour starts from its modal. How: This clicks its primary button.

	await runTouFun( curPagObj, lauLabStr ); // What: Tour Run Call. Why: The tour must finish. How: This walks it.

	await curPagObj.locator( TOD_TAB_STR ).waitFor( { timeout : 15000 } ); // What: Today Return Wait. Why: The next launcher lives on Today, where every tour ends. How: This waits for the Today tab.

	// #endregion Tour Play


};

// #endregion lauRunFun



// #region lauAllFun

/**
 * lauAllFun = Launcher All Function
 *
 * @summary
 * Plays unplayed launcher cards matching a selector, one at a time, until none
 * remain, and counts them. Throws once more than a given number have been
 * played, since a card that stays unplayed after its tour would loop forever.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page showing the launchers.
 * @param butSelStr - Button Selector String: Matches the unplayed
 *                    launchers' Start buttons.
 * @param maxCouNum - Maximum Count Number: The most launchers expected.
 * @param endMesStr - Endless Message String: The error thrown past that
 *                    number.
 *
 * @returns A promise that resolves with the number of launchers played.
 *
 * @example
 * ```ts
 * await lauAllFun(curPagObj, LAU_BUT_STR, 20, 'never ran out') // => 6
 * ```
 *
*/

const lauAllFun = async ( curPagObj : Page, butSelStr : string, maxCouNum : number, endMesStr : string ) : Promise< number > => { // What: Launcher All Function. Why: The checklist and App Features cards are each run through the same way. How: This plays the next unplayed card until none remain.


	let runCouNum = 0; // What: Run Count Number. Why: The caller checks a record for every card played. How: This counts the cards played.


	while ( await curPagObj.locator( butSelStr ).count() ) { // What: Launcher Loop. Why: Every matching card runs its tour. How: This plays the next unplayed one until none remain.


		if ( ++runCouNum > maxCouNum ) throw new Error( endMesStr ); // What: Endless Guard. Why: A card that stays unplayed after its tour would loop forever. How: This throws past the limit.



		await lauRunFun( curPagObj, butSelStr ); // What: Launcher Run Call. Why: Each card's tour must finish. How: This plays it.


	}



	return runCouNum; // What: Run Count Return. Why: The caller compares it with the saved records. How: This returns the count.


};

// #endregion lauAllFun

// #endregion Helpers



// #region Module Init

test.use( { contextOptions : { reducedMotion : 'reduce' } } ); // What: Page Options Call. Why: Tours wait on animations, which reduced motion shortens. How: This turns on reduced motion.


for ( const vieWidNum of SCA_WID_ARR ) test( `the whole onboarding at ${ vieWidNum.toLocaleString( 'en-US' ) }px`, async ( { page : curPagObj } ) => { // What: Onboarding Test Loop. Why: Tours lay out differently on phones and desktops. How: This runs the whole onboarding at each width.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: Any page error fails the run. How: This collects them.



	await opeEmpFun( curPagObj, vieWidNum ); // What: Empty Open Call. Why: The onboarding starts from an empty install. How: This opens the app at the test's width.



	// #region Welcome Tour And Checklist

	await begModFun( curPagObj ); // What: Welcome Begin Call. Why: The Welcome tour starts from its modal. How: This clicks "Take the quick tour".

	await runTouFun( curPagObj, 'welcome' ); // What: Welcome Run Call. Why: The Welcome tour must finish. How: This walks it.

	await curPagObj.locator( LAU_BUT_STR ).first().waitFor( { state : 'attached', timeout : 15000 } ); // What: Launchers Wait. Why: The Welcome tour's end puts the checklist's launchers on Today. How: This waits for the first to be rendered, since a card can still be collapsed or entering while it lands.


	const lauCouNum = await lauAllFun( curPagObj, LAU_BUT_STR, 20, 'the checklist launchers never ran out' ); // What: Launcher Count Number. Why: Every launcher must leave a finished checklist entry. How: This plays them all and counts them.


	await curPagObj.getByRole( 'button', { exact : true, name : 'Generate your list' } ).click(); // What: Generate Click Call. Why: The Generate card closes the checklist once every launcher has run. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => !!staAppObj.onboarding.checklistDone, 'checklist done' ); // What: Checklist Wait. Why: The checklist closes once generated. How: This waits for checklistDone.

	// #endregion Welcome Tour And Checklist



	// #region App Features Tours

	await runTouFun( curPagObj, 'App Features intro' ); // What: Features Intro Run Call. Why: A one-time tip introduces App Features after the checklist closes. How: This waits for it and dismisses it.

	await curPagObj.locator( FEA_BUT_STR ).first().waitFor( { state : 'attached', timeout : 15000 } ); // What: Features Wait. Why: The App Features cards follow the tip. How: This waits for the first to be rendered, since a card can still be collapsed or entering while it lands.


	const feaCouNum = await lauAllFun( curPagObj, FEA_BUT_STR, 12, 'the App Features cards never ran out' ); // What: Feature Count Number. Why: Every App Features card must leave a finished record. How: This plays them all and counts them.
	const onbStaObj = ( await waiStaFun( curPagObj, ( staAppObj ) => Object.keys( staAppObj.onboarding.appFeatures ).length === feaCouNum && !staAppObj.onboarding.activeTour, 'every App Features tour saved' ) ).onboarding; // What: Onboarding State Object. Why: Each tour's outcome is saved a moment after it ends. How: This waits until every feature has a record and no tour is active.


	expect( Object.entries( onbStaObj.checklist ).filter( ( [ , cheEntObj ] ) => cheEntObj.status !== 'finished' ), 'every launcher finished' ).toEqual( [] );            // What: Launcher Outcome Assertion. Why: Every tour must finish rather than skip. How: This lists any entry that didn't.
	expect( Object.keys( onbStaObj.checklist ).length, 'every launcher and Generate recorded' ).toBe( lauCouNum + 1 );                                                    // What: Checklist Size Assertion. Why: Each launcher and the Generate card leave one entry. How: This compares the entry count with the launchers played plus Generate.
	expect( Object.entries( onbStaObj.appFeatures ).filter( ( [ , feaEntObj ] ) => feaEntObj.status !== 'finished' ), 'every App Features tour finished' ).toEqual( [] ); // What: Feature Outcome Assertion. Why: Every feature tour must finish rather than skip. How: This lists any record that didn't.
	expect( onbStaObj.appFeaturesIntroSeen, 'App Features tip seen' ).toBe( true );                                                                                       // What: Intro Seen Assertion. Why: Dismissing the tip records it as seen. How: This expects the flag.

	// #endregion App Features Tours



	// #region Replay From Settings

	await selTabFun( curPagObj, 'settings' ); // What: Settings Switch Call. Why: Replay lives in Settings. How: This switches tabs.

	await curPagObj.locator( '[data-element-name-hook~="repTouDiv"]' ).getByRole( 'button', { name : 'Replay Tour' } ).click(); // What: Replay Click Call. Why: Replay restarts the Welcome tour. How: This clicks it.

	await begModFun( curPagObj ); // What: Replay Begin Call. Why: Replay reopens the Welcome modal. How: This begins the tour.

	await runTouFun( curPagObj, 'replayed welcome' ); // What: Replay Run Call. Why: The replayed tour must finish too. How: This walks it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.onboarding.welcomed && !staAppObj.onboarding.activeTour, 'replayed welcome saved' ); // What: Replay Saved Wait. Why: The replayed tour must leave onboarding welcomed with no tour active. How: This waits for both.

	// #endregion Replay From Settings



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: No Errors Assertion. Why: The whole onboarding must run cleanly. How: This expects no errors.


} );



test( 'an intro modal closes on Escape and a backdrop tap, but the welcome one does not', async ( { page : curPagObj } ) => { // What: Intro Dismiss Test. Why: A tutorial's intro card declines on Escape or a backdrop tap, while the first-run welcome card stays button-only. How: This checks each press on the welcome card, then on two launchers' cards.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: Any page error fails the run. How: This collects them.



	// #region Page Setup

	await opeEmpFun( curPagObj, SCA_WID_ARR[ 0 ] ); // What: Empty Open Call. Why: The backdrop beside the card is narrowest on a phone. How: This opens the app at the first scan width.


	const intModLoc = curPagObj.locator( INT_MOD_STR ); // What: Intro Modal Locator. Why: Each check reads the open modal. How: This finds it.

	// #endregion Page Setup



	// #region Welcome Card Stays

	await intModLoc.waitFor( { timeout : 15000 } ); // What: Welcome Wait. Why: The modal opens after the app loads. How: This waits for it.

	await curPagObj.keyboard.press( 'Escape' ); // What: Escape Press Call. Why: The welcome card must ignore Escape. How: This presses it.

	await modStaFun( curPagObj, 'Escape on the welcome card' ); // What: Welcome Escape Check. Why: The card must stay. How: This checks it.

	await intModLoc.click( { position : BAC_POS_OBJ } ); // What: Backdrop Click Call. Why: The welcome card must ignore a backdrop tap. How: This clicks the backdrop's corner.

	await modStaFun( curPagObj, 'a backdrop tap on the welcome card' ); // What: Welcome Tap Check. Why: The card must stay. How: This checks it.

	await intModLoc.getByRole( 'button', { name : 'I’ll explore myself' } ).click(); // What: Welcome Skip Click. Why: The launchers follow a skipped welcome. How: This presses the skip button.

	// #endregion Welcome Card Stays



	// #region Tutorial Card Skips

	const lauButLoc = curPagObj.locator( LAU_BUT_STR ).first(); // What: Launcher Button Locator. Why: Each dismissal needs a tutorial card. How: This finds the first unplayed launcher.


	await lauButLoc.click(); // What: Launcher Click Call. Why: The launcher opens its intro modal. How: This clicks it.

	await intModLoc.getByRole( 'heading' ).click(); // What: Card Click Call. Why: A tap on the card must not decline the tour. How: This clicks its heading.

	await modStaFun( curPagObj, 'a tap on the card' ); // What: Card Tap Check. Why: The card must stay. How: This checks it.



	const heaBoxObj = ( await intModLoc.getByRole( 'heading' ).boundingBox() )!; // What: Heading Box Object. Why: The drag starts on the card. How: This reads the heading's place. // What: Non-Null Note. Why: The heading was just clicked, so it's drawn. How: The ! tells TypeScript the box is set.


	await curPagObj.mouse.move( heaBoxObj.x + 5, heaBoxObj.y + 5 ); // What: Drag Start Move. Why: The drag starts on the card. How: This moves onto the heading.

	await curPagObj.mouse.down(); // What: Drag Press Call. Why: The press lands on the card. How: This presses the button.

	await curPagObj.mouse.move( BAC_POS_OBJ.x, BAC_POS_OBJ.y ); // What: Drag End Move. Why: The release lands on the backdrop. How: This moves to its corner.

	await curPagObj.mouse.up(); // What: Drag Release Call. Why: A drag off the card isn't a tap on the backdrop. How: This releases there.

	await modStaFun( curPagObj, 'a drag from the card to the backdrop' ); // What: Drag Check. Why: The card must stay. How: This checks it.

	await intModLoc.click( { position : BAC_POS_OBJ } ); // What: Backdrop Click Call. Why: A backdrop tap declines the tour. How: This clicks the backdrop's corner.

	await canCheFun( curPagObj, 1, 'tap cancelled the tutorial' ); // What: Tap Cancel Check. Why: A backdrop tap records what the skip button does. How: This checks the card closed and one entry was saved.



	await lauButLoc.click(); // What: Next Launcher Click Call. Why: Escape needs a card of its own. How: This opens the next unplayed launcher.

	await intModLoc.waitFor( { timeout : 15000 } ); // What: Next Modal Wait. Why: Escape needs the card up. How: This waits for it.

	await curPagObj.keyboard.press( 'Escape' ); // What: Escape Skip Call. Why: Escape declines the tour. How: This presses it.

	await canCheFun( curPagObj, 2, 'Escape cancelled the tutorial' ); // What: Escape Cancel Check. Why: Escape records what the skip button does. How: This checks the card closed and a second entry was saved.

	await expect( curPagObj.locator( 'body' ) ).not.toBeFocused(); // What: Focus Kept Assertion. Why: A skipped card hands focus on. How: This expects focus off the page body.

	// #endregion Tutorial Card Skips



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: No Errors Assertion. Why: Dismissing cards must run cleanly. How: This expects no errors.


} );



test( 'Back from the rename step discards a name another group has', async ( { page : curPagObj } ) => { // What: Rename Back Test. Why: A taken name holds the rename field open, so going back has to put the real name back before the field can close. How: This types a taken name at the Today tour's rename step, presses "Back", and checks the field closes on the real name.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: Any page error fails the run. How: This collects them.



	// #region Rename Step

	await opeEmpFun( curPagObj, SCA_WID_ARR[ 0 ] ); // What: Empty Open Call. Why: The Today tour's launcher shows on an empty install. How: This opens the app at the first scan width.

	await curPagObj.locator( INT_MOD_STR ).getByRole( 'button', { name : 'I’ll explore myself' } ).click(); // What: Welcome Skip Click. Why: The launchers follow a skipped welcome. How: This presses the skip button.

	await curPagObj.locator( `${ LAU_BUT_STR }[aria-label*=" Today "]` ).click(); // What: Launcher Click Call. Why: Only the Today tour has a rename step. How: This opens its intro modal.

	await begModFun( curPagObj ); // What: Tour Begin Call. Why: The tour starts from its modal. How: This clicks its primary button.

	await curPagObj.locator( COA_CAR_STR ).waitFor( { timeout : 15000 } ); // What: First Card Wait. Why: The walk reads the first step's card. How: This waits for it to show.


	const namInpLoc = curPagObj.locator( '[data-element-name-hook~="pagTouSec"] [data-element-name-hook~="groNamInp"]' ); // What: Name Input Locator. Why: The rename step opens the Page Tours group's name field. How: This finds it.


	for ( let steCouNum = 0; steCouNum < 8 && !await namInpLoc.count(); steCouNum++ ) expect( await advSteFun( curPagObj ), 'the tour step advanced' ).toBe( true ); // What: Step Walk Loop. Why: The rename step is the tour's last. How: This advances until the name field opens, for at most eight steps.

	// #endregion Rename Step



	// #region Taken Name Back

	const oldNamStr = await namInpLoc.inputValue(); // What: Old Name String. Why: The group has to keep this name. How: This reads the field before typing.


	await namInpLoc.fill( 'Reminders' ); // What: Taken Name Fill. Why: Reminders is always another section's name. How: This types it into the field.

	await curPagObj.locator( COA_CAR_STR ).getByRole( 'button', { name : 'Back' } ).click(); // What: Back Click Call. Why: Going back discards the typed name. How: This presses the card's "Back" button.

	await expect( namInpLoc, 'name field after Back' ).toHaveCount( 0 );                                                                                              // What: Field Closed Assertion. Why: The discarded rename leaves no field open. How: This waits for the field to go.
	await expect( curPagObj.locator( `[data-element-name-hook~="groNamBut"][aria-label="Rename group ${ oldNamStr }"]` ), 'group name after Back' ).toHaveCount( 1 ); // What: Name Kept Assertion. Why: The group keeps its real name. How: This finds the rename button that names it.

	// #endregion Taken Name Back



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: No Errors Assertion. Why: Going back must run cleanly. How: This expects no errors.


} );

// #endregion Module Init


