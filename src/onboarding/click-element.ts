


/**
 * click-element.ts = Click Element
 *
 * @summary
 * Holds the one helper the guided tours share to click a real control by its
 * selector, such as to undo a step.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region cliEleFun

/**
 * cliEleFun = Click Element Function
 *
 * @summary
 * Clicks the first element a selector matches, and does nothing when none
 * does, so a tour can undo a step through the real control only while that
 * control exists.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param selStr - Selector String: The selector of the control to click.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * cliEleFun(selStr) // => void
 * ```
 *
*/

const cliEleFun = ( selStr : string ) : void => { // What: Click Element Function. Why: Several tour steps click a control only when it exists. How: This looks it up fresh and clicks it.


	const cliButEle = document.querySelector< HTMLElement >( selStr ); // What: Click Button Element. Why: The control only exists in some states. How: This looks it up fresh.


	if ( cliButEle ) cliButEle.click(); // What: Element Click. Why: This must only fire when the control actually exists. How: This clicks cliButEle.


};

// #endregion cliEleFun

// #endregion Helpers



// #region Exports

export { cliEleFun }; // What: Named Export. Why: The tours click controls through this one helper. How: This exports cliEleFun by name.

// #endregion Exports


