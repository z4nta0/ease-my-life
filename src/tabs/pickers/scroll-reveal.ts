


// #region Imports

import { rhyPixFun } from '../../utils/rhythm.ts'; // What: Rhythm Pixel Function. Why: Pixel layout math here needs the same step sizes the stylesheet uses. How: This returns a vertical rhythm step in pixels at the current root font size.
import { scrBehFun } from '../../utils/motion.ts'; // What: Scroll Behavior Function. Why: Script-driven scrolls here should jump instead of glide for a user who prefers reduced motion. How: This is called for a scroll's behavior.

// #endregion Imports



/**
 * scroll-reveal.ts = Scroll Reveal
 *
 * @summary
 * Brings an element that opens below the fold of the app's main content
 * container into view. scrBelFun measures the element against the container
 * (hook appConMai) and scrolls just far enough to show its bottom edge plus
 * a p07 step, and scrRevFun does the same once two animation frames have let
 * a just-opened element lay out.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region scrBelFun

/**
 * scrBelFun = Scroll Below Function
 *
 * @summary
 * Scrolls the app's main content container just far enough to bring an
 * element's bottom edge fully into view, plus a p07 step of margin. It does
 * nothing when the element's bottom edge already sits at least a p07 step
 * above the container's bottom edge, or when the element or the container is
 * missing.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarCurEle - Target Current Element: The element to bring into view,
 *                    or null when it is not mounted.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * scrBelFun(addWraRef.current) // => void
 * ```
 *
*/

const scrBelFun = ( tarCurEle : HTMLElement | null ) : void => { // What: Scroll Below Function. Why: A block that opens below a possibly long list can sit past the visible fold. How: This scrolls the container by however far the block's bottom edge sits below the container's own.


	const scrConEle = tarCurEle && tarCurEle.closest( '[data-element-name-hook~="appConMai"]' ); // What: Scroll Container Element. Why: The shared scrollable container is what actually needs to move, not the block itself. How: This walks up from tarCurEle to the nearest ancestor carrying the appConMai hook.


	if ( !tarCurEle || !scrConEle ) return; // What: Missing Element Guard. Why: Either element may not exist yet if this fires after an unrelated unmount. How: This bails out of the scroll calculation entirely when either is missing.



	const oveBelNum = tarCurEle.getBoundingClientRect().bottom - scrConEle.getBoundingClientRect().bottom + rhyPixFun( 'p07' ); // What: Overflow Below Number. Why: This is how far below the visible fold the block actually sits, plus a small comfort margin. How: This subtracts the container's own bottom edge from the block's own bottom edge. // Vertical Rhythm Base Plus 7 ~= 104.323px


	if ( oveBelNum > 0 ) scrConEle.scrollTo({ // What: Scroll Adjust Guard. Why: Only a block that overflows the container's bottom edge, or sits within the comfort margin of it, needs to be scrolled into view. How: This scrolls the container down by oveBelNum.


		behavior : scrBehFun(),                    // What: Behavior. Why: A user who prefers reduced motion gets an instant jump instead of a glide. How: This picks 'auto' under reduced motion, otherwise 'smooth'.
		top      : scrConEle.scrollTop + oveBelNum // What: Top. Why: The container scrolls just enough to reveal the block's bottom edge. How: This adds oveBelNum to the current scroll.


	});


};

// #endregion scrBelFun



// #region scrRevFun

/**
 * scrRevFun = Scroll Reveal Function
 *
 * @summary
 * Waits two animation frames for a just-opened block to lay out, then reads
 * the block from its ref and scrolls it into view through scrBelFun. The ref
 * is read after the wait, so a block that unmounted meanwhile is skipped.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarCurRef - Target Current Reference: The reference to the element
 *                    to bring into view.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * scrRevFun(addWraRef) // => void
 * ```
 *
*/

const scrRevFun = ( tarCurRef : React.RefObject< HTMLElement | null > ) : void => { // What: Scroll Reveal Function. Why: The just-opened block has to lay out before it can be measured. How: This waits two animation frames, then scrolls the block into view.


	requestAnimationFrame( () => requestAnimationFrame( () => { // What: Double Frame Wait Call. Why: The just-opened block has to lay out before it can be measured. How: This waits two animation frames, then scrolls the block into view.


		scrBelFun( tarCurRef.current ); // What: Scroll Below Call. Why: By now the block has laid out, so its real position can be measured. How: This reads the reference once and scrolls to it.


	} ) );


};

// #endregion scrRevFun

// #endregion Helpers



// #region Exports

export { scrBelFun, scrRevFun }; // What: Named Exports. Why: Blocks that open below the fold are scrolled into view through these. How: This exports scrBelFun and scrRevFun by name.

// #endregion Exports


