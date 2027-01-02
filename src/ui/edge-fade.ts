


// #region Imports

import React from 'react'; // What: React. Why: useEdgFadFun is built on React's own effect hook. How: This is used directly (React.useEffect) instead of importing an individual named hook.


import { isaTruFun } from '../utils/guard.ts'; // What: Is-A Truthy Function. Why: The rails a hook reads may not all be mounted, and the empty ones must drop out. How: This filters each ref's current element, narrowing the array to real elements.

// #endregion Imports



/**
 * edge-fade.ts = Edge Fade
 *
 * @summary
 * The edge fades on the app's horizontally scrolling rails: CSS fades a
 * rail's left and right edges unless its own data-scroll-start-active and
 * data-scroll-end-active attributes say that edge is already reached.
 * togFadFun computes both attributes from the rail's current scroll
 * position, wirEdgFun keeps them current as the rail scrolls and resizes, and
 * useEdgFadFun wires every mounted rail of a component through an effect,
 * and useRaiEdgFun is a callback ref for a rail that mounts late.
 *
 * Sections:
 *  - Helpers
 *  - Hooks
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region togFadFun

/**
 * togFadFun = Toggle Fade Function
 *
 * @summary
 * Sets a rail's data-scroll-start-active/data-scroll-end-active attributes
 * from its current scroll position. A rail that can't scroll at all counts as
 * having reached both edges, so neither fade shows. A 1px tolerance keeps
 * subpixel scroll positions from leaving a fade stuck on at either end.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param scrCurEle - Scroll Current Element: The element that actually
 *                    scrolls.
 * @param attCurEle - Attribute Current Element: The element the edge
 *                    attributes go on, defaulting to scrCurEle itself when
 *                    the scroller carries its own fades.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * togFadFun(raiCurEle) // => void
 * ```
 *
*/

const togFadFun = ( scrCurEle : HTMLElement, attCurEle : HTMLElement = scrCurEle ) : void => { // What: Toggle Fade Function. Why: A scrolling rail hides each edge fade once that edge is reached. How: This measures scrCurEle and toggles both attributes on attCurEle.


	const canScrBoo = scrCurEle.scrollWidth - scrCurEle.clientWidth > 1;                                       // What: Can Scroll Boolean. Why: A rail that doesn't overflow has no edge to fade at all. How: This checks for more than 1px of overflow.
	const reaStaBoo = !canScrBoo || scrCurEle.scrollLeft <= 1;                                                 // What: Reached Start Boolean. Why: The left fade should hide once the rail is scrolled all the way left. How: This is true when the rail can't scroll or sits within 1px of its start.
	const reaEndBoo = !canScrBoo || scrCurEle.scrollLeft + scrCurEle.clientWidth >= scrCurEle.scrollWidth - 1; // What: Reached End Boolean. Why: The right fade should hide once the rail is scrolled all the way right. How: This is true when the rail can't scroll or sits within 1px of its end.


	attCurEle.toggleAttribute( 'data-scroll-start-active', reaStaBoo ); // What: Scroll Start Toggle. Why: This is the attribute CSS reads to hide the left fade. How: This sets the presence-only attribute while reaStaBoo is true.
	attCurEle.toggleAttribute( 'data-scroll-end-active', reaEndBoo );   // What: Scroll End Toggle. Why: This is the attribute CSS reads to hide the right fade. How: This sets the presence-only attribute while reaEndBoo is true.


};

// #endregion togFadFun



// #region wirEdgFun

/**
 * wirEdgFun = Wire Edge Function
 *
 * @summary
 * Keeps one rail's edge fades current: it computes them once straight away,
 * then again on every scroll of the rail and every resize of it, and hands
 * back the function that stops both. A rail whose fades sit on another element
 * (a non-scrolling outer rail) names it as the second argument.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param scrCurEle - Scroll Current Element: The element that actually
 *                    scrolls.
 * @param attCurEle - Attribute Current Element: The element the edge
 *                    attributes go on, defaulting to scrCurEle itself.
 *
 * @returns The cleanup function that removes the scroll listener and
 *          disconnects the resize observer.
 *
 * @example
 * ```ts
 * wirEdgFun(raiCurEle) // => () => void
 * ```
 *
*/

const wirEdgFun = ( scrCurEle : HTMLElement, attCurEle : HTMLElement = scrCurEle ) : ( () => void ) => { // What: Wire Edge Function. Why: A rail's fades must track its scrolling and its width for as long as it is mounted. How: This updates once, listens for scroll, observes size, and returns the teardown for both.


	const updFadFun = () => togFadFun( scrCurEle, attCurEle ); // What: Update Fade Function. Why: The scroll-edge attributes need recomputing every time the rail scrolls or resizes. How: This calls togFadFun on the rail and its attribute element.


	updFadFun(); // What: Initial Update Call. Why: The edge attributes need to be correct immediately, without waiting for a scroll or resize event. How: This invokes updFadFun once, synchronously.

	scrCurEle.addEventListener( 'scroll', updFadFun, { passive : true } ); // What: Scroll Listener Call. Why: The edge attributes must stay correct as the user scrolls the rail. How: This re-runs updFadFun on every scroll.


	const resObsObj = new ResizeObserver( updFadFun ); // What: Resize Observer Object. Why: The rail's own width can change without a scroll event or a window resize. How: This re-runs updFadFun whenever the rail's size changes.


	resObsObj.observe( scrCurEle ); // What: Resize Observer Start Call. Why: The observer above does nothing until it is told what to watch. How: This starts watching scrCurEle for size changes.



	return () => { // What: Wire Cleanup Return. Why: Neither the listener nor the observer may outlive the rail's wiring. How: This removes the scroll listener and disconnects the observer.


		scrCurEle.removeEventListener( 'scroll', updFadFun ); // What: Scroll Unsubscribe Call. Why: The listener must not outlive the wiring. How: This removes updFadFun from scrCurEle.

		resObsObj.disconnect(); // What: Observer Disconnect Call. Why: The observer must not outlive the wiring either. How: This disconnects resObsObj.


	};


};

// #endregion wirEdgFun

// #endregion Helpers



// #region Hooks

// #region useEdgFadFun

/**
 * useEdgFadFun = Use Edge Fade Function
 *
 * @summary
 * An effect that wires the edge fades of every rail whose ref holds a mounted
 * element, each with its own scroll listener and resize observer, and tears
 * them all down when the effect runs again or the component unmounts. The
 * caller names the values that change whether a rail overflows, since the
 * effect re-runs on them. A rail whose fades sit on another element passes
 * that element's ref too, and nothing is wired until it is mounted.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param scrRefArr - Scroll Reference Array: The refs of the elements that
 *                    scroll, any of which may be empty.
 * @param depValArr - Dependency Value Array: The values whose change re-runs
 *                    the effect.
 * @param attEleRef - Attribute Element Reference: The optional ref of the
 *                    element the edge attributes go on, in place of each
 *                    scroller.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * useEdgFadFun([ tabRaiRef, groRaiRef ], [ groFilStr ]) // => void
 * ```
 *
*/

const useEdgFadFun = ( scrRefArr : readonly React.RefObject< HTMLElement | null >[], depValArr : React.DependencyList, attEleRef? : React.RefObject< HTMLElement | null > ) : void => { // What: Use Edge Fade Function. Why: Every scrolling rail needs its fades wired for as long as it is mounted. How: This runs one effect that wires each mounted rail through wirEdgFun and tears them down on change.


	React.useEffect( () => { // What: Edge Fade Effect. Why: The rails mount, unmount, and resize as their content changes. How: This reads each ref's element, wires the real ones, and returns one cleanup for all of them.


		const scrEleArr = scrRefArr.map( ( scrCurRef ) => scrCurRef.current ).filter( isaTruFun ); // What: Scroll Element Array. Why: Only whichever rails are mounted right now can be wired. How: This reads each ref's current element and drops the empty ones.
		const attCurEle = ( attEleRef && attEleRef.current ) || undefined;                         // What: Attribute Current Element. Why: A rail whose fades sit on another element needs that element too. How: This reads attEleRef's element when attEleRef was given, and is undefined otherwise.


		if ( attEleRef && !attCurEle ) return; // What: Missing Attribute Element Guard. Why: Nothing can be toggled until the element that carries the attributes is mounted. How: This bails out when attEleRef was given but is still empty.



		const cleFunArr = scrEleArr.map( ( scrCurEle ) => wirEdgFun( scrCurEle, attCurEle ) ); // What: Cleanup Function Array. Why: Each rail needs its own independent wiring and its own independent teardown. How: This wires every mounted rail and collects each one's cleanup.



		return () => cleFunArr.forEach( ( curCleFun ) => curCleFun() ); // What: Effect Cleanup Return. Why: Every rail's own cleanup must run when this effect re-runs or unmounts. How: This calls every collected cleanup function.


		// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Caller Dependency List. Why: The values that change a rail's overflow differ for every caller. How: The caller names them in depValArr, and the refs are read inside the effect.
	}, depValArr ); // What: Effect Dependency Array. Why: Any value the caller names can change whether a rail overflows. How: This re-runs the effect whenever one of depValArr's values changes.


};

// #endregion useEdgFadFun



// #region useRaiEdgFun

/**
 * useRaiEdgFun = Use Rail Edge Function
 *
 * @summary
 * The callback ref for a conditional pill rail, which mounts a render after
 * its toggle turns on, so a plain effect would run while the ref is still
 * empty; this ref runs as the node attaches and again with null as it
 * detaches. Every call first tears down the previous attachment's wiring,
 * records the new node in the caller's node ref, and wires the rail's
 * edge-fade attributes to its own scroll and size.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param raiNodRef - Rail Node Reference: The caller's ref that takes the
 *                    rail's node.
 *
 * @returns The callback ref to pass to the rail element.
 *
 * @example
 * ```ts
 * useRaiEdgFun(raiNodRef) // => (raiCurEle) => void
 * ```
 *
*/

const useRaiEdgFun = ( raiNodRef : React.RefObject< HTMLElement | null > ) : ( ( raiCurEle : HTMLElement | null ) => void ) => { // What: Use Rail Edge Function. Why: A conditional rail mounts after its toggle turns on, so its wiring has to happen as the node attaches. How: This returns a stable callback ref that tears down, records, and rewires on each attach.


	const raiCleRef = React.useRef< ( () => void ) | null >( null ); // What: Rail Cleanup Reference. Why: The rail's scroll and resize wiring has to be torn down on every reattach. How: This holds the teardown wirEdgFun returned.



	return React.useCallback( ( raiCurEle : HTMLElement | null ) => { // What: Rail Callback Reference Return. Why: The rail needs its wiring set up on attach and torn down on every reattach or detach. How: This returns a callback ref that runs the steps below.


		if ( raiCleRef.current ) { // What: Previous Cleanup Guard. Why: A remount (or unmount) must not leave the prior element's listeners dangling. How: This runs and clears the stored teardown, if any.


			raiCleRef.current(); // What: Previous Cleanup Call. Why: The old rail's listeners must not outlive it. How: This runs the stored cleanup.


			raiCleRef.current = null; // What: Cleanup Clear. Why: The stored cleanup has run and must not run again. How: This resets raiCleRef to null.


		}



		raiNodRef.current = raiCurEle; // What: Node Mirror Write. Why: The caller reads the current node outside this callback. How: This mirrors raiCurEle into raiNodRef.



		if ( !raiCurEle ) return; // What: Unmount Guard. Why: A null element means the rail just unmounted, with nothing left to observe. How: This bails out before registering anything.



		raiCleRef.current = wirEdgFun( raiCurEle ); // What: Cleanup Registration. Why: The next attach or detach needs a teardown ready to run. How: This wires the rail's edge fades through wirEdgFun and stores its teardown.


	}, [ raiNodRef ] ); // What: Callback Dependency Array. Why: The caller's ref never changes, so the callback ref keeps one identity and React never reattaches it. How: This lists raiNodRef, which stays the same object for the component's life.


};

// #endregion useRaiEdgFun

// #endregion Hooks



// #region Exports

export { togFadFun, useEdgFadFun, useRaiEdgFun }; // What: Named Exports. Why: Scrolling rails share this fade logic. How: This exports each function by name.

// #endregion Exports


