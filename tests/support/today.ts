


// #region Imports

import { expect } from '@playwright/test'; // What: Expect. Why: The pick helper waits for the send button to enable. How: This makes the assertion.


import type { Locator   } from '@playwright/test';             // What: Locator. Why: The card finder returns the card's locator. How: This types the returned card.
import type { Page      } from '@playwright/test';             // What: Page. Why: The card finder reads the page it looks on. How: This types its page parameter.
import type { StaAppTyp } from '../../src/core/data-model.ts'; // What: State App Type. Why: The done count and the card finder read a saved state. How: This types it.

// #endregion Imports



/**
 * today.ts = Today
 *
 * @summary
 * What the Today suites share for finding and counting cards, such as
 * selectors for the real entry and reminder cards that leave out the tutorial
 * cards beside them.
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

const CHE_BUT_STR = '[data-element-name-hook~="carCheBut"]';                                                                                       // What: Check Button String. Why: Cards check off through this button. How: This selects it.
const ENT_CAR_STR = '[data-element-name-hook~="todCarArt"]:not([data-element-name-hook~="remCarArt"]):not([data-element-name-hook~="tutCarArt"])'; // What: Entry Card String. Why: Entry cards exclude reminders and tutorials. How: This selects real entry cards.
const REM_CAR_STR = '[data-element-name-hook~="remCarArt"]:not([data-element-name-hook~="tutCarArt"])';                                            // What: Reminder Card String. Why: Reminder cards exclude tutorials. How: This selects real reminder cards.

// #endregion Constants



// #region Helpers

// #region donCouFun

/**
 * donCouFun = Done Count Function
 *
 * @summary
 * Counts the entries in a saved state's Today list that are checked off. It
 * reads only the state it is given and changes nothing.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param staAppObj - State App Object: The saved state whose Today entries to
 *                    count.
 *
 * @returns The number of entries marked done.
 *
 * @example
 * ```ts
 * donCouFun(staAppObj) // => 3
 * ```
 *
*/

const donCouFun = ( staAppObj : StaAppTyp ) : number => staAppObj.today.entries.filter( ( curEntObj ) => curEntObj.done ).length; // What: Done Count Function. Why: A check-off raises the done count by one. How: This counts done entries.

// #endregion donCouFun



// #region ediNamFun

/**
 * ediNamFun = Edit Name Function
 *
 * @summary
 * Opens a Today card's editor with its "Edit" button and types a name into the
 * editor's name field, leaving the draft for the caller to save or cancel.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carDivLoc - Card Division Locator: The card whose editor to open.
 * @param namTexStr - Name Text String: The name to type.
 *
 * @returns A promise that settles once the name is typed, with no value.
 *
 * @example
 * ```ts
 * await ediNamFun(ediCarLoc, 'New Name') // => Promise<void>
 * ```
 *
*/

const ediNamFun = async ( carDivLoc : Locator, namTexStr : string ) : Promise< void > => { // What: Edit Name Function. Why: Several flows rename a card through its editor. How: This opens the editor and fills the name field.


	await carDivLoc.locator( '[aria-label="Edit"]' ).click(); // What: Editor Open Call. Why: Renaming happens in the editor. How: This opens it.

	await carDivLoc.locator( '[data-element-name-hook~="entNamInp"]' ).fill( namTexStr ); // What: Name Fill Call. Why: The draft takes the typed name. How: This fills the name field.


};

// #endregion ediNamFun



// #region namLabFun

/**
 * namLabFun = Name Label Function
 *
 * @summary
 * Reads a card's item or reminder name out of its check button's label by
 * removing the "Mark" or "Unmark" word before it and the "complete" word
 * after it. A missing label reads as an empty name.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param ariLabStr - ARIA Label String: The check button's label, or null
 *                    when it has none.
 *
 * @returns The name the label holds.
 *
 * @example
 * ```ts
 * namLabFun('Mark Dishes complete') // => 'Dishes'
 * ```
 *
*/

const namLabFun = ( ariLabStr : string | null ) : string => ( ariLabStr || '' ).replace( /^(Un)?[Mm]ark /, '' ).replace( / complete$/, '' ); // What: Name Label Function. Why: Check buttons name their card in their label. How: This strips the label down to the name.

// #endregion namLabFun



// #region picOneFun

/**
 * picOneFun = Pick One Function
 *
 * @summary
 * Presses "Pick One" on the Pickers tab and waits until "Send to Today"
 * unlocks, which it does once the reel settles on its pick. It expects the
 * Pickers tab open, and leaves the send itself to the caller.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to pick on.
 *
 * @returns A promise that settles once the send button is enabled, with no
 *          value.
 *
 * @example
 * ```ts
 * await picOneFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function picOneFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="picOneBut"]' ).click(); // What: Pick Click Call. Why: "Pick One" runs the picker. How: This clicks it.

	await expect( curPagObj.locator( '[data-element-name-hook~="picSenBut"]' ), 'send button' ).toBeEnabled( { timeout : 15000 } ); // What: Send Ready Assertion. Why: "Send to Today" unlocks once the reel settles. How: This waits for it to enable.


}

// #endregion picOneFun



// #region renEntFun

/**
 * renEntFun = Rename Entry Function
 *
 * @summary
 * Renames a Today card through its editor and clicks the editor's save button.
 * It returns once the click lands, without waiting for the save.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carDivLoc - Card Div Locator: The card to rename.
 * @param namTexStr - Name Text String: The name to type.
 *
 * @returns A promise that settles once the save button is clicked, with no
 *          value.
 *
 * @example
 * ```ts
 * await renEntFun(ediCarLoc, 'New Name') // => Promise<void>
 * ```
 *
*/

const renEntFun = async ( carDivLoc : Locator, namTexStr : string ) : Promise< void > => { // What: Rename Entry Function. Why: Several flows rename a card and save it. How: This types the name in the editor and saves.


	await ediNamFun( carDivLoc, namTexStr ); // What: Name Fill Call. Why: The draft takes the new name. How: This opens the editor and types it.

	await carDivLoc.page().locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: The save commits the draft. How: This clicks "Save".


};

// #endregion renEntFun



// #region uniCarFun

/**
 * uniCarFun = Unique Card Function
 *
 * @summary
 * Finds an unchecked pick card, matching a condition, whose name is shown on
 * no other entry card, so a click on its action buttons lands on a known
 * entry. Returns the card's locator and entry, or null.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to look on.
 * @param staAppObj - State App Object: The saved state, for entry names.
 * @param conTesFun - Condition Test Function: Which entries qualify.
 *
 * @returns A promise that resolves with the card and its entry, or null when
 *          none qualifies.
 *
 * @example
 * ```ts
 * await uniCarFun(curPagObj, staAppObj, (curEntObj) => !curEntObj.kind)
 * // => { uniCarLoc, curEntObj }
 * ```
 *
*/

const uniCarFun = async ( curPagObj : Page, staAppObj : StaAppTyp, conTesFun : ( curEntObj : StaAppTyp[ 'today' ][ 'entries' ][ number ] ) => boolean ) : Promise< { curEntObj : StaAppTyp[ 'today' ][ 'entries' ][ number ], uniCarLoc : Locator } | null > => { // What: Unique Card Function. Why: "Skip" and "Re-Roll" need a card tied to a known entry. How: This matches an entry to a card by a name no other card shows.


	const namCouMap = new Map< string, number >(); // What: Name Count Map. Why: Only a unique name identifies a card. How: This counts each shown name.


	for ( const ariLabStr of await curPagObj.locator( `${ ENT_CAR_STR } ${ CHE_BUT_STR }` ).evaluateAll( ( butEleArr ) => butEleArr.map( ( butDomEle ) => butDomEle.getAttribute( 'aria-label' ) ) ) ) namCouMap.set( namLabFun( ariLabStr ), ( namCouMap.get( namLabFun( ariLabStr ) ) ?? 0 ) + 1 ); // What: Name Count Loop. Why: Every entry card's name is counted. How: This reads each check button's label.



	for ( const curEntObj of staAppObj.today.entries ) { // What: Entry Loop. Why: The first qualifying, uniquely named entry is used. How: This checks each entry in turn.


		const namTexStr = staAppObj.items.find( ( curIteObj ) => curIteObj.id === curEntObj.itemId )?.name || ''; // What: Name Text String. Why: The card shows its item's name. How: This looks it up.

		const entKinStr = curEntObj.kind;                   // What: Entry Kind String. Why: Only plain picks qualify. How: This reads the entry's kind, empty for a pick.
		const isaDonBoo = curEntObj.done;                   // What: Is-A Done Boolean. Why: A checked entry can't be clicked again. How: This reads its done flag.
		const notUniBoo = namCouMap.get( namTexStr ) !== 1; // What: Not Unique Boolean. Why: The card is found by its name, which must be unique. How: This checks the name's count isn't 1.

		const skiEntBoo = Boolean( isaDonBoo || entKinStr || !conTesFun( curEntObj ) || notUniBoo ); // What: Skip Entry Boolean. Why: Only an unchecked, uniquely named pick that meets the condition qualifies. How: This combines the checks, testing the condition only on plain unchecked picks.


		if ( skiEntBoo ) continue; // What: Qualify Guard. Why: Only an unchecked, uniquely named pick that meets the condition qualifies. How: This skips the rest.



		return { // What: Card Return. Why: The caller clicks within this card. How: This returns the card holding the matching button, with its entry.


			curEntObj, // What: Current Entry Object. Why: The caller checks the click against this entry. How: This passes the qualifying entry.

			uniCarLoc : curPagObj.locator( ENT_CAR_STR ).filter( { has : curPagObj.locator( `${ CHE_BUT_STR }[aria-label="Mark ${ namTexStr } complete"]` ) } ) // What: Unique Card Locator. Why: The caller clicks within this card. How: This finds the card holding the entry's check button.


		};


	}



	return null; // What: No Card Return. Why: No entry qualified today. How: This returns null.


};

// #endregion uniCarFun

// #endregion Helpers



// #region Exports

export { CHE_BUT_STR, donCouFun, ediNamFun, ENT_CAR_STR, namLabFun, picOneFun, REM_CAR_STR, renEntFun, uniCarFun }; // What: Named Exports. Why: These are the shared Today card selectors and helpers. How: This exports them by name.

// #endregion Exports


