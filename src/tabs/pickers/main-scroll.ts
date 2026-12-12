


// #region Imports

import { redMotFun } from '../../utils/motion.ts'; // What: Reduced Motion Function. Why: A person who asked for reduced motion shouldn't wait through a scroll. How: This is checked before the scroll, so the finish runs at once.
import { scrBehFun } from '../../utils/motion.ts'; // What: Scroll Behavior Function. Why: The scroll should jump rather than glide for a person who asked for reduced motion. How: This returns 'auto' under reduced motion and 'smooth' otherwise.

// #endregion Imports



/**
 * main-scroll.ts = Main Scroll
 *
 * @summary
 * Scrolls the app's main content area back to its top, which the Pickers tab
 * does when its create form closes or moves on to its next step, and runs a
 * finish step once that scroll has had time to glide.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region scrMaiFun

/**
 * scrMaiFun = Scroll Main Function
 *
 * @summary
 * Scrolls the app's main scroller, found by its identity hook, to its top,
 * gliding unless the visitor asked for reduced motion. It does nothing when
 * the scroller isn't on the page.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * scrMaiFun() // => void
 * ```
 *
*/

const scrMaiFun = () => { // What: Scroll Main Function. Why: The create form's cancel, success, and step-advance paths all scroll the app's main scroller back to the top, so one function does it. How: This queries for the appConMai scroller directly and scrolls it, if found.


	const scrConEle = document.querySelector( '[data-element-name-hook~="appConMai"]' ); // What: Scroll Container Element. Why: The scroll call below needs the actual live DOM node. How: This queries for the appConMai element directly.


	if ( scrConEle ) scrConEle.scrollTo({ // What: Scroll Call Guard. Why: Only a genuinely-found container should be scrolled. How: This scrolls the main scroller to the top if it exists.


		behavior : scrBehFun(), // What: Behavior. Why: A user who prefers reduced motion gets an instant jump instead of a glide. How: This picks 'auto' under reduced motion, otherwise 'smooth'.
		top      : 0            // What: Top. Why: The page's start is its top. How: This scrolls to y 0.


	});


};

// #endregion scrMaiFun


// #region scrFinFun

/**
 * scrFinFun = Scroll Finish Function
 *
 * @summary
 * Scrolls the app's main scroller to its top while the caller's tall form is
 * still mounted, then runs the finish function 240ms later, once the glide
 * has had time to play. Under reduced motion it runs the finish function at
 * once and does not scroll.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param finAniFun - Finish Animation Function: The caller's step that
 *                    removes the form, run after the scroll or at once under
 *                    reduced motion.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * scrFinFun(finAniFun) // => void
 * ```
 *
*/

const scrFinFun = ( finAniFun : () => void ) => { // What: Scroll Finish Function. Why: The create form's cancel and success paths both scroll up before the form unmounts, so one function does it. How: This scrolls, then calls finAniFun after the glide, or calls it at once under reduced motion.


	if ( redMotFun() ) { finAniFun(); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion shouldn't wait through a skipped scroll animation. How: This finishes immediately and returns.



	scrMaiFun(); // What: Scroll Up Call. Why: The tall form needs to still be mounted while this scroll actually plays, or there's nothing to glide past. How: This scrolls the main scroller to the top while the form is still mounted.

	setTimeout( finAniFun, 240 ); // What: Delayed Finish Call. Why: The form must not vanish until the scroll-up glide has had time to actually finish. How: This calls finAniFun 240ms later.


};

// #endregion scrFinFun

// #endregion Helpers



// #region Exports

export { scrFinFun, scrMaiFun }; // What: Named Exports. Why: The create form and the Pickers tab scroll the main area the same way. How: This exports scrFinFun and scrMaiFun by name.

// #endregion Exports


