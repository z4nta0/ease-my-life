


// #region Imports

import React from 'react'; // What: React. Why: useLeaMouFun is built on React's own state, ref, and effect hooks. How: This is used directly (React.useState, for one) instead of importing individual named hooks.

// #endregion Imports



/**
 * leave-mount.ts = Leave Mount
 *
 * @summary
 * The shared leave for a pop-up that mounts only while it has a value to show
 * (a banner, say). useLeaMouFun keeps the last value mounted
 * after the real one clears, so the pop-up can play its own leave animation,
 * and unmounts it once that animation ends.
 *
 * Sections:
 *  - Hooks
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Hooks

type LeaMouTyp< T > = { cloBoo : boolean, onLeaEndFun : ( aniEveObj : React.AnimationEvent ) => void, valAny : T | null }; // What: Leave Mount Type. Why: A pop-up needs the value to render, whether it is leaving, and the handler that ends the leave. How: This types what useLeaMouFun returns.

// #region useLeaMouFun

/**
 * useLeaMouFun = Use Leave Mount Function
 *
 * @summary
 * Holds a pop-up mounted through its leave. While curValAny holds a value,
 * valAny is that value. Once it clears to null, valAny stays the last value
 * and cloBoo is true until the leave animation's end event reaches
 * onLeaEndFun, which the pop-up's element takes as its onAnimationEnd. It
 * expects the pop-up's stylesheet to play the leave while cloBoo is true and,
 * under reduced motion, to shorten that animation to .01ms rather than turn
 * it off, so the end event still fires. A value that returns during the
 * leave takes over at once.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curValAny - Current Value Any: The value to show, or null while
 *                    nothing is shown.
 *
 * @returns { cloBoo, onLeaEndFun, valAny }: whether the pop-up is leaving,
 *          the end handler for its animation, and the value to render, null
 *          once the leave has ended.
 *
 * @example
 * ```ts
 * useLeaMouFun(merPenObj) // => { cloBoo, onLeaEndFun, valAny }
 * ```
 *
*/

function useLeaMouFun< T > ( curValAny : T | null ) : LeaMouTyp< T > {


	const [ finLeaBoo, setFinLeaBoo ] = React.useState( false ); // What: Finished Leaving Boolean And Setter. Why: Once the leave animation has ended, the pop-up must unmount. How: This is set true by the end handler and cleared whenever a value is shown again.

	const lasValRef = React.useRef< T | null >( curValAny ); // What: Last Value Reference. Why: The pop-up needs the last value it showed to keep drawing it through the leave. How: This is overwritten by the layout effect below whenever curValAny holds a value.
	const curNulBoo = curValAny === null;                    // What: Current Null Boolean. Why: The leave reset effect and isaLeaBoo only care whether a value is held, and a value's identity can change on every render. How: This is true while curValAny is null.


	React.useLayoutEffect( () => { if ( curValAny !== null ) lasValRef.current = curValAny; } ); // What: Last Value Effect. Why: The latest shown value must be kept for the leave that follows it. How: This copies curValAny into lasValRef after every render that holds one.



	React.useEffect( () => { if ( !curNulBoo ) setFinLeaBoo( false ); }, [ curNulBoo ] ); // What: Leave Reset Effect. Why: A pop-up shown again after a leave must be able to leave once more. How: This clears finLeaBoo whenever a value is shown. // What: Effect Dependency Array. Why: This effect only needs to re-run when the value appears or clears. How: curNulBoo is read directly inside the effect.


	const isaLeaBoo = curNulBoo && lasValRef.current !== null && !finLeaBoo; // What: Is-A Leaving Boolean. Why: The pop-up leaves while its value is cleared, a last value exists, and the leave has not ended. How: This combines those three checks.



	// #region onLeaEndFun

	/**
	 * onLeaEndFun = On Leave End Function
	 *
	 * @summary
	 * The animation-end handler a pop-up's element takes as its
	 * onAnimationEnd. While the pop-up is leaving, an end event fired on the
	 * pop-up itself marks the leave finished, so the pop-up unmounts. An end
	 * event from a child, or one outside a leave, changes nothing.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param aniEveObj - Animation Event Object: The animation end event the
	 *                    pop-up's element received.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * onLeaEndFun(aniEveObj) // => void
	 * ```
	 *
	*/

	const onLeaEndFun = ( aniEveObj : React.AnimationEvent ) => { // What: On Leave End Function. Why: The pop-up can only unmount once its own leave animation has finished. How: This marks the leave finished when the animation ending is the pop-up's own, while it is leaving.


		if ( isaLeaBoo && aniEveObj.target === aniEveObj.currentTarget ) setFinLeaBoo( true ); // What: Own Leave End Guard. Why: A child's animation ending, or an animation ending outside a leave, must not unmount the pop-up. How: This sets finLeaBoo only while isaLeaBoo is true and the event fired on the pop-up itself.


	};

	// #endregion onLeaEndFun



	return { // What: Leave Mount Return. Why: The pop-up needs the value to draw, whether it is leaving, and the end handler. How: This returns the end handler, the leaving flag, and the value to draw, which is the live value, else the last one while leaving, else null.


		onLeaEndFun, // What: On Leave End Function. Why: The pop-up calls this when its leave animation ends. How: This passes the handler declared above straight through.

		cloBoo : isaLeaBoo,                                            // What: Closing Boolean. Why: The pop-up needs to know it is leaving. How: This passes isaLeaBoo.
		valAny : curValAny ?? ( isaLeaBoo ? lasValRef.current : null ) // What: Value Any. Why: The pop-up needs a value to draw while it leaves. How: This returns the live value, else the last one while leaving, else null.


	};


}

// #endregion useLeaMouFun

// #endregion Hooks



// #region Exports

export { useLeaMouFun, type LeaMouTyp }; // What: Named Exports. Why: Pop-ups across the app share this leave. How: This exports useLeaMouFun and its return type by name.

// #endregion Exports


