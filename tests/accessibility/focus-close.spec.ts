


// #region Imports

import { addIteFun   } from '../support/app.ts';                       // What: Add Items Function. Why: The deleted-under-editor check needs a pool row added through the real form. How: This adds it and saves it.
import { addRemFun   } from '../support/app.ts';                       // What: Add Reminder Function. Why: The reminder checks need reminders added through the real form. How: This opens the quick-add form, types the name, and saves it.
import { ALL_STA_ARR } from '../support/states.ts';                    // What: All State Array. Why: The checklist state is found in the shared list. How: This is searched by its identifier.
import { conDelFun   } from '../support/app.ts';                       // What: Confirm Delete Function. Why: A confirmed delete is pressed from the keyboard through the footer's button and the confirm's own. How: This focuses and presses each in turn.
import { ENT_CAR_STR } from '../support/today.ts';                     // What: Entry Card String. Why: The Today item checks open an editor from an entry card. How: This is the selector for an ordinary item's card.
import { expect      } from '@playwright/test';                        // What: Expect. Why: Each check asserts on where focus lands and on what the page shows. How: This asserts on what each check reads.
import { fakInsFun   } from '../support/app.ts';                       // What: Fake Install Function. Why: The install check needs the browser's install offer faked. How: This fires the install event with an outcome.
import { fakPerFun   } from '../support/app.ts';                       // What: Fake Persistence Function. Why: The protect check needs the browser's persistence request faked. How: This registers a fake that answers the request.
import { HOL_NAM_STR } from '../support/app.ts';                       // What: Holiday Name String. Why: Focus returns to the add form's name field. How: This selects it.
import { neiRemFun   } from '../support/app.ts';                       // What: Neighbor Reminder Function. Why: A removed reminder's focus lands on a neighboring check button. How: This finds the removed card and its neighbor's label.
import { odcCarFun   } from '../support/app.ts';                       // What: Open-Data-Conditional Card Function. Why: The conditional checks work inside the Conditionals card of the opened Data tab. How: This opens the Data tab and then the card.
import { ONB_STI_ARR } from '../../src/state/onboarding-seed-data.ts'; // What: Onboarding Sample-Task-Identifiers Array. Why: The tutorial check needs a sample task ID. How: This reads it.
import { opeCarFun   } from '../support/app.ts';                       // What: Open Card Function. Why: A closed Data card hides the controls each check needs. How: This opens the card's header when it reads closed.
import { opeCasFun   } from '../support/app.ts';                       // What: Open Card-Section Function. Why: A card and one of its sections open together. How: This opens the card, then the section.
import { opeConFun   } from '../support/app.ts';                       // What: Open Conditional Function. Why: The boost check boots its own state, then works inside the Conditionals card. How: This opens the card.
import { opeFixFun   } from '../support/app.ts';                       // What: Open Fixture Function. Why: The Today and help checks need the app loaded with data. How: This loads the backup and opens the app.
import { opeImpFun   } from '../support/states.ts';                    // What: Open Import Function. Why: The import checks need the confirm row open and settled. How: This exports the backup, chooses it on the import row, and waits for the confirm button to hold focus.
import { opeStaFun   } from '../support/states.ts';                    // What: Open State Function. Why: The tutorial cards only show on an empty install, which a state opens. How: This opens the checklist state.
import { opeTabFun   } from '../support/app.ts';                       // What: Open Tab Function. Why: The checks that start on one tab need real data. How: This loads the backup, opens the app, and switches to the tab.
import { picCarFun   } from '../support/app.ts';                       // What: Picker Card Function. Why: The shared first-card helper works in the first picker's card. How: This finds the card.
import { reaFixFun   } from '../support/fixture.ts';                   // What: Read Fixture Function. Why: The year arrow check writes an earlier year into the backup. How: This reads the backup.
import { reaStaFun   } from '../support/storage.ts';                   // What: Read State Function. Why: A kept row is counted in the saved state. How: This reads it.
import { remCarFun   } from '../support/app.ts';                       // What: Reminder Card Function. Why: A check works inside the Reminders card. How: This opens the card and a named section, and hands the card back.
import { SCA_WID_ARR } from '../support/app.ts';                       // What: Scan Width Array. Why: Edit Mode's buttons are checked at a phone and a desktop width, where a different opener shows. How: This lists the two widths.
import { selTabFun   } from '../support/app.ts';                       // What: Select Tab Function. Why: The year arrow check switches tabs on its own state. How: This switches to it.
import { sizPagFun   } from '../support/app.ts';                       // What: Size Page Function. Why: Each width is set before the app loads. How: This sizes the viewport.
import { subHolFun   } from '../support/app.ts';                       // What: Submit Holiday Function. Why: The removal check needs a custom holiday added through the real form. How: This fills the form and presses "Add".
import { test        } from '@playwright/test';                        // What: Test. Why: Each check is its own test. How: This declares them.
import { waiStaFun   } from '../support/storage.ts';                   // What: Wait State Function. Why: A save lands a moment after the action. How: This polls until it has.
import { wriStaFun   } from '../support/storage.ts';                   // What: Write State Function. Why: The year arrow check starts from its own state. How: This writes it.


import type { Locator   } from '@playwright/test';             // What: Locator. Why: The round trip reads the footer's two buttons. How: This types its locator parameters.
import type { Page      } from '@playwright/test';             // What: Page. Why: The round trip presses keys on the page. How: This types its page parameter.
import type { StaAppTyp } from '../../src/core/data-model.ts'; // What: State App Type. Why: The kept row is counted in the saved state. How: This types that state.

// #endregion Imports



/**
 * focus-close.spec.ts = Focus Close Spec
 *
 * @summary
 * Checks that closing a part of a screen from the keyboard leaves focus on a
 * control rather than dropping it to the page: the control that was focused is
 * replaced, so focus lands on the control that opened the closed part or on
 * what took its place, such as a delete confirm's "Cancel" handing focus back
 * to "Delete".
 *
 * Sections:
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region conRotFun

/**
 * conRotFun = Confirm Round-Trip Function
 *
 * @summary
 * Walks one delete confirm from the keyboard: focuses and presses the
 * footer's "Delete", checks focus moves to the confirm's "Cancel", presses it,
 * and checks focus returns to "Delete".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose keyboard is used.
 * @param delButLoc - Delete Button Locator: The footer's "Delete" button.
 * @param canButLoc - Cancel Button Locator: The confirm's "Cancel" button.
 *
 * @returns A promise that settles once both focus checks have passed, with no
 *          value.
 *
 * @example
 * ```ts
 * await conRotFun(curPagObj, delButLoc, canButLoc) // => Promise<void>
 * ```
 *
*/

async function conRotFun ( curPagObj : Page, delButLoc : Locator, canButLoc : Locator ) : Promise< void > {


	await delButLoc.focus();                   // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await expect( canButLoc ).toBeFocused(); // What: Confirm Focus Assertion. Why: The "Delete" button left the page, so focus moves to the confirm's "Cancel". How: This checks "Cancel" holds it.

	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: Backing out closes the confirm. How: This presses Enter on "Cancel".

	await expect( delButLoc ).toBeFocused(); // What: Delete Focus Assertion. Why: Focus must return to where the person started. How: This checks "Delete" holds it again.


}

// #endregion conRotFun



// #region neiPaiFun

/**
 * neiPaiFun = Neighbor Pair Function
 *
 * @summary
 * Adds two reminders through the quick-add form, so the first has a neighbor
 * on at least one side, then finds the first one's card and the check button
 * that should take focus when it goes. It expects the Today tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param firNamStr - First Name String: The first reminder's name, whose card
 *                    the test removes.
 * @param secNamStr - Second Name String: The second reminder's name.
 *
 * @returns A promise that resolves with every due card's locator, the first
 *          card's index, and its neighbor's check button label.
 *
 * @example
 * ```ts
 * await neiPaiFun(curPagObj, 'Focus A', 'Focus B') // => { allCarLoc, ... }
 * ```
 *
*/

async function neiPaiFun ( curPagObj : Page, firNamStr : string, secNamStr : string ) {


	await addRemFun( curPagObj, firNamStr ); // What: First Add Call. Why: The first card is the one a test removes. How: This adds it through the quick-add form.
	await addRemFun( curPagObj, secNamStr ); // What: Second Add Call. Why: A removed card needs a neighbor on at least one side. How: This adds it through the quick-add form.



	return neiRemFun( curPagObj, firNamStr ); // What: Neighbor Lookup Return. Why: The checks need the first card, its place among the due cards, and its neighbor's label. How: This returns the card locator, its index, and the neighbor's label.


}

// #endregion neiPaiFun



// #region opeFirFun

/**
 * opeFirFun = Open First Function
 *
 * @summary
 * Loads the backup, opens the Data tab, and opens the first picker card's
 * Items section, handing back the card so a check can work inside it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page the app runs in.
 *
 * @returns A promise that resolves with the first picker card's locator.
 * @see {@link picCarLoc}
 *
 * @example
 * ```ts
 * await opeFirFun(curPagObj) // => the first picker card's locator
 * ```
 *
*/

async function opeFirFun ( curPagObj : Page ) : Promise< Locator > {


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Items live there. How: This loads the backup, opens the app, and switches to the Data tab.


	const picCarLoc = picCarFun( curPagObj ); // What: Picker Card Locator. Why: Every step works inside one picker's own card. How: This finds the first picker card.


	await opeCasFun( picCarLoc, 'Items' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	return picCarLoc; // What: Picker Card Locator Return. Why: The checks work inside the card. How: This returns it.


}

// #endregion opeFirFun

// #endregion Helpers



// #region Module Init

test.use( { contextOptions : { reducedMotion : 'reduce' } } ); // What: Reduced Motion Use. Why: The closing parts would otherwise still be animating when the checks read focus. How: This makes every page prefer reduced motion.


test( 'a Data tab picker delete confirm hands focus to "Cancel" and back to "Delete"', async ( { page : curPagObj } ) => { // What: Picker Delete Confirm Test. Why: The footer swaps its focused button for another, and focus must not fall to the page. How: This opens a picker's Controls, steps through the confirm by keyboard, and checks focus each time.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Controls live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Picker Card Locator. Why: Every step works inside one picker's own card. How: This finds the first card.


	await opeCasFun( picCarLoc, 'Controls' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	const delButLoc = picCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" is where focus should return. How: This finds the button.
	const canButLoc = picCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Button Locator. Why: The confirm's "Cancel" is where focus lands first. How: This finds the button.


	await conRotFun( curPagObj, delButLoc, canButLoc ); // What: Confirm Round-Trip Call. Why: The footer's "Delete" opens the confirm, focus lands on its "Cancel", and backing out returns focus to "Delete". How: This runs that round trip and checks both stops.


} );



test( 'cancelling a Data tab picker draft with the Type filter on "Reminders" hands focus to the chosen Show tab', async ( { page : curPagObj } ) => { // What: Draft Cancel Test. Why: "Create Picker" is hidden while Type is on "Reminders", so the cancelled draft's focus needs another place to land. How: This opens a draft, filters Type to "Reminders", cancels the draft by keyboard, and checks focus lands on the chosen Show tab.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The draft lives there. How: This loads the backup, opens the app, and switches to the Data tab.



	await curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ).click();                                             // What: Draft Open Call. Why: The draft opens from "Create Picker". How: This presses it.
	await curPagObj.locator( '[data-element-name-hook~="typFilDiv"]' ).getByRole( 'tab', { name : /^Reminders/ } ).click(); // What: Type Filter Call. Why: The filter hides "Create Picker" and chooses the "Reminders" tab. How: This presses the "Reminders" pill.

	await expect( curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ) ).toHaveCount( 0 ); // What: Create Hidden Assertion. Why: The check only means something while "Create Picker" is not drawn. How: This checks the button is absent.


	const canButLoc = curPagObj.locator( '[data-picker-row-identifier]:has( [data-element-name-hook~="basNamInp"] )' ).locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Button Locator. Why: The draft's footer holds the button that closes it. How: This finds "Cancel" in the draft card.


	await canButLoc.focus();                   // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: "Cancel" discards the draft. How: This presses Enter on it.

	await expect( curPagObj.locator( '[data-element-name-hook~="scoTabBut"][data-tab-select-active]' ) ).toBeFocused(); // What: Show Tab Focus Assertion. Why: With "Create Picker" hidden, focus must not fall to the page. How: This checks the chosen Show tab holds it.


} );



test( 'a Data tab Controls "Cancel" and the "New Group" close leave focus on a control', async ( { page : curPagObj } ) => { // What: Controls Close Test. Why: Closing the inline create control and then Controls removes the focused button each time. How: This opens a picker's Controls, steps through both closes by keyboard, and checks focus each time.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Controls live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Picker Card Locator. Why: Every step works inside one picker's own card. How: This finds the first card.


	await opeCarFun( picCarLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.



	const conTogLoc = picCarLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ); // What: Controls Toggle Locator. Why: Closing Controls should hand focus back to it. How: This finds the toggle.


	await conTogLoc.click(); // What: Controls Open Call. Why: The group row and footer live inside Controls. How: This presses its toggle.



	const newPilLoc = picCarLoc.locator( '[data-element-name-hook~="groPilBut"]' ).last(); // What: New Pill Locator. Why: The dashed pill ends the group row. How: This finds the last pill.


	await newPilLoc.focus();                                                  // What: Pill Focus Call. Why: A keyboard user reaches the pill by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                // What: Pill Press Call. Why: The inline create control opens in its place. How: This presses Enter on it.
	await picCarLoc.locator( '[aria-label="Group name"]' ).press( 'Escape' ); // What: Create Escape Call. Why: Escape closes the create control without adding a group. How: This presses Escape in the input.

	await expect( newPilLoc ).toBeFocused(); // What: Pill Focus Assertion. Why: The input left the page, so focus returns to the pill that takes its place. How: This checks the pill holds it.



	await picCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                           // What: Cancel Press Call. Why: "Cancel" closes Controls. How: This presses Enter on it.

	await expect( conTogLoc ).toBeFocused(); // What: Toggle Focus Assertion. Why: The footer left the page, so focus returns to the toggle that opened Controls. How: This checks the toggle holds it.


} );



test( "removing a custom holiday moves focus to the add form's name field", async ( { page : curPagObj } ) => { // What: Holiday Removed Test. Why: The "Remove" button leaves with its row, and focus must not fall to the page. How: This adds one holiday, removes it by keyboard, and checks focus.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The holiday list lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await subHolFun( curPagObj, 'Focus Holiday', '2026-11-03' ); // What: Holiday Submit Call. Why: The removal needs a custom holiday. How: This names, dates, and adds one.



	await curPagObj.locator( '[aria-label="Remove Focus Holiday"]' ).focus(); // What: Remove Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                // What: Remove Press Call. Why: Pressing it removes the row. How: This presses Enter on it.

	await expect( curPagObj.locator( '[aria-label="Remove Focus Holiday"]' ) ).toHaveCount( 0 ); // What: Row Gone Assertion. Why: The removal must have run. How: This checks the button is gone.
	await expect( curPagObj.locator( HOL_NAM_STR ) ).toBeFocused();                              // What: Name Focus Assertion. Why: No custom row follows, so focus goes to the add form's name field. How: This checks it holds focus.


} );



test( 'a Today reminder edit "Cancel" hands focus back to its "Edit" button', async ( { page : curPagObj } ) => { // What: Reminder Edit Cancel Test. Why: Closing a card's inline editor removed the focused "Cancel", and focus must not fall to the page. How: This adds a reminder, opens its editor from the keyboard, cancels, and checks the card's own "Edit" button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.

	await addRemFun( curPagObj, 'Focus Reminder' ); // What: Reminder Add Call. Why: The card appears once the reminder is added. How: This adds the reminder through the quick-add form.



	const remCarLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]' ).filter( { hasText : 'Focus Reminder' } ); // What: Reminder Card Locator. Why: The editor opens from this one card's own buttons. How: This finds the card by the new reminder's name.
	const ediButLoc = remCarLoc.getByRole( 'button', { name : 'Edit reminder' } );                                           // What: Edit Button Locator. Why: Focus must return to the button that opened the editor. How: This finds the card's "Edit" button.


	await ediButLoc.focus();                   // What: Edit Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Edit Press Call. Why: The editor opens from the button. How: This presses Enter on it.

	await curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                           // What: Cancel Press Call. Why: "Cancel" closes the editor. How: This presses Enter on it.

	await expect( ediButLoc ).toBeFocused(); // What: Edit Focus Assertion. Why: The editor left the page, so focus returns to the button that opened it. How: This checks the card's "Edit" button holds it.


} );



test( 'a Today item edit "Cancel" hands focus back to its "Edit" button', async ( { page : curPagObj } ) => { // What: Item Edit Cancel Test. Why: Closing a card's item editor removed the focused "Cancel", and focus must not fall to the page. How: This opens the first item card's editor from its "Edit" button, cancels from the keyboard, and checks the button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The day's cards live on the Today tab, which opens first. How: This loads the backup and opens the app.



	const ediButLoc = curPagObj.locator( ENT_CAR_STR ).first().getByRole( 'button', { exact : true, name : 'Edit' } ); // What: Edit Button Locator. Why: Focus must return to the button that opened the editor. How: This finds the first item card's "Edit" button.


	await ediButLoc.focus();                   // What: Edit Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Edit Press Call. Why: The editor opens from the button. How: This presses Enter on it.

	await curPagObj.locator( '[data-element-name-hook~="iteCanBut"]' ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                  // What: Cancel Press Call. Why: "Cancel" closes the editor. How: This presses Enter on it.

	await expect( ediButLoc ).toBeFocused(); // What: Edit Focus Assertion. Why: The editor left the page, so focus returns to the button that opened it. How: This checks the card's "Edit" button holds it.


} );



test( 'a Today item edit "Save" hands focus back to its "Edit" button', async ( { page : curPagObj } ) => { // What: Item Edit Save Test. Why: Saving a card's item editor removed the focused "Save", and focus must not fall to the page. How: This opens the first item card's editor from its "Edit" button, saves from the keyboard, and checks the button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The day's cards live on the Today tab, which opens first. How: This loads the backup and opens the app.



	const ediButLoc = curPagObj.locator( ENT_CAR_STR ).first().getByRole( 'button', { exact : true, name : 'Edit' } ); // What: Edit Button Locator. Why: Focus must return to the button that opened the editor. How: This finds the first item card's "Edit" button.


	await ediButLoc.focus();                   // What: Edit Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Edit Press Call. Why: The editor opens from the button. How: This presses Enter on it.

	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).focus(); // What: Save Focus Call. Why: A keyboard user reaches "Save" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                  // What: Save Press Call. Why: "Save" commits and closes the editor. How: This presses Enter on it.

	await expect( ediButLoc ).toBeFocused(); // What: Edit Focus Assertion. Why: The editor left the page, so focus returns to the button that opened it. How: This checks the card's "Edit" button holds it.


} );



test( "deleting a Today item hands focus to a neighboring card's \"Edit\" button", async ( { page : curPagObj } ) => { // What: Item Delete Test. Why: A confirmed delete removed the focused "Delete" with its card, and focus must not fall to the page. How: This opens the editor of a card that has a neighbor, deletes the item from the keyboard, and checks the next card's "Edit" button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The day's cards live on the Today tab, which opens first. How: This loads the backup and opens the app.



	const lisLoc    = curPagObj.locator( '[data-element-name-hook~="todLisDiv"]' ).filter( { has : curPagObj.locator( ENT_CAR_STR ).nth( 1 ) } ).first(); // What: List Locator. Why: A deleted card needs a neighbor in its own group. How: This finds the first group list holding at least two item cards.
	const delCarLoc = lisLoc.locator( ENT_CAR_STR ).first();                                                                                              // What: Deleted Card Locator. Why: The first card is the one the test removes. How: This finds the list's first item card.
	const nexCarLoc = lisLoc.locator( ENT_CAR_STR ).nth( 1 );                                                                                             // What: Next Card Locator. Why: The next card's "Edit" button is the first choice for focus. How: This finds the list's second item card.


	await nexCarLoc.evaluate( ( nexCarEle ) => nexCarEle.setAttribute( 'data-next-card', '' ) ); // What: Next Card Mark Call. Why: The locators above count cards, so they point at other cards once this one is deleted. How: This marks the next card with an attribute the test reads back after the delete.

	await delCarLoc.getByRole( 'button', { exact : true, name : 'Edit' } ).click(); // What: Edit Open Call. Why: The editor holds the delete. How: This presses the card's "Edit" button.


	const delButLoc = curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the item. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the item. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '[data-next-card]' ).getByRole( 'button', { exact : true, name : 'Edit' } ) ).toBeFocused(); // What: Next Edit Focus Assertion. Why: The deleted card left the page, so focus lands on the next card's "Edit" button. How: This checks that button holds focus.


} );



test( 'the Today quick-add "Cancel" hands focus back to "Add a Reminder"', async ( { page : curPagObj } ) => { // What: Quick-Add Cancel Test. Why: Cancelling the quick-add form removed the focused "Cancel", and focus must not fall to the page. How: This opens the form, cancels from the keyboard, and checks the add button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.



	const addButLoc = curPagObj.locator( '[data-element-name-hook~="remAddBut"]' ); // What: Add Button Locator. Why: Focus must return to the button that opened the form. How: This finds the Reminders add button.


	await addButLoc.click(); // What: Add Open Call. Why: The quick-add form opens from the button. How: This presses it.

	await curPagObj.locator( '[data-element-name-hook~="remAddDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                           // What: Cancel Press Call. Why: "Cancel" closes the form. How: This presses Enter on it.

	await expect( addButLoc ).toBeFocused(); // What: Add Focus Assertion. Why: The form left the page, so focus returns to the button that opened it. How: This checks the add button holds it.


} );



test( 'deleting a Data tab picker announces it and focuses the next card', async ( { page : curPagObj } ) => { // What: Picker Delete Focus Test. Why: A confirmed delete removed the focused "Delete" with its card, and focus must not fall to the page. How: This confirms a delete on the first card and checks the announcement and the next card's header button.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Controls live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const allCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' );                                                                                                 // What: All Card Locator. Why: The next card is whatever card follows the deleted one in the list, a picker or not. How: This finds every card in page order.
	const picCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' );                                                                     // What: Picker Card Locator. Why: The delete works on the first picker card. How: This finds every picker card.
	const posIndNum = ( await allCarLoc.evaluateAll( ( carEleArr ) => carEleArr.map( ( curRefEle ) => curRefEle.hasAttribute( 'data-picker-row-identifier' ) ) ) ).indexOf( true ); // What: Position Index Number. Why: Once the first picker card is gone, the card that follows it takes its place in the list. How: This reads the list position of the first picker card.


	await opeCasFun( picCarLoc.first(), 'Controls' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	const delButLoc = picCarLoc.first().locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the picker. How: This finds the button by its name.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Picker deleted.' );                           // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( allCarLoc.nth( posIndNum ).locator( '[data-element-name-hook~="catHeaBut"]' ) ).toBeFocused(); // What: Next Card Focus Assertion. Why: The deleted card left the page, so focus lands on the next card's header button. How: This checks that button holds it.


} );



test( 'deleting the picker the Show row is narrowed to keeps focus on a control', async ( { page : curPagObj } ) => { // What: Narrowed Delete Test. Why: The delete resets the Show choice, which remounts the list and destroys the control focus had just moved to. How: This narrows the list to the first picker, deletes it, and checks focus is on a control once the reset has happened.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The pickers live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ); // What: Picker Card Locator. Why: The delete works on the first picker card. How: This finds every picker card.
	const picIdeStr = ( await picCarLoc.first().getAttribute( 'data-picker-row-identifier' ) )!;                // What: Picker Identifier String. Why: The same picker's Show tab and card are found by it. How: This reads the first card's ID. // What: Non-Null Note. Why: The locator only matches cards that carry it. How: The ! tells TypeScript it is set.
	const scoTabLoc = curPagObj.locator( `[data-element-name-hook~="scoTabBut"][data-picker-row-identifier="${ picIdeStr }"]` ); // What: Scope Tab Locator. Why: The list is narrowed through this tab, and its removal shows the reset happened. How: This finds the picker's Show tab.


	await scoTabLoc.click(); // What: Narrow Call. Why: The list has to show only this picker. How: This presses its Show tab.

	await opeCasFun( picCarLoc.first(), 'Controls' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	await conDelFun( curPagObj, picCarLoc.first().locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ) ); // What: Delete Confirm Call. Why: This is the delete under test. How: This focuses and presses both delete buttons from the keyboard.

	await expect( scoTabLoc ).toHaveCount( 0 ); // What: Reset Wait. Why: The remount comes with the removal. How: This waits for the deleted picker's tab to go.

	await expect( curPagObj.locator( ':focus' ) ).toHaveAttribute( 'data-element-name-hook', /catHeaBut|datCreBut|scoTabBut/ ); // What: Kept Focus Assertion. Why: Focus must not fall to the page. How: This checks a card header, "Create Picker", or a Show tab holds it.


} );



test( 'saving a Data tab picker out of the Group filter keeps focus on a control', async ( { page : curPagObj } ) => { // What: Moved Picker Save Test. Why: "Save" can move the picker out of the chosen group, which takes its card and the focused button with it. How: This filters to a picker's group, saves it into another group, and checks focus is on a control.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The pickers live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Picker Card Locator. Why: The edit works on the first picker card. How: This finds it.
	const picIdeStr = ( await picCarLoc.getAttribute( 'data-picker-row-identifier' ) )!;                               // What: Picker Identifier String. Why: The card is found again once it has left. How: This reads its ID. // What: Non-Null Note. Why: The locator only matches cards that carry it. How: The ! tells TypeScript it is set.
	const ownCarLoc = curPagObj.locator( `[data-element-name-hook~="datCatSec"][data-picker-row-identifier="${ picIdeStr }"]` ); // What: Own Card Locator. Why: Its removal shows the save moved it. How: This finds the card by its picker.


	await opeCasFun( ownCarLoc, 'Controls' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	const groNamStr = await ownCarLoc.locator( '[data-element-name-hook~="groPilBut"][aria-checked="true"]' ).textContent(); // What: Group Name String. Why: The filter narrows to the picker's own group. How: This reads its chosen pill.


	await curPagObj.locator( '[data-element-name-hook~="groFilDiv"]' ).getByRole( 'tab', { name : new RegExp( `^${ groNamStr }` ) } ).click(); // What: Group Filter Call. Why: The list shows only that group. How: This presses its filter pill.

	await opeCasFun( ownCarLoc, 'Controls' ); // What: Card Section Reopen Call. Why: A filter change remounts the list. How: This opens the card again.



	await ownCarLoc.locator( '[data-element-name-hook~="groPilBut"][aria-checked="false"]' ).first().click(); // What: Group Change Call. Why: The new group is what takes the card out of the filter. How: This chooses another group.

	await ownCarLoc.getByRole( 'button', { exact : true, name : 'Save' } ).press( 'Enter' ); // What: Save Press Call. Why: This is the save under test. How: This presses "Save" from the keyboard.

	await expect( ownCarLoc ).toHaveCount( 0 ); // What: Card Gone Wait. Why: The card must have left the list. How: This waits for it to go.

	await expect( curPagObj.locator( ':focus' ) ).toHaveAttribute( 'data-element-name-hook', /catHeaBut|scoTabBut/ ); // What: Kept Focus Assertion. Why: Focus must not fall to the page. How: This checks a card header or a Show tab holds it.


} );



test( 'pressing "Add Items" on a draft with another new row open keeps that row and starts one', async ( { page : curPagObj } ) => { // What: Draft Items With Open Row Test. Why: A new row open on a saved picker blocked the draft's first item, and the button disabled itself with nothing to focus. How: This opens a new row, then a draft, presses "Add Items", and checks the first row is kept and the draft's row takes focus.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The pickers live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Picker Card Locator. Why: The first new row opens on a saved picker. How: This finds the first one.


	await opeCasFun( picCarLoc, 'Items' ); // What: Card Section Open Call. Why: The "Add to X" button lives under Items. How: This opens the card and its Items.



	const picIdeStr = ( await picCarLoc.getAttribute( 'data-picker-row-identifier' ) )!; // What: Picker Identifier String. Why: The kept row is looked for in this picker's saved items. How: This reads the card's ID. // What: Non-Null Note. Why: The locator only matches cards that carry it. How: The ! tells TypeScript it is set.
	const iteCouFun = ( staAppObj : StaAppTyp ) => staAppObj.items.filter( ( iteCurObj ) => iteCurObj.pickerId === picIdeStr ).length; // What: Item Count Function. Why: A kept new row is counted in the saved state. How: This counts that picker's items.
	const iteCouNum = iteCouFun( ( await reaStaFun( curPagObj ) )! ); // What: Item Count Number. Why: The new row is compared with the count before it. How: This reads it from disk. // What: Non-Null Note. Why: The app has saved state once it is open. How: The ! tells TypeScript the read found one.


	await picCarLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Row Call. Why: A new row is left open. How: This presses "Add to X".

	await curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ).click(); // What: Draft Open Call. Why: The draft opens beside the new row. How: This presses "Create Picker".



	const draCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).last(); // What: Draft Card Locator. Why: The draft is the last card. How: This takes it.


	await draCarLoc.getByRole( 'textbox', { name : 'Picker name' } ).fill( 'Weekend walks' ); // What: Draft Name Fill Call. Why: "Add Items" needs a name. How: This types one.

	await draCarLoc.locator( '[data-element-name-hook~="groPilBut"]' ).first().click(); // What: Draft Group Call. Why: "Add Items" needs a group. How: This chooses the first one.

	await draCarLoc.getByRole( 'button', { exact : true, name : 'Add Items' } ).press( 'Enter' ); // What: Add Items Press Call. Why: This is the press under test. How: This presses it from the keyboard.

	await expect( draCarLoc.getByRole( 'textbox', { name : 'Item name' } ) ).toBeFocused(); // What: Draft Row Focus Assertion. Why: The draft's new row takes focus. How: This checks its name field holds it.

	await waiStaFun( curPagObj, ( staAppObj ) => iteCouFun( staAppObj ) === iteCouNum + 1, 'the first new row kept' ); // What: Kept Row Wait. Why: The first new row must be kept. How: This waits for the saved picker to hold one more item.


} );



test( 'closing a Today Day Log panel with "Close log" hands focus to its log chip', async ( { page : curPagObj } ) => { // What: Log Close Focus Test. Why: "Close log" goes with its panel, and focus must not fall to the page. How: This opens the Reminders panel and a group's panel from the keyboard, closes each with "Close log", and checks its chip holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The panels live on the Today tab, which opens first. How: This loads the backup and opens the app.



	const remChiLoc = curPagObj.locator( '[data-element-name-hook~="remGroSec"] [data-element-name-hook~="logChiBut"]' );                     // What: Reminders Chip Locator. Why: The Reminders panel opens from it. How: This finds it.
	const groChiLoc = curPagObj.locator( '[data-element-name-hook~="todGroSec"]:not([data-element-name-hook~="remGroSec"]) [data-element-name-hook~="logChiBut"]' ).first(); // What: Group Chip Locator. Why: A group's panel opens from it. How: This finds the first group's chip.


	for ( const chiCurLoc of [ remChiLoc, groChiLoc ] ) { // What: Chip Loop. Why: Both panels are built apart and each needs the handoff. How: This opens and closes each in turn.


		await chiCurLoc.press( 'Enter' ); // What: Chip Press Call. Why: A keyboard user opens the panel. How: This presses Enter on the chip.

		await curPagObj.getByRole( 'button', { exact : true, name : 'Close log' } ).press( 'Enter' ); // What: Close Press Call. Why: This is the close under test. How: This presses "Close log".

		await expect( chiCurLoc ).toBeFocused(); // What: Chip Focus Assertion. Why: The panel left the page. How: This checks its chip holds focus.

		await expect( curPagObj.getByRole( 'button', { exact : true, name : 'Close log' } ) ).toHaveCount( 0 ); // What: Panel Gone Wait. Why: The next panel must be the only one with a "Close log". How: This waits for this one to unmount.


	}


} );



test( 'a Today reminder "Save" that takes it off today hands focus on', async ( { page : curPagObj } ) => { // What: Reminder Leave Save Test. Why: A later start date unmounts the card along with the focused "Save". How: This saves a future start date from the keyboard and checks focus is on a reminder control.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.

	await addRemFun( curPagObj, 'Focus Reminder' ); // What: Reminder Add Call. Why: The card appears once the reminder is added. How: This adds the reminder through the quick-add form.



	const remCarLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]' ).filter( { hasText : 'Focus Reminder' } ); // What: Reminder Card Locator. Why: The editor opens from this one card's own button. How: This finds the new card.


	await remCarLoc.getByRole( 'button', { name : 'Edit reminder' } ).press( 'Enter' ); // What: Edit Press Call. Why: The editor opens from the button. How: This presses Enter on it.

	await curPagObj.locator( 'p', { hasText : 'Starting on' } ).getByRole( 'button' ).press( 'Enter' ); // What: Date Link Press Call. Why: The start date is edited in place. How: This opens its input.


	const futIsoStr = await curPagObj.evaluate( () => new Date( Date.now() + 10 * 86400000 ).toLocaleDateString( 'en-CA' ) ); // What: Future ISO String. Why: A later start takes the reminder off today. How: This reads ten days from now, as YYYY-MM-DD.


	await curPagObj.locator( 'input[aria-label="Start date"]' ).fill( futIsoStr ); // What: Date Fill Call. Why: The draft takes the later date. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).press( 'Enter' ); // What: Save Press Call. Why: This is the save under test. How: This presses "Save" from the keyboard.

	await expect( remCarLoc ).toHaveCount( 0 ); // What: Card Gone Wait. Why: The card must have left the list. How: This waits for it to go.

	await expect( curPagObj.locator( '[data-element-name-hook~="remCarArt"] button:focus, [data-element-name-hook~="remAddBut"]:focus' ) ).toHaveCount( 1 ); // What: Kept Focus Assertion. Why: Focus must not fall to the page. How: This checks a neighboring card's button or the add button holds it.


} );



test( 'the Pickers tab action buttons hand focus to the button that replaces them', async ( { page : curPagObj } ) => { // What: Pick Actions Focus Test. Why: "Pick One", "Re-Roll", "Done", and "Send to Today" all go away after their own press. How: This presses each from the keyboard and checks where focus lands.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The buttons live there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const oneButLoc = curPagObj.locator( '[data-element-name-hook~="picOneBut"]' ); // What: One Button Locator. Why: A run starts from it. How: This finds "Pick One".
	const senButLoc = curPagObj.locator( '[data-element-name-hook~="picSenBut"]' ); // What: Send Button Locator. Why: A settled pick is sent with it. How: This finds "Send to Today".
	const rerButLoc = curPagObj.locator( '[data-element-name-hook~="picRerBut"]' ); // What: Reroll Button Locator. Why: A settled pick is rolled again with it. How: This finds "Re-Roll".
	const donButLoc = curPagObj.getByRole( 'button', { exact : true, name : 'Done' } ); // What: Done Button Locator. Why: A settled pick is dismissed with it. How: This finds "Done".


	await curPagObj.getByRole( 'button', { name : /^Tr Picker Tester/ } ).click(); // What: Picker Choice Call. Why: A re-roll needs a picker with other items to pick. How: This shows the truly random picker.

	await oneButLoc.press( 'Enter' ); // What: Pick Press Call. Why: A keyboard user runs the picker. How: This presses Enter on it.

	await expect( senButLoc ).toBeFocused( { timeout : 15000 } ); // What: Settled Focus Assertion. Why: "Pick One" left the page once the run settled. How: This waits for "Send to Today" to hold focus.

	await rerButLoc.press( 'Enter' ); // What: Reroll Press Call. Why: The press unmounts "Re-Roll". How: This presses Enter on it.

	await expect( senButLoc ).toBeFocused( { timeout : 15000 } ); // What: Reroll Focus Assertion. Why: The new pick's "Send to Today" takes focus. How: This waits for it to hold focus.

	await donButLoc.press( 'Enter' ); // What: Done Press Call. Why: The press unmounts "Done". How: This presses Enter on it.

	await expect( oneButLoc ).toBeFocused(); // What: Done Focus Assertion. Why: "Pick One" takes its place. How: This checks it holds focus.

	await oneButLoc.press( 'Enter' ); // What: Second Pick Press Call. Why: A second pick is sent. How: This presses Enter.

	await expect( senButLoc ).toBeFocused( { timeout : 15000 } ); // What: Second Settled Assertion. Why: The send starts from the focused button. How: This waits for it.

	await senButLoc.press( 'Enter' ); // What: Send Press Call. Why: The press starts the sent phase. How: This presses Enter on it.

	await expect( rerButLoc ).toBeDisabled(); // What: Sent Reroll Assertion. Why: A faded button must not act or take focus. How: This checks "Re-Roll" is disabled.
	await expect( donButLoc ).toBeDisabled(); // What: Sent Done Assertion. Why: A faded button must not act or take focus. How: This checks "Done" is disabled.
	await expect( oneButLoc ).toBeFocused( { timeout : 15000 } ); // What: Sent Focus Assertion. Why: "Pick One" returns after the sent phase. How: This waits for it to hold focus.


} );



test( 'a pool row\u2019s "Send to Today" hands focus to its "Edit" button', async ( { page : curPagObj } ) => { // What: Row Send Focus Test. Why: A sent row swaps its button for a checkmark, and focus must not fall to the page. How: This sends a pool item from the keyboard and checks its row's "Edit" holds focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The pool lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const senRowLoc = curPagObj.locator( '[data-element-name-hook~="pooIteDiv"] button[aria-label^="Send "]' ).first(); // What: Send Row Locator. Why: The send works on a pool item not yet on Today. How: This finds the first one.
	const senLabStr = ( await senRowLoc.getAttribute( 'aria-label' ) )!;                                                // What: Send Label String. Why: The row's "Edit" is named after the same item. How: This reads the button's name. // What: Non-Null Note. Why: The locator only matches buttons that carry it. How: The ! tells TypeScript it is set.
	const iteNamStr = senLabStr.slice( 'Send '.length, -' to Today'.length );                                           // What: Item Name String. Why: The "Edit" button is found by the name. How: This cuts the item's name out.


	await senRowLoc.press( 'Enter' ); // What: Row Send Press Call. Why: A keyboard user sends the item. How: This presses Enter on it.

	await expect( curPagObj.getByRole( 'button', { exact : true, name : `Edit ${ iteNamStr }` } ) ).toBeFocused(); // What: Edit Focus Assertion. Why: The sent button left. How: This checks the row's "Edit" holds focus.


} );



test( 'deleting the Data tab picker above an open draft keeps focus on a control', async ( { page : curPagObj } ) => { // What: Draft Neighbor Delete Test. Why: The draft's header button is disabled and "Create Picker" is gone, so the usual landing places can't take focus. How: This opens a draft, deletes the picker just above it, and checks the chosen Show tab holds focus.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The pickers live there. How: This loads the backup, opens the app, and switches to the Data tab.



	await curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ).click(); // What: Draft Open Call. Why: The draft opens from "Create Picker". How: This presses it.

	await expect( curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ) ).toHaveCount( 0 ); // What: Create Hidden Assertion. Why: The draft card must be in the page. How: This checks "Create Picker" left.



	const allCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ); // What: All Card Locator. Why: The draft is the last card, and the one above it is deleted. How: This finds every card in page order.
	const prvCarLoc = allCarLoc.nth( ( await allCarLoc.count() ) - 2 );             // What: Previous Card Locator. Why: Its next card is the draft, whose header button is disabled. How: This takes the card just above the last one.


	await expect( prvCarLoc, 'picker above the draft' ).toHaveAttribute( 'data-picker-row-identifier', /./ ); // What: Picker Card Assertion. Why: Only a picker card can be deleted this way. How: This checks the card carries a picker ID.

	await opeCasFun( prvCarLoc, 'Controls' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	await conDelFun( curPagObj, prvCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ) ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the picker. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '[data-element-name-hook~="scoTabBut"][data-tab-select-active]' ) ).toBeFocused(); // What: Show Tab Focus Assertion. Why: Focus must not fall to the page. How: This checks the chosen Show tab holds it.


} );



test( 'collapsing a new Data tab conditional with no name hands focus to "Add a conditional"', async ( { page : curPagObj } ) => { // What: Invalid Conditional Collapse Test. Why: A new conditional with an invalid name is discarded with its row, so its row button never mounts. How: This adds a conditional, clears its name, presses its "Collapse" from the keyboard, and checks where focus lands.


	await odcCarFun( curPagObj ); // What: Conditionals Open Call. Why: The add button lives in the Conditionals card. How: This opens the Data tab and then the card.


	const addButLoc = curPagObj.getByRole( 'button', { name : 'Add a conditional' } );                          // What: Add Button Locator. Why: It starts the new row and should take focus back. How: This finds it by its name.
	const newRowLoc = curPagObj.locator( '[data-element-name-hook~="lisIteDiv"][data-row-edit-active]' ).last(); // What: New Row Locator. Why: The draft row is the open one. How: This finds it.


	await addButLoc.click(); // What: Add Press Call. Why: The new row opens from the button. How: This presses it.

	await newRowLoc.getByRole( 'textbox', { name : 'Conditional name' } ).fill( '' ); // What: Name Clear Call. Why: An empty name can't be saved. How: This empties the field.

	await newRowLoc.getByRole( 'button', { name : /^Collapse/ } ).first().press( 'Enter' ); // What: Collapse Press Call. Why: The chevron discards the invalid row. How: This presses Enter on it.

	await expect( addButLoc ).toBeFocused(); // What: Add Focus Assertion. Why: Focus must not fall to the page. How: This checks "Add a conditional" holds it.


} );



test( 'the odds stepper hands focus to its other button at a limit', async ( { page : curPagObj } ) => { // What: Odds Stepper Limit Test. Why: A press that reaches 90% disables the focused "Raise odds", and focus must not fall to the page. How: This raises a new conditional's odds to the ceiling from the keyboard and checks "Lower odds" holds focus.


	const conSecLoc = await odcCarFun( curPagObj ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.


	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click();                          // What: Add Click Call. Why: A new conditional starts from the add button. How: This opens a new row.
	await conSecLoc.locator( '[class*="modNamSpa"]' ).getByText( 'Weighted', { exact : true } ).click(); // What: Mode Choice Call. Why: Only the weighted and dynamic modes have the odds stepper. How: This picks "Weighted".


	const raiButLoc = conSecLoc.getByRole( 'button', { name : 'Raise odds' } ); // What: Raise Button Locator. Why: The presses go through this button. How: This finds it by its name.


	await raiButLoc.focus(); // What: Raise Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.


	for ( let raiIndNum = 0; raiIndNum < 4; raiIndNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Raise Press Loop. Why: Odds start at 50% and rise in 10-point steps, so four presses reach the 90% ceiling. How: This presses Enter on the focused button four times.



	await expect( raiButLoc ).toBeDisabled();                                               // What: Ceiling Assertion. Why: The raise button disables itself at 90%. How: This checks it is disabled.
	await expect( conSecLoc.getByRole( 'button', { name : 'Lower odds' } ) ).toBeFocused(); // What: Lower Focus Assertion. Why: The raise button left the Tab order, so focus lands on the other stepper button. How: This checks "Lower odds" holds it.


} );



test( 'a Data tab "Fill all" or "Refill all" hands focus on once it has nothing left to fill', async ( { page : curPagObj } ) => { // What: Fill Limit Test. Why: A press that charges every item disables the focused "Fill all" or "Refill all", and focus must not fall to the page. How: This opens the first picker's Controls, presses the button from the keyboard, and checks it disables itself while focus lands on a control still in the card.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Controls live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Picker Card Locator. Why: The first picker's card holds the button. How: This finds the first card.


	await opeCarFun( picCarLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.

	await picCarLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ).click(); // What: Controls Open Call. Why: The fill row lives inside Controls. How: This presses its toggle.


	const filButLoc = picCarLoc.getByRole( 'button', { name : /^(Fill|Refill) all$/ } ); // What: Fill Button Locator. Why: The press goes through this button. How: This finds the card's "Fill all" or "Refill all".


	await filButLoc.focus();                   // What: Fill Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Fill Press Call. Why: The press charges every item in the draft. How: This presses Enter on it.

	await expect( filButLoc ).toBeDisabled();                                                               // What: Fill Disabled Assertion. Why: The button has nothing left to do once every item is charged. How: This checks it is disabled.
	await expect( picCarLoc.locator( ':focus' ), 'focus stays on a control in the card' ).toHaveCount( 1 ); // What: Focus Kept Assertion. Why: The disabled button left the Tab order, so focus lands on the nearest control still usable instead of the page. How: This checks one element inside the card holds focus.
	await expect( picCarLoc.locator( ':focus' ), 'focus is on an enabled button' ).toBeEnabled();           // What: Focus Enabled Assertion. Why: The control that takes focus has to be one a person can use. How: This checks it is enabled.


} );



test( 'granting "Protect Data" hands focus to the label of its row', async ( { page : curPagObj } ) => { // What: Protect Data Focus Test. Why: A granted request removes the focused "Protect Data" button, and focus must not fall to the page. How: This fakes a browser that grants persistence, presses the button from the keyboard, and checks focus lands on the row's label, since no install prompt is offered.


	await fakPerFun( curPagObj, true ); // What: Persistence Fake Call. Why: The test needs persistence that starts undecided and is granted when asked. How: This registers the fake before the app loads.

	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The storage row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	const proButLoc = curPagObj.locator( '[data-element-name-hook~="proDatBut"]' ); // What: Protect Button Locator. Why: The press goes through this button. How: This finds it.


	await proButLoc.focus();                   // What: Protect Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Protect Press Call. Why: The press asks for persistence. How: This presses Enter on it.

	await expect( proButLoc ).toHaveCount( 0 );                                                     // What: Button Gone Assertion. Why: A granted request removes the button. How: This checks it no longer shows.
	await expect( curPagObj.getByText( 'Where your data lives', { exact : true } ) ).toBeFocused(); // What: Label Focus Assertion. Why: No other button is left in the row, so focus lands on its label. How: This checks the label holds it.


} );



test( 'accepting "Install app" hands focus to "Protect Data"', async ( { page : curPagObj } ) => { // What: Install App Focus Test. Why: An accepted install removes the focused "Install app" button, and focus must not fall to the page. How: This fires a faked install prompt event, presses the button from the keyboard, and checks focus lands on "Protect Data".


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The storage row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await fakInsFun( curPagObj, 'accepted' ); // What: Install Prompt Fire Call. Why: The browser offers an install only on its own cue, so the test fires the event the app listens for. How: This dispatches a faked prompt event whose choice resolves accepted.



	const insButLoc = curPagObj.locator( '[data-element-name-hook~="insAppBut"]' ); // What: Install Button Locator. Why: The press goes through this button. How: This finds it.
	const proButLoc = curPagObj.locator( '[data-element-name-hook~="proDatBut"]' ); // What: Protect Button Locator. Why: Focus should land on it. How: This finds it.


	await insButLoc.focus();                   // What: Install Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Install Press Call. Why: The press runs the install prompt. How: This presses Enter on it.

	await expect( insButLoc ).toHaveCount( 0 ); // What: Button Gone Assertion. Why: An accepted install removes the button. How: This checks it no longer shows.
	await expect( proButLoc ).toBeFocused();    // What: Protect Focus Assertion. Why: "Protect Data" is the row's other button, so focus lands there. How: This checks it holds focus.


} );



test( 'cancelling a new Data tab item hands focus back to "Add to X"', async ( { page : curPagObj } ) => { // What: New Item Cancel Test. Why: A new item's "Cancel" goes with its dropped row, and focus must not fall to the page. How: This opens a picker card's Items, adds an item, presses its "Cancel" from the keyboard, and checks the "Add to X" button holds focus.


	const picCarLoc = await opeFirFun( curPagObj );                                 // What: Picker Card Locator. Why: Every step works inside one picker's own card, with its Items section open. How: This opens the Data tab and returns the first picker card.
	const addButLoc = picCarLoc.locator( '[data-element-name-hook~="rowAddBut"]' ); // What: Add Button Locator. Why: Focus must return to the button that opened the new row. How: This finds the "Add to X" button.


	await addButLoc.click(); // What: Add Open Call. Why: A new item starts from the button. How: This opens a new row.

	await picCarLoc.getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                        // What: Cancel Press Call. Why: "Cancel" discards the new item. How: This presses Enter on it.

	await expect( addButLoc ).toBeFocused(); // What: Add Focus Assertion. Why: The new row left the page, so focus returns to the button that opened it. How: This checks "Add to X" holds it.


} );



test( 'deleting a Today reminder announces it and focuses a neighboring check button', async ( { page : curPagObj } ) => { // What: Reminder Delete Test. Why: A confirmed delete removed the focused "Delete" with its card, and focus must not fall to the page. How: This adds two reminders, deletes one from the keyboard, and checks the announcement and that a neighbor's check button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.


	const { allCarLoc, namIndNum, neiLabStr } = await neiPaiFun( curPagObj, 'Focus Reminder A', 'Focus Reminder B' ); // What: All Card Locator. Why: The removed card's place is found among every due card. How: This is the locator of every due card. // What: Name Index Number. Why: The first new reminder's card is the one removed. How: This is that card's index among the due cards. // What: Neighbor Label String. Why: Focus lands on the neighbor's check button after the removal. How: This is the label after the new card's, else the one before.


	await allCarLoc.nth( namIndNum ).getByRole( 'button', { name : 'Edit reminder' } ).click(); // What: Edit Open Call. Why: The editor holds the delete. How: This presses the card's "Edit" button.


	const delButLoc = curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the reminder. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Reminder deleted.' );               // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : neiLabStr } ) ).toBeFocused(); // What: Neighbor Focus Assertion. Why: The deleted card left the page, so focus lands on a neighboring card's check button. How: This checks that button holds focus.


} );



test( 'deleting a Data tab item announces it and focuses the next row', async ( { page : curPagObj } ) => { // What: Item Delete Focus Test. Why: A confirmed delete removed the focused "Delete" with its row, and focus must not fall to the page. How: This confirms a delete on a picker card's first item and checks the announcement and that the next row's header button holds focus.


	const picCarLoc = await opeFirFun( curPagObj );                                 // What: Picker Card Locator. Why: Every step works inside one picker's own card, with its Items section open. How: This opens the Data tab and returns the first picker card.
	const lisRowLoc = picCarLoc.locator( '[data-element-name-hook~="lisRowBut"]' ); // What: List Row Locator. Why: The next row is whichever row follows the deleted one. How: This finds every item row's header button in the card.


	await expect( lisRowLoc.nth( 1 ) ).toBeVisible(); // What: Next Row Assertion. Why: Focus can only land on a next row if the card holds a second one. How: This checks the second row is there.

	await lisRowLoc.first().click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the first item's row.


	const delButLoc = picCarLoc.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the item. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Item deleted.' ); // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( lisRowLoc.first() ).toBeFocused();                                 // What: Next Row Focus Assertion. Why: The deleted row left the page, so focus lands on the next row's header button, which is now the first. How: This checks that button holds it.


} );



test( 'a Data tab item editor delete confirm hands focus to "Cancel" and back to "Delete"', async ( { page : curPagObj } ) => { // What: Item Delete Confirm Test. Why: The item editor's footer swaps its focused button for another, and focus must not fall to the page. How: This opens a picker's first item editor, steps through the confirm by keyboard, and checks focus each time.


	const picCarLoc = await opeFirFun( curPagObj ); // What: Picker Card Locator. Why: Every step works inside one picker's own card, with its Items section open. How: This opens the Data tab and returns the first picker card.


	await picCarLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the footer. How: This opens the first item's row.


	const fooDivLoc = picCarLoc.locator( '[data-element-name-hook~="ediFooDiv"]' );       // What: Footer Div Locator. Why: Both buttons live in the editor's footer, plain or confirming. How: This finds the footer.
	const delButLoc = fooDivLoc.getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" is where focus should return. How: This finds the button.
	const canButLoc = fooDivLoc.getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Button Locator. Why: The confirm's "Cancel" is where focus lands first. How: This finds the button.


	await conRotFun( curPagObj, delButLoc, canButLoc ); // What: Confirm Round-Trip Call. Why: The footer's "Delete" opens the confirm, focus lands on its "Cancel", and backing out returns focus to "Delete". How: This runs that round trip and checks both stops.


} );



test( 'a Data tab conditional delete confirm hands focus to "Cancel" and back to "Delete"', async ( { page : curPagObj } ) => { // What: Conditional Delete Confirm Test. Why: The conditional editor's footer swaps its focused button for another, and focus must not fall to the page when the confirm opens or closes. How: This opens the confirm from "Delete" with the keyboard, checks "Cancel" holds focus, backs out, and checks "Delete" holds it again.


	const conSecLoc = await odcCarFun( curPagObj ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.


	await conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the footer. How: This opens the first conditional's row.


	const fooDivLoc = conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' );       // What: Footer Div Locator. Why: Both buttons live in the editor's footer, plain or confirming. How: This finds the footer.
	const delButLoc = fooDivLoc.getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" is where focus should return. How: This finds the button.
	const canButLoc = fooDivLoc.getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Button Locator. Why: The confirm's "Cancel" is where focus lands first. How: This finds the button.


	await conRotFun( curPagObj, delButLoc, canButLoc ); // What: Confirm Round-Trip Call. Why: The footer's "Delete" opens the confirm, focus lands on its "Cancel", and backing out returns focus to "Delete". How: This runs that round trip and checks both stops.


} );



test( 'a boost "Reset" hands focus on as it disables itself', async ( { page : curPagObj } ) => { // What: Boost Reset Focus Test. Why: A press disables the focused "Reset", and focus must not fall to the page. How: This gives the conditionals a boost, resets the first listed one from the keyboard, and checks a control in the card holds focus.


	const staAppObj = reaFixFun(); // What: State App Object. Why: "Reset" is only usable on a boost above zero. How: This reads the backup.


	for ( const conCurObj of staAppObj.conditionals ) Object.assign( conCurObj, { mode : 'dynamic', value : 5 } ); // What: Boost Set Loop. Why: Whichever conditional the card lists first must carry a boost to reset. How: This makes each one dynamic with a value of 5.




	await wriStaFun( curPagObj, staAppObj ); // What: State Load Call. Why: The app boots on the written state. How: This writes it into storage.

	await curPagObj.goto( '/' ); // What: App Load. Why: The app reads the state at launch. How: This opens it.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Switch Call. Why: The Conditionals card lives there. How: This switches to the Data tab.


	const conSecLoc = await opeConFun( curPagObj ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This opens the card and finds it.


	await conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the boost. How: This opens the first conditional's row.


	const resButLoc = conSecLoc.getByRole( 'button', { name : 'Reset boost to zero' } ); // What: Reset Button Locator. Why: This is the button under test. How: This finds it by name.


	await resButLoc.focus();                   // What: Reset Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Reset Press Call. Why: The press resets the boost. How: This presses Enter on it.

	await expect( resButLoc ).toBeDisabled();                       // What: Disabled Assertion. Why: A zero boost leaves nothing to reset. How: This checks the button disabled itself.
	await expect( conSecLoc.locator( ':focus:not(:disabled)' ) ).toHaveCount( 1 ); // What: Focus Kept Assertion. Why: Focus must land on a control rather than the page. How: This checks something in the card holds it.


} );



test( 'deleting a Data tab conditional announces it and focuses the next row', async ( { page : curPagObj } ) => { // What: Conditional Delete Focus Test. Why: A confirmed delete removed the focused "Delete" with its row, and focus must not fall to the page. How: This confirms a delete on the first conditional and checks the announcement and that the next row's header button holds focus.


	const conSecLoc = await odcCarFun( curPagObj );                                 // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.
	const lisRowLoc = conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ); // What: List Row Locator. Why: The next row is whichever row follows the deleted one. How: This finds every conditional row's header button.


	await expect( lisRowLoc.nth( 1 ) ).toBeVisible(); // What: Next Row Assertion. Why: Focus can only land on a next row if the section holds a second one. How: This checks the second row is there.

	await lisRowLoc.first().click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the first conditional's row.


	const delButLoc = conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the conditional. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Conditional deleted.' ); // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( lisRowLoc.first() ).toBeFocused();                                        // What: Next Row Focus Assertion. Why: The deleted row left the page, so focus lands on the next row's header button, which is now the first. How: This checks that button holds it.


} );



test( 'skipping a Today reminder announces it and focuses a neighboring check button', async ( { page : curPagObj } ) => { // What: Reminder Skip Test. Why: A confirmed skip removed the focused "Confirm" with its card, and focus must not fall to the page. How: This adds two reminders, skips one from the keyboard, and checks the announcement and that a neighbor's check button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.


	const { allCarLoc, namIndNum, neiLabStr } = await neiPaiFun( curPagObj, 'Focus Skip A', 'Focus Skip B' ); // What: All Card Locator. Why: The removed card's place is found among every due card. How: This is the locator of every due card. // What: Name Index Number. Why: The first new reminder's card is the one removed. How: This is that card's index among the due cards. // What: Neighbor Label String. Why: Focus lands on the neighbor's check button after the removal. How: This is the label after the new card's, else the one before.


	await allCarLoc.nth( namIndNum ).getByRole( 'button', { name : 'Skip reminder' } ).click(); // What: Skip Open Call. Why: "Skip reminder" opens the confirm. How: This presses the card's button.


	const conButLoc = curPagObj.getByRole( 'button', { exact : true, name : 'Confirm' } ); // What: Confirm Button Locator. Why: The confirm sits below the card, outside it, and its "Confirm" is the skip itself. How: This finds the only such button.


	await conButLoc.focus();                   // What: Confirm Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Confirm Press Call. Why: This is the confirmed skip. How: This presses Enter on it.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Reminder skipped.' );               // What: Skipped Announcement Assertion. Why: A screen-reader user must hear the skip worked. How: This checks the shared live region.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : neiLabStr } ) ).toBeFocused(); // What: Neighbor Focus Assertion. Why: The skipped card left the page, so focus lands on a neighboring card's check button. How: This checks that button holds focus.


} );



test( 'cancelling a Today reminder skip confirm hands focus back to "Skip reminder"', async ( { page : curPagObj } ) => { // What: Skip Cancel Focus Test. Why: The confirm's "Cancel" leaves with the confirm, and focus must not fall to the page. How: This adds a reminder, opens its skip confirm from the keyboard, presses "Cancel", and checks "Skip reminder" holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: Reminders live on the Today tab, which opens first. How: This loads the backup and opens the app.

	await addRemFun( curPagObj, 'Focus Skip Cancel' ); // What: Reminder Add Call. Why: The confirm belongs to a reminder card. How: This adds one through the quick-add form.


	const remCarLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]' ).filter( { hasText : 'Focus Skip Cancel' } ); // What: Reminder Card Locator. Why: Every step works on the added reminder's card. How: This finds it by its name.
	const skiButLoc = remCarLoc.getByRole( 'button', { name : 'Skip reminder' } );                                              // What: Skip Button Locator. Why: Focus must return to the button that opened the confirm. How: This finds it by name.


	await skiButLoc.focus();                   // What: Skip Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Skip Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                        // What: Cancel Press Call. Why: "Cancel" closes the confirm. How: This presses Enter on it.

	await expect( skiButLoc ).toBeFocused(); // What: Skip Focus Assertion. Why: The confirm is gone, so focus must not fall to the page. How: This checks "Skip reminder" holds focus.


} );



test( 'closing the Privacy or Terms window hands focus back to its "View" button', async ( { page : curPagObj } ) => { // What: Legal Window Close Test. Why: The window unmounts with its focused control, and focus must not fall to the page. How: This opens each document, closes one with Escape and one with "Close", and checks its "View" button holds focus.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The Legal section lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	const priButLoc = curPagObj.locator( '[data-element-name-hook~="priRowDiv"] button' ); // What: Privacy Button Locator. Why: Focus must return to the button that opened the window. How: This finds the Privacy Policy's "View" button.
	const terButLoc = curPagObj.locator( '[data-element-name-hook~="terRowDiv"] button' ); // What: Terms Button Locator. Why: Focus must return to the button that opened the window. How: This finds the Terms of Service's "View" button.


	await priButLoc.focus();                   // What: Privacy Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Privacy Open Call. Why: The window opens from the button. How: This presses Enter on it.

	await expect( curPagObj.getByRole( 'dialog', { name : 'Privacy Policy' } ) ).toBeVisible(); // What: Privacy Open Assertion. Why: The window must be up before it closes. How: This checks the dialog shows.

	await curPagObj.keyboard.press( 'Escape' ); // What: Escape Close Call. Why: Escape dismisses the window. How: This presses Escape.

	await expect( curPagObj.getByRole( 'dialog' ) ).toHaveCount( 0 ); // What: Privacy Closed Assertion. Why: The window must be gone before focus is read. How: This checks no dialog shows.
	await expect( priButLoc ).toBeFocused();                          // What: Privacy Focus Assertion. Why: The window left the page, so focus returns to the button that opened it. How: This checks "View" holds it.



	await terButLoc.focus();                   // What: Terms Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Terms Open Call. Why: The window opens from the button. How: This presses Enter on it.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Close' } ).click(); // What: Close Click Call. Why: The close button dismisses the window. How: This presses "Close".

	await expect( curPagObj.getByRole( 'dialog' ) ).toHaveCount( 0 ); // What: Terms Closed Assertion. Why: The window must be gone before focus is read. How: This checks no dialog shows.
	await expect( terButLoc ).toBeFocused();                          // What: Terms Focus Assertion. Why: The window left the page, so focus returns to the button that opened it. How: This checks "View" holds it.


} );



test( 'leaving help mode with Escape hands focus from a badge to the help toggle', async ( { page : curPagObj } ) => { // What: Help Exit Test. Why: The overlay unmounts with its focused badge, and focus must not fall to the page. How: This turns help mode on, opens a badge's tip from the keyboard, presses Escape twice, and checks the toggle holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Today tab needs the app loaded with data. How: This loads the backup and opens the app.



	const togButLoc = curPagObj.locator( '[data-element-name-hook~="helTogBut"]' ).first(); // What: Toggle Button Locator. Why: Focus must land on the page's help toggle. How: This finds it.
	const badButLoc = curPagObj.locator( '[data-element-name-hook~="helBadBut"]' ).first(); // What: Badge Button Locator. Why: Focus sits on a badge when Escape leaves help mode. How: This finds the first badge.


	await togButLoc.click(); // What: Help Open Call. Why: The badges show only in help mode. How: This turns it on.

	await badButLoc.focus();                   // What: Badge Focus Call. Why: A keyboard user reaches a badge by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Badge Press Call. Why: The badge opens its tip. How: This presses Enter on it.

	await expect( curPagObj.locator( '[data-element-name-hook~="helTipDiv"]' ) ).toBeVisible(); // What: Tip Open Assertion. Why: The first Escape must have a tip to close. How: This checks the tip shows.

	await curPagObj.keyboard.press( 'Escape' ); // What: Tip Close Call. Why: The first Escape closes the tip. How: This presses Escape.

	await expect( curPagObj.locator( '[data-element-name-hook~="helTipDiv"]' ) ).toHaveCount( 0 ); // What: Tip Closed Assertion. Why: The second Escape must be the one that leaves help mode. How: This checks the tip is gone.

	await curPagObj.keyboard.press( 'Escape' ); // What: Help Exit Call. Why: The second Escape leaves help mode. How: This presses Escape.

	await expect( curPagObj.locator( '[data-element-name-hook~="helBadBut"]' ) ).toHaveCount( 0 ); // What: Help Closed Assertion. Why: The overlay must be gone before focus is read. How: This checks no badge shows.
	await expect( togButLoc ).toBeFocused();                                                       // What: Toggle Focus Assertion. Why: The badge left the page, so focus lands on the help toggle. How: This checks the toggle holds it.


} );



test( 'closing a scrolling help tip from inside it with Escape hands focus to its badge', async ( { browserName : broNamStr, page : curPagObj } ) => { // What: Tip Escape Focus Test. Why: A scrolling tip can take focus, and closing it must not drop focus to the page. How: This opens the nav badge's tip in a short window, focuses its scrolling body, presses Escape, and checks the badge holds focus.


	test.skip( broNamStr === 'webkit', "WebKit gives a scrolling box no focus, so focus can't sit inside the tip." ); // What: WebKit Skip. Why: The state under test can't happen there. How: This skips the test in that engine with a message saying why.



	await curPagObj.setViewportSize( { height : 420, width : 375 } ); // What: Short Viewport Call. Why: The tip only scrolls where its content outgrows the room. How: This makes the window phone sized and short.

	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Today tab needs the app loaded with data. How: This loads the backup and opens the app.



	const badButLoc = curPagObj.locator( '[data-element-name-hook~="helBadBut"]' ).first();           // What: Badge Button Locator. Why: The nav's badge is drawn first. How: This finds the first badge.
	const tipBodLoc = curPagObj.locator( '[data-element-name-hook~="helTipDiv"] > div[style*="overflow"]' ); // What: Tip Body Locator. Why: The tip's capped inner wrapper is what scrolls. How: This finds the child carrying the overflow style.


	await curPagObj.locator( '[data-element-name-hook~="helTogBut"]' ).first().click(); // What: Help Open Call. Why: The badges show only in help mode. How: This turns it on.

	await badButLoc.press( 'Enter' ); // What: Badge Press Call. Why: The badge opens its tip. How: This presses Enter on it.

	await expect.poll( () => tipBodLoc.evaluate( ( bodCurEle ) => bodCurEle.scrollHeight > bodCurEle.clientHeight ) ).toBe( true ); // What: Scrolling Tip Assertion. Why: The test means something only where the tip scrolls. How: This waits for its content to outgrow its box.

	await tipBodLoc.focus(); // What: Tip Focus Call. Why: A keyboard user scrolls the tip once it holds focus. How: This focuses its scrolling body.

	await expect( tipBodLoc ).toBeFocused(); // What: Tip Focused Assertion. Why: Escape has to be pressed from inside the tip. How: This checks the body holds focus.

	await curPagObj.keyboard.press( 'Escape' ); // What: Tip Close Call. Why: Escape closes the open tip. How: This presses Escape.

	await expect( curPagObj.locator( '[data-element-name-hook~="helTipDiv"]' ) ).toHaveCount( 0 ); // What: Tip Closed Assertion. Why: The tip must be gone before focus is read. How: This checks it left.
	await expect( badButLoc ).toBeFocused();                                                        // What: Badge Focus Assertion. Why: Focus must not fall to the page. How: This checks the tip's badge holds focus.


} );



test( 'cancelling a tutorial card hands focus to its undo check', async ( { page : curPagObj } ) => { // What: Tutorial Cancel Test. Why: The "Cancel tutorial" button leaves with its actions area once the card turns cancelled, and focus must not fall to the page. How: This opens the checklist, presses "Cancel tutorial" from the keyboard, and checks the same card's undo check holds focus.


	const staRcdObj = ALL_STA_ARR.find( ( curStaObj ) => curStaObj.ideStr === 'checklist-desktop' )!; // What: State Record Object. Why: The empty install's checklist holds the tutorial cards. How: This finds that state. // What: Non-Null Note. Why: The state list always holds it. How: The lookup cannot miss.


	await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The cards show once the Welcome Tour is skipped. How: This opens the state.



	const canButLoc = curPagObj.getByRole( 'button', { exact : true, name : 'Cancel tutorial' } ).first(); // What: Cancel Button Locator. Why: The first card's "Cancel tutorial" button is where focus starts. How: This finds the button.


	await canButLoc.focus();                   // What: Cancel Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: The press cancels the card. How: This presses Enter on the button.

	await expect( curPagObj.locator( ':focus' ) ).toHaveAttribute( 'aria-label', /^Undo / ); // What: Undo Focus Assertion. Why: The "Cancel tutorial" button left the page, so focus lands on the card's undo check, whose label starts with "Undo ". How: This checks the focused element's name starts with "Undo".


} );



test( 'the import confirm hands focus back to "Import" after confirming, cancelling, or an unreadable file', async ( { page : curPagObj } ) => { // What: Import Focus Test. Why: The confirm pair's buttons go away on press, and a failed read has no pair at all, so focus has to land on the row's own "Import" button each time. How: This confirms, cancels, and chooses an unreadable file in turn, checking focus after each.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The import row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	const impRowLoc = curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ); // What: Import Row Locator. Why: Every step works inside the import row. How: This finds it.



	await opeImpFun( curPagObj ); // What: Import Confirm Open Call. Why: The pair holds the "Import" button to confirm. How: This chooses the app's own backup and waits for the pair.



	await impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ).click(); // What: Import Confirm Click Call. Why: This is the confirmed import. How: This presses the pair's "Import".

	await expect( impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ) ).toBeFocused(); // What: Confirmed Focus Assertion. Why: The pair is gone, so focus must not fall to the page. How: This checks the row's own "Import" button holds focus.



	await opeImpFun( curPagObj ); // What: Import Confirm Reopen Call. Why: A second pair holds the "Cancel" button. How: This chooses the backup again and waits for the pair.



	await impRowLoc.getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Import Cancel Click Call. Why: This is the cancelled import. How: This presses the pair's "Cancel".

	await expect( impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ) ).toBeFocused(); // What: Cancelled Focus Assertion. Why: The pair is gone, so focus must not fall to the page. How: This checks the row's own "Import" button holds focus.



	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Import' } ).evaluate( ( impCurEle : HTMLElement ) => impCurEle.blur() ); // What: Focus Drop Call. Why: "Import" already holds focus from the cancel above, so the check below would pass without any handoff. How: This takes focus off it.



	await impRowLoc.locator( 'input[type="file"]' ).setInputFiles({ // What: Bad File Choice Call. Why: This is the unreadable file. How: This sets a file of plain words on the row's input.


		buffer   : Buffer.from( 'this is not a backup' ), // What: Buffer Object. Why: The file's content is plain words, not a backup. How: This holds the bytes of a sentence that isn't JSON.
		mimeType : 'application/json',                    // What: Media Type String. Why: The picker accepts JSON, so the file claims to be JSON. How: This names the JSON media type.
		name     : 'not-a-backup.json'                    // What: Name String. Why: The input needs a file name to present. How: This names the file not-a-backup.json.


	});

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'That file couldn’t be read as a backup.' ); // What: Failure Announcement Assertion. Why: The file is read in the background, so focus is only checked once the failure is known. How: This waits for the live region's message.

	await expect( impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ) ).toBeFocused(); // What: Failure Focus Assertion. Why: A failed read has no pair, so focus must stay on a real control. How: This checks the row's own "Import" button holds focus.


} );



test( 'the reset confirm takes focus on its "Reset" and "Cancel" hands it back', async ( { page : curPagObj } ) => { // What: Reset Cancel Focus Test. Why: Opening the pair swaps away the focused "Reset", and "Cancel" goes away on press, so focus has to be handed on both times. How: This opens the pair from the keyboard, checks its "Reset" holds focus, presses "Cancel", then checks the row's "Reset" holds it.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The reset row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.


	const resButLoc = curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Reset' } ); // What: Reset Button Locator. Why: The row's "Reset" and the pair's "Reset" share a name, and only one shows at a time. How: This finds whichever is drawn.


	await resButLoc.focus();                   // What: Reset Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Reset Press Call. Why: The pair opens from the button. How: This presses Enter on it.


	await expect( curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ) ).toBeVisible(); // What: Pair Assertion. Why: The focus check needs the pair drawn. How: This checks its "Cancel" shows.
	await expect( resButLoc ).toBeFocused();                                                                                                           // What: Confirm Focus Assertion. Why: Focus must move onto the pair's own "Reset". How: This checks it holds focus.


	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Reset Cancel Click Call. Why: This is the cancel under test. How: This presses the pair's "Cancel".

	await expect( resButLoc ).toBeFocused(); // What: Reset Focus Assertion. Why: The pair is gone, so focus must not fall to the page. How: This checks the row's own "Reset" button holds focus.


} );



test( 'cancelling the picker create form hands focus back to "Add New Picker"', async ( { page : curPagObj } ) => { // What: Create Cancel Focus Test. Why: The create form's "Cancel" unmounts with the form, so focus has to land on the control that opened it. How: This opens the form from its add tab, cancels it from the keyboard, and checks focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The add tab lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const addButLoc = curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).first();                                                  // What: Add Button Locator. Why: Focus must return to the button that opened the form. How: This finds the first "Add New Picker" tab.
	const canButLoc = curPagObj.locator( '[data-element-name-hook~="forActDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Button Locator. Why: The form's "Cancel" is the control under test. How: This finds it in the form's actions row.


	await addButLoc.focus();                   // What: Add Focus Call. Why: A keyboard user reaches the tab by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Form Open Call. Why: The form opens from the tab. How: This presses Enter on it.

	await canButLoc.focus();                   // What: Cancel Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: This is the cancel under test. How: This presses Enter on it.

	await expect( canButLoc ).toHaveCount( 0 ); // What: Form Closed Assertion. Why: The form must be gone before focus is read. How: This checks no "Cancel" shows.
	await expect( addButLoc ).toBeFocused();    // What: Add Focus Assertion. Why: The form left the page, so focus returns to the tab that opened it. How: This checks the tab holds it.


} );



test( 'cancelling the picker edit form hands focus back to "Edit"', async ( { page : curPagObj } ) => { // What: Edit Cancel Focus Test. Why: The edit form's "Cancel" unmounts with the form, so focus has to land on the control that opened it. How: This opens the form from the picker's "Edit" button, cancels it from the keyboard, and checks focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The edit button lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const ediButLoc = curPagObj.locator( '[data-element-name-hook~="picEdiBut"]' );                                                          // What: Edit Button Locator. Why: Focus must return to the button that opened the form. How: This finds the picker's "Edit" button.
	const canButLoc = curPagObj.locator( '[data-element-name-hook~="forActDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Button Locator. Why: The form's "Cancel" is the control under test. How: This finds it in the form's actions row.


	await ediButLoc.focus();                   // What: Edit Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Form Open Call. Why: The form opens from the button. How: This presses Enter on it.

	await canButLoc.focus();                   // What: Cancel Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: This is the cancel under test. How: This presses Enter on it.

	await expect( canButLoc ).toHaveCount( 0 ); // What: Form Closed Assertion. Why: The form must be gone before focus is read. How: This checks no "Cancel" shows.
	await expect( ediButLoc ).toBeFocused();    // What: Edit Focus Assertion. Why: The form left the page, so focus returns to the button that opened it. How: This checks the button holds it.


} );



test( 'deleting the last pool row with its editor open hands focus to "Add Item"', async ( { page : curPagObj } ) => { // What: Deleted Under Editor Test. Why: The row's "Delete" stays reachable while its item's editor is open, and the slot must not stay empty once the item is gone. How: This adds three items in the new picker form, opens the last one's editor, deletes its row from the keyboard, and checks "Add Item" returns holding focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The form opens from there. How: This loads the backup, opens the app, and switches to the Pickers tab.

	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).click(); // What: Form Open Call. Why: The pool sits in the new picker form. How: This opens the form.


	await curPagObj.locator( '#picNamInp' ).fill( 'Deleted Under Editor' );                                    // What: Name Fill Call. Why: The form needs a name before "Next". How: This types one.
	await curPagObj.locator( '[data-element-name-hook~="forGroDiv"] button' ).first().click();                 // What: Group Choice Call. Why: A picker needs a group. How: This picks the first one.
	await curPagObj.locator( '[data-element-name-hook~="modOptLab"][data-mode-option-key="random"]' ).click(); // What: Mode Choice Call. Why: A picker needs a mode. How: This picks "Truly Random".
	await curPagObj.locator( '[data-element-name-hook~="forNexBut"]' ).click();                                // What: Next Click Call. Why: The pool is on the second step. How: This moves on.


	await addIteFun( curPagObj, curPagObj, 'iteAddBut', [ 'First Item', 'Second Item', 'Lone Item' ] ); // What: Item Add Call. Why: A row's "Delete" is off at 2 items, so the case needs a third, and it sits last. How: This adds and saves each.



	await curPagObj.getByRole( 'button', { exact : true, name : 'Edit Lone Item' } ).click(); // What: Editor Open Call. Why: The delete happens under the open editor. How: This presses the row's "Edit".



	await curPagObj.getByRole( 'button', { exact : true, name : 'Delete Lone Item' } ).focus(); // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                  // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await curPagObj.locator( '[class*="delActDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ).focus(); // What: Confirm Focus Call. Why: A keyboard user reaches the confirm's "Delete" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                           // What: Confirm Press Call. Why: This is the confirmed delete. How: This presses Enter on it.


	await expect( curPagObj.locator( '[data-element-name-hook~="iteAddBut"]' ) ).toBeFocused(); // What: Add Focus Assertion. Why: The row and its editor are gone, so focus lands on the returned button. How: This checks it holds focus.


} );



test( 'a Pickers tab pool row delete confirm hands focus to the next row', async ( { page : curPagObj } ) => { // What: Pool Delete Confirm Test. Why: The confirm's "Delete" goes with the removed row, and focus must not fall to the page. How: This opens the first pool row's delete confirm, presses "Cancel" and checks focus returns to "Delete", then confirms and checks focus lands on the next row's "Delete".


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The pool lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const pooDelLoc = curPagObj.locator( '[data-element-name-hook~="pooIteDiv"] [aria-label^="Delete "]' );                                  // What: Pool Delete Locator. Why: Each row's delete button is named for its item. How: This finds every row's "Delete" button.
	const pooConLoc = curPagObj.locator( '[data-element-name-hook~="pooIteDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Pool Cancel Locator. Why: The confirm's "Cancel" is the control the round trip passes through. How: This finds it.
	const firLabStr = ( await pooDelLoc.nth( 0 ).getAttribute( 'aria-label' ) )!;                                                            // What: First Label String. Why: The first row's own button is the one pressed. How: This reads its accessible name. // What: Non-Null Note. Why: Every row's button carries a label. How: The ! tells TypeScript the attribute exists.
	const secLabStr = ( await pooDelLoc.nth( 1 ).getAttribute( 'aria-label' ) )!;                                                            // What: Second Label String. Why: Focus lands on the row that takes the first's place. How: This reads its accessible name. // What: Non-Null Note. Why: Every row's button carries a label. How: The ! tells TypeScript the attribute exists.


	await conRotFun( curPagObj, curPagObj.locator( `[data-element-name-hook~="pooIteDiv"] [aria-label="${ firLabStr }"]` ), pooConLoc ); // What: Confirm Round-Trip Call. Why: Backing out of the confirm must hand focus back to "Delete". How: This presses "Delete", then "Cancel", checking focus each time.



	await curPagObj.locator( `[data-element-name-hook~="pooIteDiv"] [aria-label="${ firLabStr }"]` ).focus(); // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await curPagObj.locator( '[class*="delActDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ).focus(); // What: Confirm Focus Call. Why: A keyboard user reaches the confirm's "Delete" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                           // What: Confirm Press Call. Why: This is the confirmed delete. How: This presses Enter on it.

	await expect( curPagObj.locator( `[data-element-name-hook~="pooIteDiv"] [aria-label="${ firLabStr }"]` ) ).toHaveCount( 0 ); // What: Row Gone Assertion. Why: The row must be gone before focus is read. How: This checks its "Delete" no longer shows.
	await expect( curPagObj.locator( `[data-element-name-hook~="pooIteDiv"] [aria-label="${ secLabStr }"]` ) ).toBeFocused();    // What: Next Focus Assertion. Why: The removed row took its confirm with it, so focus lands on the next row's "Delete". How: This checks that button holds it.


} );



test( 'leaving Edit Mode with Escape drops a pending group merge and hands focus to the opener', async ( { page : curPagObj } ) => { // What: Merge Prompt Close Test. Why: The merge prompt must leave with Edit Mode, and its focused "Cancel" must not drop focus to the page. How: This stages a merge by renaming a group to another's name, focuses the prompt's "Cancel", presses Escape, and checks the prompt is gone and the opener holds focus.


	await opeTabFun( curPagObj, 'today' ); // What: Today Tab Open Call. Why: Edit Mode lives there. How: This loads the backup, opens the app, and switches to the Today tab.



	const opeButLoc = curPagObj.locator( '[data-element-name-hook~="ediRaiBut"], [data-element-name-hook~="fooEdiBut"]' ).filter( { visible : true } ); // What: Opener Button Locator. Why: Focus must land on the opener drawn at this width. How: This finds the rail's toggle or the footer's button.
	const namButLoc = curPagObj.locator( '[data-element-name-hook~="groNamBut"]' );                                                                   // What: Name Button Locator. Why: A group is renamed into another. How: This finds the rename buttons.


	await opeButLoc.click(); // What: Edit Open Call. Why: A group's name only becomes a rename button in Edit Mode. How: This opens Edit Mode.


	const othNamStr = ( await namButLoc.nth( 1 ).textContent() )!.trim(); // What: Other Name String. Why: The rename has to collide with a group that already exists. How: This reads the second group's name. // What: Non-Null Note. Why: A button's text content is never null. How: The ! tells TypeScript it is a string.


	await namButLoc.first().click(); // What: Rename Open Call. Why: Renaming happens in the field. How: This opens it.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).fill( othNamStr ); // What: Name Fill Call. Why: The name matches another group. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).press( 'Enter' ); // What: Rename Commit Call. Why: Enter stages the merge prompt. How: This presses it.


	const canButLoc = curPagObj.locator( '[data-element-name-hook~="merConDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Button Locator. Why: The prompt's button holds focus when Edit Mode closes. How: This finds it.


	await canButLoc.focus(); // What: Cancel Focus Call. Why: A keyboard user reaches it by Tab. How: This focuses it.

	await curPagObj.keyboard.press( 'Escape' ); // What: Escape Press Call. Why: Escape leaves Edit Mode. How: This presses it.

	await expect( curPagObj.locator( '[data-element-name-hook~="merConDiv"]' ) ).toHaveCount( 0 ); // What: Prompt Gone Assertion. Why: The prompt leaves with Edit Mode. How: This checks it's gone.
	await expect( opeButLoc ).toBeFocused();                                                       // What: Opener Focus Assertion. Why: Focus must not fall to the page. How: This checks the opener holds it.


} );



test( 'closing Edit Mode from its banner or footer buttons hands focus to the Edit Mode opener', async ( { page : curPagObj } ) => { // What: Edit Mode Close Focus Test. Why: "Cancel" and "Done" leave the page with Edit Mode, and focus must not fall to the page. How: At a phone and a desktop width, this opens Edit Mode, presses each of the banner's and footer's buttons from the keyboard, and checks the opener that shows at that width holds focus.


	for ( const vieWidNum of SCA_WID_ARR ) { // What: Width Loop. Why: A different opener shows at each width, the footer's at a phone width and the rail's at a desktop one. How: This runs the checks at each width.


		await sizPagFun( curPagObj, vieWidNum ); // What: Page Size Call. Why: The width decides which opener is drawn. How: This sizes the viewport before the app loads.

		await opeTabFun( curPagObj, 'today' ); // What: Today Tab Open Call. Why: Edit Mode lives there. How: This loads the backup, opens the app, and switches to the Today tab.



		const opeButLoc = curPagObj.locator( '[data-element-name-hook~="ediRaiBut"], [data-element-name-hook~="fooEdiBut"]' ).filter( { visible : true } ); // What: Opener Button Locator. Why: Focus must return to the opener drawn at this width. How: This finds the rail's toggle or the footer's button, whichever shows.


		for ( const scoHooStr of [ 'ediBanSpa', 'ediActDiv' ] ) for ( const butNamStr of [ 'Done', 'Cancel' ] ) { // What: Button Loop. Why: The banner and the footer each carry both buttons. How: This presses each pair's button once.


			const edoButLoc = curPagObj.locator( `[data-element-name-hook~="${ scoHooStr }"]` ).getByRole( 'button', { exact : true, name : butNamStr } ); // What: Edit Mode Button Locator. Why: This is the button under test. How: This finds it inside the banner's or the footer's own row.


			await opeButLoc.focus();                   // What: Opener Focus Call. Why: A keyboard user reaches the opener by Tab. How: This focuses it.
			await curPagObj.keyboard.press( 'Enter' ); // What: Edit Mode Open Call. Why: The pair shows only while Edit Mode is on. How: This presses Enter on it.

			await edoButLoc.focus();                   // What: Button Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
			await curPagObj.keyboard.press( 'Enter' ); // What: Button Press Call. Why: This is the close under test. How: This presses Enter on it.

			await expect( edoButLoc ).toHaveCount( 0 ); // What: Button Gone Assertion. Why: The button must be gone before focus is read. How: This checks it no longer shows.
			await expect( opeButLoc ).toBeFocused();    // What: Opener Focus Assertion. Why: The button left the page, so focus returns to the opener. How: This checks the opener holds it.


		}


	}


} );



test( 'the days stepper hands focus to its other button at a limit', async ( { page : curPagObj } ) => { // What: Days Stepper Limit Test. Why: A press that reaches a limit disables the focused "Fewer days" or "More days", and focus must not fall to the page. How: This lowers a new conditional's soonest day count to its floor from the keyboard and checks "More days" holds focus.


	const conSecLoc = await odcCarFun( curPagObj ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.


	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click();                         // What: Add Click Call. Why: A new conditional starts from the add button. How: This opens a new row.
	await conSecLoc.locator( '[class*="modNamSpa"]' ).getByText( 'Ease Up', { exact : true } ).click(); // What: Mode Choice Call. Why: Only the ease modes have the day steppers. How: This picks "Ease Up".


	const fewButLoc = conSecLoc.getByRole( 'button', { name : 'Fewer days' } ).first(); // What: Fewer Button Locator. Why: The presses go through this button. How: This finds the first stepper's "Fewer days".


	await fewButLoc.focus(); // What: Fewer Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.


	for ( let preIndNum = 0; preIndNum < 99 && await fewButLoc.isEnabled(); preIndNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Lower Press Loop. Why: The press that reaches the floor is the one under test. How: This presses Enter until the button disables itself.



	await expect( fewButLoc ).toBeDisabled();                                                     // What: Floor Assertion. Why: The button disables itself at the floor. How: This checks it is disabled.
	await expect( conSecLoc.getByRole( 'button', { name : 'More days' } ).first() ).toBeFocused(); // What: More Focus Assertion. Why: The disabled button left the Tab order, so focus lands on the other stepper button. How: This checks "More days" holds it.


} );



test( 'deleting a Data tab row while the tutorials hold "Add" disabled still keeps focus on a control', async ( { page : curPagObj } ) => { // What: Tutorial Delete Focus Test. Why: A deleted last row used to fall back only to the add button, which is missing while the tutorials run, so focus fell to the page. How: This loads the backup with a hidden sample task, so the tutorials read as in progress, deletes the only conditional and the last reminder, and checks where focus lands.


	const staAppObj = reaFixFun(); // What: State App Object. Why: The rows come from the backup. How: This reads it.


	staAppObj.conditionals = staAppObj.conditionals.slice( 0, 1 );                                                // What: Conditional Trim. Why: A sole row has no neighbor to take its focus. How: This keeps only the first one.
	staAppObj.tasks        = [ ...staAppObj.tasks, { ...staAppObj.tasks[ 0 ], hidden : true, id : ONB_STI_ARR[ 0 ] } ]; // What: Hidden Sample Add. Why: A hidden sample task makes the tutorials read as in progress. How: This appends a hidden copy under a sample ID.
	staAppObj.onboarding   = { ...staAppObj.onboarding!, activeTour : null, checklist : {}, checklistDone : false };     // What: Checklist Reset. Why: A finished checklist would end the tutorials. How: This marks it unfinished. // What: Non-Null Note. Why: The backup carries onboarding state. How: The spread always finds it.


	await wriStaFun( curPagObj, staAppObj ); // What: State Load Call. Why: The app boots on the written state. How: This writes it into storage.

	await curPagObj.goto( '/' ); // What: App Load. Why: The app reads the state at launch. How: This opens it.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Switch Call. Why: The lists live there. How: This switches to the Data tab.



	const conSecLoc = curPagObj.locator( '[data-element-name-hook~="conCatSec"]' ); // What: Conditional Section Locator. Why: The sole conditional sits in it. How: This finds the section.


	await opeCarFun( conSecLoc ); // What: Card Open Call. Why: A closed card hides its rows. How: This opens it when closed.

	await expect( conSecLoc.locator( '[data-element-name-hook~="rowAddSpa"]' ) ).toBeVisible(); // What: Stand-In Assertion. Why: The check only means something while "Add" is disabled. How: This checks the stand-in shows.

	await conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the row.


	await conDelFun( curPagObj, conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ) ); // What: Delete Confirm Call. Why: This is the delete under test. How: This presses each of the confirm's two "Delete" buttons from the keyboard.

	await expect( conSecLoc.locator( '[data-element-name-hook~="catHeaBut"]' ).first() ).toBeFocused(); // What: Header Focus Assertion. Why: With no row and no add button left, the section's toggle takes focus. How: This checks it holds focus.


	const remSecLoc = await remCarFun( curPagObj, 'Items' ); // What: Reminder Section Locator. Why: The reminders sit in it. How: This opens the card and its Items, and hands the card back.


	const remRowLoc = remSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ); // What: Reminder Row Locator. Why: The last row is the one deleted. How: This finds the row buttons.


	await remRowLoc.nth( ( await remRowLoc.count() ) - 2 ).evaluate( ( preRowEle ) => preRowEle.setAttribute( 'data-previous-row', '' ) ); // What: Previous Row Mark Call. Why: The row before the deleted one should take focus. How: This marks it.

	await remRowLoc.last().click(); // What: Last Row Open Call. Why: The editor holds the delete. How: This opens the last row.


	await conDelFun( curPagObj, remSecLoc.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ) ); // What: Delete Confirm Call. Why: This is the delete under test. How: This presses each of the confirm's two "Delete" buttons from the keyboard.

	await expect( curPagObj.locator( '[data-previous-row]' ) ).toBeFocused(); // What: Previous Row Focus Assertion. Why: With no next row and no add button, the row before takes focus. How: This checks the marked row holds it.


} );



test( 'Enter in a days stepper commits the typed value and keeps focus in the field', async ( { page : curPagObj } ) => { // What: Stepper Enter Test. Why: Enter used to leave the field, dropping focus to the page. How: This types a count below the floor, presses Enter, and checks the clamped value shows with focus still in the field.


	const conSecLoc = await odcCarFun( curPagObj ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.


	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click();                         // What: Add Click Call. Why: A new conditional starts from the add button. How: This opens a new row.
	await conSecLoc.locator( '[class*="modNamSpa"]' ).getByText( 'Ease Up', { exact : true } ).click(); // What: Mode Choice Call. Why: Only the ease modes have the day steppers. How: This picks "Ease Up".


	const numInpLoc = conSecLoc.locator( 'input[class*="numSteInp"]' ).first(); // What: Number Input Locator. Why: This is the typed field under test. How: This finds the first stepper's input.


	await numInpLoc.fill( '0' );      // What: Value Fill Call. Why: A count below the floor shows the commit ran once it is clamped. How: This types 0.
	await numInpLoc.press( 'Enter' ); // What: Enter Press Call. Why: This is the key under test. How: This presses Enter in the field.

	await expect( numInpLoc ).toHaveValue( '1' ); // What: Commit Assertion. Why: Enter must commit the value. How: This checks the count was clamped to the floor.
	await expect( numInpLoc ).toBeFocused();      // What: Kept Focus Assertion. Why: Focus must not fall to the page. How: This checks the field still holds it.


} );



test( 'Enter in a conditional name tidies it and keeps focus in the field', async ( { page : curPagObj } ) => { // What: Name Enter Test. Why: Enter used to leave the field, dropping focus to the page. How: This types a lowercase name, presses Enter, and checks the tidied name shows with focus still in the field.


	const conSecLoc = await odcCarFun( curPagObj ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.


	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Click Call. Why: A new conditional has the name field. How: This opens a new row.


	const namInpLoc = conSecLoc.getByLabel( 'Conditional name' ).first(); // What: Name Input Locator. Why: This is the typed field under test. How: This finds the name field by its label.


	await namInpLoc.fill( 'skip rainy days' ); // What: Name Fill Call. Why: A lowercase name shows the tidy step ran once it is capitalized. How: This types it.
	await namInpLoc.press( 'Enter' );          // What: Enter Press Call. Why: This is the key under test. How: This presses Enter in the field.

	await expect( namInpLoc ).toHaveValue( 'Skip Rainy Days' ); // What: Tidy Assertion. Why: Enter must commit the name. How: This checks it was title-cased.
	await expect( namInpLoc ).toBeFocused();                    // What: Kept Focus Assertion. Why: Focus must not fall to the page. How: This checks the field still holds it.


} );



test( 'Enter in a Today group name closes the field and focuses the rename button', async ( { page : curPagObj } ) => { // What: Group Enter Test. Why: The group field closes on Enter, and focus must move to the control that opened it. How: This renames a group from the keyboard and checks the rename button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The group headers live on the Today tab, which opens first. How: This loads the backup and opens the app.



	await curPagObj.locator( '[data-element-name-hook~="ediRaiBut"], [data-element-name-hook~="fooEdiBut"]' ).first().click(); // What: Edit Mode Call. Why: Group names are only editable there. How: This turns it on.

	await curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ).first().click(); // What: Rename Open Call. Why: The name field opens from the rename button. How: This presses the first one.


	const namInpLoc = curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ); // What: Name Input Locator. Why: This is the typed field under test. How: This finds it.


	await namInpLoc.fill( 'Kept Focus Group' ); // What: Name Fill Call. Why: A new name makes a real commit. How: This types one no group holds.
	await namInpLoc.press( 'Enter' );           // What: Enter Press Call. Why: This is the key under test. How: This presses Enter in the field.

	await expect( namInpLoc ).toHaveCount( 0 );                                                                                              // What: Field Gone Assertion. Why: The field must close. How: This checks it left the page.
	await expect( curPagObj.locator( '[data-element-name-hook~="groNamBut"][aria-label="Rename group Kept Focus Group"]' ) ).toBeFocused(); // What: Rename Focus Assertion. Why: Focus must not fall to the page. How: This checks the rename button holds it.


} );



test( 'the heat map year arrows hand focus to each other at a limit', async ( { page : curPagObj } ) => { // What: Year Arrow Limit Test. Why: A press that reaches the first or last year disables the focused arrow, and focus must not fall to the page. How: This adds an earlier year's row to the backup, opens the Stats tab, whose default range is all time, pages back and forward from the keyboard, and checks focus lands on the other arrow each time.


	const staAppObj = reaFixFun(); // What: State App Object. Why: The pager shows only when the history spans more than one year. How: This reads the backup.


	staAppObj.pickLog.unshift( { ...staAppObj.pickLog[ staAppObj.pickLog.length - 1 ], date : '2024-03-01' } ); // What: Old Row Add. Why: An earlier year's row makes the pager show whatever the backup holds. How: This copies the newest row onto an early date.

	await wriStaFun( curPagObj, staAppObj ); // What: State Load Call. Why: The app boots on the written state. How: This writes it into storage.

	await curPagObj.goto( '/' ); // What: App Load. Why: The app reads the state at launch. How: This opens it.

	await selTabFun( curPagObj, 'stats' ); // What: Stats Tab Switch Call. Why: The year arrows live there. How: This switches to the Stats tab.

	const preButLoc = curPagObj.getByRole( 'button', { name : 'Previous year' } ); // What: Previous Button Locator. Why: This arrow is pressed first. How: This finds it by name.
	const nexButLoc = curPagObj.getByRole( 'button', { name : 'Next year' } );     // What: Next Button Locator. Why: This arrow takes focus, then is pressed. How: This finds it by name.


	await preButLoc.focus(); // What: Previous Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.


	for ( let yeaIndNum = 0; yeaIndNum < 9 && await preButLoc.isEnabled(); yeaIndNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Back Press Loop. Why: The press that reaches the first year is the one under test. How: This presses Enter until the arrow disables itself.


	await expect( preButLoc ).toBeDisabled(); // What: First Year Assertion. Why: The arrow disables itself on the first year. How: This checks it is disabled.
	await expect( nexButLoc ).toBeFocused();  // What: Next Focus Assertion. Why: The other arrow takes over. How: This checks "Next year" holds focus.


	for ( let yeaIndNum = 0; yeaIndNum < 9 && await nexButLoc.isEnabled(); yeaIndNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Forward Press Loop. Why: The press back to the latest year is checked too. How: This presses Enter until "Next year" disables itself.


	await expect( nexButLoc ).toBeDisabled(); // What: Latest Year Assertion. Why: The arrow disables itself on the latest year. How: This checks it is disabled.
	await expect( preButLoc ).toBeFocused();  // What: Previous Focus Assertion. Why: The other arrow takes over. How: This checks "Previous year" holds focus.


} );



test( 'the Reminders breakdown pager arrows hand focus to each other at a limit', async ( { page : curPagObj } ) => { // What: Pager Arrow Limit Test. Why: A press that reaches the first or last page disables the focused arrow, and focus must not fall to the page. How: This shows the Reminders scope, pages to the end and back from the keyboard, and checks focus lands on the other arrow each time.


	await opeTabFun( curPagObj, 'stats' ); // What: Stats Tab Open Call. Why: The pager lives there. How: This loads the backup, opens the app, and switches to the Stats tab.

	await curPagObj.getByRole( 'button', { name : /^Reminders/ } ).last().click(); // What: Reminders Scope Click Call. Why: Only that scope has the paged breakdown. How: This chooses the Show row's "Reminders" tab.


	const preButLoc = curPagObj.getByRole( 'button', { name : 'Previous page' } ); // What: Previous Button Locator. Why: This arrow takes focus, then is pressed. How: This finds it by name.
	const nexButLoc = curPagObj.getByRole( 'button', { name : 'Next page' } );     // What: Next Button Locator. Why: This arrow is pressed first. How: This finds it by name.


	await nexButLoc.focus(); // What: Next Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.


	for ( let pagIndNum = 0; pagIndNum < 99 && await nexButLoc.isEnabled(); pagIndNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Forward Press Loop. Why: The press that reaches the last page is the one under test. How: This presses Enter until the arrow disables itself.



	await expect( nexButLoc ).toBeDisabled(); // What: Last Page Assertion. Why: The arrow disables itself on the last page. How: This checks it is disabled.
	await expect( preButLoc ).toBeFocused();  // What: Previous Focus Assertion. Why: The other arrow takes over. How: This checks "Previous page" holds focus.


	for ( let pagIndNum = 0; pagIndNum < 99 && await preButLoc.isEnabled(); pagIndNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Back Press Loop. Why: The press that reaches the first page is checked too. How: This presses Enter until the arrow disables itself.



	await expect( preButLoc ).toBeDisabled(); // What: First Page Assertion. Why: The arrow disables itself on the first page. How: This checks it is disabled.
	await expect( nexButLoc ).toBeFocused();  // What: Next Focus Assertion. Why: The other arrow takes over. How: This checks "Next page" holds focus.


} );



test( 'skipping the welcome card hands focus to the open tab', async ( { page : curPagObj } ) => { // What: Welcome Skip Focus Test. Why: The skip button unmounts the welcome card, and focus must not fall to the page. How: This presses the skip button from the keyboard on an empty install and checks the main area holds focus.


	const staRcdObj = ALL_STA_ARR.find( ( curStaObj ) => curStaObj.ideStr === 'welcome-phone' )!; // What: State Record Object. Why: An empty install opens on the welcome card. How: This finds that state. // What: Non-Null Note. Why: The state list always holds it. How: The lookup cannot miss.


	await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The card shows on an empty install. How: This opens the state.



	await curPagObj.getByRole( 'button', { name : 'I’ll explore myself' } ).press( 'Enter' ); // What: Skip Press Call. Why: A keyboard user skips the tour. How: This presses Enter on it.

	await expect( curPagObj.locator( '[data-element-name-hook~="appConMai"]' ) ).toBeFocused(); // What: Main Focus Assertion. Why: No control opened this card, so focus lands on the open tab. How: This checks the main area holds it.


} );



test( 'starting the tour from the welcome card hands focus to the coach card', async ( { page : curPagObj } ) => { // What: Welcome Start Focus Test. Why: The start button unmounts the welcome card, and focus must not fall to the page. How: This presses the start button from the keyboard on an empty install and checks a coach card control holds focus.


	const staRcdObj = ALL_STA_ARR.find( ( curStaObj ) => curStaObj.ideStr === 'welcome-phone' )!; // What: State Record Object. Why: An empty install opens on the welcome card. How: This finds that state. // What: Non-Null Note. Why: The state list always holds it. How: The lookup cannot miss.


	await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The card shows on an empty install. How: This opens the state.



	await curPagObj.getByRole( 'button', { name : 'Take the quick tour' } ).press( 'Enter' ); // What: Start Press Call. Why: A keyboard user takes the tour. How: This presses Enter on it.

	await expect( curPagObj.locator( '[data-element-name-hook~="coaCarDiv"]:not([aria-hidden="true"]) :focus' ) ).toHaveCount( 1 ); // What: Coach Focus Assertion. Why: Focus moves into the tour's card. How: This checks one of its controls holds focus.


} );



test( 'a tutorial card intro hands focus back to the card on a skip and to the tour on a start', async ( { page : curPagObj } ) => { // What: Tutorial Intro Focus Test. Why: A mini tour's intro card unmounts on either button, and focus must not fall to the page. How: This opens a tutorial from the keyboard, skips it and checks the card's undo check holds focus, then starts another and checks focus is on the coach card.


	const staRcdObj = ALL_STA_ARR.find( ( curStaObj ) => curStaObj.ideStr === 'checklist-desktop' )!; // What: State Record Object. Why: The empty install's checklist holds the tutorial cards. How: This finds that state. // What: Non-Null Note. Why: The state list always holds it. How: The lookup cannot miss.


	await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The cards show once the Welcome Tour is skipped. How: This opens the state.



	const staButLoc = curPagObj.getByRole( 'button', { name : /^Start the / } );    // What: Start Button Locator. Why: A card's start control opens its intro card. How: This finds them.
	const diaLoc    = curPagObj.locator( '[data-element-name-hook~="intScrDiv"]' ); // What: Dialog Locator. Why: The intro card is read by its hook. How: This finds it.


	await staButLoc.first().press( 'Enter' ); // What: First Start Call. Why: A keyboard user opens a tutorial. How: This presses Enter on the first card.

	await diaLoc.getByRole( 'button', { exact : true, name : 'Skip' } ).press( 'Enter' ); // What: Intro Skip Call. Why: A keyboard user declines it. How: This presses Enter on "Skip".

	await expect( curPagObj.locator( ':focus' ) ).toHaveAttribute( 'aria-label', /^Undo / ); // What: Undo Focus Assertion. Why: The cancelled card swaps its start control for an undo check. How: This checks focus is on an "Undo" control.


	await staButLoc.first().press( 'Enter' ); // What: Second Start Call. Why: The start button is checked on another card. How: This presses Enter on the next one.

	await diaLoc.getByRole( 'button' ).first().press( 'Enter' ); // What: Intro Begin Call. Why: A keyboard user takes the tutorial. How: This presses the intro card's primary button.

	await expect( curPagObj.locator( '[data-element-name-hook~="coaCarDiv"]:not([aria-hidden="true"]) :focus' ) ).toHaveCount( 1 ); // What: Coach Focus Assertion. Why: Focus moves into the tour's card. How: This checks one of its controls holds focus.


} );



test( 'ending a tour from its coach card with "Done" or "Skip" hands focus back', async ( { page : curPagObj } ) => { // What: Tour End Focus Test. Why: The coach card unmounts with the pressed button, and focus must not fall to the page. How: This takes two tutorials from the keyboard, ends one with "Skip" and walks the other to "Done", and checks focus lands on the control that started the first and, since that one is gone by then, on the main area after the second.


	const staRcdObj = ALL_STA_ARR.find( ( curStaObj ) => curStaObj.ideStr === 'checklist-desktop' )!; // What: State Record Object. Why: The empty install's checklist holds the tutorial cards. How: This finds that state. // What: Non-Null Note. Why: The state list always holds it. How: The ! tells TypeScript it is set.


	await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The cards show once the Welcome Tour is skipped. How: This opens the state.



	const staButLoc = curPagObj.getByRole( 'button', { name : /^Start the / } );                                 // What: Start Button Locator. Why: A card's start control opens its intro card. How: This finds them.
	const diaLoc    = curPagObj.locator( '[data-element-name-hook~="intScrDiv"]' );                              // What: Dialog Locator. Why: The intro card is read by its hook. How: This finds it.
	const coaLoc    = curPagObj.locator( '[data-element-name-hook~="coaCarDiv"]:not([aria-hidden="true"])' ); // What: Coach Locator. Why: The tour's buttons sit on the visible card. How: This leaves out the hidden measurer.
	const focLoc    = curPagObj.locator( ':focus' );                                                             // What: Focused Locator. Why: Each end is checked by what holds focus. How: This finds the focused element.
	const touActLoc = curPagObj.locator( 'body[data-tour-active]' );                                             // What: Tour Active Locator. Why: The body carries this mark while a tour runs. How: This finds it.


	// #region Skip End

	await staButLoc.first().evaluate( ( butCurEle ) => butCurEle.setAttribute( 'data-test-opener-active', '' ) ); // What: Opener Mark Call. Why: The same button becomes the card's undo check, so it's followed by a mark rather than by name. How: This sets a test attribute on it.

	await staButLoc.first().press( 'Enter' ); // What: First Start Call. Why: A keyboard user opens a tutorial. How: This presses Enter on the first card.

	await diaLoc.getByRole( 'button' ).first().press( 'Enter' ); // What: First Begin Call. Why: A keyboard user takes the tutorial. How: This presses the intro card's primary button.

	await coaLoc.getByRole( 'button', { exact : true, name : 'Skip' } ).press( 'Enter' ); // What: Coach Skip Call. Why: A keyboard user ends the tour early. How: This presses Enter on "Skip".

	await expect( touActLoc ).toHaveCount( 0 ); // What: Tour Over Assertion. Why: The focus check only means something once the tour is over. How: This waits for the body's tour mark to leave.

	await expect( curPagObj.locator( '[data-test-opener-active]' ) ).toBeFocused(); // What: Skip Focus Assertion. Why: The skipped card keeps its button, so focus returns to it. How: This checks the marked start control holds it.

	// #endregion Skip End



	// #region Done End

	const staStsLoc = curPagObj.getByRole( 'button', { name : /^Start the .*Stats/ } ); // What: Stats Start Locator. Why: The second walk takes the Stats page tour. How: This finds its card's start button.


	await curPagObj.locator( '[data-test-opener-active]' ).evaluate( ( butCurEle ) => butCurEle.removeAttribute( 'data-test-opener-active' ) ); // What: Mark Clear Call. Why: The next check must find only the second card's button. How: This removes the test attribute.

	await staStsLoc.evaluate( ( butCurEle ) => butCurEle.setAttribute( 'data-test-opener-active', '' ) ); // What: Second Mark Call. Why: The Done path has to show its button is gone. How: This sets the test attribute on it.

	await staStsLoc.press( 'Enter' ); // What: Second Start Call. Why: The Stats page tour's steps all advance from the keyboard. How: This presses Enter on its card.

	await diaLoc.getByRole( 'button' ).first().press( 'Enter' ); // What: Second Begin Call. Why: A keyboard user takes the tutorial. How: This presses the intro card's primary button.


	await expect( coaLoc ).toHaveCount( 1 ); // What: Tour Started Assertion. Why: The walk's end check would pass before the tour starts. How: This waits for the coach card.


	const nexButLoc = coaLoc.getByRole( 'button', { name : /^(Next ›|Done)$/ } ); // What: Next Button Locator. Why: A step advances by its primary button. How: This finds it by label.


	await expect( async () => { // What: Done Walk Assertion. Why: "Done" sits on the tour's last step, reached one step at a time. How: This advances from the keyboard until the card is gone, retrying while a step settles.


		if ( await nexButLoc.count() && await nexButLoc.isEnabled() ) await nexButLoc.press( 'Enter', { timeout : 1000 } ); // What: Next Press Guard. Why: An enabled primary button moves the tour on. How: This presses Enter on it.

		else await curPagObj.locator( '[data-tab-button-key="stats"]' ).press( 'Enter', { timeout : 1000 } ); // What: Tab Press Branch. Why: The first step waits for the Stats tab itself. How: This presses Enter on it.



		await expect( touActLoc ).toHaveCount( 0, { timeout : 1000 } ); // What: Tour Over Check. Why: The card also hides between steps, so only the body's tour mark tells the walk has ended. How: This fails the try until the mark leaves.


	} ).toPass( { timeout : 60000 } );

	await expect( curPagObj.locator( '[data-test-opener-active]' ) ).toHaveCount( 0 );                      // What: Opener Gone Assertion. Why: The main area is the target only when the starting control left. How: This checks the marked button is gone.
	await expect( focLoc ).toHaveAttribute( 'data-element-name-hook', /appConMai/ );                        // What: Done Focus Assertion. Why: Focus must not fall to the page. How: This checks the main area holds it.

	// #endregion Done End


} );



test( "a header's page link and logo hand focus to the new tab", async ( { page : curPagObj } ) => { // What: Header Switch Focus Test. Why: The pressed button unmounts with its tab, and focus must not fall to the page. How: This presses the Settings header's "Data page" link and then the logo from the keyboard, and checks the main area holds focus after each.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: Its header holds a link to another tab. How: This loads the backup, opens the app, and switches to the Settings tab.


	const maiLoc = curPagObj.locator( '#main' ); // What: Main Locator. Why: Focus should land on the open tab's area. How: This finds the main area.


	await maiLoc.getByRole( 'button', { exact : true, name : 'Data page' } ).press( 'Enter' ); // What: Page Link Press Call. Why: A keyboard user follows the header's link. How: This presses Enter on "Data page".

	await expect( curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ) ).toBeVisible(); // What: Data Tab Shown Assertion. Why: The focus check only means something once the tab has switched. How: This checks "Create Picker" shows.

	await expect( maiLoc ).toBeFocused(); // What: Link Focus Assertion. Why: The link left the page with its tab. How: This checks the main area holds focus.


	await maiLoc.locator( '[data-element-name-hook~="braMarBut"]' ).press( 'Enter' ); // What: Logo Press Call. Why: A keyboard user goes home by the logo. How: This presses Enter on it.

	await expect( curPagObj.locator( '[data-tab-today-active]' ) ).toHaveCount( 1 ); // What: Today Tab Shown Assertion. Why: The focus check only means something once the tab has switched. How: This checks the main area marks Today as open.

	await expect( maiLoc ).toBeFocused(); // What: Logo Focus Assertion. Why: The logo left the page with its tab. How: This checks the main area holds focus.


} );



test( "skipping a Today card hands focus to the next card's \"Edit\" button", async ( { page : curPagObj } ) => { // What: Card Skip Focus Test. Why: The "Skip" button leaves with its card, and focus must not fall to the page. How: This skips, from the keyboard, the first card with an editable card after it, and checks that card's "Edit" button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The cards live on the Today tab, which opens first. How: This loads the backup and opens the app.


	const founBoo = await curPagObj.locator( ENT_CAR_STR ).evaluateAll( ( carEleArr ) => carEleArr.some( ( carCurEle, carIndNum ) => { // What: Found Boolean. Why: The check needs a skippable card followed by an editable one in its group. How: This marks the first such pair's "Skip" and "Edit" buttons.


		const skiButEle = carCurEle.querySelector( '[aria-label="Skip"]:not( :disabled )' );         // What: Skip Button Element. Why: The card has to be skippable. How: This finds its live "Skip".
		const nexCarEle = carEleArr[ carIndNum + 1 ];                                                // What: Next Card Element. Why: Focus is handed to the card after it. How: This reads it.
		const ediButEle = nexCarEle?.parentElement === carCurEle.parentElement ? nexCarEle?.querySelector( '[aria-label="Edit"]' ) : null; // What: Edit Button Element. Why: The handoff stays within one group. How: This finds the next card's "Edit" when both share a list.


		if ( !skiButEle || !ediButEle ) return false; // What: No Pair Guard. Why: Only a whole pair counts. How: This moves on.



		skiButEle.setAttribute( 'data-probe-skip', '' ); // What: Skip Mark Call. Why: The test presses this button. How: This marks it.

		ediButEle.setAttribute( 'data-probe-edit', '' ); // What: Edit Mark Call. Why: The test checks this button. How: This marks it.



		return true; // What: Found Return. Why: One pair is enough. How: This stops the search.


	} ) );


	expect( founBoo ).toBe( true ); // What: Pair Found Assertion. Why: The test means nothing without a pair. How: This checks one was marked.


	await curPagObj.locator( '[data-probe-skip]' ).press( 'Enter' ); // What: Skip Press Call. Why: A keyboard user skips the card. How: This presses Enter on "Skip".

	await expect( curPagObj.locator( '[data-probe-skip]' ) ).toHaveCount( 0 ); // What: Card Gone Assertion. Why: The focus check only means something once the card has left. How: This waits for it to go.

	await expect( curPagObj.locator( '[data-probe-edit]' ) ).toBeFocused(); // What: Edit Focus Assertion. Why: Focus stays on the neighboring card. How: This checks its "Edit" button holds it.


} );

// #endregion Module Init


