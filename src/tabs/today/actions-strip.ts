


/**
 * actions-strip.ts = Actions Strip
 *
 * @summary
 * Reports whether a click landed inside a Today card's own actions strip,
 * whose buttons handle their own clicks, so a card's row click can leave
 * those clicks to them. froActFun is the one place that decides which clicks
 * those are.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region froActFun

/**
 * froActFun = From Actions Function
 *
 * @summary
 * Whether a click on a card landed inside its actions strip, the carActDiv
 * element that holds the card's own buttons. A row click handler can use it
 * to leave such a click to those buttons, which handle it themselves.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param cliEveObj - Click Event Object: The click event the card's row
 *                    handler received.
 *
 * @returns Whether the click's target sits inside the card's actions strip.
 *
 * @example
 * ```ts
 * froActFun(cliEveObj) // => true
 * ```
 *
*/

const froActFun = ( cliEveObj : React.MouseEvent ) : boolean => ( cliEveObj.target as Element ).closest( '[data-element-name-hook~="carActDiv"]' ) !== null; // What: From Actions Function. Why: A click on a card's own action buttons is handled by those buttons, not by the card. How: This returns whether the click's target sits inside the element hooked as carActDiv. // What: Type Assertion Note. Why: An event's target is typed as a plain EventTarget. How: It's read as an element here, since a click on a card lands on an element.

// #endregion froActFun

// #endregion Helpers



// #region Exports

export { froActFun }; // What: Named Export. Why: The row click handler of a card with an actions strip needs this check to leave a click on an action button to that button. How: This exports froActFun by name.

// #endregion Exports


