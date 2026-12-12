


// #region Imports

import AxeBuiCla from '@axe-core/playwright'; // What: Axe Builder Class. Why: axe-core finds the mechanical accessibility failures, such as low contrast and missing names. How: This runs its scan against a Playwright page.


import { expect } from '@playwright/test'; // What: Expect. Why: The skip link walk passes only when each check holds. How: This makes the assertions.


import type { AxeResults } from 'axe-core';         // What: Axe Results. Why: A scan hands back its whole result. How: This types scaAxeFun's result.
import type { Page       } from '@playwright/test'; // What: Page. Why: The overflow helper reads one page. How: This types its page parameter.
import type { Result     } from 'axe-core';         // What: Result. Why: The violation helper reads axe-core's results. How: This types one rule's result, which @axe-core/playwright's scan returns.

// #endregion Imports



/**
 * accessibility.ts = Accessibility
 *
 * @summary
 * The accessibility settings and readings the scanning specs share, such as
 * the axe-core rule sets a scan runs for WCAG 2.2 AA plus axe's best
 * practices, and helpers that turn what a scan or a page reports into lines
 * and numbers a spec can assert on.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const AXE_TAG_ARR = [ 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice' ]; // What: Axe Tag Array. Why: The app and its legal pages target WCAG 2.2 AA, which includes every earlier A and AA rule, and axe's best practices catch common problems WCAG doesn't name. How: This limits a scan to those rule sets.
const REF_WID_NUM = 320;                                                                         // What: Reflow Width Number. Why: WCAG's reflow criterion asks for no sideways scrolling at 320 CSS pixels, the width of 1,280px at 400% zoom. How: This is the viewport width a reflow check opens each page or state at.

// #endregion Constants



// #region Helpers

// #region aniEndFun

/**
 * aniEndFun = Animation End Function
 *
 * @summary
 * Waits until every animation running on the page has finished, counting one
 * that was cut short as finished, since a canceled animation rejects its
 * promise. A control that slides in on focus is judged where it lands.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose animations to wait
 *                    out.
 *
 * @returns A promise that settles once every animation has finished, with no
 *          value.
 *
 * @example
 * ```ts
 * await aniEndFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function aniEndFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.evaluate( () => Promise.all( document.getAnimations().map( ( aniCurObj ) => aniCurObj.finished.catch( () => undefined ) ) ) ); // What: Animation Finished Wait. Why: A control that slides in on focus is judged where it lands. How: This waits for every running animation to finish, counting one cut short as finished, since a canceled animation rejects its promise.


}

// #endregion aniEndFun



// #region scaAxeFun

/**
 * scaAxeFun = Scan Axe Function
 *
 * @summary
 * Runs an axe-core scan of a page against the shared rule sets, optionally
 * limited to the parts of the page that match some selectors, and hands back
 * the whole result so a spec can read the violations and the results axe
 * couldn't decide.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to scan.
 * @param incSelArr - Include Selector Array: The selectors of the only parts
 *                    to scan, or none to scan the whole page, which is the
 *                    default.
 *
 * @returns A promise that resolves with the scan's results.
 *
 * @example
 * ```ts
 * await scaAxeFun(curPagObj) // => { violations, incomplete, passes, ... }
 * ```
 *
*/

async function scaAxeFun ( curPagObj : Page, incSelArr : string[] = [] ) : Promise< AxeResults > {


	const axeBuiObj = new AxeBuiCla( { page : curPagObj } ).withTags( AXE_TAG_ARR ); // What: Axe Builder Object. Why: Every scan uses the shared rule sets. How: This builds the run for the page and limits it to those sets.


	for ( const incSelStr of incSelArr ) axeBuiObj.include( incSelStr ); // What: Include Loop. Why: A scan may cover only some parts of the page. How: This adds each selector to the run.



	return axeBuiObj.analyze(); // What: Axe Scan Return. Why: The scan's results decide the test. How: This runs the scan.


}

// #endregion scaAxeFun



// #region sidOveFun

/**
 * sidOveFun = Sideways Overflow Function
 *
 * @summary
 * Measures how far the page's content reaches past the viewport's width, as
 * the root element's scroll width less its visible width. A page that doesn't
 * scroll sideways measures zero or less.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to measure.
 *
 * @returns A promise that resolves with the overflow in CSS pixels.
 *
 * @example
 * ```ts
 * await sidOveFun(curPagObj) // => 0
 * ```
 *
*/

async function sidOveFun ( curPagObj : Page ) : Promise< number > {


	return curPagObj.evaluate( () => document.documentElement.scrollWidth - document.documentElement.clientWidth ); // What: Overflow Width Return. Why: The root element is what scrolls the page sideways. How: This subtracts its visible width from its scrollable width in the page.


}

// #endregion sidOveFun



// #region skiLinFun

/**
 * skiLinFun = Skip Link Function
 *
 * @summary
 * Walks the skip link the way a keyboard user meets it: the first Tab has to
 * land on it, once it has slid into view it has to sit wholly on screen, and
 * a plain click on it has to move focus to the page's `<main>`. It leaves
 * the address for the caller to check, since the page's own path differs.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page, opened and settled, whose
 *                    skip link is checked.
 *
 * @returns A promise that settles once the checks have passed, with no value.
 *
 * @example
 * ```ts
 * await skiLinFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function skiLinFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.keyboard.press( 'Tab' ); // What: First Tab Press. Why: The skip link has to be the first stop. How: This moves focus onto the first focusable element.

	await aniEndFun( curPagObj ); // What: Slide Finished Wait. Why: The link slides into view on focus, so it's judged where it lands. How: This waits for every running animation to finish.


	const skiLinLoc = curPagObj.locator( '[data-element-name-hook~="skiLinAnc"]' ); // What: Skip Link Locator. Why: The checks read the skip link. How: This finds it by its hook.


	await expect( skiLinLoc ).toBeFocused();                   // What: Skip Link Focus Assertion. Why: The first Tab has to land on the skip link. How: This checks it holds focus.
	await expect( skiLinLoc ).toBeInViewport( { ratio : 1 } ); // What: Skip Link On Screen Assertion. Why: A focused link has to be wholly visible, not left partly above the screen. How: This checks all of it sits inside the viewport.

	await skiLinLoc.click(); // What: Skip Link Click. Why: A plain click should move focus to the main content. How: This clicks the link.

	await expect( curPagObj.locator( 'main' ) ).toBeFocused(); // What: Main Focus Assertion. Why: The next Tab should continue into the document. How: This checks the main holds focus.


}

// #endregion skiLinFun



// #region vioLinFun

/**
 * vioLinFun = Violation Lines Function
 *
 * @summary
 * Turns one list of an axe-core scan's results, the violations or the ones
 * it couldn't decide, into one line each, naming the rule, its impact where
 * axe gives one, its help text, and the elements it found, so a failed
 * assertion against an empty list prints what broke and where.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param vioResArr - Violation Result Array: The scan's violations or its
 *                    incomplete results.
 *
 * @returns One line per violation, in the scan's order.
 *
 * @example
 * ```ts
 * vioLinFun(axeResObj.violations) // => [ 'region (moderate): ... at main' ]
 * ```
 *
*/

function vioLinFun ( vioResArr : Result[] ) : string[] {


	return vioResArr.map( ( vioCurObj ) => `${ vioCurObj.id } (${ vioCurObj.impact || 'no impact' }): ${ vioCurObj.help } at ${ vioCurObj.nodes.map( ( nodCurObj ) => nodCurObj.target.join( ' ' ) ).join( ', ' ) }` ); // What: Violation Line Return. Why: A failure should say what broke and where. How: This joins each violation's rule, help text, and its elements' selectors.


}

// #endregion vioLinFun

// #endregion Helpers



// #region Exports

export { aniEndFun, AXE_TAG_ARR, REF_WID_NUM, scaAxeFun, sidOveFun, skiLinFun, vioLinFun }; // What: Named Exports. Why: The rule set, the way violations are reported, the reflow width, and the overflow reading are each written once, here. How: This exports them by name.

// #endregion Exports


