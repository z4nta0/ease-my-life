


// #region Imports

import { splSelFun } from '../utils/selector.ts'; // What: Split Selector Function. Why: A selector list's alternatives are tried in turn, and a comma nested inside :is() or :has() must not split one. How: This splits a list at its top-level commas only.

// #endregion Imports



/**
 * target-rects.ts = Target Rects
 *
 * @summary
 * The measurement of a selector's targets, with no React: finding the
 * visible elements a selector list names, clipping each one's rect to the
 * scrollable rows it sits in, and unioning them into one box. Help mode and
 * the guided tours both measure their targets through it.
 *
 * Sections:
 *  - Types
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type EdgRecTyp = { bottom : number, left : number, right : number, top : number }; // What: Edge Rect Type. Why: Clipping only ever moves a rect's four edges. How: This describes a rect by those edges.
type BoxRecTyp = EdgRecTyp & { height : number, width : number };                  // What: Box Rect Type. Why: A unioned target also carries its size. How: This is an edge rect plus its height and width.

// #endregion Types



// #region Helpers

// #region isaCliFun

/**
 * isaCliFun = Is-A Clipping Function
 *
 * @summary
 * Tells whether a computed overflow-x value clips the element's content.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param oveValStr - Overflow Value String: A computed overflow-x value.
 *
 * @returns True for auto, hidden, or scroll.
 *
 * @example
 * ```ts
 * isaCliFun('hidden') // => true
 * ```
 *
*/

function isaCliFun ( oveValStr : string ) : boolean {


	const oveAutBoo = oveValStr === 'auto';   // What: Overflow Auto Boolean. Why: An overflow-x of auto clips content. How: This compares oveValStr against 'auto'.
	const oveHidBoo = oveValStr === 'hidden'; // What: Overflow Hidden Boolean. Why: An overflow-x of hidden clips content. How: This compares oveValStr against 'hidden'.
	const oveScrBoo = oveValStr === 'scroll'; // What: Overflow Scroll Boolean. Why: An overflow-x of scroll clips content. How: This compares oveValStr against 'scroll'.

	const oveCliBoo = oveAutBoo || oveHidBoo || oveScrBoo; // What: Overflow Clip Boolean. Why: Any of the three clipping values counts. How: This ORs the three comparisons above.



	return oveCliBoo; // What: Clips Return. Why: The callers clamp only against a box that clips. How: This is oveCliBoo.


}

// #endregion isaCliFun



// #region cliHorFun

/**
 * cliHorFun = Clip Horizontal Function
 *
 * @summary
 * Clips an element's rect horizontally against the element itself and every
 * ancestor below document.body that clips its own overflow-x, so the part of
 * an element scrolled past the edge of a scrollable row never counts toward a
 * highlight. An item like Pickers' "Picker Selection" matches every tab in a
 * horizontally scrollable row (picTabDiv), and once there are enough pickers
 * to overflow it, the ones scrolled out of view still report a real,
 * full-width getBoundingClientRect(); unioning them in would stretch the
 * highlight into empty space past the row's own clipped edge. It returns null
 * if the element ends up fully clipped away. It is deliberately
 * horizontal-only, since a guided tour's own scroll to its target settles the
 * vertical case, and clipping vertically too would fight that scroll while it
 * runs.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarRecObj - Target Rect Object: The element's own unclipped
 *                    bounding rect.
 * @param tarDomEle - Target DOM Element: The element tarRecObj belongs to,
 *                    needed to read its own and its ancestors' overflow-x
 *                    styling.
 *
 * @returns A clipped { bottom, left, right, top } rect, or null once the
 *          element ends up fully clipped away.
 *
 * @example
 * ```ts
 * cliHorFun(tarRecObj, tarDomEle) // => clipped rect, or null
 * ```
 *
*/

function cliHorFun ( tarRecObj : EdgRecTyp, tarDomEle : HTMLElement ) : EdgRecTyp | null {


	// #region Working Rect

	const topCurNum = tarRecObj.top;    // What: Top Current Number. Why: The returned rect needs the incoming top edge, which this horizontal clamp never changes. How: This copies tarRecObj's own top.
	const botCurNum = tarRecObj.bottom; // What: Bottom Current Number. Why: The returned rect needs the incoming bottom edge, which this horizontal clamp never changes. How: This copies tarRecObj's own bottom.

	let lefCurNum = tarRecObj.left;  // What: Left Current Number. Why: The clamp below needs its own mutable copy of the incoming rect's own left edge. How: This starts as a plain copy of tarRecObj's own left.
	let rigCurNum = tarRecObj.right; // What: Right Current Number. Why: The clamp below needs its own mutable copy of the incoming rect's own right edge. How: This starts as a plain copy of tarRecObj's own right.

	// #endregion Working Rect



	// #region Own Overflow Clip

	const ownOveStr = getComputedStyle( tarDomEle ).overflowX;               // What: Own Overflow String. Why: A target that is itself a horizontally-scrollable box must be clipped to its own visible client width, not its full scrollable content width. How: This reads tarDomEle's own computed overflow-x style.
	const ownNarBoo = tarDomEle.clientWidth < ( rigCurNum - lefCurNum ) - 2; // What: Own Narrow Boolean. Why: Only a visible width meaningfully narrower than the reported rect needs the clamp. How: This compares tarDomEle's own clientWidth against the rect's width, with a 2px tolerance against float rounding.
	const ownCliBoo = isaCliFun( ownOveStr ) && ownNarBoo;                   // What: Own Clip Boolean. Why: The target needs its own clamp only when it clips its content and is narrower than its rect. How: This ANDs isaCliFun's answer for ownOveStr with ownNarBoo.


	if ( ownCliBoo ) { // What: Self Overflow Guard. Why: Only a genuinely scrollable box whose visible width is meaningfully narrower than its reported rect needs this clamp at all. How: This reads ownCliBoo, which pairs a clipping overflow value with a 2px-tolerant width check.


		rigCurNum = lefCurNum + tarDomEle.clientWidth; // What: Right Clamp. Why: The right edge must stop at what is actually visible, not the full scrollable content width. How: This rebuilds rigCurNum from lefCurNum plus tarDomEle's own clientWidth.


	}

	// #endregion Own Overflow Clip



	// #region Ancestor Walk

	let curAncEle = tarDomEle.parentElement; // What: Current Ancestor Element. Why: A target nested inside a different scrollable ancestor also needs clipping against that ancestor's own visible bounds. How: This starts at tarDomEle's own parent and is reassigned by the loop below.


	while ( curAncEle && curAncEle !== document.body ) { // What: Ancestor Walk Loop. Why: Every scrollable ancestor between tarDomEle and the document body can further clip the working rect. How: This walks upward one parentElement at a time until it reaches document.body or runs out of ancestors.


		const ancOveStr = getComputedStyle( curAncEle ).overflowX; // What: Ancestor Overflow String. Why: Only a genuinely scrollable ancestor should clip anything. How: This reads curAncEle's own computed overflow-x style.
		const ancCliBoo = isaCliFun( ancOveStr );                  // What: Ancestor Clip Boolean. Why: Only an ancestor that clips its content can narrow the working rect. How: This asks isaCliFun about ancOveStr.


		if ( ancCliBoo ) { // What: Ancestor Overflow Guard. Why: A non-scrolling ancestor (the common case) has nothing to clip against. How: This reads ancCliBoo from isaCliFun.


			const ancRecObj = curAncEle.getBoundingClientRect(); // What: Ancestor Rect Object. Why: The clamp below needs the ancestor's own real on-screen bounds. How: This reads curAncEle's own bounding rect.


			lefCurNum = Math.max( lefCurNum, ancRecObj.left );  // What: Left Clamp. Why: The working rect must never extend past this ancestor's own visible left edge. How: This narrows lefCurNum to whichever is tighter between the working rect and ancRecObj.
			rigCurNum = Math.min( rigCurNum, ancRecObj.right ); // What: Right Clamp. Why: The working rect must never extend past this ancestor's own visible right edge. How: This narrows rigCurNum to whichever is tighter between the working rect and ancRecObj.



			if ( rigCurNum <= lefCurNum ) return null; // What: Fully Clipped Guard. Why: An element scrolled entirely out of this ancestor's visible bounds is not a real, clickable target at all. How: This returns null once the clamped width collapses to zero or less.


		}



		curAncEle = curAncEle.parentElement; // What: Ancestor Advance. Why: The walk must keep climbing toward the document body. How: This reassigns curAncEle to its own parentElement for the next loop iteration.


	}

	// #endregion Ancestor Walk



	return { bottom : botCurNum, left : lefCurNum, right : rigCurNum, top : topCurNum }; // What: Clipped Rect Return. Why: The caller needs the final, fully-clamped rect back. How: This builds a rect with the same four edges cliHorFun received, with the left and right edges clamped.


}

// #endregion cliHorFun



// #region finTarFun

/**
 * finTarFun = Find Targets Function
 *
 * @summary
 * Finds a selector list's visible targets: it tries each comma-separated
 * alternative in order (split by splSelFun) and returns the first
 * alternative's elements that have a real size. Help mode and the guided
 * tours both resolve selectors through it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param selLisStr - Selector List String: A comma-separated CSS selector
 *                    list, tried left to right until one alternative
 *                    actually matches a visible element.
 *
 * @returns The first alternative's matched, currently-visible elements.
 * @see {@link tarEleArr}
 *
 * @example
 * ```ts
 * finTarFun(selLisStr) // => matched elements, or []
 * ```
 *
*/

function finTarFun ( selLisStr : string ) : HTMLElement[] {


	for ( const oneSelStr of splSelFun( selLisStr ) ) { // What: Selector Alternative Loop. Why: Each comma-separated alternative must be tried in order until one actually matches something visible. How: This walks selLisStr's own alternatives left to right.


		const tarEleArr = [ ...document.querySelectorAll< HTMLElement >( oneSelStr ) ] // What: Target Element Array. Why: Every element matching this one alternative needs collecting before it can be filtered down to visible ones. How: This spreads the NodeList from querySelectorAll into a plain array.
			.filter( ( curTarEle ) => { // What: Visibility Filter. Why: A matched element that is display:none or otherwise zero-sized should never count as a real, clickable target. How: This keeps only elements whose own bounding rect has a real width or height.


				const curRecObj = curTarEle.getBoundingClientRect(); // What: Current Rect Object. Why: The visibility check reads this element's own size. How: This reads curTarEle's own bounding rect.



				return curRecObj.width > 0 || curRecObj.height > 0; // What: Visible Size Return. Why: A zero-sized element is not a real target. How: This keeps the element once either dimension is positive.


			} );


		if ( tarEleArr.length ) return tarEleArr; // What: First Match Return. Why: An earlier alternative that actually matched something wins over a later one. How: This returns as soon as this alternative's own filtered array is non-empty.


	}



	return []; // What: No Match Return. Why: The caller always needs an array back, even when nothing matched at all. How: This returns an empty array once every alternative has been tried.


}

// #endregion finTarFun



// #region uniRecFun

/**
 * uniRecFun = Union Rect Function
 *
 * @summary
 * Unions a group of matched elements into one bounding rect. Each element's
 * own rect is first passed through {@link cliHorFun} so a scrolled-away
 * portion of any one of them never stretches the union into empty space.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarEleArr - Target Element Array: The matched elements to union
 *                    together.
 *
 * @returns A { bottom, height, left, right, top, width } rect spanning every
 *          element in tarEleArr that survived clipping.
 *
 * @example
 * ```ts
 * uniRecFun(tarEleArr) // => union rect
 * ```
 *
*/

function uniRecFun ( tarEleArr : HTMLElement[] ) : BoxRecTyp {


	let topCurNum = Infinity;  // What: Top Current Number. Why: The union must start from a value any real rect's own top will immediately beat. How: This starts at Infinity, narrowed by Math.min as elements are folded in below.
	let lefCurNum = Infinity;  // What: Left Current Number. Why: The union must start from a value any real rect's own left will immediately beat. How: This starts at Infinity, narrowed by Math.min as elements are folded in below.
	let rigCurNum = -Infinity; // What: Right Current Number. Why: The union must start from a value any real rect's own right will immediately beat. How: This starts at -Infinity, widened by Math.max as elements are folded in below.
	let botCurNum = -Infinity; // What: Bottom Current Number. Why: The union must start from a value any real rect's own bottom will immediately beat. How: This starts at -Infinity, widened by Math.max as elements are folded in below.


	tarEleArr.forEach( ( curTarEle ) => { // What: Element Union Loop. Why: Each matched element can contribute to the overall union. How: This walks tarEleArr, folding each element's own clipped rect into the accumulator numbers above.


		// #region Element Clipping

		const cliRecObj = cliHorFun( curTarEle.getBoundingClientRect(), curTarEle ); // What: Clipped Rect Object. Why: A scrolled-away portion of this element must not stretch the union. How: This runs curTarEle's own bounding rect through cliHorFun.


		if ( !cliRecObj ) return; // What: Fully Clipped Guard. Why: An element clipped away entirely contributes nothing to the union. How: This skips the rest of this iteration when cliHorFun returned null.

		// #endregion Element Clipping



		// #region Union Folding

		topCurNum = Math.min( topCurNum, cliRecObj.top );    // What: Top Fold. Why: The union's own top edge is whichever top is furthest out among every element seen so far. How: This narrows topCurNum to the smaller of the running value and this element's own top.
		lefCurNum = Math.min( lefCurNum, cliRecObj.left );   // What: Left Fold. Why: The union's own left edge is whichever left is furthest out among every element seen so far. How: This narrows lefCurNum to the smaller of the running value and this element's own left.
		rigCurNum = Math.max( rigCurNum, cliRecObj.right );  // What: Right Fold. Why: The union's own right edge is whichever right is furthest out among every element seen so far. How: This widens rigCurNum to the larger of the running value and this element's own right.
		botCurNum = Math.max( botCurNum, cliRecObj.bottom ); // What: Bottom Fold. Why: The union's own bottom edge is whichever bottom is furthest out among every element seen so far. How: This widens botCurNum to the larger of the running value and this element's own bottom.

		// #endregion Union Folding


	} );



	return { // What: Union Rect Return. Why: The caller needs the final unioned rect back, including its own derived width/height. How: This builds the box rect, the four edges plus a height and a width worked out from them.


		bottom : botCurNum,             // What: Bottom Edge. Why: This is the union's own bottom edge. How: This is the widest bottom folded in above.
		height : botCurNum - topCurNum, // What: Height Value. Why: Callers size the highlight from this directly. How: This subtracts the union's top from its bottom.
		left   : lefCurNum,             // What: Left Edge. Why: This is the union's own left edge. How: This is the narrowest left folded in above.
		right  : rigCurNum,             // What: Right Edge. Why: This is the union's own right edge. How: This is the widest right folded in above.
		top    : topCurNum,             // What: Top Edge. Why: This is the union's own top edge. How: This is the narrowest top folded in above.
		width  : rigCurNum - lefCurNum  // What: Width Value. Why: Callers size the highlight from this directly. How: This subtracts the union's left from its right.


	};


}

// #endregion uniRecFun

// #endregion Helpers



// #region Exports

export { type BoxRecTyp, cliHorFun, type EdgRecTyp, finTarFun, uniRecFun }; // What: Named Exports. Why: Help mode and the tours share this measurement, with the two types for its rects. How: This exports the three helpers and the two rect types by name.

// #endregion Exports


