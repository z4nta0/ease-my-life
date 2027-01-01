


/**
 * motion.ts = Motion
 *
 * @summary
 * The reduced-motion check for animations JavaScript plays itself, such as a
 * scroll or an Element.animate call: whether the user's operating system asks
 * for reduced motion. It reads the live media query each time, so a change to
 * the setting takes effect without a reload. It also picks the behavior a
 * script-driven scroll uses from it, glides a scrolled element back to its
 * start, and reads the stylesheet's easing curves, for motion that JavaScript
 * plays itself.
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

const RED_MOT_STR = '(prefers-reduced-motion: reduce)'; // What: Reduced Motion String. Why: Every script check and listener must ask the same media query. How: This is passed to window.matchMedia.

// #endregion Constants



// #region Helpers

// #region motEasFun

/**
 * motEasFun = Motion Easing Function
 *
 * @summary
 * The easing curve of one --mot-*-eas family, read from the stylesheet, for
 * motion JavaScript plays itself (an Element.animate call), resolved to a
 * curve it can use. The family is the token's middle segment:
 * 'sta' (standard), 'dec' (decelerate), 'acc' (accelerate), 'ove' (gentle
 * overshoot), or 'bou' (bounce). It falls back to the browser's own ease
 * curve when the token can't be read.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param easFamStr - Easing Family String: The family's 3-letter name, e.g.
 *                    'dec'.
 *
 * @returns The family's curve as a CSS easing string.
 *
 * @example
 * ```ts
 * motEasFun('dec') // => 'cubic-bezier( .2, .7, .3, 1 )'
 * ```
 *
*/

const motEasFun = ( easFamStr : string ) : string => getComputedStyle( document.documentElement ).getPropertyValue( `--mot-${ easFamStr }-eas` ).trim() || 'ease'; // What: Motion Easing Function. Why: The curves of motion JavaScript plays itself should match the stylesheet's. How: This reads the family's token from the root element's computed style, falling back to ease.

// #endregion motEasFun



// #region redMotFun

/**
 * redMotFun = Reduced Motion Function
 *
 * @summary
 * Whether the user asked their system for reduced motion. JS-driven animations
 * (an Element.animate call, say) check this, since the CSS media query alone
 * can't stop them. It reads the live setting on every call, so a change takes
 * effect immediately.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns Whether reduced motion is requested.
 *
 * @example
 * ```ts
 * redMotFun() // => true or false
 * ```
 *
*/

const redMotFun = () : boolean => !!( window.matchMedia && window.matchMedia( RED_MOT_STR ).matches ); // What: Reduced Motion Function. Why: JS-driven animations (an Element.animate call, say) must check this since the CSS media query alone does not reach them. How: This reports whether the OS's prefers-reduced-motion media query currently matches reduce.

// #endregion redMotFun



// #region scrBehFun

/**
 * scrBehFun = Scroll Behavior Function
 *
 * @summary
 * The behavior a script-driven scroll should use: an instant jump when the
 * user asked for reduced motion, otherwise a smooth glide. It reads the live
 * setting on every call, through redMotFun.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns 'auto' under reduced motion, else 'smooth'.
 *
 * @example
 * ```ts
 * scrBehFun() // => 'smooth'
 * ```
 *
*/

const scrBehFun = () : ScrollBehavior => redMotFun() ? 'auto' : 'smooth'; // What: Scroll Behavior Function. Why: A script-driven scroll should jump instead of glide for a user who prefers reduced motion. How: This picks 'auto' when redMotFun reports reduced motion, otherwise 'smooth'.

// #endregion scrBehFun



// #region scrStaFun

/**
 * scrStaFun = Scroll Start Function
 *
 * @summary
 * Glides a horizontally scrolling element back to its own left edge, once it
 * has been scrolled more than 1px away, using the behavior scrBehFun picks.
 * An element already at its start is left alone, so nothing moves.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param scrCurEle - Scroll Current Element: The element that scrolls.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * scrStaFun(raiCurEle) // => void
 * ```
 *
*/

const scrStaFun = ( scrCurEle : HTMLElement ) : void => { // What: Scroll Start Function. Why: A horizontally scrolling element that has been scrolled away from its start should glide back so its first item is visible. How: This scrolls scrCurEle to its left edge, with scrBehFun's behavior, whenever it sits more than 1px from it.


	if ( scrCurEle.scrollLeft > 1 ) scrCurEle.scrollTo({ // What: Scroll Adjust Guard. Why: An element already at its start needs no animation at all. How: This scrolls back to the start only when it has moved away from it.


		behavior : scrBehFun(), // What: Behavior. Why: A user who prefers reduced motion gets an instant jump instead of a glide. How: This picks 'auto' under reduced motion, otherwise 'smooth'.
		left     : 0            // What: Left. Why: The element's start is its left edge. How: This scrolls to x 0.


	});


};

// #endregion scrStaFun

// #endregion Helpers



// #region Exports

export { motEasFun, RED_MOT_STR, redMotFun, scrBehFun, scrStaFun }; // What: Named Exports. Why: The reduced-motion query and check, the scroll behavior, the scroll back to start, and the stylesheet's easing curves are read from one module. How: This exports each by name.

// #endregion Exports


