


// #region Imports

import AxeBuiCla from '@axe-core/playwright'; // What: Axe Builder Class. Why: axe-core finds the mechanical accessibility failures, such as low contrast. How: This runs its scan against a Playwright page.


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

const AXE_TAG_ARR = [ 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice' ]; // What: Axe Tag Array. Why: The app and its legal pages target WCAG 2.2 AA, whose A and AA rules these tags cover, and axe's best practices catch common problems WCAG doesn't name. How: This limits a scan to those rule sets.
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
 * Lists what reaches past the viewport's sides: the page itself when its root
 * element's scroll width outgrows its visible width, and each outermost
 * drawn element whose box crosses the left or right edge, since the app's own
 * containers clip such content without ever scrolling the page. Content held
 * in a sideways scroller of its own, cut off behind an ellipsis, hidden from
 * sight, or marked aria-hidden, such as the background flourish, is left out.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to measure.
 *
 * @returns A promise that resolves with one line per problem.
 *
 * @example
 * ```ts
 * await sidOveFun(curPagObj) // => []
 * ```
 *
*/

async function sidOveFun ( curPagObj : Page ) : Promise< string[] > {


	return curPagObj.evaluate( () => { // What: Overflow Lines Return. Why: Only the page can measure its own boxes. How: This checks the page's scroll width, then each element's box, in the page.


		const vieWidNum = document.documentElement.clientWidth; // What: View Width Number. Why: Overflow is measured against the visible width. How: This reads it.
		const proLisArr : string[] = [];                        // What: Problem List Array. Why: The check reports every offender at once. How: This collects one line each.


		if ( document.documentElement.scrollWidth > vieWidNum ) proLisArr.push( `page scrolls sideways: ${ document.documentElement.scrollWidth.toLocaleString( 'en-US' ) } wide on a ${ vieWidNum.toLocaleString( 'en-US' ) } screen` ); // What: Page Scroll Check. Why: The page must never scroll sideways. How: This compares its scroll width with its visible width.



		const offEdgFun = ( curDomEle : Element | null ) => { // What: Off Edge Function. Why: An element and its parent are judged the same way. How: This reports whether a box crosses the left or right edge.


			const eleRecObj = curDomEle?.getBoundingClientRect(); // What: Element Rect Object. Why: Overflow is measured from the element's box. How: This measures it.



			return !!eleRecObj && ( eleRecObj.right > vieWidNum + 1 || eleRecObj.left < -1 ); // What: Off Edge Return. Why: A pixel of rounding is not an overflow. How: This checks both edges with that allowance.


		};



		const scrAncFun = ( curDomEle : Element ) => { // What: Scroll Ancestor Function. Why: A container that scrolls sideways, like a pill rail, holds its overflow on purpose. How: This looks for such an ancestor.


			for ( let ancDomEle = curDomEle.parentElement; ancDomEle && ancDomEle !== document.body; ancDomEle = ancDomEle.parentElement ) if ( [ 'auto', 'scroll' ].includes( getComputedStyle( ancDomEle ).overflowX ) ) return true; // What: Ancestor Walk Loop. Why: Any sideways scroller contains the element, while one that only clips would cut it off. How: This returns true at the first scroller found.



			return false; // What: No Ancestor Return. Why: Nothing contains the element sideways. How: This returns false.


		};



		const trnAncFun = ( curDomEle : Element ) => { // What: Truncated Ancestor Function. Why: Text cut off behind an ellipsis is truncated on purpose. How: This looks for an ellipsis ancestor.


			for ( let ancDomEle = curDomEle.parentElement; ancDomEle && ancDomEle !== document.body; ancDomEle = ancDomEle.parentElement ) if ( getComputedStyle( ancDomEle ).textOverflow === 'ellipsis' ) return true; // What: Truncation Walk Loop. Why: The truncating box holds the cut text. How: This returns true at the first ellipsis box found.



			return false; // What: No Truncation Return. Why: Nothing cuts the element off on purpose. How: This returns false.


		};



		for ( const curDomEle of Array.from( document.querySelectorAll( 'body *' ) ) ) { // What: Element Loop. Why: A clipping container hides overflow from the page's scroll width. How: This walks every element.


			const eleRecObj = curDomEle.getBoundingClientRect(); // What: Element Rect Object. Why: An empty box shows nothing. How: This measures it.
			const eleStyObj = getComputedStyle( curDomEle );     // What: Element Style Object. Why: Hidden elements can't look cut off. How: This reads their styles.

			const ariHidBoo = !!curDomEle.closest( '[aria-hidden="true"]' ); // What: ARIA Hidden Boolean. Why: Decorative content, such as the flourish, is meant to bleed. How: This looks for a hiding ancestor or itself.
			const notDraBoo = eleRecObj.width <= 1 || eleRecObj.height <= 1; // What: Not Drawn Boolean. Why: A visually hidden or empty box isn't seen. How: This checks its size.
			const unsShoBoo = eleStyObj.visibility === 'hidden' || Number( eleStyObj.opacity ) === 0; // What: Unseen Shown Boolean. Why: A hidden or fully transparent box can't be seen. How: This checks its visibility and opacity.


			if ( ariHidBoo || notDraBoo || unsShoBoo || scrAncFun( curDomEle ) || trnAncFun( curDomEle ) ) continue; // What: Unjudged Guard. Why: Hidden, decorative, and contained elements are fine. How: This skips them.



			if ( !offEdgFun( curDomEle ) || offEdgFun( curDomEle.parentElement ) ) continue; // What: Outermost Guard. Why: A child of an overflowing parent repeats its report. How: This keeps only the outermost offender.



			const eleNamStr = curDomEle.getAttribute( 'data-element-name-hook' ) || curDomEle.getAttribute( 'aria-label' ) || curDomEle.tagName.toLowerCase(); // What: Element Name String. Why: The report names the element as clearly as it can. How: This takes the hook, then the label, then the tag.


			proLisArr.push( `off screen: ${ eleNamStr } "${ ( curDomEle.textContent || '' ).trim().slice( 0, 40 ) }" spans ${ Math.round( eleRecObj.left ).toLocaleString( 'en-US' ) } to ${ Math.round( eleRecObj.right ).toLocaleString( 'en-US' ) } on a ${ vieWidNum.toLocaleString( 'en-US' ) } screen` ); // What: Off Screen Report. Why: Content must stay on screen. How: This records the offender and its span.


		}



		return proLisArr; // What: Problem List Return. Why: The caller expects none. How: This returns the collected lines.


	} );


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


	return vioResArr.map( ( vioCurObj ) => `${ vioCurObj.id } (${ vioCurObj.impact || 'no impact' }): ${ vioCurObj.help } at ${ vioCurObj.nodes.map( ( nodCurObj ) => nodCurObj.target.join( ' ' ) ).join( ', ' ) }` ); // What: Violation Line Return. Why: A failure should say what broke and where. How: This joins each violation's rule, impact, help text, and its elements' selectors.


}

// #endregion vioLinFun

// #endregion Helpers



// #region Exports

export { aniEndFun, AXE_TAG_ARR, REF_WID_NUM, scaAxeFun, sidOveFun, skiLinFun, vioLinFun }; // What: Named Exports. Why: The accessibility settings and readings the scanning specs share are each written once, here. How: This exports them by name.

// #endregion Exports


