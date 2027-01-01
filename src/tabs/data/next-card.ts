


/**
 * next-card.ts = Next Card
 *
 * @summary
 * Finds the Data tab's picker card after a given one, which focus moves to
 * when a save or a delete takes the given card away.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region nexCarFun

/**
 * nexCarFun = Next Card Function
 *
 * @summary
 * The picker card section after the given picker's, with its picker ID, read
 * from the page as it stands.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picIdeStr - Picker Identifier String: The picker whose next card is
 *                    wanted.
 *
 * @returns { nexIdeStr, nexSecEle }, both undefined after the last card.
 *
 * @example
 * ```ts
 * nexCarFun(picIdeStr) // => { nexIdeStr, nexSecEle }
 * ```
 *
*/

const nexCarFun = ( picIdeStr : string ) : { nexIdeStr : string | undefined, nexSecEle : HTMLElement | undefined } => { // What: Next Card Function. Why: A save and a delete pick the next card the same way. How: This reads the card sections and takes the one after picIdeStr's.


	const secEleArr = [ ...document.querySelectorAll< HTMLElement >( '[data-element-name-hook~="datCatSec"]' ) ];                   // What: Section Element Array. Why: The next card is the one after the given picker's. How: This reads every card section in page order.
	const nexSecEle = secEleArr[ secEleArr.findIndex( ( secCurEle ) => secCurEle.dataset.pickerRowIdentifier === picIdeStr ) + 1 ]; // What: Next Section Element. Why: Focus should land near where the card was. How: This reads the card after this one, undefined for the last card.



	return { nexIdeStr : nexSecEle?.dataset.pickerRowIdentifier, nexSecEle }; // What: Next Card Return. Why: A remounted list holds a new element for the same card, so the caller needs the ID too. How: This returns the next card's picker ID and element.


};

// #endregion nexCarFun

// #endregion Helpers



// #region Exports

export { nexCarFun }; // What: Named Export. Why: The picker controls and the tab's delete find the next card through this. How: This exports nexCarFun by name.

// #endregion Exports


