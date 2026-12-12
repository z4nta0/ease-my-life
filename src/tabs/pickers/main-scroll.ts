


// #region Imports

import { scrBehFun } from '../../utils/motion.ts'; // What: Scroll Behavior Function. Why: The scroll should jump rather than glide for a person who asked for reduced motion. How: This returns 'auto' under reduced motion and 'smooth' otherwise.

// #endregion Imports



/**
 * main-scroll.ts = Main Scroll
 *
 * @summary
 * Scrolls the app's main content area back to its top, which the Pickers tab
 * does when its create form closes or moves on to its next step.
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

// #endregion Helpers



// #region Exports

export { scrMaiFun }; // What: Named Export. Why: The create form and the Pickers tab scroll the main area the same way. How: This exports scrMaiFun by name.

// #endregion Exports


