


// #region Imports

import { rhyPixFun } from '../utils/rhythm.ts'; // What: Rhythm Pixel Function. Why: Pixel layout math here needs the same step sizes the stylesheet uses. How: This returns a vertical rhythm step in pixels at the current root font size.


import type { BoxRecTyp } from '../ui/target-rects.ts'; // What: Box Rect Type. Why: A help rect and a badge's source rect carry a target's edges and size. How: This types those rects.
import type { EdgRecTyp } from '../ui/target-rects.ts'; // What: Edge Rect Type. Why: Chrome clipping only moves a rect's four edges. How: This types the rects the clipping helpers take and return.

// #endregion Imports



/**
 * geometry.ts = Geometry
 *
 * @summary
 * The measurement math behind help mode's highlights, with no React: keeping
 * a highlight from painting over fixed app chrome (Chrome Clipping), and
 * shaping each highlight's cutout and badge (Shape And Placement). Finding
 * and measuring each item's targets lives in ui/target-rects.ts, which the
 * guided tours share.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type BadRecTyp = { bottom : number, height : number, left : number, top : number, width : number };                                                                          // What: Badge Rect Type. Why: A help badge is placed as a fixed-size box. How: This describes badBoxFun's badge rect.
type ChrIteTyp = { chrDomEle : HTMLElement, chrRecObj : DOMRect, chrSelStr : string, chrSidStr : string };                                                                   // What: Chrome Item Type. Why: Highlights are clipped against each piece of fixed app chrome on the page. How: This describes one chrome element, its rect, its selector, and the side it sits on.
type PadSidTyp = { padBotNum : number, padLefNum : number, padRigNum : number, padTopNum : number };                                                                         // What: Pad Sides Type. Why: A highlight's padding can be cut short on each side separately. How: This describes how much survived on each side.
type ShaRadTyp = { radXcoNum : number, radYcoNum : number }; // What: Shape Radius Type. Why: A highlight cutout's corners follow its target's rounding on each axis. How: This holds the horizontal and vertical radius, in pixels.
type HelRecTyp = BoxRecTyp & Partial< PadSidTyp > & { alwBelBoo? : boolean, badAncNum? : number, labStr? : string, shaObj? : ShaRadTyp | null, tipWidNum? : number | null }; // What: Help Rect Type. Why: Help mode measures each catalog item into one rect that its badge, tip, mask, and title all read. How: This is a box rect plus its surviving pads, the always-below flag, a column group's badge anchor, a live label, its cutout shape, and a matched tip width.

// #endregion Types



// #region Constants

// #region CHR_ROW_ARR

/**
 * CHR_ROW_ARR = Chrome Row Array
 *
 * @summary
 * The pieces of always-on-top chrome a highlight is clipped against, in the
 * order they are looked up. Every row shares this exact shape, and none
 * repeat these fields' own boilerplate comments (see the "Repeated-shape
 * object literals" comment exception in CLAUDE.md). Each row's own comment
 * instead names which chrome it describes.
 *
 * - `priNum` (Number): Priority Number is how visually high the chrome sits;
 *   a target is never clipped against chrome ranking at or below its own
 *   home chrome.
 *
 * - `selStr` (String): Selector String is the hook selector that finds the
 *   chrome element on the page.
 *
 * - `sidStr` (String): Side String is the page edge the chrome sits on, or
 *   'auto' where the tab bar's own placement decides it at run time.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const CHR_ROW_ARR = [ // What: Chrome Row Array. Why: Both the lookup of live chrome and its clip priorities read one table, so the two can never disagree. How: This lists each chrome element's priority, selector, and side.


	{ priNum : 1, selStr : '[data-element-name-hook~="todPagHed"]', sidStr : 'top'  }, // What: Today Header Entry. Why: The Today header stays pinned above the scrolling list. How: This describes its priority, hook selector, and the edge a highlight is clipped against.
	{ priNum : 1, selStr : '[data-element-name-hook~="groRaiAsi"]', sidStr : 'top'  }, // What: Group Rail Entry. Why: The Today group rail stays pinned in view under the header while the list scrolls. How: This describes its priority, hook selector, and the edge a highlight is clipped against.
	{ priNum : 1, selStr : '[data-element-name-hook~="setRaiAsi"]', sidStr : 'top'  }, // What: Settings Rail Entry. Why: The Settings section rail stays pinned in view near the top while the sections scroll. How: This describes its priority, hook selector, and the edge a highlight is clipped against.
	{ priNum : 2, selStr : '[data-element-name-hook~="appTabNav"]', sidStr : 'auto' }, // What: Tab Bar Entry. Why: The tab bar's own clipped edge depends on its placement. How: This describes its priority, hook selector, and the edge a highlight is clipped against.
	{ priNum : 2, selStr : '[data-element-name-hook~="ediBanDiv"]', sidStr : 'top'  }  // What: Edit Mode Banner Entry. Why: The Edit Mode banner stays pinned above the scrolling list. How: This describes its priority, hook selector, and the edge a highlight is clipped against.


];

// #endregion CHR_ROW_ARR



const CHR_PRI_OBJ : Record< string, number > = Object.fromEntries( CHR_ROW_ARR.map( ( chrRowObj ) => [ chrRowObj.selStr, chrRowObj.priNum ] ) ); // What: Chrome Priority Object. Why: A target that is part of one chrome item (e.g. the nav bar's own [data-tab-button-key] buttons, "part of" the appTabNav hook element) must still be clippable against a different chrome item it visually sits behind, but never against one it sits in front of. How: This reads each CHR_ROW_ARR row's selector and priority into a plain map from selector to number; a higher number visually wins, and cliChrFun below skips clipping a target against any chrome item whose priority its own home chrome matches or beats (its own home chrome included). The ediBanDiv banner outranks the groRaiAsi rail specifically because on narrow viewports both become independently position:sticky near the same top offset, and the banner visually covers the rail wherever they overlap.

// #endregion Constants



// #region Helpers

// #region Chrome Clipping

// #region cliChrFun

/**
 * cliChrFun = Clip Chrome Function
 *
 * @summary
 * Clips a rect against each piece of always-on-top chrome it actually
 * intersects and that outranks the target's own home chrome, in the
 * "natural" direction for that chrome item's own edge (e.g. for a
 * bottom-anchored tab bar, keeping whatever is above it, since that is
 * already in view without scrolling further) rather than whichever side
 * happens to have more raw span; it only falls back to the opposite side when
 * the natural direction's own candidate would be degenerate. A target that is
 * itself part of one chrome item is exempted from clipping against that same
 * item (or against any other chrome item whose priority it matches or beats;
 * see {@link CHR_PRI_OBJ}), but stays clippable against a different, unrelated
 * chrome item it happens to visually overlap.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarRecObj - Target Rect Object: The target's own rect to clip.
 * @param chrIteArr - Chrome Item Array: Every chrome item currently present
 *                    on the page, as { chrDomEle, chrRecObj, chrSelStr,
 *                    chrSidStr }
 *                    entries.
 * @param tarEleArr - Target Element Array: The target's own matched
 *                    element(s), used to detect which chrome item (if any)
 *                    this target is itself part of.
 *
 * @returns The clipped rect, or null once it collapses to zero or negative
 *          width/height.
 *
 * @example
 * ```ts
 * cliChrFun(tarRecObj, chrIteArr, tarEleArr) // => clipped rect, or null
 * ```
 *
*/

function cliChrFun ( tarRecObj : EdgRecTyp, chrIteArr : ChrIteTyp[], tarEleArr : HTMLElement[] ) : EdgRecTyp | null {


	let { bottom : botEdgNum, left : lefEdgNum, right : rigEdgNum, top : topEdgNum } = tarRecObj; // What: Bottom Edge Number. Why: Every clamp in the loop below needs its own mutable copy of tarRecObj's edges. How: This copies tarRecObj's bottom into a reassignable binding. // What: Left Edge Number. Why: The same clamps move the left edge. How: This copies tarRecObj's left. // What: Right Edge Number. Why: The same clamps move the right edge. How: This copies tarRecObj's right. // What: Top Edge Number. Why: The same clamps move the top edge. How: This copies tarRecObj's top.

	const homChrObj = tarEleArr && chrIteArr.find( ( { chrDomEle } ) => tarEleArr.some( ( curTarEle ) => chrDomEle === curTarEle || chrDomEle.contains( curTarEle ) ) ); // What: Home Chrome Object. Why: The loop below needs to know which chrome item (if any) this target is itself a member of, e.g. the streak ring is part of todPagHed. How: This finds the first chrome item whose own element contains (or is) one of tarEleArr's own elements.
	const homPriNum = homChrObj ? ( CHR_PRI_OBJ[ homChrObj.chrSelStr ] ?? 0 ) : -Infinity;                                                                               // What: Home Priority Number. Why: This target's own home chrome's priority is what every candidate chrome item below gets weighed against. How: This looks up homChrObj's own selector in CHR_PRI_OBJ, or stays at -Infinity when there is no home chrome at all.


	for ( const chrIteObj of chrIteArr ) { // What: Chrome Item Loop. Why: Every chrome item currently on the page is a candidate to clip this target against. How: This walks chrIteArr, clamping the working rect against whichever items actually apply.


		if ( homPriNum >= ( CHR_PRI_OBJ[ chrIteObj.chrSelStr ] ?? 0 ) ) continue; // What: Outranked Skip. Why: A target must never be clipped against a chrome item whose priority its own home chrome matches or beats, its own home chrome included. How: This skips this specific chrome item once homPriNum is at least as high as its own priority.



		const horOveBoo = lefEdgNum < chrIteObj.chrRecObj.right && rigEdgNum > chrIteObj.chrRecObj.left; // What: Horizontal Overlap Boolean. Why: An actual rect intersection needs both axes checked, not just one. How: This checks whether the working rect and this chrome item's own rect overlap horizontally.
		const verOveBoo = topEdgNum < chrIteObj.chrRecObj.bottom && botEdgNum > chrIteObj.chrRecObj.top; // What: Vertical Overlap Boolean. Why: An actual rect intersection needs both axes checked, not just one. How: This checks whether the working rect and this chrome item's own rect overlap vertically.


		if ( !horOveBoo || !verOveBoo ) continue; // What: No Intersection Guard. Why: A target sharing only a horizontal (or only a vertical) range with a chrome item, but not both, is not actually behind it. How: This skips this chrome item unless both axes genuinely overlap.



		if ( chrIteObj.chrSidStr === 'top' ) { // What: Top Chrome Clamp. Why: A top-anchored chrome item (the header) should clip whatever sits below it, preferring to keep the portion already below the chrome. How: This clamps the working rect's own top edge down to the chrome's own bottom edge when that still leaves a real, positive-height rect.


			const canTopNum = Math.max( topEdgNum, chrIteObj.chrRecObj.bottom ); // What: Candidate Top Number. Why: This is the natural-direction clamp candidate for a top-anchored chrome item. How: This pushes top down to at least the chrome's own bottom edge.


			if ( botEdgNum - canTopNum > 0 ) topEdgNum = canTopNum; // What: Natural Direction Win. Why: The natural direction (pushing the working rect's own top down to the chrome's own bottom edge) wins whenever it still leaves a real, positive-height rect. How: This adopts canTopNum as the new top.

			else botEdgNum = Math.min( botEdgNum, chrIteObj.chrRecObj.top ); // What: Natural Direction Fallback. Why: Once the natural direction would collapse the rect to zero or negative height, the opposite side is the only real content left. How: This clamps bottom up to the chrome's own top edge instead.


		}

		else if ( chrIteObj.chrSidStr === 'bottom' ) { // What: Bottom Chrome Clamp. Why: A bottom-anchored chrome item (the tab bar) should clip whatever sits above it, preferring to keep the portion already above the chrome. How: This clamps the working rect's own bottom edge up to the chrome's own top edge when that still leaves a real, positive-height rect.


			const canBotNum = Math.min( botEdgNum, chrIteObj.chrRecObj.top ); // What: Candidate Bottom Number. Why: This is the natural-direction clamp candidate for a bottom-anchored chrome item. How: This pulls bottom up to at most the chrome's own top edge.


			if ( canBotNum - topEdgNum > 0 ) botEdgNum = canBotNum; // What: Natural Direction Win. Why: The natural direction (pulling the working rect's own bottom up to the chrome's own top edge) wins whenever it still leaves a real, positive-height rect. How: This adopts canBotNum as the new bottom.

			else topEdgNum = Math.max( topEdgNum, chrIteObj.chrRecObj.bottom ); // What: Natural Direction Fallback. Why: Once the natural direction would collapse the rect to zero or negative height, the opposite side is the only real content left. How: This clamps top down to the chrome's own bottom edge instead.


		}

		else if ( chrIteObj.chrSidStr === 'left' ) { // What: Left Chrome Clamp. Why: A left-anchored chrome item should clip whatever sits to its right, preferring to keep the portion already to the right of the chrome. How: This clamps the working rect's own left edge right to the chrome's own right edge when that still leaves a real, positive-width rect.


			const canLefNum = Math.max( lefEdgNum, chrIteObj.chrRecObj.right ); // What: Candidate Left Number. Why: This is the natural-direction clamp candidate for a left-anchored chrome item. How: This pushes left right to at least the chrome's own right edge.


			if ( rigEdgNum - canLefNum > 0 ) lefEdgNum = canLefNum; // What: Natural Direction Win. Why: The natural direction (pushing the working rect's own left right to the chrome's own right edge) wins whenever it still leaves a real, positive-width rect. How: This adopts canLefNum as the new left.

			else rigEdgNum = Math.min( rigEdgNum, chrIteObj.chrRecObj.left ); // What: Natural Direction Fallback. Why: Once the natural direction would collapse the rect to zero or negative width, the opposite side is the only real content left. How: This clamps right left to the chrome's own left edge instead.


		}

		else if ( chrIteObj.chrSidStr === 'right' ) { // What: Right Chrome Clamp. Why: A right-anchored chrome item should clip whatever sits to its left, preferring to keep the portion already to the left of the chrome. How: This clamps the working rect's own right edge left to the chrome's own left edge when that still leaves a real, positive-width rect.


			const canRigNum = Math.min( rigEdgNum, chrIteObj.chrRecObj.left ); // What: Candidate Right Number. Why: This is the natural-direction clamp candidate for a right-anchored chrome item. How: This pulls right left to at most the chrome's own left edge.


			if ( canRigNum - lefEdgNum > 0 ) rigEdgNum = canRigNum; // What: Natural Direction Win. Why: The natural direction (pulling the working rect's own right left to the chrome's own left edge) wins whenever it still leaves a real, positive-width rect. How: This adopts canRigNum as the new right.

			else lefEdgNum = Math.max( lefEdgNum, chrIteObj.chrRecObj.right ); // What: Natural Direction Fallback. Why: Once the natural direction would collapse the rect to zero or negative width, the opposite side is the only real content left. How: This clamps left right to the chrome's own right edge instead.


		}


	}



	if ( rigEdgNum - lefEdgNum <= 0 || botEdgNum - topEdgNum <= 0 ) return null; // What: Degenerate Guard. Why: A rect clamped down to zero or negative size is not a real, visible target any more. How: This returns null once either axis collapses.



	return { bottom : botEdgNum, left : lefEdgNum, right : rigEdgNum, top : topEdgNum }; // What: Clipped Rect Return. Why: The caller needs the final, fully-clamped rect back. How: This builds the { bottom, left, right, top } shape every other rect helper in this file expects.


}

// #endregion cliChrFun



// #region claPadFun

/**
 * claPadFun = Clamp Pad Function
 *
 * @summary
 * The padding drawn around a target's core rect is added entirely
 * separately, at render time, from {@link cliChrFun}'s own clipping,
 * so a target whose core rect was already clamped flush to a chrome
 * edge (e.g. the Stats heatmap's bottom stopping exactly at the tab
 * bar's own top) would otherwise still get that same padding tacked on
 * afterward with no awareness of the boundary it had just been pulled
 * back from, re-bleeding the pad amount right back into the chrome.
 * This runs cliChrFun a second time on the padded box and reports how
 * much pad actually survived per side: full pad on sides with no
 * chrome to hit, less (down to 0) on a side that runs into one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarRecObj - Target Rect Object: The target's own unpadded core
 *                    rect.
 * @param padHorNum - Padding Horizontal Number: The horizontal padding to
 *                    request on each side.
 * @param padVerNum - Padding Vertical Number: The vertical padding to
 *                    request on each side.
 * @param chrIteArr - Chrome Item Array: The chrome elements currently on the
 *                    page, which the padded box is clipped against.
 * @param tarEleArr - Target Element Array: The target's own matched
 *                    element(s); forwarded to cliChrFun.
 *
 * @returns { padBotNum, padLefNum, padRigNum, padTopNum }, each the actual pad
 *          that survived clipping on that side.
 *
 * @example
 * ```ts
 * claPadFun(tarRecObj, padHorNum, padVerNum, ...) // => padding
 * ```
 *
*/

function claPadFun ( tarRecObj : EdgRecTyp, padHorNum : number, padVerNum : number, chrIteArr : ChrIteTyp[], tarEleArr : HTMLElement[] ) : PadSidTyp {


	const padRecObj = { // What: Padded Rect Object. Why: This is the candidate box before it is checked against chrome. How: This expands tarRecObj outward by padVerNum vertically and padHorNum horizontally.


		bottom : tarRecObj.bottom + padVerNum, // What: Padded Bottom. Why: The box grows downward by the vertical pad. How: This adds padVerNum to tarRecObj's own bottom.
		left   : tarRecObj.left - padHorNum,   // What: Padded Left. Why: The box grows leftward by the horizontal pad. How: This subtracts padHorNum from tarRecObj's own left.
		right  : tarRecObj.right + padHorNum,  // What: Padded Right. Why: The box grows rightward by the horizontal pad. How: This adds padHorNum to tarRecObj's own right.
		top    : tarRecObj.top - padVerNum     // What: Padded Top. Why: The box grows upward by the vertical pad. How: This subtracts padVerNum from tarRecObj's own top.


	};

	const cliRecObj = cliChrFun( padRecObj, chrIteArr, tarEleArr ); // What: Clipped Rect Object. Why: The padded box must itself be re-clipped against chrome, or padding on an already-flush side would re-bleed into it. How: This runs padRecObj back through cliChrFun.


	if ( !cliRecObj ) return { padBotNum : 0, padLefNum : 0, padRigNum : 0, padTopNum : 0 }; // What: Fully Clipped Guard. Why: A padded box clipped away entirely has no pad left to report on any side. How: This returns all-zero padding once cliChrFun itself returned null.



	return { // What: Surviving Pad Return. Why: The caller needs to know how much of the requested pad actually survived on each individual side. How: This compares tarRecObj's own unpadded edges against cliRecObj's own clipped edges, one side at a time.


		padBotNum : cliRecObj.bottom - tarRecObj.bottom, // What: Pad Bottom Number. Why: The bottom side's own surviving pad is however far the clipped rect's own bottom still sits below tarRecObj's own bottom. How: This subtracts tarRecObj's own bottom from cliRecObj's own bottom.
		padLefNum : tarRecObj.left - Math.max( cliRecObj.left, Math.min( 0, tarRecObj.left ) ),                    // What: Pad Left Number. Why: The left side's surviving pad stops at the screen's edge, so a highlight never runs past it. How: This subtracts the clipped left, held at 0 or the target's own left, from tarRecObj's own left.
		padRigNum : Math.min( cliRecObj.right, Math.max( window.innerWidth, tarRecObj.right ) ) - tarRecObj.right, // What: Pad Right Number. Why: The right side's surviving pad stops at the screen's edge, so a highlight never runs past it. How: This subtracts tarRecObj's own right from the clipped right, held at the window's width or the target's own right.
		padTopNum : tarRecObj.top - cliRecObj.top // What: Pad Top Number. Why: The top side's own surviving pad is however far the clipped rect's own top still sits above tarRecObj's own top. How: This subtracts cliRecObj's own top from tarRecObj's own top.


	};


}

// #endregion claPadFun



// #region detEdgFun

/**
 * detEdgFun = Detect Edge Function
 *
 * @summary
 * Picks the viewport edge a chrome element's rect sits closest to, returning
 * 'top', 'bottom', 'left', or 'right', so a caller knows which side that
 * chrome is anchored on. It takes the closest edge rather than requiring the
 * rect to touch it, so a chrome element that floats a little inside the
 * viewport still gets a side.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param chrRecObj - Chrome Rect Object: The rect of a chrome element, whose
 *                    nearest viewport edge is picked.
 *
 * @returns Whichever of 'top', 'bottom', 'left', or 'right' chrRecObj sits
 *          closest to.
 *
 * @example
 * ```ts
 * detEdgFun(chrRecObj) // => 'top' | 'bottom' | 'left' | 'right'
 * ```
 *
*/

function detEdgFun ( chrRecObj : EdgRecTyp ) : string {


	const edgGapObj = { // What: Edge Gap Object. Why: Every one of the 4 viewport edges needs its own candidate gap computed before the smallest one can be picked. How: This is reduced below to whichever single entry holds the smallest gap.


		bottom : window.innerHeight - chrRecObj.bottom, // What: Bottom Gap. Why: This is how far chrRecObj's own bottom edge sits above the viewport's own bottom edge. How: This subtracts chrRecObj's own bottom from the viewport's own total height.
		left   : chrRecObj.left,                        // What: Left Gap. Why: This is how far chrRecObj's own left edge sits right of the viewport's own left edge, which is always x=0. How: This is chrRecObj's own left value used directly, with no subtraction needed.
		right  : window.innerWidth - chrRecObj.right,   // What: Right Gap. Why: This is how far chrRecObj's own right edge sits left of the viewport's own right edge. How: This subtracts chrRecObj's own right from the viewport's own total width.
		top    : chrRecObj.top                          // What: Top Gap. Why: This is how far chrRecObj's own top edge sits below the viewport's own top edge, which is always y=0. How: This is chrRecObj's own top value used directly, with no subtraction needed.


	};



	return Object.entries( edgGapObj ).reduce( ( besEntArr, curEntArr ) => ( curEntArr[ 1 ] < besEntArr[ 1 ] ? curEntArr : besEntArr ) )[ 0 ]; // What: Smallest Gap Return. Why: The caller needs the single edge name chrRecObj sits closest to, not the whole gap object. How: This reduces edgGapObj's own [name, gap] entries down to the smallest gap, then reads back just its own name.


}

// #endregion detEdgFun

// #endregion Chrome Clipping



// #region Shape And Placement

// #region badSizFun

/**
 * badSizFun = Badge Size Function
 *
 * @summary
 * Returns the side of a help badge's fixed-size circle, the vertical
 * rhythm's p02 step in pixels, read at call time so it follows the root font
 * size. The badge's rect, its centering, and its overflow checks all read
 * this one size.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The badge size in pixels.
 *
 * @example
 * ```ts
 * badSizFun() // => 25.572
 * ```
 *
*/

const badSizFun = () : number => rhyPixFun( 'p02' ); // What: Badge Size Function. Why: The badge's rect, its centering, and its overflow checks all need the same badge size. How: This reads the Vertical Rhythm p02 step in pixels. // Vertical Rhythm Base Plus 2 ~= 25.572px

// #endregion badSizFun



// #region badBoxFun

/**
 * badBoxFun = Badge Box Function
 *
 * @summary
 * Builds a badge's fixed-position rect from where it's drawn: the square
 * box of a p02-step circle, its bottom and size worked out from that step.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param lefBadNum - Left Badge Number: The badge's left edge, in pixels.
 * @param topBadNum - Top Badge Number: The badge's top edge, in pixels.
 *
 * @returns { bottom, height, left, top, width } for the badge's own
 *          fixed-position placement.
 *
 * @example
 * ```ts
 * badBoxFun(lefBadNum, topBadNum) // => badge rect
 * ```
 *
*/

function badBoxFun ( lefBadNum : number, topBadNum : number ) : BadRecTyp {


	return { // What: Badge Rect Return. Why: The caller needs the final fixed-position badge rect back. How: This builds the { bottom, height, left, top, width } rect for the badge's fixed-position placement.


		bottom : topBadNum + badSizFun(), // What: Badge Bottom. Why: The badge's rect needs its own bottom edge. How: This adds the badge size to topBadNum.
		height : badSizFun(),             // What: Badge Height. Why: The badge is a fixed-size circle. How: This is the flat badge size.
		left   : lefBadNum,               // What: Badge Left. Why: This is where the badge is drawn horizontally. How: This is the left position given.
		top    : topBadNum,               // What: Badge Top. Why: This is where the badge is drawn vertically. How: This is the top position given.
		width  : badSizFun()              // What: Badge Width. Why: The badge is a fixed-size circle. How: This is the flat badge size.


	};


}

// #endregion badBoxFun



// #region defPadFun

/**
 * defPadFun = Default Pad Function
 *
 * @summary
 * Returns the flat pad margin a highlight keeps around its target when no
 * pad of its own survived, the vertical rhythm's m02 step in pixels, read at
 * call time so it follows the root font size. A rounded corner grows by the
 * same amount, so the highlight keeps its roundness.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The default pad in pixels.
 *
 * @example
 * ```ts
 * defPadFun() // => 8.304
 * ```
 *
*/

const defPadFun = () : number => rhyPixFun( 'm02' ); // What: Default Pad Function. Why: Every side with no surviving pad and every grown radius needs the same flat pad margin. How: This reads the Vertical Rhythm m02 step in pixels. // Vertical Rhythm Base Minus 2 ~= 8.304px

// #endregion defPadFun



// #region badRecFun

/**
 * badRecFun = Badge Rect Function
 *
 * @summary
 * Badge geometry, shared between where it is actually drawn and where an open
 * tip anchored to it should point: a p02-step circle overlapping the
 * highlighted box's own top-right corner (matching the "small corner marker"
 * design, distinct from InfTipCom's own inline-trigger placement). This falls
 * back to the top-left corner instead when the top-right placement would run
 * the badge past the viewport's right edge, e.g. a target whose right edge
 * sits at or near the viewport's edge. When cenBadBoo is true, the badge is
 * centered over the column's own top edge instead, since a column group
 * member's own right edge is a shared, touching boundary with its neighbor
 * rather than a free edge with neutral space past it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarRecObj - Target Rect Object: The already-padded target rect (its
 *                    own padTopNum/padRigNum/padLefNum, if any, came from
 *                    {@link claPadFun}) to anchor the badge to.
 * @param cenBadBoo - Center Badge Boolean: Whether to center the badge over
 *                    tarRecObj's own top edge instead of using the usual
 *                    corner placement.
 *
 * @returns { bottom, height, left, top, width } for the badge's own
 *          fixed-position placement, nudged in from the left edge when it
 *          would only partly pass it.
 *
 * @example
 * ```ts
 * badRecFun(tarRecObj, cenBadBoo) // => badge rect
 * ```
 *
*/

function badRecFun ( tarRecObj : BoxRecTyp & Partial< PadSidTyp >, cenBadBoo : boolean ) : BadRecTyp {


	// #region Vertical Position

	const padTopNum = tarRecObj.padTopNum ?? defPadFun();                                               // What: Pad Top Number. Why: The badge's own vertical anchor must match whatever pad actually survived clipping on this target's own top side, not the flat default. How: This reads tarRecObj's own padTopNum, falling back to the default pad.
	const rawTopNum = tarRecObj.top - padTopNum - badSizFun() / 2;                                      // What: Raw Top Number. Why: The badge's own natural vertical position overlaps up into the highlight box's own top-right corner. How: This subtracts the pad and half the badge's own size from the target's own top edge.
	const topBadNum = rawTopNum < -badSizFun() ? rawTopNum : Math.max( rhyPixFun( 'm05' ), rawTopNum ); // What: Top Badge Number. Why: A badge only almost on screen (within one badge-height of the top edge) should nudge down to stay visible, but a badge genuinely scrolled far above the viewport must not get dragged all the way down to that same floor. How: This only applies the small top floor once rawTopNum is no further than one badge-height above 0. // Vertical Rhythm Base Minus 5 ~= 3.572px

	// #endregion Vertical Position



	const keeLefFun = ( rawLefNum : number ) : number => rawLefNum < -badSizFun() ? rawLefNum : Math.max( rhyPixFun( 'm05' ), rawLefNum ); // What: Keep Left Function. Why: A badge only partly past the left edge should nudge in to stay visible, like the top. How: This raises its left position to the m05 step unless the badge is wholly off screen. // Vertical Rhythm Base Minus 5 ~= 3.572px



	if ( cenBadBoo ) { // What: Center Mode Branch. Why: A column group member's own badge centers over its column's top edge instead of using the usual corner placement. How: This returns early with a horizontally-centered badge rect.


		const lefBadNum = tarRecObj.left + tarRecObj.width / 2 - badSizFun() / 2; // What: Left Badge Number. Why: The badge must sit centered on the column's own horizontal midpoint. How: This computes the target's own midpoint and subtracts half the badge's own size.



		return badBoxFun( keeLefFun( lefBadNum ), topBadNum ); // What: Centered Badge Return. Why: A column group member's own badge is complete once centered. How: This builds the badge rect around the centered left position, kept on screen.


	}



	// #region Horizontal Position

	const padRigNum = tarRecObj.padRigNum ?? defPadFun();                                   // What: Pad Right Number. Why: The right-corner placement below needs whichever pad actually survived clipping on its own right side. How: This reads tarRecObj's own padRigNum, falling back to the default pad.
	const padLefNum = tarRecObj.padLefNum ?? defPadFun();                                   // What: Pad Left Number. Why: The left-corner fallback below needs whichever pad actually survived clipping on its own left side. How: This reads tarRecObj's own padLefNum, falling back to the default pad.
	const rigLefNum = tarRecObj.right + padRigNum - badSizFun() / 2;                        // What: Right Left Number. Why: This is the badge's own candidate left position for the usual top-right corner placement. How: This adds the surviving right pad to the target's own right edge, then centers the badge on that point.
	const oveRigBoo = rigLefNum + badSizFun() > window.innerWidth;                          // What: Overflows Right Boolean. Why: A target rect already clipped flush to the viewport can still overflow once the badge's own pad gap and half-width are added on top. How: This checks whether the right-corner candidate's own far edge would cross the viewport's own width.
	const lefBadNum = oveRigBoo ? tarRecObj.left - padLefNum - badSizFun() / 2 : rigLefNum; // What: Left Badge Number. Why: The badge must fall back to the target's own top-left corner whenever the right corner would overflow. How: This picks the left-corner candidate when oveRigBoo is true, otherwise the right-corner candidate.

	// #endregion Horizontal Position



	return badBoxFun( keeLefFun( lefBadNum ), topBadNum ); // What: Badge Rect Return. Why: The caller needs the final fixed-position badge rect back. How: This builds it from the corner placement's left, kept on screen, and the vertical top.


}

// #endregion badRecFun



// #region defRadFun

/**
 * defRadFun = Default Radius Function
 *
 * @summary
 * Returns the app's default highlight radius, the vertical rhythm's m01
 * step in pixels on both axes, read at call time so it follows the root
 * font size. shaRadFun falls back to it whenever a target's own
 * border-radius can't be used.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The default { radXcoNum, radYcoNum } radii.
 *
 * @example
 * ```ts
 * defRadFun() // => { radXcoNum: 11, radYcoNum: 11 }
 * ```
 *
*/

function defRadFun () : ShaRadTyp {


	return { // What: Default Radius Return. Why: Every fallback case needs the same default rounding on both axes. How: This reads the Vertical Rhythm m01 step in pixels for each radius.


		radXcoNum : rhyPixFun( 'm01' ), // What: Radius X-Coordinate Number. Why: The horizontal radius falls back to the app's own default. How: This reads the Vertical Rhythm m01 step in pixels. // Vertical Rhythm Base Minus 1 = 11px
		radYcoNum : rhyPixFun( 'm01' )  // What: Radius Y-Coordinate Number. Why: The vertical radius falls back to that same default. How: This reads the Vertical Rhythm m01 step in pixels. // Vertical Rhythm Base Minus 1 = 11px


	};


}

// #endregion defRadFun



// #region shaRadFun

/**
 * shaRadFun = Shape Radius Function
 *
 * @summary
 * Only meaningful for a single matched element. Reads the element's
 * own computed border-radius and reproduces it at the padded box's own
 * size: a percentage (almost always 50%, i.e. "fully round") scales
 * with the padded width/height the exact way CSS's own
 * border-radius:50% already does, so a padded circle stays a circle
 * and a padded pill stays a pill; a pixel value just gets the same pad
 * added back on top, to roughly preserve how rounded it reads once the
 * box has grown. shaOveStr of 'circle' skips CSS inspection entirely,
 * needed for a target like the progress ring whose round appearance
 * comes from an inner SVG circle rather than its own border-radius
 * (which reads as a plain 0). A "pill" source radius (comfortably past
 * any real rounded-corner value) is capped to a plain rounded rectangle
 * instead of chased exactly, since the SVG mask's own radXcoNum/radYcoNum math
 * renders it visibly faceted at such extreme values rather than a
 * smooth stadium, confirmed by an isolated test against plain CSS
 * border-radius.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarDomEle - Target DOM Element: The single matched element to read a
 *                    radius from.
 * @param padWidNum - Padding Width Number: The padded box's own width, used to
 *                    scale a percentage radius.
 * @param padHeiNum - Padding Height Number: The padded box's own height, used
 *                    to scale a percentage radius.
 * @param shaOveStr - Shape Override String: 'circle' to skip CSS inspection
 *                    and force a perfect ellipse; otherwise omitted.
 *
 * @returns { radXcoNum, radYcoNum } for the SVG mask cutout and the highlight
 *          div's own border-radius.
 *
 * @example
 * ```ts
 * shaRadFun(tarDomEle, padWidNum, padHeiNum, shaOveStr) // => radii
 * ```
 *
*/

function shaRadFun ( tarDomEle : HTMLElement, padWidNum : number, padHeiNum : number, shaOveStr? : string ) : ShaRadTyp {


	if ( shaOveStr === 'circle' ) { // What: Circle Override Guard. Why: A target whose round appearance comes from an inner SVG shape rather than its own border-radius has nothing for getComputedStyle to read. How: This forces a perfect ellipse matching the padded box's own half-width/half-height.


		return { // What: Circle Override Return. Why: The caller needs a perfect ellipse matching the padded box, not a radius read off getComputedStyle. How: This halves padWidNum/padHeiNum directly.


			radXcoNum : padWidNum / 2, // What: Radius X-Coordinate Number. Why: A perfect ellipse's horizontal radius is half the padded box's width. How: This halves padWidNum.
			radYcoNum : padHeiNum / 2  // What: Radius Y-Coordinate Number. Why: A perfect ellipse's vertical radius is half the padded box's height. How: This halves padHeiNum.


		};


	}



	const radTokStr = ( getComputedStyle( tarDomEle ).borderRadius || '' ).split( ' ' )[ 0 ]; // What: Radius Token String. Why: A multi-corner border-radius value can list up to 4 tokens; only the first is meaningful for this file's own single-radius rounded-rect approximation. How: This reads tarDomEle's own computed border-radius and takes its first space-separated token.


	if ( !radTokStr ) return defRadFun(); // What: No Radius Guard. Why: An element with no computed border-radius at all falls back to the app's own default radius. How: This returns early once radTokStr is empty.



	if ( radTokStr.endsWith( '%' ) ) { // What: Percentage Radius Branch. Why: A percentage radius (almost always 50%) must scale with the padded box's own size rather than being reused as a literal pixel value. How: This parses the percentage and multiplies it against padWidNum/padHeiNum below.


		const perRatNum = parseFloat( radTokStr ) / 100; // What: Percent Ratio Number. Why: The parsed percentage needs converting to a plain 0-1 ratio before it can scale anything. How: This parses radTokStr as a float and divides by 100.


		if ( Number.isNaN( perRatNum ) ) return defRadFun(); // What: Unparseable Guard. Why: A malformed percentage token must not silently produce NaN radii. How: This falls back to the default radius once perRatNum failed to parse.



		return { // What: Percentage Radius Return. Why: The caller needs the percentage token actually scaled against the padded box's own size. How: This multiplies perRatNum against padWidNum/padHeiNum.


			radXcoNum : perRatNum * padWidNum, // What: Radius X-Coordinate Number. Why: The horizontal radius must scale by the same percentage the source element's own border-radius specified. How: This multiplies perRatNum against padWidNum.
			radYcoNum : perRatNum * padHeiNum  // What: Radius Y-Coordinate Number. Why: The vertical radius must scale by that same percentage too. How: This multiplies perRatNum against padHeiNum.


		};


	}



	const pixValNum = parseFloat( radTokStr ); // What: Pixel Value Number. Why: Every other radius form is a plain pixel value that needs parsing before it can be compared or added to. How: This parses radTokStr as a float.


	if ( Number.isNaN( pixValNum ) || pixValNum === 0 ) return defRadFun(); // What: Zero/Unparseable Guard. Why: A square-cornered element (0) or a malformed value both fall back to the default radius. How: This checks pixValNum against both failure cases at once.



	if ( pixValNum >= rhyPixFun( 'p02' ) ) return defRadFun(); // What: Pill Cap Guard. Why: A "pill" source radius renders visibly faceted through the SVG mask's own radXcoNum/radYcoNum math at extreme values, confirmed against plain CSS border-radius, and the cap sits one step above the radius scale's largest so it follows the root font size. How: This caps anything at or past the p02 rhythm step down to the app's own default radius instead. // Vertical Rhythm Base Plus 2 ~= 25.572px



	return { // What: Grown Radius Return. Why: A real, moderate rounded-corner value should keep reading as rounded once the box has grown by the pad amount. How: This adds the flat pad margin back onto the parsed pixel radius.


		radXcoNum : pixValNum + defPadFun(), // What: Radius X-Coordinate Number. Why: A pixel radius must grow by the same flat pad margin the box itself grew by, to roughly preserve how rounded it reads. How: This adds the default pad onto the parsed pixel radius.
		radYcoNum : pixValNum + defPadFun()  // What: Radius Y-Coordinate Number. Why: Same reasoning as radXcoNum, since a border-radius grows uniformly on both axes for a plain pixel value. How: This adds the default pad onto the parsed pixel radius.


	};


}

// #endregion shaRadFun

// #endregion Shape And Placement

// #endregion Helpers



// #region Exports

export { badRecFun, CHR_ROW_ARR, claPadFun, cliChrFun, defPadFun, defRadFun, detEdgFun, type HelRecTyp, type PadSidTyp, shaRadFun, type ShaRadTyp }; // What: Named Exports. Why: The measurement math is shared through these, with the three types for its rects, pads, and shapes. How: This exports the public helpers, the chrome row table, and the three types by name; everything else stays private to this file.

// #endregion Exports


