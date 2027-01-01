


// #region Imports

import { expect    } from '@playwright/test';  // What: Expect. Why: A layout passes only with no problems found. How: This asserts the list is empty.
import { mkdirSync } from 'node:fs';           // What: Make Directory Sync. Why: Screenshots need their folder. How: This creates it.
import { opeCarFun } from '../support/app.ts'; // What: Open Card Function. Why: A closed Data card hides its body. How: This opens the card's header when it reads closed.
import { opeDisFun } from '../support/app.ts'; // What: Open Disclosure Function. Why: A closed Data section hides its body. How: This presses the button when it reads closed.
import { opeFixFun } from '../support/app.ts'; // What: Open Fixture Function. Why: Layouts are checked on real data. How: This opens the backup on a fixed day.
import { picCarFun } from '../support/app.ts'; // What: Picker Card Function. Why: The Data Expanded state works in the first picker's card. How: This finds the card.
import { selTabFun } from '../support/app.ts'; // What: Select Tab Function. Why: Each tab is measured in turn. How: This switches tabs.
import { sizPagFun } from '../support/app.ts'; // What: Size Page Function. Why: Each test runs at one width with a height that suits it. How: This sizes the viewport.
import { test      } from '@playwright/test';  // What: Test. Why: Each width and page state is its own test. How: This declares them.


import type { Page } from '@playwright/test'; // What: Page. Why: The helpers drive the page. How: This types the page parameters.

// #endregion Imports



/**
 * layout.spec.ts = Layout Spec
 *
 * @summary
 * Measures the layout of each page state (a tab as it opens, or an expanded
 * state such as an open editor) on real data at phone, tablet, and desktop
 * widths, from 375 pixels up. Each state is loaded at each width and checked
 * three ways: the page or the main area scrolling sideways; visible content
 * reaching past the screen's edges, or text spilling out of its own box,
 * outside any container that scrolls sideways; and controls (buttons, inputs,
 * tabs) and group progress dashes overlapping one another. Each problem about
 * an element names it by its hook, label, or tag, followed by its opening
 * text. A full-page screenshot of every state lands in tests/output/responsive
 * for a look by eye, since no measurement catches everything that looks wrong.
 * Each state is also checked for overlaps alone at 320 pixels, the narrowest
 * width the reflow checks use.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type PagStaTyp = { namStr : string, prpFun : ( curPagObj : Page ) => Promise< void >, tabStr : string }; // What: Page State Type. Why: Each measured state is a tab plus a setup step, a no-op for most. How: This holds its name, tab, and setup.

// #endregion Types



// #region Constants

const NAR_WID_NUM = 320;                                                 // What: Narrow Width Number. Why: Crowded rows collide first on the narrowest screen. How: The overlap check alone runs at this width.
const OUT_DIR_OBJ = new URL( '../output/responsive/', import.meta.url ); // What: Output Directory Object. Why: Screenshots land where git ignores them. How: This is tests/output/responsive.
const VIE_WID_ARR = [ 375, 414, 768, 1024, 1280 ];                       // What: Viewport Width Array. Why: Phones from 375 up, a tablet, and desktops. How: This lists the widths measured.

// #endregion Constants



// #region Helpers

// #region meaLayFun

/**
 * meaLayFun = Measure Layout Function
 *
 * @summary
 * Measures the page as it stands and returns every layout problem found.
 * Hidden things don't count: elements that aren't displayed, are visibility
 * hidden, are fully transparent, sit inside an aria-hidden decoration, or show
 * a pixel or less across once every clipping ancestor has cut them down (the
 * visually-hidden technique, or content inside a closed section). Overflow
 * only counts outside any ancestor that scrolls horizontally, since those
 * contain it on purpose; an ancestor that only clips would cut the content
 * off, so it still counts there, and text truncated with an ellipsis is left
 * alone. The main area only counts as scrolling sideways when it doesn't clip.
 * Overlap is checked between controls that don't contain each other and sit in
 * the same layer, so content scrolling under the fixed tab bar isn't counted,
 * and an overlap counts once it covers more than a tenth of the smaller
 * control and more than four square pixels.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to measure.
 *
 * @returns A promise that resolves with every problem found.
 *
 * @example
 * ```ts
 * await meaLayFun(curPagObj) // => [] when the layout holds
 * ```
 *
*/

const meaLayFun = async ( curPagObj : Page ) : Promise< string[] > => curPagObj.evaluate( () => { // What: Measure Layout Function. Why: Layout problems are measured in the page. How: This checks overflow, spills, and overlaps and returns them.


	// #region Check Setup

	const vieWidNum = document.documentElement.clientWidth;                                                      // What: Viewport Width Number. Why: Overflow is measured against the screen's width. How: This reads it.
	const conSelStr = 'a[href], button, input, select, textarea, [role="button"], [role="radio"], [role="tab"], [data-element-name-hook~="groProDiv"]'; // What: Control Selector String. Why: Overlap matters between things people tap, and progress dashes drawn over one of them hide it. How: This selects the links, form fields, buttons, elements with a button, radio, or tab role, and the group progress dashes.

	const issMesArr : string[] = []; // What: Issue Message Array. Why: Every problem is reported. How: This collects them.

	// #endregion Check Setup



	// #region Element Helpers

	// #region cliRecFun

	/**
	 * cliRecFun = Clipped Rect Function
	 *
	 * @summary
	 * Measures an element's box and cuts it down to the box of every ancestor
	 * up to the body that clips its overflow, so only the part that can show
	 * is left. An element clipped away entirely comes back with a zero width
	 * or height.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param curDomEle - Current DOM Element: The element to measure.
	 *
	 * @returns The cut box's edges and size.
	 *
	 * @example
	 * ```ts
	 * cliRecFun(curDomEle) // => { bottom, height, left, right, top, width }
	 * ```
	 *
	*/

	const cliRecFun = ( curDomEle : Element ) => { // What: Clipped Rect Function. Why: A clipping ancestor hides whatever falls outside it. How: This cuts the element's box down to every clipping ancestor's box.


		const eleRecObj = curDomEle.getBoundingClientRect(); // What: Element Rect Object. Why: The cut starts from the element's own box. How: This measures it.

		let botValNum = eleRecObj.bottom; // What: Bottom Value Number. Why: The cut box's bottom edge. How: This starts at the element's.
		let lefValNum = eleRecObj.left;   // What: Left Value Number. Why: The cut box's left edge. How: This starts at the element's.
		let rigValNum = eleRecObj.right;  // What: Right Value Number. Why: The cut box's right edge. How: This starts at the element's.
		let topValNum = eleRecObj.top;    // What: Top Value Number. Why: The cut box's top edge. How: This starts at the element's.


		for ( let ancDomEle = curDomEle.parentElement; ancDomEle && ancDomEle !== document.body; ancDomEle = ancDomEle.parentElement ) { // What: Clip Walk Loop. Why: Every clipping ancestor can cut the box further. How: This walks up to the body.


			const ancStyObj = getComputedStyle( ancDomEle ); // What: Ancestor Style Object. Why: Only an ancestor that clips cuts the box. How: This reads its overflow.


			if ( ancStyObj.overflowX === 'visible' && ancStyObj.overflowY === 'visible' ) continue; // What: Unclipped Guard. Why: An ancestor that shows its overflow cuts nothing. How: This skips it.



			const ancRecObj = ancDomEle.getBoundingClientRect(); // What: Ancestor Rect Object. Why: The box is cut to the ancestor's edges. How: This measures it.


			botValNum = Math.min( botValNum, ancRecObj.bottom ); // What: Bottom Cut. Why: Nothing below the ancestor shows. How: This keeps the higher bottom edge.
			lefValNum = Math.max( lefValNum, ancRecObj.left );   // What: Left Cut. Why: Nothing left of the ancestor shows. How: This keeps the further right left edge.
			rigValNum = Math.min( rigValNum, ancRecObj.right );  // What: Right Cut. Why: Nothing right of the ancestor shows. How: This keeps the further left right edge.
			topValNum = Math.max( topValNum, ancRecObj.top );    // What: Top Cut. Why: Nothing above the ancestor shows. How: This keeps the lower top edge.


		}



		return { // What: Clipped Rect Return. Why: Callers measure only what shows. How: This returns the cut box, its width and height never negative.


			bottom : botValNum,                            // What: Bottom. Why: The cut box's bottom edge. How: This is the cut value.
			height : Math.max( 0, botValNum - topValNum ), // What: Height. Why: An emptied box has no height. How: This is the cut height, at least zero.
			left   : lefValNum,                            // What: Left. Why: The cut box's left edge. How: This is the cut value.
			right  : rigValNum,                            // What: Right. Why: The cut box's right edge. How: This is the cut value.
			top    : topValNum,                            // What: Top. Why: The cut box's top edge. How: This is the cut value.
			width  : Math.max( 0, rigValNum - lefValNum )  // What: Width. Why: An emptied box has no width. How: This is the cut width, at least zero.


		};


	};

	// #endregion cliRecFun



	const layEleFun = ( curDomEle : Element ) => { // What: Layer Element Function. Why: A fixed or sticky bar floats over content scrolling past it on purpose. How: This finds the nearest fixed or sticky ancestor, or the element itself.


		for ( let ancDomEle : Element | null = curDomEle; ancDomEle && ancDomEle !== document.body; ancDomEle = ancDomEle.parentElement ) if ( [ 'fixed', 'sticky' ].includes( getComputedStyle( ancDomEle ).position ) ) return ancDomEle; // What: Layer Walk Loop. Why: The first fixed or sticky box sets the layer. How: This returns it.



		return null; // What: Page Layer Return. Why: Everything else scrolls with the page. How: This returns null for the page's own layer.


	};



	const offEdgFun = ( curRecObj : DOMRect ) => curRecObj.right > vieWidNum + 1 || curRecObj.left < -1; // What: Off Edge Function. Why: An element and its parent are judged the same way. How: This reports whether a box crosses the screen's left or right edge.



	// #region visEleFun

	/**
	 * visEleFun = Visible Element Function
	 *
	 * @summary
	 * Reports whether an element can be seen: it's displayed, not visibility
	 * hidden, not fully transparent, not inside an aria-hidden ancestor, and
	 * more than a pixel wide and tall once its clipping ancestors have cut it
	 * down.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param curDomEle - Current DOM Element: The element to check.
	 *
	 * @returns Whether the element shows.
	 * @see {@link visEleBoo}
	 *
	 * @example
	 * ```ts
	 * visEleFun(curDomEle) // => true
	 * ```
	 *
	*/

	const visEleFun = ( curDomEle : Element ) => { // What: Visible Element Function. Why: Hidden things can't look wrong. How: This checks display, visibility, opacity, aria-hidden, and what shows once clipped.


		const cmpStyObj = getComputedStyle( curDomEle ); // What: Computed Style Object. Why: Visibility comes from the element's styles. How: This reads them.
		const eleRecObj = cliRecFun( curDomEle );        // What: Element Rect Object. Why: Tiny, empty, or clipped-away boxes don't count. How: This measures what shows of the element.

		const ariShoBoo = !curDomEle.closest( '[aria-hidden="true"]' ); // What: ARIA Shown Boolean. Why: Decorative, hidden content isn't part of the layout being judged. How: This checks no ancestor hides it.
		const disShoBoo = cmpStyObj.display !== 'none';                 // What: Display Shown Boolean. Why: An element with no display isn't drawn. How: This checks its display.
		const heiShoBoo = eleRecObj.height > 1;                         // What: Height Shown Boolean. Why: An empty box can't crowd anything. How: This checks its height.
		const opaShoBoo = Number( cmpStyObj.opacity ) > 0;              // What: Opacity Shown Boolean. Why: A fully transparent element can't be seen. How: This checks its opacity.
		const visShoBoo = cmpStyObj.visibility !== 'hidden';            // What: Visibility Shown Boolean. Why: A hidden element isn't drawn. How: This checks its visibility.
		const widShoBoo = eleRecObj.width > 1;                          // What: Width Shown Boolean. Why: An empty box can't crowd anything. How: This checks its width.

		const visEleBoo = disShoBoo && visShoBoo && opaShoBoo && ariShoBoo && widShoBoo && heiShoBoo; // What: Visible Element Boolean. Why: Only shown things are measured. How: This combines the checks.



		return visEleBoo; // What: Visible Return. Why: The caller skips anything hidden. How: This returns the combined check.


	};

	// #endregion visEleFun



	const scrAncFun = ( curDomEle : Element ) => { // What: Scroll Ancestor Function. Why: A container that scrolls sideways, like a pill rail, holds its overflow on purpose. How: This finds the nearest such ancestor.


		for ( let ancDomEle = curDomEle.parentElement; ancDomEle && ancDomEle !== document.body; ancDomEle = ancDomEle.parentElement ) if ( [ 'auto', 'scroll' ].includes( getComputedStyle( ancDomEle ).overflowX ) ) return ancDomEle; // What: Ancestor Walk Loop. Why: Any sideways scroller contains the element, while one that only clips would cut it off. How: This returns the first scroller found.



		return null; // What: No Ancestor Return. Why: Nothing contains the element sideways. How: This returns null.


	};



	// #region desEleFun

	/**
	 * desEleFun = Describe Element Function
	 *
	 * @summary
	 * Names an element for a problem report: its data-element-name-hook, else
	 * its aria-label, else its tag, followed by the first 40 characters of its
	 * trimmed text in quotes.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param curDomEle - Current DOM Element: The element to describe.
	 *
	 * @returns The element's name and opening text.
	 *
	 * @example
	 * ```ts
	 * desEleFun(curDomEle) // => 'todCarArt "Laundry"'
	 * ```
	 *
	*/

	const desEleFun = ( curDomEle : Element ) => { // What: Describe Element Function. Why: Each problem must say which element. How: This names it by hook, label, or tag, with its text.


		const ariLabStr = curDomEle.getAttribute( 'aria-label' );             // What: ARIA Label String. Why: A label is the next best name. How: This reads it.
		const hooNamStr = curDomEle.getAttribute( 'data-element-name-hook' ); // What: Hook Name String. Why: A hook names an element most clearly. How: This reads it.
		const tagNamStr = curDomEle.tagName.toLowerCase();                    // What: Tag Name String. Why: Every element has a tag to fall back on. How: This reads it.

		const eleNamStr = hooNamStr || ariLabStr || tagNamStr; // What: Element Name String. Why: The report names the element as clearly as it can. How: This takes the hook, then the label, then the tag.



		return `${ eleNamStr } "${ ( curDomEle.textContent || '' ).trim().slice( 0, 40 ) }"`; // What: Description Return. Why: The report shows the element's name and opening text. How: This joins them.


	};

	// #endregion desEleFun

	// #endregion Element Helpers



	// #region Sideways Scroll Checks

	if ( document.documentElement.scrollWidth > vieWidNum + 1 ) issMesArr.push( `page scrolls sideways: ${ document.documentElement.scrollWidth.toLocaleString( 'en-US' ) } wide on a ${ vieWidNum.toLocaleString( 'en-US' ) } screen` ); // What: Page Scroll Check. Why: The page must never scroll sideways. How: This compares its width with the screen.



	const maiConEle = document.querySelector( '[data-element-name-hook~="appConMai"]' );                       // What: Main Container Element. Why: The main area scrolls on its own. How: This finds it.
	const maiCliBoo = !!maiConEle && [ 'clip', 'hidden' ].includes( getComputedStyle( maiConEle ).overflowX ); // What: Main Clip Boolean. Why: A main area that clips sideways can't be scrolled sideways, whatever its content's width. How: This reads its horizontal overflow.


	if ( maiConEle && !maiCliBoo && maiConEle.scrollWidth > maiConEle.clientWidth + 1 ) issMesArr.push( `main area scrolls sideways: ${ maiConEle.scrollWidth.toLocaleString( 'en-US' ) } wide in ${ maiConEle.clientWidth.toLocaleString( 'en-US' ) }` ); // What: Main Scroll Check. Why: The main area must not scroll sideways either. How: This compares its widths.

	// #endregion Sideways Scroll Checks



	for ( const curDomEle of Array.from( document.querySelectorAll( 'body *' ) ) ) { // What: Element Loop. Why: Visible elements outside a sideways scroller are checked for overflow. How: This walks the page.


		if ( !visEleFun( curDomEle ) || scrAncFun( curDomEle ) ) continue; // What: Contained Guard. Why: Hidden or contained elements are fine. How: This skips them.



		const eleRecObj = curDomEle.getBoundingClientRect();                // What: Element Rect Object. Why: Overflow is measured from the element's box. How: This measures it.
		const parRecObj = curDomEle.parentElement?.getBoundingClientRect(); // What: Parent Rect Object. Why: Only the outermost overflowing element is reported. How: This measures the parent.

		const offScrBoo = offEdgFun( eleRecObj );                // What: Off Screen Boolean. Why: Content past the screen's edges can't be seen. How: This checks both edges.
		const parOffBoo = !!parRecObj && offEdgFun( parRecObj ); // What: Parent Off Boolean. Why: A child of an overflowing parent repeats its report. How: This checks the parent too.


		if ( offScrBoo && !parOffBoo ) issMesArr.push( `off screen: ${ desEleFun( curDomEle ) } spans ${ Math.round( eleRecObj.left ).toLocaleString( 'en-US' ) } to ${ Math.round( eleRecObj.right ).toLocaleString( 'en-US' ) } on a ${ vieWidNum.toLocaleString( 'en-US' ) } screen` ); // What: Off Screen Report. Why: Content must stay on screen. How: This reports the outermost offender.



		const eleStyObj = getComputedStyle( curDomEle ); // What: Element Style Object. Why: Display and truncation come from the element's styles. How: This reads them.

		const bloDisBoo = eleStyObj.display !== 'inline';                                                                                                 // What: Block Display Boolean. Why: Inline text flows with its line rather than its own box. How: This checks the display.
		const hasTexBoo = Array.from( curDomEle.childNodes ).some( ( chiNodObj ) => chiNodObj.nodeType === 3 && ( chiNodObj.textContent || '' ).trim() ); // What: Has Text Boolean. Why: Spills are checked on elements holding text. How: This looks for a non-empty text node.
		const texSpiBoo = curDomEle.scrollWidth > curDomEle.clientWidth + 1;                                                                              // What: Text Spill Boolean. Why: Text wider than its box spills. How: This compares the two widths.
		const trnEllBoo = eleStyObj.textOverflow === 'ellipsis';                                                                                          // What: Truncated Ellipsis Boolean. Why: Text cut off with an ellipsis is truncated on purpose. How: This checks the text overflow.
		const widPosBoo = curDomEle.clientWidth > 0; // What: Width Positive Boolean. Why: A box with no width has nothing to spill from. How: This checks its width.

		const spiRepBoo = hasTexBoo && bloDisBoo && !trnEllBoo && widPosBoo && texSpiBoo; // What: Spill Report Boolean. Why: A spill is reported only for a measurable block of text that isn't truncated on purpose. How: This combines the checks.


		if ( spiRepBoo ) issMesArr.push( `text spills: ${ desEleFun( curDomEle ) } needs ${ curDomEle.scrollWidth.toLocaleString( 'en-US' ) } in ${ curDomEle.clientWidth.toLocaleString( 'en-US' ) }` ); // What: Text Spill Report. Why: Text must fit its own box. How: This compares the text's width with the box.


	}



	// #region Control Overlap Checks

	const conEleArr = Array.from( document.querySelectorAll( conSelStr ) ).filter( visEleFun ); // What: Control Element Array. Why: Overlap is checked between visible controls. How: This collects them.


	for ( let oneIndNum = 0; oneIndNum < conEleArr.length; oneIndNum++ ) for ( let twoIndNum = oneIndNum + 1; twoIndNum < conEleArr.length; twoIndNum++ ) { // What: Pair Loop. Why: Every pair of controls could overlap. How: This checks each pair once.


		const oneDomEle = conEleArr[ oneIndNum ]; // What: One DOM Element. Why: The pair's first control. How: This reads it.
		const twoDomEle = conEleArr[ twoIndNum ]; // What: Two DOM Element. Why: The pair's second control. How: This reads it.


		if ( oneDomEle.contains( twoDomEle ) || twoDomEle.contains( oneDomEle ) ) continue; // What: Nested Guard. Why: A control inside another isn't an overlap. How: This skips nested pairs.



		const sibParBoo = oneDomEle.parentElement === twoDomEle.parentElement;                                                     // What: Sibling Parent Boolean. Why: An overlay drawn on purpose sits beside the control it covers. How: This checks the pair share a parent.
		const absOveBoo = [ oneDomEle, twoDomEle ].some( ( curDomEle ) => getComputedStyle( curDomEle ).position === 'absolute' ); // What: Absolute Overlay Boolean. Why: A control positioned absolutely was placed over its sibling by design, such as the custom theme row's name over its background swatch. How: This checks whether either control is absolutely positioned.

		const desOveBoo = sibParBoo && absOveBoo; // What: Designed Overlay Boolean. Why: Only an absolute control over a sibling counts as designed. How: This combines the two checks.


		if ( desOveBoo ) continue; // What: Designed Overlay Guard. Why: An overlay laid over its sibling on purpose isn't a collision. How: This skips the pair.



		if ( layEleFun( oneDomEle ) !== layEleFun( twoDomEle ) ) continue; // What: Layer Guard. Why: A fixed bar floats over scrolling content on purpose. How: This skips pairs in different layers.



		const oneRecObj = cliRecFun( oneDomEle );                                                                    // What: One Rect Object. Why: Overlap is measured between boxes. How: This measures the first.
		const twoRecObj = cliRecFun( twoDomEle );                                                                    // What: Two Rect Object. Why: Overlap is measured between boxes. How: This measures the second.
		const oveWidNum = Math.min( oneRecObj.right, twoRecObj.right ) - Math.max( oneRecObj.left, twoRecObj.left ); // What: Overlap Width Number. Why: The shared area's width. How: This intersects the boxes sideways.
		const oveHeiNum = Math.min( oneRecObj.bottom, twoRecObj.bottom ) - Math.max( oneRecObj.top, twoRecObj.top ); // What: Overlap Height Number. Why: The shared area's height. How: This intersects the boxes vertically.
		const oveAreNum = Math.max( 0, oveWidNum ) * Math.max( 0, oveHeiNum );                                       // What: Overlap Area Number. Why: How much the controls share. How: This multiplies the overlap's sides.
		const minAreNum = Math.min( oneRecObj.width * oneRecObj.height, twoRecObj.width * twoRecObj.height );        // What: Minimum Area Number. Why: An overlap is judged against the smaller control. How: This finds its area.


		if ( oveAreNum > 4 && oveAreNum > minAreNum * 0.1 ) issMesArr.push( `controls overlap: ${ desEleFun( oneDomEle ) } and ${ desEleFun( twoDomEle ) }` ); // What: Overlap Report. Why: Overlapping controls are hard to tap and look broken. How: This reports a real overlap.


	}

	// #endregion Control Overlap Checks



	return issMesArr; // What: Issues Return. Why: The test reports every problem. How: This returns the list.


} );

// #endregion meaLayFun



const nooPrpFun = async () => {}; // What: No-Op Prepare Function. Why: Most states need no setup beyond the tab. How: This does nothing.



// #region opePagFun

/**
 * opePagFun = Open Page-State Function
 *
 * @summary
 * Loads one page state at one width: sizes the page, opens the app on the
 * backup, switches to the state's tab unless it is Today, runs the state's
 * own setup, and waits half a second for the layout to settle.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to load the state on.
 * @param vieWidNum - Viewport Width Number: The width to size the page to.
 * @param pagStaObj - Page State Object: The tab and setup step to load.
 *
 * @returns A promise that settles once the state is loaded, with no value.
 *
 * @example
 * ```ts
 * await opePagFun(curPagObj, 375, pagStaObj) // => Promise<void>
 * ```
 *
*/

const opePagFun = async ( curPagObj : Page, vieWidNum : number, pagStaObj : PagStaTyp ) : Promise< void > => { // What: Open Page-State Function. Why: Both layout checks load a state the same way. How: This sizes the page, opens the app and the tab, and runs the state's setup.


	await sizPagFun( curPagObj, vieWidNum ); // What: Page Size Call. Why: Each check runs at one width. How: This sizes the page, phone-tall below tablet width.

	await opeFixFun( curPagObj ); // What: App Open Call. Why: Layouts are measured on real data. How: This opens the backup on the fixed day.


	if ( pagStaObj.tabStr !== 'today' ) await selTabFun( curPagObj, pagStaObj.tabStr ); // What: Tab Switch Call. Why: Each state lives on a tab. How: This switches to it.



	await pagStaObj.prpFun( curPagObj ); // What: State Setup Call. Why: Some states open editors or sections first. How: This runs the state's setup.

	await curPagObj.waitForTimeout( 500 ); // What: Settle Wait. Why: Layout can shift for a moment after opening things. How: This waits half a second.


};

// #endregion opePagFun



const PAG_STA_ARR : PagStaTyp[] = [ // What: Page State Array. Why: Four tabs as they open, and the expanded states most likely to crowd, are measured. How: Each row is one state.


	{ namStr : 'today',        prpFun : nooPrpFun, tabStr : 'today'    }, // What: Today State. Why: The daily list is the main screen. How: This measures Today as it opens.
	{ namStr : 'pickers',      prpFun : nooPrpFun, tabStr : 'picker'   }, // What: Pickers State. Why: The picker view packs controls and a pool. How: This measures Pickers as it opens.
	{ namStr : 'stats',        prpFun : nooPrpFun, tabStr : 'stats'    }, // What: Stats State. Why: Stats holds wide cards and a heatmap. How: This measures Stats as it opens.
	{ namStr : 'settings',     prpFun : nooPrpFun, tabStr : 'settings' }, // What: Settings State. Why: Settings holds the option rows. How: This measures Settings as it opens.

	{ // What: Today Editor State. Why: The inline item editor crowds a card. How: This opens the first card's editor.


		namStr : 'today-editor', // What: Name String. Why: The state's name labels its test and screenshot. How: This is the state's name.
		tabStr : 'today',        // What: Tab String. Why: The state lives on one tab. How: This is that tab's key.

		prpFun : async ( curPagObj ) => { await curPagObj.locator( '[data-element-name-hook~="todCarArt"] [aria-label="Edit"]' ).first().click(); } // What: Editor Open Function. Why: The state needs the first card's editor open. How: This clicks the "Edit" button of the first card.


	},

	{ // What: Data Expanded State. Why: An open picker card shows its controls and items, a crowded view of the Data tab. How: This opens the first picker's card, controls, and items.


		namStr : 'data-expanded', // What: Name String. Why: The state's name labels its test and screenshot. How: This is the state's name.
		tabStr : 'data',          // What: Tab String. Why: The state lives on one tab. How: This is that tab's key.

		prpFun : async ( curPagObj ) => { // What: Data Expanded Setup Function. Why: The open picker card needs its controls and items showing. How: This opens the first card and then every closed section toggle in it.


			const carSecLoc = picCarFun( curPagObj ); // What: Card Section Locator. Why: The first picker card is opened. How: This finds it.


			await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its body. How: This opens it when closed.



			for ( const togButLoc of await carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).all() ) await opeDisFun( togButLoc ); // What: Section Open Loop. Why: Controls and items open separately. How: This opens each closed one.


		}


	}


];

// #endregion Helpers



// #region Module Init

test.use( { contextOptions : { reducedMotion : 'reduce' } } ); // What: Page Options Call. Why: Layouts are measured at rest, not mid-animation. How: This turns on reduced motion.


for ( const vieWidNum of VIE_WID_ARR ) for ( const pagStaObj of PAG_STA_ARR ) test( `${ pagStaObj.namStr } at ${ vieWidNum.toLocaleString( 'en-US' ) }px`, async ( { page : curPagObj }, tesInfObj ) => { // What: Layout Test Loop. Why: Every state is checked at every width. How: This declares one test per pair.


	await opePagFun( curPagObj, vieWidNum, pagStaObj ); // What: State Load Call. Why: The state is measured once it is loaded at this width. How: This loads and settles it.



	// #region Screenshot Capture

	mkdirSync( OUT_DIR_OBJ, { recursive : true } ); // What: Output Folder Call. Why: Screenshots need their folder. How: This creates it.


	const imaBufObj = await curPagObj.screenshot({ // What: Image Buffer Object. Why: Some problems only show to the eye. How: This saves and keeps a full-page screenshot.


		fullPage : true,                                                                       // What: Full Page Flag. Why: Problems may sit below the fold. How: This captures the whole page.
		path     : new URL( `${ pagStaObj.namStr }-${ vieWidNum }.png`, OUT_DIR_OBJ ).pathname // What: Screenshot Path Value. Why: Each page and width gets its own file. How: This builds the path from the state name and width.


	});


	await tesInfObj.attach( 'screenshot', { body : imaBufObj, contentType : 'image/png' } ); // What: Screenshot Attach Call. Why: The report shows each layout. How: This attaches the screenshot.

	// #endregion Screenshot Capture



	// #region Layout Measurement

	const issMesArr = await meaLayFun( curPagObj ); // What: Issue Message Array. Why: The layout's measured problems. How: This measures the page.


	expect( issMesArr, issMesArr.join( '\n' ) ).toEqual( [] ); // What: No Problems Assertion. Why: The layout passes only when every check held. How: This expects the list empty.

	// #endregion Layout Measurement


} );



for ( const pagStaObj of PAG_STA_ARR ) test( `${ pagStaObj.namStr } keeps its controls apart at ${ NAR_WID_NUM }px`, async ( { page : curPagObj } ) => { // What: Narrow Overlap Test Loop. Why: A row that fits wider screens can draw over itself on the narrowest. How: This declares one overlap check per state.


	await opePagFun( curPagObj, NAR_WID_NUM, pagStaObj ); // What: State Load Call. Why: The check is about the narrowest width. How: This loads and settles the state.


	const oveMesArr = ( await meaLayFun( curPagObj ) ).filter( ( issCurStr ) => issCurStr.startsWith( 'controls overlap' ) ); // What: Overlap Message Array. Why: This check is about things drawn over each other. How: This keeps only the overlap problems.


	expect( oveMesArr, oveMesArr.join( '\n' ) ).toEqual( [] ); // What: No Overlap Assertion. Why: Nothing may be drawn over a control. How: This expects no problems.


} );

// #endregion Module Init


