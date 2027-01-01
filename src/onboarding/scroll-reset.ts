


/**
 * scroll-reset.ts = Scroll Reset
 *
 * @summary
 * Holds the one helper the guided tours share to jump the app's own scroller
 * back to its top.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region resMaiFun

/**
 * resMaiFun = Reset Main Function
 *
 * @summary
 * Jumps the app's own scrollable main area to its top, and does nothing when
 * that area isn't on the page.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * resMaiFun() // => void
 * ```
 *
*/

const resMaiFun = () : void => { // What: Reset Main Function. Why: Tours jump the app's own scroller to the top before or after a view changes. How: This looks the scroller up fresh and zeroes its scrollTop.


	const maiCurEle = document.querySelector( '[data-element-name-hook~="appConMai"]' ); // What: Main Current Element. Why: The app's scrollable content lives in this container. How: This looks it up fresh, since it may not exist on every layout.


	if ( maiCurEle ) maiCurEle.scrollTop = 0; // What: Main Scroll Reset. Why: This must only run when the element exists. How: This zeroes maiCurEle's own scrollTop.


};

// #endregion resMaiFun

// #endregion Helpers



// #region Exports

export { resMaiFun }; // What: Named Export. Why: The tours reset the scroller through this one helper. How: This exports resMaiFun by name.

// #endregion Exports


